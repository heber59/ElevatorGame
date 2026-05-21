import random
from typing import List, Optional
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="Elevator AI Director", version="1.0.0")

# Allow CORS for communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class AIDirectorRequest(BaseModel):
    sessionLength: int = Field(..., description="Number of steps in the current climb session")
    consecutiveLosses: int = Field(..., description="Consecutive failed climbs in recent history")
    averageCashoutFloor: float = Field(..., description="Historical average floor where the player cashes out")
    recentOutcomes: List[str] = Field(..., description="List of recent outcome states (e.g. mini_win, trap)")
    eligibleEvents: List[str] = Field(..., description="Pool of event types mathematically cleared by the Math Engine")

class AIDirectorResponse(BaseModel):
    selectedEvent: str = Field(..., description="The chosen narrative event to present to the user")
    musicIntensity: float = Field(..., description="Target atmospheric music volume/complexity (0.0 to 1.0)")
    lightingColor: str = Field(..., alias="lightingColor", description="CSS hex or string for ambient elevator color")
    voiceMode: str = Field(..., alias="voiceMode", description="AI system voice modulation profile")
    nearMissChance: float = Field(..., alias="nearMissChance", description="Visual anticipation near-miss probability (0.0 to 1.0)")
    narrativeText: str = Field(..., description="Subtitles/narration printed on the CRT terminal")

    class Config:
        populate_by_name = True

# Immersive script lines for each event type to create variations
SCRIPTS = {
    "SAFE_EVENTS": [
        "Floor alignment verified. Mechanical suspension is normal.",
        "Sensors stable. Sector atmospheric density is at 100%.",
        "Ascending smoothly. Relax. The system is protecting you.",
        "Energy flow normalized. Elevating to next containment tier."
    ],
    "GLITCH_EVENTS": [
        "WARNING: Magnetic stabilizer frequency drop. Hold onto the rails.",
        "System glitch. Floor counter recalibrating... Do not leave.",
        "Sensor delay. Sector coordinates temporarily unmapped.",
        "WARNING: System voltage spike. Emergency overrides deployed."
    ],
    "HORROR_EVENTS": [
        "Unidentified resonance in shaft. Minimize vocal emissions.",
        "Hull stress threshold exceeded. The structure is shifting.",
        "WARNING: Heavy presence registered outside cabin doors.",
        "Cabin locks re-engaging. Something... passes below."
    ],
    "JACKPOT_EVENTS": [
        "CRITICAL SURGE: High energy reserve localized on next floor.",
        "Favorable systemic resonance detected. Golden core online.",
        "Superconducting pathways aligned. Fortune is close."
    ],
    "ENTITY_EVENTS": [
        "SYSTEM OVERRIDE. Binary signature detected in memory address.",
        "An interface wants to speak. Let it open.",
        "01010111 01000001 01010100 01000011 01001000",
        "Visual scanners jammed. Shadow outlines recognized in lift shaft."
    ],
    "GREED_EVENTS": [
        "THE GREED PROTOCOL INITIATED. System requires credit injection to stabilize high-multipliers.",
        "ASCENSION BLOCKED. Input credits immediately to unlock forbidden power grids.",
        "THE ENTITY OFFERS A TRADE. Sacrifice resources to achieve structural dominance."
    ]
}

@app.get("/health")
def health_check():
    return {"status": "ONLINE", "service": "ai-director"}

@app.post("/session/next-event", response_model=AIDirectorResponse)
def get_next_event(request: AIDirectorRequest):
    # 1. Evaluate player psychology indicators
    frustration = min(request.consecutiveLosses * 0.25 + (0.2 if request.sessionLength > 8 else 0), 1.0)
    
    # 2. Select event from the eligible pool
    eligible = request.eligibleEvents
    if not eligible:
        eligible = ["SAFE_EVENTS"]
        
    selected_event = eligible[0]
    
    # Prioritize greed events if mathematically eligible to tempt the player
    if "GREED_EVENTS" in eligible:
        selected_event = "GREED_EVENTS"
    # Otherwise, if player is frustrated, trigger scary glitch/horror anomalies for tension spikes
    elif frustration > 0.5:
        tension_options = [e for e in eligible if e in ["GLITCH_EVENTS", "HORROR_EVENTS", "ENTITY_EVENTS"]]
        if tension_options:
            selected_event = random.choice(tension_options)
    # Default to random selection from eligible otherwise
    elif len(eligible) > 1:
        selected_event = random.choice(eligible)

    # 3. Dynamic atmospheric parameters based on the selected event
    if selected_event == "SAFE_EVENTS":
        music_intensity = 0.2 + (request.sessionLength * 0.05) # intensifies slightly as they go higher
        lighting_color = "#1e293b" # quiet slate blue
        voice_mode = "normal"
        near_miss_chance = 0.1
    elif selected_event == "GLITCH_EVENTS":
        music_intensity = 0.65
        lighting_color = "#d97706" # glowing alert orange
        voice_mode = "whisper"
        near_miss_chance = 0.5
    elif selected_event == "HORROR_EVENTS":
        music_intensity = 0.85
        lighting_color = "#991b1b" # deep blood red
        voice_mode = "corrupted"
        near_miss_chance = 0.8
    elif selected_event == "JACKPOT_EVENTS":
        music_intensity = 0.70
        lighting_color = "#ca8a04" # rich gold
        voice_mode = "normal"
        near_miss_chance = 0.05
    elif selected_event == "ENTITY_EVENTS":
        music_intensity = 0.95
        lighting_color = "#581c87" # glowing electric violet
        voice_mode = "corrupted"
        near_miss_chance = 0.65
    elif selected_event == "GREED_EVENTS":
        music_intensity = 0.90
        lighting_color = "#dc2626" # screaming red alert
        voice_mode = "corrupted"
        near_miss_chance = 0.40
    else:
        music_intensity = 0.40
        lighting_color = "#334155"
        voice_mode = "normal"
        near_miss_chance = 0.20

    # Ensure intensity is clamped
    music_intensity = min(max(music_intensity, 0.0), 1.0)
    
    # 4. Grab narrative script line
    lines = SCRIPTS.get(selected_event, ["Ascending..."])
    narrative_text = random.choice(lines)

    return AIDirectorResponse(
        selectedEvent=selected_event,
        musicIntensity=music_intensity,
        lightingColor=lighting_color,
        voiceMode=voice_mode,
        nearMissChance=near_miss_chance,
        narrativeText=narrative_text
    )
