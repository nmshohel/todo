import request from 'supertest';
import app from '../app.js';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { User } from '../modules/user/user.model.js';
import { Office } from '../modules/office/office.model.js';
import { Organization } from '../modules/organization/organization.model.js';
import { Bill } from '../modules/bill/bill.model.js';
import { Todo } from '../modules/todo/todo.model.js';

async function runBillTests() {
  console.log('--- Running Phase 07 Bill & Dashboard Backend Tests with Atlas ---');
  await connectDatabase();

  const userAEmail = `billUserA_${Date.now()}@example.com`;
  const userBEmail = `billUserB_${Date.now()}@example.com`;
  const password = 'Password123!';

  try {
    // 1. Register User A
    const regARes = await request(app).post('/api/v1/auth/register').send({
      name: 'User A',
      email: userAEmail,
      password,
    });
    const cookieA = (Array.isArray(regARes.headers['set-cookie'])
      ? regARes.headers['set-cookie']
      : [regARes.headers['set-cookie']]
    ).find((c) => c?.startsWith('token='));

    // 2. Register User B
    const regBRes = await request(app).post('/api/v1/auth/register').send({
      name: 'User B',
      email: userBEmail,
      password,
    });
    const cookieB = (Array.isArray(regBRes.headers['set-cookie'])
      ? regBRes.headers['set-cookie']
      : [regBRes.headers['set-cookie']]
    ).find((c) => c?.startsWith('token='));

    // 3. User A creates Office & Organization
    const officeARes = await request(app)
      .post('/api/v1/offices')
      .set('Cookie', [cookieA!])
      .send({ name: 'Office A' });
    const officeAId = officeARes.body.data._id;

    const orgARes = await request(app)
      .post('/api/v1/organizations')
      .set('Cookie', [cookieA!])
      .send({ name: 'Organization A' });
    const orgAId = orgARes.body.data._id;

    // 4. User B creates Office B
    const officeBRes = await request(app)
      .post('/api/v1/offices')
      .set('Cookie', [cookieB!])
      .send({ name: 'Office B' });
    const officeBId = officeBRes.body.data._id;

    // Test 1: SECURITY CHECK - User A tries to create a bill using User B's office (must reject 400)
    const invalidOfficeRes = await request(app)
      .post('/api/v1/bills')
      .set('Cookie', [cookieA!])
      .send({
        date: new Date().toISOString(),
        office: officeBId, // Belongs to User B!
        userName: 'Rahim Ahmed',
        description: 'Server maintenance bill',
        amount: 2500.5,
        organization: orgAId,
        status: 'Note Initiate',
      });

    console.log(`[Test 1] Cross-User Office Reference Status: ${invalidOfficeRes.status}`);
    if (invalidOfficeRes.status === 400) {
      console.log('🔒 Security Check Passed: Cannot attach another user\'s Office (400)');
    } else {
      throw new Error(`Security failed! Allowed cross-user office: ${invalidOfficeRes.status}`);
    }

    // Test 2: Valid Bill Creation
    const validBillRes = await request(app)
      .post('/api/v1/bills')
      .set('Cookie', [cookieA!])
      .send({
        date: new Date().toISOString(),
        office: officeAId,
        userName: 'Rahim Ahmed',
        description: 'Server maintenance bill',
        amount: 2500.5, // 2500.50 BDT = 250050 Paisa
        organization: orgAId,
        status: 'Note Initiate',
      });

    console.log(`[Test 2] Create Bill Status: ${validBillRes.status}`);
    if (
      validBillRes.status === 201 &&
      validBillRes.body.data.amountPaisa === 250050 &&
      validBillRes.body.data.office.name === 'Office A' &&
      validBillRes.body.data.organization.name === 'Organization A'
    ) {
      console.log('✅ Bill created with integer poisha (250050) & populated names');
    } else {
      throw new Error(`Bill creation failed: ${JSON.stringify(validBillRes.body)}`);
    }
    const billId = validBillRes.body.data._id;

    // Test 3: Create a second bill marked as 'Bill Paid' with paidAmount & paidDate
    const paidDateIso = '2026-12-01T00:00:00.000Z';
    const paidBillRes = await request(app)
      .post('/api/v1/bills')
      .set('Cookie', [cookieA!])
      .send({
        date: new Date().toISOString(),
        office: officeAId,
        userName: 'Karim Uddin',
        description: 'Office stationery bill',
        amount: 1000.0, // 100000 Paisa
        paidAmount: 750.25, // 75025 Paisa (249.75 due)
        paidDate: paidDateIso,
        organization: orgAId,
        status: 'Bill Paid',
      });
    const paidBillId = paidBillRes.body.data._id;

    if (
      paidBillRes.status !== 201 ||
      paidBillRes.body.data.paidAmountPaisa !== 75025 ||
      !paidBillRes.body.data.paidDate
    ) {
      throw new Error(
        `Paid bill fields creation failed: ${JSON.stringify(paidBillRes.body)}`
      );
    }
    console.log('✅ Bill created with paidAmountPaisa (75025) and paidDate');

    // Test 3b: Archiving non-'Bill Paid' bill must be rejected (400)
    const archiveUnpaidRes = await request(app)
      .patch(`/api/v1/bills/${billId}/archive`)
      .set('Cookie', [cookieA!]);

    if (archiveUnpaidRes.status !== 400) {
      throw new Error(
        `Expected 400 when archiving unpaid bill, got ${archiveUnpaidRes.status}`
      );
    }
    console.log('✅ Rejected archiving non-"Bill Paid" bill (400)');

    // Test 3c: Archiving 'Bill Paid' bill must succeed and hide it from default /bills list
    const archivePaidRes = await request(app)
      .patch(`/api/v1/bills/${paidBillId}/archive`)
      .set('Cookie', [cookieA!]);

    if (
      archivePaidRes.status !== 200 ||
      archivePaidRes.body.data.isArchived !== true
    ) {
      throw new Error(
        `Archiving paid bill failed: ${JSON.stringify(archivePaidRes.body)}`
      );
    }

    const activeBillsRes = await request(app)
      .get('/api/v1/bills')
      .set('Cookie', [cookieA!]);
    const archivedBillsRes = await request(app)
      .get('/api/v1/bills?archived=true')
      .set('Cookie', [cookieA!]);

    if (
      activeBillsRes.body.data.some((b: any) => b._id === paidBillId) ||
      !archivedBillsRes.body.data.some((b: any) => b._id === paidBillId)
    ) {
      throw new Error(
        'Archived bill visibility check failed (should be hidden from active bills and shown in archived bills)'
      );
    }
    console.log(
      '✅ Archived "Bill Paid" bill is hidden from active Bills and visible in Archive Bills'
    );

    // Test 3d: Verify Organization Ledger includes both active & archived bills with accurate Due calculation
    const ledgerRes = await request(app)
      .get(`/api/v1/bills/ledger?organization=${orgAId}`)
      .set('Cookie', [cookieA!]);

    const ledgerData = ledgerRes.body.data;
    if (
      ledgerRes.status !== 200 ||
      ledgerData.organization.name !== 'Organization A' ||
      ledgerData.summary.totalBills !== 2 ||
      ledgerData.summary.totalBillAmountBDT !== 3500.5 ||
      ledgerData.summary.totalPaidAmountBDT !== 750.25 ||
      ledgerData.summary.totalDueAmountBDT !== 2750.25
    ) {
      throw new Error(
        `Organization ledger check failed: ${JSON.stringify(ledgerRes.body)}`
      );
    }
    console.log(
      '✅ Organization Ledger returned accurate entries, paid amounts, dues, and totals'
    );

    // Test 3e: Unarchive restores bill back to active list
    const unarchiveRes = await request(app)
      .patch(`/api/v1/bills/${paidBillId}/unarchive`)
      .set('Cookie', [cookieA!]);
    if (
      unarchiveRes.status !== 200 ||
      unarchiveRes.body.data.isArchived !== false
    ) {
      throw new Error(
        `Unarchive failed: ${JSON.stringify(unarchiveRes.body)}`
      );
    }
    console.log('✅ Unarchive restored bill back to active list');

    // Test 4: User A creates a Todo
    await request(app)
      .post('/api/v1/todos')
      .set('Cookie', [cookieA!])
      .send({ title: 'Pay Rahim bill', status: 'Pending' });

    // Test 5: Verify Dashboard Summary
    const dashboardRes = await request(app)
      .get('/api/v1/dashboard/summary')
      .set('Cookie', [cookieA!]);

    console.log(`[Test 5] Dashboard Summary Status: ${dashboardRes.status}`);
    const summary = dashboardRes.body.data;
    console.log('Dashboard Data Summary:', {
      totalBills: summary.bills.totalBills,
      totalAmountBDT: summary.bills.totalAmountBDT,
      paidAmountBDT: summary.bills.paidAmountBDT,
      unpaidAmountBDT: summary.bills.unpaidAmountBDT,
      todosTotal: summary.todos.total,
    });

    if (
      dashboardRes.status === 200 &&
      summary.bills.totalBills === 2 &&
      summary.bills.totalAmountBDT === 3500.5 &&
      summary.bills.paidAmountBDT === 1000 &&
      summary.bills.unpaidAmountBDT === 2500.5 &&
      summary.todos.total === 1
    ) {
      console.log('✅ Dashboard financial totals match database records with precision!');
    } else {
      throw new Error(`Dashboard totals mismatch: ${JSON.stringify(summary)}`);
    }

    // Test 6: Permanent Delete Bill
    const deleteRes = await request(app)
      .delete(`/api/v1/bills/${billId}`)
      .set('Cookie', [cookieA!]);

    if (deleteRes.status === 200) {
      console.log('✅ Bill permanently deleted');
    } else {
      throw new Error('Delete bill failed');
    }

    // Clean up test data
    await User.deleteMany({ email: { $in: [userAEmail, userBEmail] } });
    await Office.deleteMany({ createdBy: { $in: [regARes.body.data._id, regBRes.body.data._id] } });
    await Organization.deleteMany({ createdBy: { $in: [regARes.body.data._id, regBRes.body.data._id] } });
    await Bill.deleteMany({ createdBy: { $in: [regARes.body.data._id, regBRes.body.data._id] } });
    await Todo.deleteMany({ createdBy: { $in: [regARes.body.data._id, regBRes.body.data._id] } });
    console.log('🧹 Cleaned up test data from Atlas');

    console.log('🎉 All Phase 07 Bill & Dashboard Tests Passed!');
  } finally {
    await disconnectDatabase();
  }
}

runBillTests().catch((err) => {
  console.error('❌ Bill test suite error:', err);
  process.exit(1);
});

