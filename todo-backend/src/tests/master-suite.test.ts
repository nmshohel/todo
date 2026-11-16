import request from 'supertest';
import app from '../app.js';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { User } from '../modules/user/user.model.js';
import { Office } from '../modules/office/office.model.js';
import { Organization } from '../modules/organization/organization.model.js';
import { Bill } from '../modules/bill/bill.model.js';
import { Todo } from '../modules/todo/todo.model.js';

async function runMasterVerification() {
  console.log('======================================================');
  console.log('🚀 RUNNING MASTER ARCHITECTURE & SECURITY TEST SUITE');
  console.log('======================================================\n');

  await connectDatabase();

  const userAEmail = `audit_userA_${Date.now()}@example.com`;
  const userBEmail = `audit_userB_${Date.now()}@example.com`;
  const password = 'SecurePassword123!';

  try {
    // 1. Register with a new email & verify password hash omitted
    console.log('[Checklist 1 & 4] Register user & ensure password hash is never exposed...');
    const regARes = await request(app).post('/api/v1/auth/register').send({
      name: 'Audit User A',
      email: userAEmail,
      password,
    });
    if (regARes.status !== 201 || regARes.body.data.passwordHash) {
      throw new Error('Checklist 1/4 failed: Registration status or exposed passwordHash');
    }
    const cookieA = (Array.isArray(regARes.headers['set-cookie'])
      ? regARes.headers['set-cookie']
      : [regARes.headers['set-cookie']]
    ).find((c) => c?.startsWith('token='));
    console.log('  ✅ Passed');

    // 2. Reject duplicate email
    console.log('[Checklist 2] Reject duplicate email registration...');
    const dupEmailRes = await request(app).post('/api/v1/auth/register').send({
      name: 'Imposter',
      email: userAEmail,
      password,
    });
    if (dupEmailRes.status !== 409) {
      throw new Error(`Checklist 2 failed: Expected 409, got ${dupEmailRes.status}`);
    }
    console.log('  ✅ Passed');

    // 3. Reject invalid login
    console.log('[Checklist 3] Reject invalid login credentials...');
    const badLoginRes = await request(app).post('/api/v1/auth/login').send({
      email: userAEmail,
      password: 'WrongPassword!',
    });
    if (badLoginRes.status !== 401) {
      throw new Error(`Checklist 3 failed: Expected 401, got ${badLoginRes.status}`);
    }
    console.log('  ✅ Passed');

    // Register User B
    const regBRes = await request(app).post('/api/v1/auth/register').send({
      name: 'Audit User B',
      email: userBEmail,
      password,
    });
    const cookieB = (Array.isArray(regBRes.headers['set-cookie'])
      ? regBRes.headers['set-cookie']
      : [regBRes.headers['set-cookie']]
    ).find((c) => c?.startsWith('token='));

    // 5. Unauthenticated user cannot access protected endpoints
    console.log('[Checklist 5] Unauthenticated request blocked...');
    const unauthRes = await request(app).get('/api/v1/todos');
    if (unauthRes.status !== 401) {
      throw new Error(`Checklist 5 failed: Expected 401, got ${unauthRes.status}`);
    }
    console.log('  ✅ Passed');

    // 6. Multi-user isolation tests
    console.log('[Checklist 6] Cross-user access isolation (User A cannot view User B resources)...');
    const todoARes = await request(app)
      .post('/api/v1/todos')
      .set('Cookie', [cookieA!])
      .send({ title: 'User A Secret Task', status: 'Pending' });
    const todoAId = todoARes.body.data._id;

    const crossTodoRes = await request(app)
      .get(`/api/v1/todos/${todoAId}`)
      .set('Cookie', [cookieB!]);
    if (crossTodoRes.status !== 404) {
      throw new Error(`Checklist 6 failed: User B was able to access User A's todo`);
    }
    console.log('  ✅ Passed');

    // 7. Case-insensitive duplicate rejection for same user
    console.log('[Checklist 7] Reject duplicate Office name for same user case-insensitively...');
    const officeARes = await request(app)
      .post('/api/v1/offices')
      .set('Cookie', [cookieA!])
      .send({ name: 'Chittagong Port' });
    const officeAId = officeARes.body.data._id;

    const dupOfficeRes = await request(app)
      .post('/api/v1/offices')
      .set('Cookie', [cookieA!])
      .send({ name: '  chittagong port  ' });
    if (dupOfficeRes.status !== 409) {
      throw new Error('Checklist 7 failed: Allowed duplicate office name');
    }
    console.log('  ✅ Passed');

    // 8. Different users may use the same Office name
    console.log('[Checklist 8] Different users can create same office name...');
    const userBOfficeRes = await request(app)
      .post('/api/v1/offices')
      .set('Cookie', [cookieB!])
      .send({ name: 'Chittagong Port' });
    if (userBOfficeRes.status !== 201) {
      throw new Error('Checklist 8 failed: User B was blocked from using office name');
    }
    const officeBId = userBOfficeRes.body.data._id;
    console.log('  ✅ Passed');

    // Create Organization for User A
    const orgARes = await request(app)
      .post('/api/v1/organizations')
      .set('Cookie', [cookieA!])
      .send({ name: 'Summit Group' });
    const orgAId = orgARes.body.data._id;

    // 9. Bill cannot reference another user's Office
    console.log('[Checklist 9] Bill cannot reference another user\'s Office...');
    const invalidBillRes = await request(app)
      .post('/api/v1/bills')
      .set('Cookie', [cookieA!])
      .send({
        date: new Date().toISOString(),
        office: officeBId, // Belongs to User B!
        userName: 'Tanvir Hossain',
        description: 'Fuel payment',
        amount: 5000,
        organization: orgAId,
      });
    if (invalidBillRes.status !== 400) {
      throw new Error('Checklist 9 failed: Allowed bill with cross-user office');
    }
    console.log('  ✅ Passed');

    // Create valid bill for User A
    const validBillRes = await request(app)
      .post('/api/v1/bills')
      .set('Cookie', [cookieA!])
      .send({
        date: new Date().toISOString(),
        office: officeAId,
        userName: 'Tanvir Hossain',
        description: 'Fuel payment',
        amount: 5000.75, // 500075 poisha
        organization: orgAId,
        status: 'Note Initiate',
      });
    const billId = validBillRes.body.data._id;

    // 10. Office referenced by bill cannot be deleted
    console.log('[Checklist 10] Deletion protection on referenced Office...');
    const deleteOfficeFailRes = await request(app)
      .delete(`/api/v1/offices/${officeAId}`)
      .set('Cookie', [cookieA!]);
    if (deleteOfficeFailRes.status !== 400) {
      throw new Error('Checklist 10 failed: Allowed deletion of office in use');
    }
    console.log('  ✅ Passed');

    // 11. Renaming Office reflects in populated bills
    console.log('[Checklist 11] Renaming office updates populated bill name...');
    await request(app)
      .patch(`/api/v1/offices/${officeAId}`)
      .set('Cookie', [cookieA!])
      .send({ name: 'Chittagong Main Port' });

    const billPopulatedRes = await request(app)
      .get(`/api/v1/bills/${billId}`)
      .set('Cookie', [cookieA!]);
    if (billPopulatedRes.body.data.office.name !== 'Chittagong Main Port') {
      throw new Error('Checklist 11 failed: Populated office name did not update');
    }
    console.log('  ✅ Passed');

    // 12. Negative bill amount rejected
    console.log('[Checklist 12] Reject negative bill amount...');
    const negBillRes = await request(app)
      .post('/api/v1/bills')
      .set('Cookie', [cookieA!])
      .send({
        date: new Date().toISOString(),
        office: officeAId,
        userName: 'Test',
        description: 'Invalid',
        amount: -50,
        organization: orgAId,
      });
    if (negBillRes.status !== 400) {
      throw new Error('Checklist 12 failed: Allowed negative bill amount');
    }
    console.log('  ✅ Passed');

    // 13. Accurate Bill & Dashboard Totals
    console.log('[Checklist 13] Mathematical accuracy of Dashboard totals...');
    const dashRes = await request(app)
      .get('/api/v1/dashboard/summary')
      .set('Cookie', [cookieA!]);
    const summary = dashRes.body.data;
    if (
      summary.bills.totalAmountBDT !== 5000.75 ||
      summary.bills.unpaidAmountBDT !== 5000.75 ||
      summary.bills.paidAmountBDT !== 0
    ) {
      throw new Error('Checklist 13 failed: Financial calculation discrepancy');
    }
    console.log('  ✅ Passed');

    // 14. Permanent delete bill updates dashboard totals
    console.log('[Checklist 14] Deleting bill updates dashboard totals permanently...');
    await request(app)
      .delete(`/api/v1/bills/${billId}`)
      .set('Cookie', [cookieA!]);

    const postDeleteDashRes = await request(app)
      .get('/api/v1/dashboard/summary')
      .set('Cookie', [cookieA!]);
    if (postDeleteDashRes.body.data.bills.totalAmountBDT !== 0) {
      throw new Error('Checklist 14 failed: Dashboard totals not reset after delete');
    }
    console.log('  ✅ Passed');

    // Cleanup all test records
    await User.deleteMany({ email: { $in: [userAEmail, userBEmail] } });
    await Office.deleteMany({ createdBy: { $in: [regARes.body.data._id, regBRes.body.data._id] } });
    await Organization.deleteMany({ createdBy: { $in: [regARes.body.data._id, regBRes.body.data._id] } });
    await Todo.deleteMany({ createdBy: { $in: [regARes.body.data._id, regBRes.body.data._id] } });
    console.log('\n🧹 Atlas database cleaned up successfully.');

    console.log('\n======================================================');
    console.log('🎉 ALL 14 ARCHITECTURAL VERIFICATION CHECKS PASSED 100%');
    console.log('======================================================');
  } finally {
    await disconnectDatabase();
  }
}

runMasterVerification().catch((err) => {
  console.error('\n❌ Master Verification Suite Failed:', err);
  process.exit(1);
});

