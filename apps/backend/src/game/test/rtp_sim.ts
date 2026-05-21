import { resolveOutcome } from '../resolver/outcome_resolver.js';
import { FloorType } from 'shared';

/**
 * Runs an empirical mathematical simulation of 1,000,000 independent game rounds
 * to verify that the Math Engine's outcomes converge strictly to the 90.0% RTP specification.
 */
export const runSimulation = (
  iterations = 1000000,
  path: FloorType = 'standard',
  targetCashoutFloor = 3
) => {
  console.log(`\n===========================================`);
  console.log(`MATHEMATICAL SIMULATION RUNNER`);
  console.log(`Volatility Profile: ${path.toUpperCase()}`);
  console.log(`Target Cashout Floor: ${targetCashoutFloor}`);
  console.log(`Simulating ${iterations.toLocaleString()} climbs...`);
  console.log(`===========================================`);

  let totalBets = 0;
  let totalReturns = 0;
  
  let plungeCounts = 0;
  let cashoutCounts = 0;

  const baseBet = 100;

  for (let i = 0; i < iterations; i++) {
    let currentMultiplier = 1.00;
    let currentFloor = 1;
    
    // Track total investment in this round
    let totalInvestedThisRound = baseBet;
    let survived = true;

    // Simulate climbing floors
    while (currentFloor < targetCashoutFloor) {
      // Aggressive route requires a 40% stake premium ONLY on entering the path (Floor 1)
      if (path === 'aggressive' && currentFloor === 1) {
        const premium = baseBet * 0.40;
        totalInvestedThisRound += premium;
      }

      const resolution = resolveOutcome(path, currentFloor);

      if (resolution.outcomeState === 'critical') {
        currentMultiplier = 0;
        survived = false;
        break;
      }

      currentMultiplier = parseFloat((currentMultiplier * resolution.multiplierFactor).toFixed(2));
      currentFloor += 1;
    }

    totalBets += totalInvestedThisRound;

    if (survived) {
      const payout = parseFloat((baseBet * currentMultiplier).toFixed(2));
      totalReturns += payout;
      cashoutCounts += 1;
    } else {
      plungeCounts += 1;
    }
  }

  const globalRTP = (totalReturns / totalBets) * 100;
  console.log(`\nSimulation Completed.`);
  console.log(`-------------------------------------------`);
  console.log(`Total Invested:   ${totalBets.toLocaleString()} CR`);
  console.log(`Total Returns:    ${totalReturns.toLocaleString()} CR`);
  console.log(`Rounds Won:       ${cashoutCounts.toLocaleString()}`);
  console.log(`Rounds Plunged:   ${plungeCounts.toLocaleString()}`);
  console.log(`Calculated RTP:   ${globalRTP.toFixed(2)}% (Target: 90.00%)`);
  console.log(`Expected House Edge: ${(100 - globalRTP).toFixed(2)}%`);
  console.log(`===========================================\n`);
};

// Directly run if executed as main script
const args = process.argv;
if (args[1] && args[1].includes('rtp_sim')) {
  // Run different configurations to show general convergence
  runSimulation(1000000, 'safe', 2);
  runSimulation(1000000, 'standard', 3);
  runSimulation(1000000, 'aggressive', 4);
}
