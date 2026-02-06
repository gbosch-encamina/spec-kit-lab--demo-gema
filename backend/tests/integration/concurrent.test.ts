import request from 'supertest';
import { createApp } from '../../src/app';
import { Application } from 'express';

describe('Concurrent Requests Tests', () => {
  let app: Application;

  beforeAll(() => {
    app = createApp();
  });

  describe('Concurrent Roll Requests', () => {
    it('should handle 100 concurrent "2d6" requests safely', async () => {
      // Create 100 concurrent requests
      const requests = Array.from({ length: 100 }, () =>
        request(app).post('/api/rolls').send({ expression: '2d6' })
      );

      // Execute all concurrently
      const responses = await Promise.all(requests);

      // Verify all succeeded
      responses.forEach((response) => {
        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('expression', '2d6');
        expect(response.body).toHaveProperty('total');
        expect(response.body.total).toBeGreaterThanOrEqual(2);
        expect(response.body.total).toBeLessThanOrEqual(12);
      });

      // Verify statistical properties: all responses should be unique
      // (statistical probability of duplicate results is low)
      const totals = responses.map((r) => r.body.total);
      const uniqueTotals = new Set(totals);

      // With 100 rolls of 2d6 (range 2-12), we expect high diversity
      expect(uniqueTotals.size).toBeGreaterThan(5);
    });

    it('should handle concurrent requests with different expressions', async () => {
      const expressions = ['1d20', '2d6+3', '4d8-2', '1d100', '3d6+1d4+5'];

      // Create 20 requests per expression (100 total)
      const requests = expressions.flatMap((expression) =>
        Array.from({ length: 20 }, () => request(app).post('/api/rolls').send({ expression }))
      );

      // Execute all concurrently
      const responses = await Promise.all(requests);

      // Verify all succeeded
      expect(responses).toHaveLength(100);
      responses.forEach((response) => {
        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('expression');
        expect(response.body).toHaveProperty('total');
      });

      // Verify correct expressions were echoed back
      const expressionCounts = responses.reduce((acc: any, r) => {
        const expr = r.body.expression;
        acc[expr] = (acc[expr] || 0) + 1;
        return acc;
      }, {});

      expressions.forEach((expr) => {
        expect(expressionCounts[expr]).toBe(20);
      });
    });

    it('should handle concurrent advantage/disadvantage rolls safely', async () => {
      const modes = ['advantage', 'disadvantage', 'normal'];

      // Create 30 requests per mode (90 total)
      const requests = modes.flatMap((mode) =>
        Array.from({ length: 30 }, () =>
          request(app).post('/api/rolls').send({ expression: '1d20', mode })
        )
      );

      // Execute all concurrently
      const responses = await Promise.all(requests);

      // Verify all succeeded
      expect(responses).toHaveLength(90);
      responses.forEach((response) => {
        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('expression', '1d20');
        expect(response.body).toHaveProperty('total');
      });

      // Verify advantage/disadvantage details
      const advantageResponses = responses.filter(
        (r) => r.body.advantageDetails?.selected === 'higher'
      );
      const disadvantageResponses = responses.filter(
        (r) => r.body.advantageDetails?.selected === 'lower'
      );
      const normalResponses = responses.filter((r) => !r.body.advantageDetails);

      expect(advantageResponses.length).toBe(30);
      expect(disadvantageResponses.length).toBe(30);
      expect(normalResponses.length).toBe(30);
    });
  });
});
