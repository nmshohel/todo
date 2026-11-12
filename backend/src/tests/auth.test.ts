import request from 'supertest';
import app from '../app.js';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { User } from '../modules/user/user.model.js';

async function runAuthTests() {
  console.log('--- Running Phase 03 Authentication Tests with Atlas ---');

  // 1. Connect to Database
  await connectDatabase();

  const testEmail = `test_${Date.now()}@example.com`;
  const testPassword = 'Password123!';
  const testName = 'Test User';

  try {
    // Test 1: User Registration
    const registerRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: testName,
        email: testEmail,
        password: testPassword,
      });

    console.log(`[Test 1] Register Status: ${registerRes.status}`);
    if (
      registerRes.status === 201 &&
      registerRes.body.success === true &&
      registerRes.body.data.email === testEmail &&
      !registerRes.body.data.passwordHash
    ) {
      console.log('✅ User registration passed (passwordHash omitted)');
    } else {
      throw new Error(`Registration failed: ${JSON.stringify(registerRes.body)}`);
    }

    // Extract auth cookie from header
    const rawCookies = registerRes.headers['set-cookie'];
    const cookies: string[] = Array.isArray(rawCookies) ? rawCookies : [rawCookies].filter(Boolean) as string[];
    if (!cookies.some((c: string) => c.includes('token='))) {
      throw new Error('Auth token cookie not found in register response');
    }
    const tokenCookie = cookies.find((c: string) => c.startsWith('token='));
    console.log('✅ HTTP-Only auth cookie received');

    // Test 2: Reject Duplicate Email Registration
    const duplicateRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Another User',
        email: testEmail,
        password: testPassword,
      });

    console.log(`[Test 2] Duplicate Register Status: ${duplicateRes.status}`);
    if (duplicateRes.status === 409 && duplicateRes.body.success === false) {
      console.log('✅ Duplicate registration correctly rejected with 409 Conflict');
    } else {
      throw new Error(`Duplicate test failed: expected 409, got ${duplicateRes.status}`);
    }

    // Test 3: Reject Invalid Login
    const invalidLoginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: testEmail,
        password: 'WrongPassword!',
      });

    console.log(`[Test 3] Invalid Login Status: ${invalidLoginRes.status}`);
    if (invalidLoginRes.status === 401 && invalidLoginRes.body.success === false) {
      console.log('✅ Invalid password correctly rejected with 401 Unauthorized');
    } else {
      throw new Error(`Invalid login test failed: expected 401, got ${invalidLoginRes.status}`);
    }

    // Test 4: Successful Login
    const validLoginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: testEmail,
        password: testPassword,
      });

    console.log(`[Test 4] Valid Login Status: ${validLoginRes.status}`);
    if (validLoginRes.status === 200 && validLoginRes.body.success === true) {
      console.log('✅ Valid login passed with 200 OK');
    } else {
      throw new Error(`Valid login failed: ${JSON.stringify(validLoginRes.body)}`);
    }

    // Test 5: Unauthenticated access to /auth/me
    const unauthRes = await request(app).get('/api/v1/auth/me');
    console.log(`[Test 5] Unauthenticated /auth/me Status: ${unauthRes.status}`);
    if (unauthRes.status === 401) {
      console.log('✅ Unauthenticated access correctly blocked with 401 Unauthorized');
    } else {
      throw new Error(`Unauthenticated test failed: expected 401, got ${unauthRes.status}`);
    }

    // Test 6: Authenticated access to /auth/me with Cookie
    const authMeRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Cookie', [tokenCookie!]);

    console.log(`[Test 6] Authenticated /auth/me Status: ${authMeRes.status}`);
    if (
      authMeRes.status === 200 &&
      authMeRes.body.success === true &&
      authMeRes.body.data.email === testEmail
    ) {
      console.log('✅ Authenticated /auth/me retrieved user profile successfully');
    } else {
      throw new Error(`Auth me test failed: ${JSON.stringify(authMeRes.body)}`);
    }

    // Test 7: Logout
    const logoutRes = await request(app).post('/api/v1/auth/logout');
    console.log(`[Test 7] Logout Status: ${logoutRes.status}`);
    if (logoutRes.status === 200 && logoutRes.body.success === true) {
      console.log('✅ Logout succeeded with 200 OK');
    } else {
      throw new Error(`Logout failed: ${JSON.stringify(logoutRes.body)}`);
    }

    // Clean up test user
    await User.deleteOne({ email: testEmail });
    console.log('🧹 Cleaned up test user from MongoDB Atlas');

    console.log('🎉 All Phase 03 Authentication Tests Passed!');
  } finally {
    await disconnectDatabase();
  }
}

runAuthTests().catch((err) => {
  console.error('❌ Auth test suite error:', err);
  process.exit(1);
});
