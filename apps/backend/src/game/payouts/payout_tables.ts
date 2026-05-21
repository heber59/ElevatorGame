import { FloorType, OutcomeState } from 'shared';

export interface OutcomeWeight {
  outcome: OutcomeState;
  weight: number;
  multiplierFactor: number;
  defaultEligibleEvents: string[];
}

export interface VolatilityProfile {
  type: FloorType;
  weights: OutcomeWeight[];
}

export const VOLATILITY_PROFILES: Record<FloorType, VolatilityProfile> = {
  safe: {
    type: 'safe',
    weights: [
      {
        outcome: 'mini_win',
        weight: 45,
        multiplierFactor: 1.05, // 5% gain
        defaultEligibleEvents: ['SAFE_EVENTS', 'GLITCH_EVENTS']
      },
      {
        outcome: 'neutral',
        weight: 35,
        multiplierFactor: 1.00, // Unchanged
        defaultEligibleEvents: ['SAFE_EVENTS']
      },
      {
        outcome: 'trap',
        weight: 10,
        multiplierFactor: 0.82, // 18% loss
        defaultEligibleEvents: ['HORROR_EVENTS', 'GLITCH_EVENTS']
      },
      {
        outcome: 'medium_win',
        weight: 8,
        multiplierFactor: 1.20, // 20% gain
        defaultEligibleEvents: ['JACKPOT_EVENTS', 'ENTITY_EVENTS']
      },
      {
        outcome: 'critical',
        weight: 2,
        multiplierFactor: 0.00, // Death plunge
        defaultEligibleEvents: ['HORROR_EVENTS', 'ENTITY_EVENTS']
      }
    ]
  },
  standard: {
    type: 'standard',
    weights: [
      {
        outcome: 'mini_win',
        weight: 35,
        multiplierFactor: 1.10, // 10% gain
        defaultEligibleEvents: ['SAFE_EVENTS', 'GLITCH_EVENTS']
      },
      {
        outcome: 'neutral',
        weight: 25,
        multiplierFactor: 1.00, // Unchanged
        defaultEligibleEvents: ['SAFE_EVENTS']
      },
      {
        outcome: 'trap',
        weight: 20,
        multiplierFactor: 0.70, // 30% loss
        defaultEligibleEvents: ['HORROR_EVENTS', 'GLITCH_EVENTS']
      },
      {
        outcome: 'medium_win',
        weight: 15,
        multiplierFactor: 1.50, // 50% gain
        defaultEligibleEvents: ['JACKPOT_EVENTS', 'ENTITY_EVENTS']
      },
      {
        outcome: 'critical',
        weight: 5,
        multiplierFactor: 0.00, // Death plunge
        defaultEligibleEvents: ['HORROR_EVENTS', 'ENTITY_EVENTS']
      }
    ]
  },
  aggressive: {
    type: 'aggressive',
    weights: [
      {
        outcome: 'mini_win',
        weight: 15,
        multiplierFactor: 1.25, // 25% gain
        defaultEligibleEvents: ['GLITCH_EVENTS']
      },
      {
        outcome: 'neutral',
        weight: 10,
        multiplierFactor: 1.00, // Unchanged
        defaultEligibleEvents: ['SAFE_EVENTS']
      },
      {
        outcome: 'trap',
        weight: 30,
        multiplierFactor: 0.50, // 50% loss
        defaultEligibleEvents: ['HORROR_EVENTS', 'GLITCH_EVENTS']
      },
      {
        outcome: 'medium_win',
        weight: 30,
        multiplierFactor: 1.88, // 88% gain
        defaultEligibleEvents: ['JACKPOT_EVENTS', 'ENTITY_EVENTS']
      },
      {
        outcome: 'critical',
        weight: 15,
        multiplierFactor: 0.00, // Death plunge
        defaultEligibleEvents: ['HORROR_EVENTS', 'ENTITY_EVENTS']
      }
    ]
  }
};
