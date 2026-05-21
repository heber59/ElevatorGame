import { randomBytes } from 'crypto';

/**
 * Generates a cryptographically secure random float in the range [0, 1).
 * Perfect for casino game state evaluations.
 */
export const getRandomFloat = (): number => {
  const bytes = randomBytes(4);
  const integer = bytes.readUInt32BE(0);
  return integer / 0xffffffff;
};

/**
 * Helper to roll a percentage chance.
 * @param chance number between 0 and 100 representing probability percentage
 */
export const rollChance = (chance: number): boolean => {
  return getRandomFloat() * 100 < chance;
};
