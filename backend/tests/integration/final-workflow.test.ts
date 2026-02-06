import request from 'supertest';
import { createApp } from '../../src/app';
import { Application } from 'express';

describe('Final Integration Test - Complete API Workflow', () => {
  let app: Application;

  beforeAll(() => {
    app = createApp();
  });

  it('should execute complete workflow: health check → simple roll → complex roll → advantage → disadvantage', async () => {
    // Step 1: Health check
    const healthResponse = await request(app).get('/api/health').expect(200);

    expect(healthResponse.body).toHaveProperty('status', 'ok');
    expect(healthResponse.body).toHaveProperty('version', '1.0.0');

    // Step 2: Simple roll (User Story 1)
    const simpleRoll = await request(app)
      .post('/api/rolls')
      .send({ expression: '2d6' })
      .expect(201);

    expect(simpleRoll.body).toHaveProperty('expression', '2d6');
    expect(simpleRoll.body).toHaveProperty('total');
    expect(simpleRoll.body.total).toBeGreaterThanOrEqual(2);
    expect(simpleRoll.body.total).toBeLessThanOrEqual(12);
    expect(simpleRoll.body.rolls).toHaveLength(1);

    // Step 3: Simple roll with modifier (User Story 1)
    const modifierRoll = await request(app)
      .post('/api/rolls')
      .send({ expression: '1d20+5' })
      .expect(201);

    expect(modifierRoll.body).toHaveProperty('expression', '1d20+5');
    expect(modifierRoll.body.total).toBeGreaterThanOrEqual(6);
    expect(modifierRoll.body.total).toBeLessThanOrEqual(25);
    expect(modifierRoll.body.modifiers).toHaveLength(1);
    expect(modifierRoll.body.modifiers[0]).toEqual({ operator: '+', value: 5 });

    // Step 4: Complex expression with multiple dice groups (User Story 2)
    const complexRoll = await request(app)
      .post('/api/rolls')
      .send({ expression: '2d6+1d4+3' })
      .expect(201);

    expect(complexRoll.body).toHaveProperty('expression', '2d6+1d4+3');
    expect(complexRoll.body.rolls).toHaveLength(2); // 2d6 and 1d4
    expect(complexRoll.body.rolls[0].diceType).toBe('2d6');
    expect(complexRoll.body.rolls[1].diceType).toBe('1d4');
    expect(complexRoll.body.modifiers).toHaveLength(1);
    expect(complexRoll.body.modifiers[0]).toEqual({ operator: '+', value: 3 });

    // Step 5: Individual roll visibility (User Story 3)
    const individualRoll = await request(app)
      .post('/api/rolls')
      .send({ expression: '4d6' })
      .expect(201);

    expect(individualRoll.body.rolls).toHaveLength(1);
    expect(individualRoll.body.rolls[0].values).toHaveLength(4);
    expect(individualRoll.body.rolls[0].diceType).toBe('4d6');

    // Verify each die value is in range [1-6]
    individualRoll.body.rolls[0].values.forEach((value: number) => {
      expect(value).toBeGreaterThanOrEqual(1);
      expect(value).toBeLessThanOrEqual(6);
    });

    // Verify total matches sum of individual values
    const sum = individualRoll.body.rolls[0].values.reduce(
      (acc: number, val: number) => acc + val,
      0
    );
    expect(individualRoll.body.rolls[0].total).toBe(sum);
    expect(individualRoll.body.total).toBe(sum);

    // Step 6: Advantage roll (User Story 4)
    const advantageRoll = await request(app)
      .post('/api/rolls')
      .send({ expression: '1d20', mode: 'advantage' })
      .expect(201);

    expect(advantageRoll.body).toHaveProperty('expression', '1d20');
    expect(advantageRoll.body).toHaveProperty('advantageDetails');
    expect(advantageRoll.body.advantageDetails).toHaveProperty('firstRoll');
    expect(advantageRoll.body.advantageDetails).toHaveProperty('secondRoll');
    expect(advantageRoll.body.advantageDetails).toHaveProperty('selected', 'higher');
    expect(advantageRoll.body.advantageDetails).toHaveProperty('reason');

    // Verify total is the higher roll
    const higherRoll = Math.max(
      advantageRoll.body.advantageDetails.firstRoll,
      advantageRoll.body.advantageDetails.secondRoll
    );
    expect(advantageRoll.body.total).toBe(higherRoll);

    // Step 7: Disadvantage roll (User Story 4)
    const disadvantageRoll = await request(app)
      .post('/api/rolls')
      .send({ expression: '1d20', mode: 'disadvantage' })
      .expect(201);

    expect(disadvantageRoll.body).toHaveProperty('expression', '1d20');
    expect(disadvantageRoll.body).toHaveProperty('advantageDetails');
    expect(disadvantageRoll.body.advantageDetails).toHaveProperty('selected', 'lower');

    // Verify total is the lower roll
    const lowerRoll = Math.min(
      disadvantageRoll.body.advantageDetails.firstRoll,
      disadvantageRoll.body.advantageDetails.secondRoll
    );
    expect(disadvantageRoll.body.total).toBe(lowerRoll);

    // Step 8: Advantage with modifier (User Story 4 + 1)
    const advantageModifierRoll = await request(app)
      .post('/api/rolls')
      .send({ expression: '1d20+5', mode: 'advantage' })
      .expect(201);

    expect(advantageModifierRoll.body).toHaveProperty('expression', '1d20+5');
    expect(advantageModifierRoll.body).toHaveProperty('advantageDetails');
    expect(advantageModifierRoll.body.modifiers).toHaveLength(1);

    // Verify modifier applied once to selected roll
    const selectedRoll = Math.max(
      advantageModifierRoll.body.advantageDetails.firstRoll,
      advantageModifierRoll.body.advantageDetails.secondRoll
    );
    expect(advantageModifierRoll.body.total).toBe(selectedRoll + 5);

    // Step 9: Complex expression with multiple dice and modifiers (User Story 2 + 3)
    const superComplexRoll = await request(app)
      .post('/api/rolls')
      .send({ expression: '1d20+2d6-1d4+5-2' })
      .expect(201);

    expect(superComplexRoll.body).toHaveProperty('expression', '1d20+2d6-1d4+5-2');
    expect(superComplexRoll.body.rolls).toHaveLength(3); // 1d20, 2d6, 1d4
    expect(superComplexRoll.body.modifiers).toHaveLength(2); // +5, -2

    // Verify all dice groups present
    expect(superComplexRoll.body.rolls[0].diceType).toBe('1d20');
    expect(superComplexRoll.body.rolls[1].diceType).toBe('2d6');
    expect(superComplexRoll.body.rolls[2].diceType).toBe('1d4');

    // Verify modifiers
    expect(superComplexRoll.body.modifiers[0]).toEqual({ operator: '+', value: 5 });
    expect(superComplexRoll.body.modifiers[1]).toEqual({ operator: '-', value: 2 });

    // Step 10: Edge case validation
    const edgeCaseResponse = await request(app)
      .post('/api/rolls')
      .send({ expression: '0d6' })
      .expect(400);

    expect(edgeCaseResponse.body).toHaveProperty('error');
    expect(edgeCaseResponse.body).toHaveProperty('message');
    expect(edgeCaseResponse.body.message).toContain('Dice count must be greater than 0');

    // Step 11: Overflow protection
    const overflowResponse = await request(app)
      .post('/api/rolls')
      .send({ expression: '10000d6' })
      .expect(400);

    expect(overflowResponse.body).toHaveProperty('error');
    expect(overflowResponse.body).toHaveProperty('message');
    expect(overflowResponse.body.message).toContain('Cannot roll more than 1000 dice');

    // Step 12: Invalid expression format
    const invalidResponse = await request(app)
      .post('/api/rolls')
      .send({ expression: '2d' })
      .expect(400);

    expect(invalidResponse.body).toHaveProperty('error');

    // Final verification: All features working together
    console.log('✅ All 4 user stories validated successfully');
    console.log('✅ Edge cases and validation working');
    console.log('✅ Error handling working correctly');
    console.log('✅ Health check endpoint operational');
    console.log('🎉 Complete API workflow test PASSED');
  });

  it('should maintain statistical properties across multiple rolls', async () => {
    // Roll 1d6 100 times and verify distribution
    const rolls: number[] = [];

    for (let i = 0; i < 100; i++) {
      const response = await request(app)
        .post('/api/rolls')
        .send({ expression: '1d6' })
        .expect(201);

      rolls.push(response.body.total);
    }

    // Verify all rolls are in valid range
    rolls.forEach((roll) => {
      expect(roll).toBeGreaterThanOrEqual(1);
      expect(roll).toBeLessThanOrEqual(6);
    });

    // Verify we got some diversity (not all same number)
    const uniqueRolls = new Set(rolls);
    expect(uniqueRolls.size).toBeGreaterThan(1);

    // Verify distribution is reasonable (all 6 faces should appear in 100 rolls)
    // With crypto.randomInt(), this should be uniformly distributed
    expect(uniqueRolls.size).toBeGreaterThanOrEqual(4); // At least 4 different faces
  });
});
