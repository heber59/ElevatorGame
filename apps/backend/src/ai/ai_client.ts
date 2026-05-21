import { AIDirectorRequest, AIDirectorResponse } from 'shared';

const AI_DIRECTOR_URL = process.env.AI_DIRECTOR_URL || 'http://localhost:8000';

/**
 * Sends session data and eligible event arrays to the AI Director service.
 * Automatically falls back to a highly customized local rule-based engine
 * if the Python service is offline.
 */
export const consultAIDirector = async (
  request: AIDirectorRequest
): Promise<AIDirectorResponse> => {
  try {
    const response = await fetch(`${AI_DIRECTOR_URL}/session/next-event`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(request),
      signal: AbortSignal.timeout(1000) // Don't block the game server for more than 1 second
    });

    if (response.ok) {
      return (await response.json()) as AIDirectorResponse;
    }
  } catch (error) {
    // Silently fall back to heuristic generator when the AI Director service is offline
  }

  return generateHeuristicAIResponse(request);
};

/**
 * Heuristic fallback mimicking the psychological response profiles
 * of the narrative AI Director.
 */
const generateHeuristicAIResponse = (
  request: AIDirectorRequest
): AIDirectorResponse => {
  const { consecutiveLosses, sessionLength, averageCashoutFloor, eligibleEvents } = request;
  
  // Default fallback values
  let selectedEvent = eligibleEvents[0] || 'SAFE_EVENTS';
  let musicIntensity = 0.3;
  let lightingColor = '#3a3d40'; // neutral gray
  let voiceMode = 'normal';
  let nearMissChance = 0.2;
  let narrativeText = 'Elevator systems fully operational. Ascending to next sector.';

  // Calculate frustration index (0 to 1)
  const frustration = Math.min(consecutiveLosses * 0.25 + (sessionLength > 10 ? 0.2 : 0), 1.0);

  // If a glitch or horror event is eligible and frustration is high, prioritize it
  if (frustration > 0.5) {
    if (eligibleEvents.includes('GLITCH_EVENTS')) {
      selectedEvent = 'GLITCH_EVENTS';
      musicIntensity = 0.7;
      lightingColor = '#df8f00'; // flickering yellow warning
      voiceMode = 'whisper';
      nearMissChance = 0.6;
      narrativeText = 'WARNING: Minor pressure leak detected. Recalibrating seals.';
    } else if (eligibleEvents.includes('HORROR_EVENTS')) {
      selectedEvent = 'HORROR_EVENTS';
      musicIntensity = 0.9;
      lightingColor = '#9a0000'; // dark blood red
      voiceMode = 'corrupted';
      nearMissChance = 0.8;
      narrativeText = 'System warning. Distant hull stress detected. Do not look out.';
    }
  }

  // Handle high-stakes events (like potential greed triggers)
  if (eligibleEvents.includes('GREED_EVENTS')) {
    selectedEvent = 'GREED_EVENTS';
    musicIntensity = 0.85;
    lightingColor = '#ff0000'; // deep red alert
    voiceMode = 'corrupted';
    nearMissChance = 0.5;
    narrativeText = 'THE GREED PROTOCOL IS NOW ACTIVE. Invest credits immediately to override system blocks.';
  }

  // Handle jackpots
  if (eligibleEvents.includes('JACKPOT_EVENTS')) {
    selectedEvent = 'JACKPOT_EVENTS';
    musicIntensity = 0.95;
    lightingColor = '#dfb500'; // golden glow
    voiceMode = 'normal';
    nearMissChance = 0.1;
    narrativeText = 'UNUSUAL HIGH-FREQUENCY ENERGETIC WAVE DETECTED. Proceed with extreme focus.';
  }

  return {
    selectedEvent,
    musicIntensity,
    lightingColor,
    voiceMode,
    nearMissChance,
    narrativeText
  };
};
