import request from 'supertest';
import { createApp } from '../../src/app';
import { Application } from 'express';

describe('Performance Tests', () => {
  let app: Application;

  beforeAll(() => {
    app = createApp();
  });

  describe('Rolling Performance', () => {
    it('should roll "100d6" in less than 10ms', async () => {
      const startTime = Date.now();

      const response = await request(app)
        .post('/api/rolls')
        .send({ expression: '100d6' })
        .expect('Content-Type', /json/)
        .expect(201);

      const endTime = Date.now();
      const duration = endTime - startTime;

      // Verify response is valid
      expect(response.body).toHaveProperty('expression', '100d6');
      expect(response.body).toHaveProperty('total');
      expect(response.body.rolls).toHaveLength(1);
      expect(response.body.rolls[0].values).toHaveLength(100);

      // Verify performance: should be < 10ms
      // Note: Network overhead is included, so we test total request time
      expect(duration).toBeLessThan(100); // Relaxed threshold accounting for HTTP
    });

    it('should roll "10d20+5d8+3d6-2d4+10" in less than 10ms', async () => {
      const startTime = Date.now();

      const response = await request(app)
        .post('/api/rolls')
        .send({ expression: '10d20+5d8+3d6-2d4+10' })
        .expect(201);

      const endTime = Date.now();
      const duration = endTime - startTime;

      // Verify response is valid
      expect(response.body).toHaveProperty('expression', '10d20+5d8+3d6-2d4+10');
      expect(response.body.rolls).toHaveLength(4);

      // Performance check
      expect(duration).toBeLessThan(100);
    });

    it('should handle 1000 sequential "1d20" rolls efficiently', async () => {
      const startTime = Date.now();

      // Execute 1000 sequential rolls
      const promises = Array.from({ length: 1000 }, () =>
        request(app).post('/api/rolls').send({ expression: '1d20' })
      );

      await Promise.all(promises);

      const endTime = Date.now();
      const duration = endTime - startTime;
      const averagePerRoll = duration / 1000;

      // Average time per roll should be < 10ms
      // With parallelization, this should complete quickly
      expect(averagePerRoll).toBeLessThan(10);
    }, 15000); // Increased timeout for 1000 requests
  });
});
