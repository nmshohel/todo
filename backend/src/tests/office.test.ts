import request from 'supertest';
import app from '../app.js';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { User } from '../modules/user/user.model.js';
import { Office } from '../modules/office/office.model.js';
import mongoose from 'mongoose';

async function runOfficeTests() {
  console.log('--- Running Phase 05 Office Backend Tests with Atlas ---');
  await connectDatabase();

  const userAEmail = `userOfficeA_${Date.now()}@example.com`;
  const userBEmail = `userOfficeB_${Date.now()}@example.com`;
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

    // 3. User A creates Office "Head Office"
    const createRes = await request(app)
      .post('/api/v1/offices')
      .set('Cookie', [cookieA!])
      .send({ name: 'Head Office' });

    console.log(`[Test 1] User A Create Office Status: ${createRes.status}`);
    if (createRes.status !== 201 || !createRes.body.data._id) {
      throw new Error(`Office creation failed: ${JSON.stringify(createRes.body)}`);
    }
    const officeId = createRes.body.data._id;
    console.log(`✅ Office created with ID: ${officeId}`);

    // 4. Duplicate Check: User A tries to create "  head office  " (should reject 409)
    const dupRes = await request(app)
      .post('/api/v1/offices')
      .set('Cookie', [cookieA!])
      .send({ name: '  head office  ' });

    console.log(`[Test 2] Case-insensitive Duplicate Status: ${dupRes.status}`);
    if (dupRes.status === 409) {
      console.log('✅ Case-insensitive duplicate correctly rejected with 409 Conflict');
    } else {
      throw new Error(`Duplicate test failed: expected 409, got ${dupRes.status}`);
    }

    // 5. Cross-user Check: User B CAN create "Head Office" (private options)
    const userBOfficeRes = await request(app)
      .post('/api/v1/offices')
      .set('Cookie', [cookieB!])
      .send({ name: 'Head Office' });

    console.log(`[Test 3] User B Create Same Office Name Status: ${userBOfficeRes.status}`);
    if (userBOfficeRes.status === 201) {
      console.log('✅ User B allowed to create own "Head Office" without conflict');
    } else {
      throw new Error(`User B creation failed: ${JSON.stringify(userBOfficeRes.body)}`);
    }

    // 6. User A renames Office to "Corporate HQ"
    const renameRes = await request(app)
      .patch(`/api/v1/offices/${officeId}`)
      .set('Cookie', [cookieA!])
      .send({ name: 'Corporate HQ' });

    if (renameRes.status === 200 && renameRes.body.data.name === 'Corporate HQ') {
      console.log('✅ User A renamed office to "Corporate HQ"');
    } else {
      throw new Error('Rename office failed');
    }

    // 7. Test Bill reference protection
    // Simulate a bill referencing this office in MongoDB collection
    await mongoose.connection.collection('bills').insertOne({
      createdBy: new mongoose.Types.ObjectId(regARes.body.data._id),
      office: new mongoose.Types.ObjectId(officeId),
      amountPaisa: 50000,
      createdAt: new Date(),
    });

    const protectedDeleteRes = await request(app)
      .delete(`/api/v1/offices/${officeId}`)
      .set('Cookie', [cookieA!]);

    console.log(`[Test 4] Delete Referenced Office Status: ${protectedDeleteRes.status}`);
    if (protectedDeleteRes.status === 400 && protectedDeleteRes.body.message.includes('referenced')) {
      console.log('🛡️ Deletion protection passed: cannot delete office referenced by bills');
    } else {
      throw new Error(`Deletion protection failed: ${JSON.stringify(protectedDeleteRes.body)}`);
    }

    // Remove simulated bill and delete office
    await mongoose.connection.collection('bills').deleteMany({ office: new mongoose.Types.ObjectId(officeId) });

    const finalDeleteRes = await request(app)
      .delete(`/api/v1/offices/${officeId}`)
      .set('Cookie', [cookieA!]);

    if (finalDeleteRes.status === 200) {
      console.log('✅ Office deleted successfully when not referenced by any bills');
    } else {
      throw new Error('Final delete failed');
    }

    // Clean up test data
    await User.deleteMany({ email: { $in: [userAEmail, userBEmail] } });
    await Office.deleteMany({ createdBy: { $in: [regARes.body.data._id, regBRes.body.data._id] } });
    console.log('🧹 Cleaned up test offices and users from Atlas');

    console.log('🎉 All Phase 05 Office Tests Passed!');
  } finally {
    await disconnectDatabase();
  }
}

runOfficeTests().catch((err) => {
  console.error('❌ Office test suite error:', err);
  process.exit(1);
});

