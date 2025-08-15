const request = require('supertest');
const createApp = require('../app');
const app = createApp();
const { supabase } = require('../config/supabaseClient');

describe('Log Controller', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /logs', () => {
    it('should get commit logs', async () => {
      // Mock logs lookup
      supabase.from('commits').select().eq().mockSelectResponse([
        { id: 1, message: 'Commit 1', repo_id: 1 },
        { id: 2, message: 'Commit 2', repo_id: 1 }
      ]);
      
      const res = await request(app)
        .get('/api/logs?repoId=1');
      
      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(2);
    });
  });
});