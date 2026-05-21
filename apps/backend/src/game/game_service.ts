import { FloorType, OutcomeState, PlayerSession, SessionState, AIDirectorRequest } from 'shared';
import { SessionRepository } from '../session/session_repository.js';
import { resolveOutcome } from './resolver/outcome_resolver.js';
import { consultAIDirector } from '../ai/ai_client.js';

export class GameService {
  private repository: SessionRepository;

  constructor(repository: SessionRepository) {
    this.repository = repository;
  }

  /**
   * Instantiates or retrieves a player session.
   */
  public async getOrCreateSession(id: string, initialBalance = 1000): Promise<PlayerSession> {
    let session = await this.repository.getSession(id);
    if (!session) {
      session = {
        id,
        balance: initialBalance,
        betAmount: 0,
        currentFloor: 1,
        currentMultiplier: 1.00,
        accumulatedPayout: 0,
        state: 'IDLE',
        consecutiveLosses: 0,
        sessionLength: 0,
        totalBets: 0,
        totalWins: 0,
        totalLosses: 0,
        history: [],
        averageCashoutFloor: 4
      };
      await this.repository.saveSession(session);
    }
    return session;
  }

  /**
   * Places a new bet and sets up the elevator cabin state.
   */
  public async placeBet(id: string, betAmount: number): Promise<PlayerSession> {
    const session = await this.getOrCreateSession(id);
    
    if (session.state !== 'IDLE' && session.state !== 'RESULT' && session.state !== 'GAME_OVER') {
      throw new Error(`Cannot place bet in state: ${session.state}`);
    }
    if (session.balance < betAmount) {
      throw new Error('Insufficient balance to place bet');
    }

    session.balance -= betAmount;
    session.betAmount = betAmount;
    session.currentFloor = 1;
    session.currentMultiplier = 1.00;
    session.accumulatedPayout = 0;
    session.state = 'BETTING';
    session.totalBets += 1;
    session.sessionLength = 0; // Reset length of the climb

    await this.repository.saveSession(session);
    return session;
  }

  /**
   * Processes a floor ascension attempt using Math Engine and AI Director.
   */
  public async ascendFloor(id: string, pathChosen: FloorType) {
    const session = await this.getOrCreateSession(id);
    
    if (session.state !== 'BETTING' && session.state !== 'RESULT') {
      throw new Error(`Cannot ascend from state: ${session.state}`);
    }

    // 1. Calculate and deduct premiums if applicable
    if (pathChosen === 'aggressive' && session.currentFloor === 1) {
      // Aggressive floor requires a 40% premium of the base bet to buy-in
      const premium = session.betAmount * 0.40;
      if (session.balance < premium) {
        throw new Error('Insufficient balance to enter Aggressive Floor');
      }
      session.balance -= premium;
    }

    session.state = 'ASCENDING';
    session.sessionLength += 1;
    await this.repository.saveSession(session);

    // 2. Resolve outcomes from the math engine
    const mathResolution = resolveOutcome(pathChosen, session.currentFloor);
    
    // 3. Construct AI Director criteria
    const recentOutcomes = session.history.slice(-5).map(h => h.outcomeState);
    if (mathResolution.outcomeState !== 'critical') {
      // Add the potential current outcome to help AI gauge stress
      recentOutcomes.push(mathResolution.outcomeState);
    }
    
    // Make Greed eligible under medium/high progression on Standard and Aggressive paths
    const eligibleEvents = [...mathResolution.eligibleEvents];
    if (
      pathChosen !== 'safe' &&
      session.currentFloor >= 2 &&
      session.currentMultiplier >= 1.30 &&
      Math.random() < 0.35 // 35% probability of triggering eligibility
    ) {
      eligibleEvents.push('GREED_EVENTS');
    }

    const aiRequest: AIDirectorRequest = {
      sessionLength: session.sessionLength,
      consecutiveLosses: session.consecutiveLosses,
      averageCashoutFloor: session.averageCashoutFloor,
      recentOutcomes,
      eligibleEvents
    };

    // 4. Contact the AI Director
    const aiResponse = await consultAIDirector(aiRequest);

    // 5. Apply the resolved state updates
    let multiplierChange = 0;
    
    if (mathResolution.outcomeState === 'critical') {
      // Critical plunge to Floor 0
      multiplierChange = -session.currentMultiplier;
      session.currentMultiplier = 0;
      session.consecutiveLosses += 1;
      session.totalLosses += 1;
      session.state = 'GAME_OVER';
    } else {
      // Survives and scales
      const previousMultiplier = session.currentMultiplier;
      session.currentMultiplier = parseFloat((session.currentMultiplier * mathResolution.multiplierFactor).toFixed(2));
      multiplierChange = session.currentMultiplier - previousMultiplier;
      
      // Determine if AI Director greed presentation is activated
      if (aiResponse.selectedEvent === 'GREED_EVENTS') {
        session.state = 'GREED_PROTOCOL';
      } else {
        session.state = 'RESULT';
      }
    }

    // Append to history
    session.history.push({
      floor: session.currentFloor,
      pathChosen,
      outcomeState: mathResolution.outcomeState,
      multiplierChange,
      eventTriggered: aiResponse.selectedEvent
    });

    if (mathResolution.outcomeState !== 'critical' && session.state !== 'GREED_PROTOCOL') {
      session.currentFloor += 1;
    }

    await this.repository.saveSession(session);

    return {
      session,
      mathResolution,
      aiResponse
    };
  }

  /**
   * Accepts the greed protocol by paying a buy-in to gain a multiplier boost.
   */
  public async acceptGreedProtocol(id: string) {
    const session = await this.getOrCreateSession(id);
    
    if (session.state !== 'GREED_PROTOCOL') {
      throw new Error('Greed protocol is not currently active');
    }

    // Cost is equal to 50% of the base bet size
    const cost = session.betAmount * 0.50;
    if (session.balance < cost) {
      throw new Error('Insufficient balance to accept Greed Protocol');
    }

    session.balance -= cost;
    // Apply a massive 1.80x multiplier boost to the session pool
    const previousMultiplier = session.currentMultiplier;
    session.currentMultiplier = parseFloat((session.currentMultiplier * 1.80).toFixed(2));
    
    // Add to history
    session.history.push({
      floor: session.currentFloor,
      pathChosen: 'standard', // baseline
      outcomeState: 'medium_win',
      multiplierChange: session.currentMultiplier - previousMultiplier,
      eventTriggered: 'GREED_ACCEPTED'
    });

    session.currentFloor += 1;
    session.state = 'RESULT';

    await this.repository.saveSession(session);
    return session;
  }

  /**
   * Rejects the greed protocol and returns to standard risk progression.
   */
  public async rejectGreedProtocol(id: string): Promise<PlayerSession> {
    const session = await this.getOrCreateSession(id);
    
    if (session.state !== 'GREED_PROTOCOL') {
      throw new Error('Greed protocol is not currently active');
    }

    session.state = 'RESULT';
    session.currentFloor += 1;
    
    await this.repository.saveSession(session);
    return session;
  }

  /**
   * Cashes out current credit pool.
   */
  public async cashout(id: string): Promise<PlayerSession> {
    const session = await this.getOrCreateSession(id);
    
    if (session.state !== 'RESULT') {
      throw new Error('Cannot cash out at this moment');
    }

    const payout = parseFloat((session.betAmount * session.currentMultiplier).toFixed(2));
    session.balance = parseFloat((session.balance + payout).toFixed(2));
    session.accumulatedPayout = payout;
    session.totalWins += 1;
    session.consecutiveLosses = 0;
    session.state = 'CASHOUT';

    // Update moving average cashout floor
    const currentClimbFloor = session.currentFloor;
    session.averageCashoutFloor = parseFloat(
      ((session.averageCashoutFloor * 4 + currentClimbFloor) / 5).toFixed(1)
    );

    await this.repository.saveSession(session);
    
    // Transition back to IDLE to allow subsequent betting
    session.state = 'IDLE';
    await this.repository.saveSession(session);
    
    return session;
  }
}
