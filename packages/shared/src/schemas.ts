import { z } from 'zod';

export const betRequestSchema = z.object({
  betAmount: z.number().positive().min(1, 'Bet amount must be at least 1 credit').max(100000, 'Bet amount exceeds the single round limit')
});

export const climbRequestSchema = z.object({
  pathChosen: z.enum(['safe', 'standard', 'aggressive'])
});
