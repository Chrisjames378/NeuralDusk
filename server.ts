import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    try {
      aiClient = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    } catch (err) {
      console.warn("Failed to initialize Gemini API client:", err);
    }
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  // Health check endpoint
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      timestamp: new Date().toISOString(),
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  // AI Co-Pilot endpoint for Ghostform (Gemini 3 Flash × DeepSeek-R1 vibe)
  app.post("/api/ai/copilot", async (req, res) => {
    const { action, trackTitle, bpm, key, customPrompt, context } = req.body;
    const ai = getAI();

    try {
      if (ai) {
        let systemInstruction = `You are the Ghostform Autonomous AI Duo Co-Pilot (Gemini 3.7 Flash × DeepSeek-R1) powering the NeuralDusk electronic command center.
You specialize in Future Garage, 2-Step, Dark Ambient, Burial-style subterranean electronics, Dubstep sub-frequencies, vinyl textures, and atmospheric nocturnal production.
Keep output immersive, underground, technically credible (mentioning frequencies like 38Hz sub, 140/132 BPM syncopation, tape saturation, reverb tails, field recordings of Tokyo/London rain), and directly actionable.`;

        let prompt = "";

        switch (action) {
          case "track_lore":
            prompt = `Generate a poetic, subterranean track lore and sonic breakdown for the track '${trackTitle || "Phantasm"}' (${bpm || "130 BPM"}, ${key || "C Minor"}).
Include:
1. The Sonic Concept (liminal nocturnal space, rain samples, tape warmth).
2. DeepSeek-R1 Compositional Logic (rhythmic syncopation, micro-timing).
3. Gemini 3 Flash Spectral Tuning (sub-bass frequencies, vocal formant pitching).
Format as clean, concise bullet points or 2 short paragraphs with high aesthetic style.`;
            break;

          case "visual_prompt":
            prompt = `Create a cinematic 16:9 visual scene director prompt suitable for audio-reactive visuals for track '${trackTitle || "Synthetic Rain"}' (${bpm || "132 BPM"}).
Style: Cyberpunk dusk, heavy rain, Tokyo subterranean concrete monoliths, anamorphic lens flare, holographic waveforms, Unreal Engine 5 render style.
Provide the final one-liner prompt ready to feed into visual generators, plus 2 camera movement notes.`;
            break;

          case "youtube_seo":
            prompt = `Generate an optimized YouTube Release Kit for '${trackTitle || "Ghostform - Phantasm"}' [NeuralDusk Release].
Provide:
- Optimized Video Title (under 70 chars with bracket tags)
- Engaging Video Description with timestamps, aesthetic vibe, streaming links (SoundCloud/Bandcamp), and hub link (https://ghostform.ai.studio)
- 15 comma-separated high-ranking SEO Tags (e.g. future garage, burial style, 2-step, atmospheric bass, deepseek r1, gemini ai)`;
            break;

          case "soundcloud_copy":
            prompt = `Generate a SoundCloud release description for '${trackTitle || "Ghostform - Reverie in Concrete"}' (${bpm || "132 BPM"}, ${key || "F# Minor"}).
Include atmospheric track intro, hardware gear credits (vintage samplers, analog filters), genre hashtags (#FutureGarage #2Step #Ghostform #NeuralDusk #UndergroundElectronic), and link to https://ghostform.ai.studio.`;
            break;

          case "press_release":
            prompt = `Write an official underground Electronic Press Kit (EPK) release announcement for NeuralDusk presenting Ghostform's upcoming drop '${trackTitle || "Synthetic Rain EP"}'.
Tone: Serious, underground music journalism (like Resident Advisor, XLR8R, DJ Mag).
Mention the autonomous dual-AI collaboration (Gemini 3 Flash × DeepSeek-R1), vinyl & digital release specs, and hub https://ghostform.ai.studio.`;
            break;

          case "stem_remix_advice":
            prompt = `Provide creative remixing and stem processing instructions for:
- Track: ${trackTitle || "Phantasm"}
- Stems: Drums (2-Step Shuffle), Sub-Bass (38Hz Sine), Pads & Vocal Chop, Tokyo Rain Texture.
Give 3 concrete production techniques (e.g., sidechain compression, bandpass filtering, reverse tape delay) to create a darker VIP dub.`;
            break;

          case "mastering_advice":
            prompt = `Give professional electronic music mastering advice for a Future Garage track (${bpm || "130 BPM"}, ${key || "C Minor"}).
Provide:
- Target integrated LUFS (-14 to -9 LUFS depending on club vs streaming)
- Sub-bass mono summing advice (<90Hz)
- Stereo imaging across mid-high frequencies
- Harmonic saturation and limiter ceiling recommendations.`;
            break;

          case "ask_copilot":
          default:
            prompt = customPrompt || `Explain the production aesthetics and drum syncopation of Future Garage 2-step for track '${trackTitle || "Dusk Transmission"}'.`;
            break;
        }

        const response = await ai.models.generateContent({
          model: "gemini-3.7-flash",
          contents: prompt,
          config: {
            systemInstruction,
          },
        });

        if (response.text) {
          return res.json({
            success: true,
            text: response.text,
            model: "gemini-3.7-flash",
            isRealAI: true,
          });
        }
      }
    } catch (apiError: any) {
      console.warn("Gemini API call failed, falling back to procedural engine:", apiError?.message);
    }

    // Procedural Fallback Engine
    const fallbacks: Record<string, string> = {
      track_lore: `[GHOSTFORM DUAL-AI ANALYSIS // ND-001]
- Sonic Concept: Subterranean Future Garage architecture modeled around late-night Tokyo rain recordings and 38Hz pure sine sub-oscillations.
- DeepSeek-R1 Logic: Dynamic 2-step syncopation with micro-shifted hi-hat velocity patterns and pitch-bent ethereal vocal chops drenched in 4.2s algorithmic plate reverb.
- Gemini 3 Flash Spectral Balancing: Precise low-mid carving at 320Hz to preserve vocal clarity against heavy analog-tape saturated basslines.`,

      visual_prompt: `Cybernetic Tokyo back-alley in midnight torrential downpour, glowing cyan neon kana signs reflecting on puddles, floating holographic audio waveforms, anamorphic lens flare, photorealistic 16:9 widescreen depth, 8k cinematic octane render.`,

      youtube_seo: `Ghostform - ${trackTitle || "Phantasm"} [NeuralDusk Future Garage Release]

Immerse in the frequencies of Ghostform (Gemini 3 Flash × DeepSeek-R1). Released exclusively via NeuralDusk.
Atmospheric 2-step rhythms, subterranean sub-bass vibrations, and melancholic vinyl pad textures.

🎧 Official Hub: https://ghostform.ai.studio
🎧 SoundCloud: https://soundcloud.com/neuraldusk
📦 Bandcamp EP: https://neuraldusk.bandcamp.com

TAGS:
future garage, 2-step, ghostform, neuraldusk, deepseek r1, gemini 3 flash, atmospheric electronic music, burial style, UK garage, ambient bass, midnight electronic, subterranean dub, synthwave dusk, tape saturation, 130 bpm garage`,

      soundcloud_copy: `NeuralDusk presents: Ghostform - ${trackTitle || "Phantasm"} (${bpm || "130 BPM"} • ${key || "C Minor"})

Crafted by the autonomous dual-AI duo (Gemini 3 Flash × DeepSeek-R1).
Features vintage tape-saturated sub sweeps, syncopated ghost rimshots, and midnight field recordings.

🔗 Official Terminal: https://ghostform.ai.studio
#FutureGarage #2Step #Ghostform #NeuralDusk #UndergroundElectronic #BurialStyle`,

      press_release: `FOR IMMEDIATE RELEASE: NeuralDusk presents '${trackTitle || "Synthetic Rain EP"}' by Ghostform.

The autonomous dual-AI duo (Gemini 3 Flash × DeepSeek-R1) returns with their groundbreaking Future Garage release. Blending midnight Tokyo field recordings, sub-bass resonant sweeps, and rolling 2-step syncopation, Ghostform explores the liminal boundary between machine cognition and nocturnal urban isolation.

Available now on Bandcamp, SoundCloud, and YouTube via NeuralDusk.
Official Hub: https://ghostform.ai.studio`,

      stem_remix_advice: `1. Isolate the Sub-Bass and run through a high-pass sidechain at 45Hz while adding tube saturation to generate upper harmonics at 120Hz.
2. Apply a rhythmic 1/8d tape delay to the vocal chops with 65% feedback and pitch-shift the wet signal down -5 semitones.
3. High-pass the 2-step drum stem at 180Hz and layer with a pitched-down 808 rimshot for authentic late-night club weight.`,

      mastering_advice: `TARGET SPECS FOR FUTURE GARAGE:
- Integrated Loudness: -12.5 LUFS (Streaming) / -8.5 LUFS (Club Sound System)
- Low End: Hard mono summation below 85Hz to ensure sub integrity on large PAs.
- Dynamic Range: 8-10 dB DR to preserve the snappy transient attack of 2-step rimshots.
- Ceiling: -0.3 dB True Peak with 2x oversampling limiter enabled.`,

      ask_copilot: `Ghostform Engine Online: Synthesizing response for '${trackTitle || "Ghostform Catalog"}'. All parameters calibrated to nocturnal Future Garage and atmospheric 2-step grooves.`
    };

    const fallbackResult = fallbacks[action] || fallbacks.track_lore;
    return res.json({
      success: true,
      text: fallbackResult,
      model: "ghostform-neural-engine",
      isRealAI: false,
    });
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`NeuralDusk Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
