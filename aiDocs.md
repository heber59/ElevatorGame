Perfecto. Ya estás planteándolo correctamente como un sistema profesional:

matemática separada,
RNG aislado,
IA únicamente narrativa/orquestadora,
RTP fijo,
event director encima del core.

Eso es exactamente la arquitectura correcta.

Arquitectura General del Proyecto
Filosofía principal

La IA nunca decide quién gana.
La matemática nunca cambia dinámicamente.
La IA solo controla percepción, tensión y narrativa.

Arquitectura Macro
┌──────────────────────┐
│ FRONTEND │
│ React + PixiJS │
│ UI / Animaciones │
└─────────┬────────────┘
│
▼
┌──────────────────────┐
│ GAME SERVER │
│ Node.js + WS │
│ Sesión del jugador │
└─────────┬────────────┘
│
├──────────────────────┐
▼ ▼
┌──────────────────┐ ┌─────────────────────┐
│ MATH ENGINE │ │ AI DIRECTOR │
│ RTP + RNG │ │ Eventos/Narrativa │
│ Probabilidades │ │ Tensión/Ambiente │
└────────┬─────────┘ └─────────┬──────────┘
│ │
▼ ▼
┌──────────────────┐ ┌─────────────────────┐
│ Outcome Resolver │ │ Dynamic Experience │
│ Premios reales │ │ Música/FX/Eventos │
└──────────────────┘ └─────────────────────┘
Núcleo matemático (el sistema sagrado)

Este módulo JAMÁS debe ser alterado por IA.

Objetivo económico
RTP Global

RTP=90%House Edge=10%

Ejemplo:

apuestas totales = $1,000,000
payouts agregados = $900,000
ganancias casa = $100,000
Responsabilidades del Math Engine
Este sistema controla:
RTP
RNG
payouts
volatilidad
probabilidades reales
jackpots
pérdidas
expected value
Prohibiciones absolutas

La IA NO puede:

aumentar RTP,
reducir RTP,
cambiar RNG,
alterar jackpots reales,
modificar probabilidades matemáticas.
RNG Architecture
RNG Server Authoritative

El RNG ocurre SOLO en backend.

Nunca frontend.

Estructura recomendada
/math-engine
/rng
secure_rng.ts
weighted_rng.ts

    /rtp
        payout_tables.ts
        volatility_profiles.ts

    /resolver
        outcome_resolver.ts

    /economy
        house_edge.ts
        jackpot_pool.ts

Cómo funciona un spin/piso
Paso 1

Jugador elige:

subir,
seguro,
piso agresivo.
Paso 2

Math Engine calcula:

outcome real,
payout real,
pérdidas,
modificadores válidos.
Paso 3

AI Director recibe:
NO el RNG.

Recibe:

{
"riskLevel": "high",
"outcomeType": "medium_win",
"jackpotPotential": true,
"sessionState": "aggressive"
}
Paso 4

AI Director decide:

música,
luces,
frases,
near misses,
eventos visuales,
pacing,
narrativa.
Sistema de Pisos

1. Piso Normal

Volatilidad media.

Sensación:

progreso constante. 2. Ruta Segura

Misma RTP.

Menor volatilidad.

Más:

mini wins,
pequeños retornos,
menos extremos. 3. Piso Agresivo

Tu mejor idea.

El jugador:

invierte extra,
desbloquea “modo prohibido”.

La IA garantiza:

evento especial,
alta tensión,
experiencia cinematográfica.

PERO:
las probabilidades reales siguen viniendo del Math Engine.

Cómo funciona “Piso Agresivo”

Ejemplo:

Jugador:

apuesta 100.

Sistema:

“Agrega 40 para ingresar al Piso Agresivo”

Entonces:

aumenta volatilidad,
aumenta posibles multiplicadores,
aumenta posibles pérdidas.

NO cambia RTP global.

Solo cambia distribución.

Ejemplo matemático
Normal
Resultado Prob
mini wins alta
jackpots baja
Piso agresivo
Resultado Prob
mini wins menor
jackpots mayor
pérdidas fuertes mayor

El expected value sigue cerca del RTP objetivo.

AI Director

Aquí vive la “personalidad” del juego.

Objetivos del AI Director
Mantener:
tensión,
variedad,
engagement,
misterio,
pacing emocional.
Inputs del AI Director
{
"sessionLength": 18,
"consecutiveLosses": 3,
"riskProfile": 0.82,
"greedAcceptRate": 0.71,
"avgCashoutFloor": 4,
"frustrationScore": 0.63
}
Outputs del AI Director
{
"event": "GREED_PROTOCOL",
"musicIntensity": 0.9,
"lighting": "red_alert",
"voiceMode": "corrupted",
"nearMissChance": 0.8
}
EVENTO “CODICIA”

Este será probablemente el sistema icónico del juego.

Ejemplo UX

Ascensor se detiene.

Luces rojas.

Voz:

“La codicia ha sido detectada.”

Opciones:

retirarse,
invertir más.

Oferta:

“Agrega 60 créditos para desbloquear multiplicadores prohibidos.”

La IA:

dramatiza,
adapta intensidad,
crea sensación de oportunidad única.

Pero:

payout real viene del Math Engine.

separación correcta
Backend decide:
outcomes,
premios,
RTP,
RNG.
AI decide:
experiencia,
narrativa,
pacing,
ambientación.
