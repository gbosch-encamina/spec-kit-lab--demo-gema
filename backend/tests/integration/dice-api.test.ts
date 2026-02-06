import request from 'supertest';
import { createApp } from '../../src/app';
import { Application } from 'express';

describe('Dice API - User Story 1 Integration Tests', () => {
  let app: Application;

  beforeAll(() => {
    app = createApp();
  });

  describe('POST /api/rolls', () => {
    it('should roll "2d6" and return valid result', async () => {
      const response = await request(app)
        .post('/api/rolls')
        .send({ expression: '2d6' })
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body).toHaveProperty('expression', '2d6');
      expect(response.body).toHaveProperty('total');
      expect(response.body).toHaveProperty('rolls');
      expect(response.body).toHaveProperty('modifiers');

      // Validate total is in valid range [2-12]
      expect(response.body.total).toBeGreaterThanOrEqual(2);
      expect(response.body.total).toBeLessThanOrEqual(12);

      // Validate rolls structure
      expect(response.body.rolls).toHaveLength(1);
      expect(response.body.rolls[0].diceType).toBe('2d6');
      expect(response.body.rolls[0].values).toHaveLength(2);
      expect(response.body.rolls[0].total).toBe(response.body.total);
    });

    it('should roll "1d20+5" and apply modifier correctly', async () => {
      const response = await request(app)
        .post('/api/rolls')
        .send({ expression: '1d20+5' })
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body).toHaveProperty('expression', '1d20+5');

      // Validate total is in valid range [6-25] (1d20 + 5)
      expect(response.body.total).toBeGreaterThanOrEqual(6);
      expect(response.body.total).toBeLessThanOrEqual(25);

      // Validate modifier
      expect(response.body.modifiers).toHaveLength(1);
      expect(response.body.modifiers[0]).toEqual({ operator: '+', value: 5 });

      // Validate rolls structure
      expect(response.body.rolls).toHaveLength(1);
      expect(response.body.rolls[0].diceType).toBe('1d20');
      expect(response.body.rolls[0].values).toHaveLength(1);
    });

    it('should reject "2d" with 400 error', async () => {
      const response = await request(app)
        .post('/api/rolls')
        .send({ expression: '2d' })
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body).toHaveProperty('message');
      expect(response.body.error).toBe('ValidationError');
    });

    it('should reject empty expression with 400 error', async () => {
      const response = await request(app)
        .post('/api/rolls')
        .send({ expression: '' })
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toBe('ValidationError');
    });

    it('should reject missing expression field with 400 error', async () => {
      const response = await request(app)
        .post('/api/rolls')
        .send({})
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toBe('ValidationError');
    });

    it('should handle "3d8-2" with negative modifier', async () => {
      const response = await request(app)
        .post('/api/rolls')
        .send({ expression: '3d8-2' })
        .expect('Content-Type', /json/)
        .expect(201);

      // Validate total is in valid range [1-22] (3d8 - 2)
      expect(response.body.total).toBeGreaterThanOrEqual(1);
      expect(response.body.total).toBeLessThanOrEqual(22);

      // Validate modifier
      expect(response.body.modifiers).toHaveLength(1);
      expect(response.body.modifiers[0]).toEqual({ operator: '-', value: 2 });
    });

    it('should handle boundary case "1d1"', async () => {
      const response = await request(app)
        .post('/api/rolls')
        .send({ expression: '1d1' })
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body.total).toBe(1);
      expect(response.body.rolls[0].values).toEqual([1]);
    });
  });
});

describe('Dice API - User Story 2 Integration Tests', () => {
  let app: Application;

  beforeAll(() => {
    app = createApp();
  });

  describe('POST /api/rolls - Complex Expressions', () => {
    it('should roll "2d6+1d4+3" and return correct structure', async () => {
      const response = await request(app)
        .post('/api/rolls')
        .send({ expression: '2d6+1d4+3' })
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body).toHaveProperty('expression', '2d6+1d4+3');
      expect(response.body).toHaveProperty('total');
      expect(response.body).toHaveProperty('rolls');
      expect(response.body).toHaveProperty('modifiers');

      // Should have 2 dice groups
      expect(response.body.rolls).toHaveLength(2);
      expect(response.body.rolls[0].diceType).toBe('2d6');
      expect(response.body.rolls[0].values).toHaveLength(2);
      expect(response.body.rolls[1].diceType).toBe('1d4');
      expect(response.body.rolls[1].values).toHaveLength(1);

      // Should have 1 numeric modifier
      expect(response.body.modifiers).toHaveLength(1);
      expect(response.body.modifiers[0]).toEqual({ operator: '+', value: 3 });

      // Validate total is in valid range: min = 2+1+3=6, max = 12+4+3=19
      expect(response.body.total).toBeGreaterThanOrEqual(6);
      expect(response.body.total).toBeLessThanOrEqual(19);

      // Verify total calculation: sum of all roll totals + modifiers
      const rollsTotal = response.body.rolls.reduce(
        (sum: number, roll: any) => sum + roll.total,
        0
      );
      const expectedTotal = rollsTotal + 3;
      expect(response.body.total).toBe(expectedTotal);
    });

    it('should roll "1d20+2d6-1d4+5" with mixed operations', async () => {
      const response = await request(app)
        .post('/api/rolls')
        .send({ expression: '1d20+2d6-1d4+5' })
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body).toHaveProperty('expression', '1d20+2d6-1d4+5');

      // Should have 3 dice groups
      expect(response.body.rolls).toHaveLength(3);
      expect(response.body.rolls[0].diceType).toBe('1d20');
      expect(response.body.rolls[1].diceType).toBe('2d6');
      expect(response.body.rolls[2].diceType).toBe('1d4');

      // Should have 1 numeric modifier (+5 at the end)
      expect(response.body.modifiers).toHaveLength(1);
      expect(response.body.modifiers[0]).toEqual({ operator: '+', value: 5 });

      // Validate total is in valid range: min = 1+2+1+5=9, max = 20+12+4+5=41
      expect(response.body.total).toBeGreaterThanOrEqual(9);
      expect(response.body.total).toBeLessThanOrEqual(41);

      // Verify total calculation
      const rollsTotal = response.body.rolls.reduce(
        (sum: number, roll: any) => sum + roll.total,
        0
      );
      const expectedTotal = rollsTotal + 5;
      expect(response.body.total).toBe(expectedTotal);
    });

    it('should handle "3d6+5-2" with multiple modifiers', async () => {
      const response = await request(app)
        .post('/api/rolls')
        .send({ expression: '3d6+5-2' })
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body).toHaveProperty('expression', '3d6+5-2');

      // Should have 1 dice group
      expect(response.body.rolls).toHaveLength(1);
      expect(response.body.rolls[0].diceType).toBe('3d6');

      // Should have 2 numeric modifiers
      expect(response.body.modifiers).toHaveLength(2);
      expect(response.body.modifiers[0]).toEqual({ operator: '+', value: 5 });
      expect(response.body.modifiers[1]).toEqual({ operator: '-', value: 2 });

      // Validate total is in valid range: min = 3+5-2=6, max = 18+5-2=21
      expect(response.body.total).toBeGreaterThanOrEqual(6);
      expect(response.body.total).toBeLessThanOrEqual(21);

      // Verify total calculation: 3d6 + 5 - 2
      const rollsTotal = response.body.rolls[0].total;
      const expectedTotal = rollsTotal + 5 - 2;
      expect(response.body.total).toBe(expectedTotal);
    });

    it('should handle whitespace in expressions "2d6 + 1d4 + 3"', async () => {
      const response = await request(app)
        .post('/api/rolls')
        .send({ expression: '2d6 + 1d4 + 3' })
        .expect('Content-Type', /json/)
        .expect(201);

      // Expression should be normalized without spaces
      expect(response.body.expression).toBe('2d6+1d4+3');

      // Should parse correctly despite whitespace
      expect(response.body.rolls).toHaveLength(2);
      expect(response.body.modifiers).toHaveLength(1);
    });
  });
});

describe('Dice API - User Story 3 Integration Tests', () => {
  let app: Application;

  beforeAll(() => {
    app = createApp();
  });

  describe('POST /api/rolls - Individual Roll Visibility', () => {
    it('should return detailed RollResult.rolls structure with individual values', async () => {
      const response = await request(app)
        .post('/api/rolls')
        .send({ expression: '4d6' })
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body).toHaveProperty('expression', '4d6');
      expect(response.body).toHaveProperty('rolls');

      // Should have detailed roll breakdown
      expect(response.body.rolls).toHaveLength(1);
      expect(response.body.rolls[0]).toHaveProperty('diceType', '4d6');
      expect(response.body.rolls[0]).toHaveProperty('values');
      expect(response.body.rolls[0]).toHaveProperty('total');

      // Should have 4 individual die values
      expect(response.body.rolls[0].values).toHaveLength(4);

      // Each value should be in range [1-6]
      response.body.rolls[0].values.forEach((value: number) => {
        expect(value).toBeGreaterThanOrEqual(1);
        expect(value).toBeLessThanOrEqual(6);
      });

      // Total should match sum of values
      const sumOfValues = response.body.rolls[0].values.reduce(
        (sum: number, v: number) => sum + v,
        0
      );
      expect(response.body.rolls[0].total).toBe(sumOfValues);
      expect(response.body.total).toBe(sumOfValues); // No modifiers
    });

    it('should distinguish modifiers array from rolls array in response', async () => {
      const response = await request(app)
        .post('/api/rolls')
        .send({ expression: '2d6+1d4+3' })
        .expect('Content-Type', /json/)
        .expect(201);

      // Should have separate rolls array
      expect(response.body).toHaveProperty('rolls');
      expect(response.body.rolls).toBeInstanceOf(Array);
      expect(response.body.rolls).toHaveLength(2); // 2d6 and 1d4

      // Each roll should have detailed breakdown
      expect(response.body.rolls[0]).toHaveProperty('diceType');
      expect(response.body.rolls[0]).toHaveProperty('values');
      expect(response.body.rolls[0]).toHaveProperty('total');

      expect(response.body.rolls[1]).toHaveProperty('diceType');
      expect(response.body.rolls[1]).toHaveProperty('values');
      expect(response.body.rolls[1]).toHaveProperty('total');

      // Should have separate modifiers array
      expect(response.body).toHaveProperty('modifiers');
      expect(response.body.modifiers).toBeInstanceOf(Array);
      expect(response.body.modifiers).toHaveLength(1); // Just the +3

      // Modifiers should not have 'values' property (they're not dice)
      expect(response.body.modifiers[0]).not.toHaveProperty('values');
      expect(response.body.modifiers[0]).toHaveProperty('operator');
      expect(response.body.modifiers[0]).toHaveProperty('value');

      // Total should be sum of all rolls plus modifiers
      const rollsTotal = response.body.rolls.reduce(
        (sum: number, roll: any) => sum + roll.total,
        0
      );
      const expectedTotal = rollsTotal + 3;
      expect(response.body.total).toBe(expectedTotal);
    });

    it('should provide complete transparency for complex expressions', async () => {
      const response = await request(app)
        .post('/api/rolls')
        .send({ expression: '1d20+2d6-1d4+5-2' })
        .expect('Content-Type', /json/)
        .expect(201);

      // Should have 3 dice groups
      expect(response.body.rolls).toHaveLength(3);

      // Each should be clearly labeled
      expect(response.body.rolls[0].diceType).toBe('1d20');
      expect(response.body.rolls[1].diceType).toBe('2d6');
      expect(response.body.rolls[2].diceType).toBe('1d4');

      // Each should show individual die values
      expect(response.body.rolls[0].values).toHaveLength(1); // 1d20
      expect(response.body.rolls[1].values).toHaveLength(2); // 2d6
      expect(response.body.rolls[2].values).toHaveLength(1); // 1d4

      // Should have 2 numeric modifiers (+5 and -2)
      expect(response.body.modifiers).toHaveLength(2);
      expect(response.body.modifiers[0]).toEqual({ operator: '+', value: 5 });
      expect(response.body.modifiers[1]).toEqual({ operator: '-', value: 2 });

      // Total should be verifiable
      const rollsTotal = response.body.rolls.reduce(
        (sum: number, roll: any) => sum + roll.total,
        0
      );
      const expectedTotal = rollsTotal + 5 - 2;
      expect(response.body.total).toBe(expectedTotal);
    });
  });
});

describe('Dice API - User Story 4 Integration Tests', () => {
  let app: Application;

  beforeAll(() => {
    app = createApp();
  });

  describe('POST /api/rolls - Advantage/Disadvantage', () => {
    it('should roll with mode="advantage" and return advantageDetails', async () => {
      const response = await request(app)
        .post('/api/rolls')
        .send({ expression: '1d20', mode: 'advantage' })
        .expect('Content-Type', /json/)
        .expect(201);

      // Standard fields
      expect(response.body).toHaveProperty('expression', '1d20');
      expect(response.body).toHaveProperty('total');
      expect(response.body).toHaveProperty('rolls');

      // Advantage details should be present
      expect(response.body).toHaveProperty('advantageDetails');
      expect(response.body.advantageDetails).toHaveProperty('firstRoll');
      expect(response.body.advantageDetails).toHaveProperty('secondRoll');
      expect(response.body.advantageDetails).toHaveProperty('selected', 'higher');
      expect(response.body.advantageDetails).toHaveProperty('reason');

      // Total should be in valid range [1-20]
      expect(response.body.total).toBeGreaterThanOrEqual(1);
      expect(response.body.total).toBeLessThanOrEqual(20);

      // First and second roll should also be in valid range
      expect(response.body.advantageDetails.firstRoll).toBeGreaterThanOrEqual(1);
      expect(response.body.advantageDetails.firstRoll).toBeLessThanOrEqual(20);
      expect(response.body.advantageDetails.secondRoll).toBeGreaterThanOrEqual(1);
      expect(response.body.advantageDetails.secondRoll).toBeLessThanOrEqual(20);

      // Total should match the higher roll
      const higherRoll = Math.max(
        response.body.advantageDetails.firstRoll,
        response.body.advantageDetails.secondRoll
      );
      expect(response.body.total).toBe(higherRoll);
    });

    it('should roll with mode="disadvantage" and return advantageDetails', async () => {
      const response = await request(app)
        .post('/api/rolls')
        .send({ expression: '1d20', mode: 'disadvantage' })
        .expect('Content-Type', /json/)
        .expect(201);

      // Standard fields
      expect(response.body).toHaveProperty('expression', '1d20');
      expect(response.body).toHaveProperty('total');
      expect(response.body).toHaveProperty('rolls');

      // Advantage details should be present (even for disadvantage)
      expect(response.body).toHaveProperty('advantageDetails');
      expect(response.body.advantageDetails).toHaveProperty('firstRoll');
      expect(response.body.advantageDetails).toHaveProperty('secondRoll');
      expect(response.body.advantageDetails).toHaveProperty('selected', 'lower');
      expect(response.body.advantageDetails).toHaveProperty('reason');

      // Total should be in valid range [1-20]
      expect(response.body.total).toBeGreaterThanOrEqual(1);
      expect(response.body.total).toBeLessThanOrEqual(20);

      // Total should match the lower roll
      const lowerRoll = Math.min(
        response.body.advantageDetails.firstRoll,
        response.body.advantageDetails.secondRoll
      );
      expect(response.body.total).toBe(lowerRoll);
    });

    it('should apply modifier only once with advantage "1d20+5"', async () => {
      const response = await request(app)
        .post('/api/rolls')
        .send({ expression: '1d20+5', mode: 'advantage' })
        .expect('Content-Type', /json/)
        .expect(201);

      // Should have advantage details
      expect(response.body).toHaveProperty('advantageDetails');

      // Should have modifier
      expect(response.body.modifiers).toHaveLength(1);
      expect(response.body.modifiers[0]).toEqual({ operator: '+', value: 5 });

      // Total should be in range [6-25] (higher roll + 5)
      expect(response.body.total).toBeGreaterThanOrEqual(6);
      expect(response.body.total).toBeLessThanOrEqual(25);

      // Verify modifier is applied once: total = higherRoll + 5
      const higherRoll = Math.max(
        response.body.advantageDetails.firstRoll,
        response.body.advantageDetails.secondRoll
      );
      expect(response.body.total).toBe(higherRoll + 5);
    });

    it('should work with normal mode (omit mode parameter)', async () => {
      const response = await request(app)
        .post('/api/rolls')
        .send({ expression: '1d20' })
        .expect('Content-Type', /json/)
        .expect(201);

      // Standard fields
      expect(response.body).toHaveProperty('expression', '1d20');
      expect(response.body).toHaveProperty('total');

      // Should NOT have advantage details for normal mode
      expect(response.body.advantageDetails).toBeUndefined();

      // Total should be in valid range [1-20]
      expect(response.body.total).toBeGreaterThanOrEqual(1);
      expect(response.body.total).toBeLessThanOrEqual(20);
    });
  });
});
