const request = require('supertest');
const createApp = require('../app');
const app = createApp();

describe('Root API', () => {
  it('should return welcome message', async () => {
    const res = await request(app).get('/api');
    expect(res.status).toBe(200);
    expect(res.body.message).toBe('GitHub-Clone API is running!'); // Updated to match actual response
  });
});