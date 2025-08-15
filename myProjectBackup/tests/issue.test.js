const request = require('supertest');
const createApp = require('../app');
const app = createApp();
const { supabase } = require('../config/supabaseClient');

describe('Issue Controller', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /issues', () => {
    it('should create an issue', async () => {
      // Mock issue creation
      supabase.from('issues').insert().mockInsertResponse([{
        id: 1,
        title: 'Test issue',
        description: 'Test description',
        repo_id: 1,
        author_id: 1
      }]);
      
      const res = await request(app)
        .post('/api/issues')
        .send({
          title: 'Test issue',
          description: 'Test description',
          repoId: 1,
          authorId: 1
        });
      
      expect(res.status).toBe(201);
      expect(res.body.issue.title).toBe('Test issue');
    });
  });

  describe('GET /issues/repo/:repoId', () => {
    it('should get issues by repository', async () => {
      // Mock issues lookup
      supabase.from('issues').select().eq().mockSelectResponse([
        { id: 1, title: 'Issue 1', repo_id: 1 },
        { id: 2, title: 'Issue 2', repo_id: 1 }
      ]);
      
      const res = await request(app)
        .get('/api/issues/repo/1');
      
      expect(res.status).toBe(200);
      expect(res.body.length).toBe(2);
    });
  });
});