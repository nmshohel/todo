import request from 'supertest';
import app from '../app.js';

async function runTests() {
  console.log('--- Testing Phase 02 Foundation & Middleware Pipeline ---');

  // Test 1: Health Check Endpoint
  const healthRes = await request(app).get('/api/v1/health');
  console.log(`[Test 1] GET /api/v1/health status: ${healthRes.status}`);
  if (healthRes.status === 200 && healthRes.body.success === true) {
    console.log('✅ Health check response structure passed:', healthRes.body);
  } else {
    console.error('❌ Health check failed');
    process.exit(1);
  }

  // Test 2: 404 Not Found Middleware
  const notFoundRes = await request(app).get('/api/v1/non-existent-route');
  console.log(`[Test 2] GET /api/v1/non-existent-route status: ${notFoundRes.status}`);
  if (notFoundRes.status === 404 && notFoundRes.body.success === false) {
    console.log('✅ 404 Not Found middleware passed:', notFoundRes.body);
  } else {
    console.error('❌ 404 handler failed');
    process.exit(1);
  }

  console.log('🎉 All Phase 02 pipeline tests passed successfully!');
  process.exit(0);
}

runTests().catch((err) => {
  console.error('Test execution error:', err);
  process.exit(1);
});

