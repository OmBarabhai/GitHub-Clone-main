const request = require('supertest');
const createApp = require('../app');
const app = createApp();
const { supabase } = require('../config/supabaseClient');

describe('Repository Controller', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /repos', () => {
    it('should create a repository', async () => {
      // Mock repository creation
      supabase.from().insert.mockResolvedValueOnce({
        data: [{
          id: 1,
          name: 'test-repo',
          owner_id: 1
        }], 
        error: null
      });
      
      const res = await request(app)
        .post('/api/repos')
        .send({
          name: 'test-repo',
          ownerId: 1
        });
      
      expect(res.status).toBe(201);
      expect(res.body.repo.name).toBe('test-repo');
    });
  });

  describe('GET /repos/:id', () => {
    it('should get repository details', async () => {
      // Mock repository lookup
      supabase.from().select().eq.mockResolvedValueOnce({
        data: [{
          id: 1,
          name: 'test-repo',
          owner_id: 1
        }], 
        error: null
      });
      
      const res = await request(app)
        .get('/api/repos/1');
      
      expect(res.status).toBe(200);
      expect(res.body.name).toBe('test-repo');
    });
  });
});