import request from 'supertest';
import app from '../app.js';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { User } from '../modules/user/user.model.js';
import { Todo } from '../modules/todo/todo.model.js';

async function runTodoTests() {
  console.log('--- Running Phase 04 Todo Backend Tests with Atlas ---');
  await connectDatabase();

  const userAEmail = `userA_${Date.now()}@example.com`;
  const userBEmail = `userB_${Date.now()}@example.com`;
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

    // 3. User A creates a Todo
    const createRes = await request(app)
      .post('/api/v1/todos')
      .set('Cookie', [cookieA!])
      .send({
        title: 'User A Secret Task',
        description: 'Only user A should see this',
        status: 'Pending',
      });

    console.log(`[Test 1] User A Create Todo Status: ${createRes.status}`);
    if (createRes.status !== 201 || !createRes.body.data._id) {
      throw new Error(`Failed to create todo: ${JSON.stringify(createRes.body)}`);
    }
    const todoId = createRes.body.data._id;
    console.log(`✅ Todo created with ID: ${todoId}`);

    // 4. User A gets their todos
    const listRes = await request(app)
      .get('/api/v1/todos')
      .set('Cookie', [cookieA!]);

    if (listRes.status === 200 && listRes.body.data.length === 1) {
      console.log('✅ User A lists their own todo successfully');
    } else {
      throw new Error('User A failed to list their todo');
    }

    // 5. SECURITY CHECK: User B tries to get User A's todo by ID (Must be 404)
    const crossGetRes = await request(app)
      .get(`/api/v1/todos/${todoId}`)
      .set('Cookie', [cookieB!]);

    console.log(`[Test 2] Cross-User Access GET /todos/:id Status: ${crossGetRes.status}`);
    if (crossGetRes.status === 404) {
      console.log('🔒 Data Isolation Passed: User B cannot view User A todo (404)');
    } else {
      throw new Error(`Data isolation breached! User B got: ${crossGetRes.status}`);
    }

    // 6. SECURITY CHECK: User B tries to update User A's todo status (Must be 404)
    const crossUpdateRes = await request(app)
      .patch(`/api/v1/todos/${todoId}/status`)
      .set('Cookie', [cookieB!])
      .send({ status: 'Done' });

    if (crossUpdateRes.status === 404) {
      console.log('🔒 Data Isolation Passed: User B cannot update User A todo (404)');
    } else {
      throw new Error(`Data isolation breached! User B updated todo: ${crossUpdateRes.status}`);
    }

    // 7. User A updates todo status
    const updateStatusRes = await request(app)
      .patch(`/api/v1/todos/${todoId}/status`)
      .set('Cookie', [cookieA!])
      .send({ status: 'Ongoing' });

    if (updateStatusRes.status === 200 && updateStatusRes.body.data.status === 'Ongoing') {
      console.log('✅ User A updated status to Ongoing');
    } else {
      throw new Error('User A status update failed');
    }

    // 8. User A updates title and description
    const updateRes = await request(app)
      .patch(`/api/v1/todos/${todoId}`)
      .set('Cookie', [cookieA!])
      .send({ title: 'User A Updated Task' });

    if (updateRes.status === 200 && updateRes.body.data.title === 'User A Updated Task') {
      console.log('✅ User A updated title successfully');
    } else {
      throw new Error('User A title update failed');
    }

    // 9. User A deletes their todo
    const deleteRes = await request(app)
      .delete(`/api/v1/todos/${todoId}`)
      .set('Cookie', [cookieA!]);

    if (deleteRes.status === 200) {
      console.log('✅ User A deleted todo successfully');
    } else {
      throw new Error('User A delete todo failed');
    }

    // Clean up test data
    await User.deleteMany({ email: { $in: [userAEmail, userBEmail] } });
    await Todo.deleteMany({ createdBy: { $in: [regARes.body.data._id, regBRes.body.data._id] } });
    console.log('🧹 Cleaned up test users and todos from Atlas');

    console.log('🎉 All Phase 04 Todo Tests Passed!');
  } finally {
    await disconnectDatabase();
  }
}

runTodoTests().catch((err) => {
  console.error('❌ Todo test suite error:', err);
  process.exit(1);
});

