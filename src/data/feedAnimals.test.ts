import { describe, expect, it } from 'vitest';
import {
  FEED_ANIMALS,
  FEED_FOODS,
  getFoodItemsForAnimal,
} from './feedAnimals';

describe('feedAnimals dataset', () => {
  it('ensures every animal has 3 valid foods including its favorite food', () => {
    for (const animal of FEED_ANIMALS) {
      expect(animal.foodIds).toHaveLength(3);
      expect(animal.foodIds).toContain(animal.favoriteFoodId);
      expect(FEED_FOODS[animal.favoriteFoodId]).toBeDefined();

      const items = getFoodItemsForAnimal(animal);
      expect(items).toHaveLength(3);
    }
  });
});
