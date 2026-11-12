import request from 'supertest';
import app from '../app.js';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { User } from '../modules/user/user.model.js';
import { Organization } from '../modules/organization/organization.model.js';
import mongoose from 'mongoose';

async function runOrganizationTests() {
  console.log('--- Running Phase 06 Organization Backend Tests with Atlas ---');
  await connectDatabase();

  const userAEmail = `userOrgA_${Date.now()}@example.com`;
  const userBEmail = `userOrgB_${Date.now()}@example.com`;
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

    // 3. User A creates Organization "Acme Corp"
    const createRes = await request(app)
      .post('/api/v1/organizations')
      .set('Cookie', [cookieA!])
      .send({ name: 'Acme Corp' });

    console.log(`[Test 1] User A Create Organization Status: ${createRes.status}`);
    if (createRes.status !== 201 || !createRes.body.data._id) {
      throw new Error(`Organization creation failed: ${JSON.stringify(createRes.body)}`);
    }
    const orgId = createRes.body.data._id;
    console.log(`✅ Organization created with ID: ${orgId}`);

    // 4. Duplicate Check: User A tries to create "  acme corp  " (should reject 409)
    const dupRes = await request(app)
      .post('/api/v1/organizations')
      .set('Cookie', [cookieA!])
      .send({ name: '  acme corp  ' });

    console.log(`[Test 2] Case-insensitive Duplicate Status: ${dupRes.status}`);
    if (dupRes.status === 409) {
      console.log('✅ Case-insensitive duplicate correctly rejected with 409 Conflict');
    } else {
      throw new Error(`Duplicate test failed: expected 409, got ${dupRes.status}`);
    }

    // 5. Cross-user Check: User B CAN create "Acme Corp" (private options)
    const userBOrgRes = await request(app)
      .post('/api/v1/organizations')
      .set('Cookie', [cookieB!])
      .send({ name: 'Acme Corp' });

    console.log(`[Test 3] User B Create Same Organization Name Status: ${userBOrgRes.status}`);
    if (userBOrgRes.status === 201) {
      console.log('✅ User B allowed to create own "Acme Corp" without conflict');
    } else {
      throw new Error(`User B creation failed: ${JSON.stringify(userBOrgRes.body)}`);
    }

    // 6. User A renames Organization to "Acme Global"
    const renameRes = await request(app)
      .patch(`/api/v1/organizations/${orgId}`)
      .set('Cookie', [cookieA!])
      .send({ name: 'Acme Global' });

    if (renameRes.status === 200 && renameRes.body.data.name === 'Acme Global') {
      console.log('✅ User A renamed organization to "Acme Global"');
    } else {
      throw new Error('Rename organization failed');
    }

    // 7. Test Bill reference protection
    await mongoose.connection.collection('bills').insertOne({
      createdBy: new mongoose.Types.ObjectId(regARes.body.data._id),
      organization: new mongoose.Types.ObjectId(orgId),
      amountPaisa: 75000,
      createdAt: new Date(),
    });

    const protectedDeleteRes = await request(app)
      .delete(`/api/v1/organizations/${orgId}`)
      .set('Cookie', [cookieA!]);

    console.log(`[Test 4] Delete Referenced Organization Status: ${protectedDeleteRes.status}`);
    if (protectedDeleteRes.status === 400 && protectedDeleteRes.body.message.includes('referenced')) {
      console.log('🛡️ Deletion protection passed: cannot delete organization referenced by bills');
    } else {
      throw new Error(`Deletion protection failed: ${JSON.stringify(protectedDeleteRes.body)}`);
    }

    // Remove simulated bill and delete organization
    await mongoose.connection.collection('bills').deleteMany({ organization: new mongoose.Types.ObjectId(orgId) });

    const finalDeleteRes = await request(app)
      .delete(`/api/v1/organizations/${orgId}`)
      .set('Cookie', [cookieA!]);

    if (finalDeleteRes.status === 200) {
      console.log('✅ Organization deleted successfully when not referenced by any bills');
    } else {
      throw new Error('Final delete failed');
    }

    // Clean up test data
    await User.deleteMany({ email: { $in: [userAEmail, userBEmail] } });
    await Organization.deleteMany({ createdBy: { $in: [regARes.body.data._id, regBRes.body.data._id] } });
    console.log('🧹 Cleaned up test organizations and users from Atlas');

    console.log('🎉 All Phase 06 Organization Tests Passed!');
  } finally {
    await disconnectDatabase();
  }
}

runOrganizationTests().catch((err) => {
  console.error('❌ Organization test suite error:', err);
  process.exit(1);
});

