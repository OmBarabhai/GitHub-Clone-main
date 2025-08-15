const request = require('supertest');
const createApp = require('../app');
const app = createApp();
const { supabase } = require('../config/supabaseClient');

describe('User Controller', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /signup', () => {
    it('should create a new user', async () => {
      // Mock database responses
      supabase.from().select().or.mockResolvedValueOnce({ data: [], error: null });
      supabase.from().insert().mockResolvedValueOnce({ 
        data: [{ id: 1, email: 'test@example.com' }], 
        error: null 
      });
      
      const res = await request(app)
        .post('/api/users/signup')
        .send({
          email: 'test@example.com',
          username: 'testuser',
          password: 'password123'
        });
      
      expect(res.status).toBe(201);
      expect(res.body.message).toBe('User created successfully');
    });

    it('should reject duplicate email', async () => {
      // Mock existing user found
      supabase.from().select().or.mockResolvedValueOnce({ 
        data: [{ id: 1 }], 
        error: null 
      });
      
      const res = await request(app)
        .post('/api/users/signup')
        .send({
          email: 'test@example.com',
          username: 'testuser',
          password: 'password123'
        });
      
      expect(res.status).toBe(400);
      expect(res.body.error).toContain('already exists');
    });
  });

  describe('POST /login', () => {
    it('should login with valid credentials', async () => {
      // Mock user found
      supabase.from().select().eq.mockResolvedValueOnce({ 
        data: [{ 
          id: 1, 
          email: 'test@example.com',
          password: 'hashed_password123' 
        }], 
        error: null 
      });
      
      const res = await request(app)
        .post('/api/users/login')
        .send({
          email: 'test@example.com',
          password: 'password123'
        });
      
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('accessToken');
    });
  });
});