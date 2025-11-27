const request = require('supertest');
const mysql = require('mysql2/promise');
const redis = require('redis');

// Mock des dépendances
jest.mock('mysql2/promise');
jest.mock('redis');

const app = require('../app');

describe('API Users', () => {
  beforeEach(() => {
    // Reset des mocks
    jest.clearAllMocks();
  });

  describe('GET /health', () => {
    it('should return health status', async () => {
      const res = await request(app)
        .get('/health')
        .expect(200);
      
      expect(res.body).toHaveProperty('status');
      expect(res.body).toHaveProperty('services');
      expect(res.body).toHaveProperty('timestamp');
    });
  });

  describe('GET /users', () => {
    it('should return array of users', async () => {
      const mockUsers = [
        { id: 1, name: 'Test User', email: 'test@example.com' }
      ];

      // Mock de la base de données
      mysql.createPool.mockReturnValue({
        execute: jest.fn().mockResolvedValue([mockUsers])
      });

      const res = await request(app)
        .get('/users')
        .expect(200);
      
      expect(Array.isArray(res.body)).toBe(true);
    });
  });

  describe('POST /users', () => {
    it('should create a new user with valid data', async () => {
      const userData = {
        name: 'John Doe',
        email: 'john@example.com'
      };

      const mockResult = { insertId: 1 };
      const mockUser = { id: 1, ...userData };

      mysql.createPool.mockReturnValue({
        execute: jest.fn()
          .mockResolvedValueOnce([mockResult]) // INSERT
          .mockResolvedValueOnce([[mockUser]]) // SELECT
      });

      const res = await request(app)
        .post('/users')
        .send(userData)
        .expect(201);
      
      expect(res.body).toHaveProperty('id');
      expect(res.body.name).toBe(userData.name);
      expect(res.body.email).toBe(userData.email);
    });

    it('should return 400 with invalid data', async () => {
      const invalidData = {
        name: '',
        email: 'invalid-email'
      };

      const res = await request(app)
        .post('/users')
        .send(invalidData)
        .expect(400);
      
      expect(res.body).toHaveProperty('error');
    });
  });

  describe('PUT /users/:id', () => {
    it('should update user with valid data', async () => {
      const userData = {
        name: 'Jane Doe',
        email: 'jane@example.com'
      };

      const mockResult = { affectedRows: 1 };

      mysql.createPool.mockReturnValue({
        execute: jest.fn().mockResolvedValue([mockResult])
      });

      const res = await request(app)
        .put('/users/1')
        .send(userData)
        .expect(200);
      
      expect(res.body).toHaveProperty('message');
      expect(res.body.message).toContain('modifié');
    });
  });

  describe('DELETE /users/:id', () => {
    it('should delete user', async () => {
      const mockResult = { affectedRows: 1 };

      mysql.createPool.mockReturnValue({
        execute: jest.fn().mockResolvedValue([mockResult])
      });

      const res = await request(app)
        .delete('/users/1')
        .expect(200);
      
      expect(res.body).toHaveProperty('message');
      expect(res.body.message).toContain('supprimé');
    });

    it('should return 404 for non-existent user', async () => {
      const mockResult = { affectedRows: 0 };

      mysql.createPool.mockReturnValue({
        execute: jest.fn().mockResolvedValue([mockResult])
      });

      const res = await request(app)
        .delete('/users/999')
        .expect(404);
      
      expect(res.body).toHaveProperty('error');
    });
  });
});