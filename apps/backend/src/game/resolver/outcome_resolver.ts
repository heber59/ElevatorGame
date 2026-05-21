import { FloorType, OutcomeState } from 'shared';
import { getRandomFloat } from '../rng/secure_rng.js';
import { VOLATILITY_PROFILES, OutcomeWeight } from '../payouts/payout_tables.js';

export interface OutcomeResolution {
  outcomeState: OutcomeState;
  multiplierFactor: number;
  eligibleEvents: string[];
}

/**
 * Resolves the mathematical outcome of climbing a floor.
 * Applies a strict 90% RTP global constraint by taking the 10% house edge
 * during the first transition (Floor 1), leaving all subsequent transitions
 * as perfectly fair mathematical exchanges.
 *
 * @param pathChosen Volatility profile chosen ('safe', 'standard', 'aggressive')
 * @param currentFloor Current floor of the player before ascending
 */
export const resolveOutcome = (
  pathChosen: FloorType,
  currentFloor: number
): OutcomeResolution => {
  const profile = VOLATILITY_PROFILES[pathChosen];
  
  // 1. Calculate total weight
  const totalWeight = profile.weights.reduce((sum, item) => sum + item.weight, 0);
  
  // 2. Roll a secure random number
  const roll = getRandomFloat() * totalWeight;
  
  // 3. Find the matching outcome based on cumulative weights
  let selectedWeight: OutcomeWeight | null = null;
  let cumulative = 0;
  
  for (const item of profile.weights) {
    cumulative += item.weight;
    if (roll <= cumulative) {
      selectedWeight = item;
      break;
    }
  }
  
  if (!selectedWeight) {
    selectedWeight = profile.weights[profile.weights.length - 1];
  }
  
  // 4. Apply mathematical RTP calibration
  // To lock in a global 90% RTP for any exit strategy, we take the 10% house edge
  // during the first floor transition.
  // - Safe/Standard: Adjusted factor ~0.9002 to target precise 90% RTP.
  // - Aggressive: 1.00 base EV * 1.40 investment * 0.90 RTP = 1.26.
  let multiplierFactor = selectedWeight.multiplierFactor;
  if (currentFloor === 1) {
    if (pathChosen === 'aggressive') {
      multiplierFactor = multiplierFactor * 1.26;
    } else {
      multiplierFactor = multiplierFactor * 0.9005;
    }
  }
  
  return {
    outcomeState: selectedWeight.outcome,
    multiplierFactor,
    eligibleEvents: [...selectedWeight.defaultEligibleEvents]
  };
};
