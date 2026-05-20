PROJECT: ELEVATOR

Elevator is a psychological risk-based casino web game where players ascend through mysterious elevator floors searching for increasingly valuable rewards while risking losing accumulated gains.

CORE PHILOSOPHY:
The mathematical engine is completely isolated from the AI orchestration layer.

The AI NEVER controls:

- RTP
- RNG
- real probabilities
- payout tables
- jackpots
- expected value

The AI ONLY controls:

- event selection
- ambience
- pacing
- narrative tension
- visual effects
- music intensity
- psychological presentation
- session personalization

MATH ENGINE:

- Server authoritative RNG
- Fixed RTP: 90%
- House Edge: 10%
- Outcome generation must remain deterministic and auditable
- All payouts are resolved before AI presentation begins

GAME LOOP:

1. Player places a bet
2. Player enters the elevator
3. Player chooses one of 3 paths:
   - Standard Floor
   - Safe Route
   - Aggressive Floor

STANDARD FLOOR:
Balanced volatility with medium rewards and medium risk.

SAFE ROUTE:
Lower volatility.
Frequent small rewards.
Lower emotional intensity.
Same RTP as the rest of the system.

AGGRESSIVE FLOOR:
Player invests additional credits to unlock high-volatility gameplay.
This guarantees a special cinematic event experience controlled by the AI Director.
Potential rewards become significantly larger.
Potential penalties also increase.
Mathematical RTP remains unchanged.

AI DIRECTOR:
The AI Director acts as a dynamic emotional orchestrator.

It analyzes:

- session duration
- risk tolerance
- greed acceptance rate
- loss streaks
- average cashout floor
- frustration estimation
- engagement level

The AI Director dynamically selects from a pool of events such as:

- GREED_PROTOCOL
- GOLDEN_FLOOR
- SYSTEM_FAILURE
- GHOST_FLOOR
- FALSE_JACKPOT
- EMERGENCY_MODE
- CORRUPTED_MULTIPLIER
- SECRET_ENTITY
- TEMPORARY_INSURANCE

GREED EVENT:
A signature event where the elevator stops between floors and offers the player an opportunity to invest additional credits for access to forbidden multipliers and highly volatile outcomes.

The AI may increase:

- tension
- cinematic intensity
- anticipation
- near misses
- visual distortion
- sound design

But never modifies real mathematical outcomes.

VISUAL STYLE:
Minimalist psychological horror.
Clean futuristic interfaces.
Dark elevator atmosphere.
Soft red emergency lighting.
Elegant UI with high tension pacing.

TECH STACK:
Frontend:

- React
- PixiJS
- Framer Motion

Backend:

- Node.js
- WebSockets
- PostgreSQL
- Redis

AI Layer:

- Python
- FastAPI
- XGBoost or contextual bandit system

CORE DESIGN GOAL:
Every floor must create the feeling that:
"The jackpot could happen right now."
