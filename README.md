# Vibe Music CLI (`vibe`) 🎵

**vibe-music** is an experimental, transparent terminal wrapper that brings **live-coding electronic music (via Strudel)** to your AI CLI workflows (like `claude-code`, `gemini-cli`, etc.). 

It listens to your typing patterns and the AI's response streams to dynamically generate ambient, generative music based on the context—creating a deeply immersive, "flow state" coding environment.

---

## 🎯 Current Project Status (MVP)

The core engine is built, tested, and fully functional. We have successfully overcome several challenging technical hurdles to ensure a seamless experience:

*   **100% UI Transparency:** By utilizing macOS native `script` side-channel logging and `stdio: 'inherit'`, `vibe` passes full TTY control back to the target CLI. This means interactive tools (like Claude) retain their colors, spinners, and interactive prompts flawlessly. `vibe` is completely invisible on your screen.
*   **Audio Engine CORS Bypass:** Browsers block Web Audio API (`AudioWorklet`) from `file://` URLs. We solved this by spinning up an ephemeral local HTTP server inside the Node wrapper to serve the Strudel HTML engine.
*   **Invisible Background Execution:** Puppeteer launches Chrome with `headless: false` (to bypass OS audio restrictions) but immediately moves the window coordinates to `-2000, -2000`, making it a true, silent background service.
*   **Native Synthesis:** We dropped external audio samples in favor of Web Audio's built-in synthesizers (`sine`, `square`, `triangle`, `sawtooth`) for zero-dependency, instant startup.

## 🎵 How The Music Works

### 1. The 4 Activity States
The Node wrapper heuristically analyzes the data stream and keystroke pauses to determine the current state:
1.  **Idle:** You are thinking/typing. (Slow, ambient `sine` waves).
2.  **Thinking:** You just pressed Enter. (A steady pulsing `triangle` wave acting as an anticipation heartbeat).
3.  **Generating:** The AI is rapidly streaming text. (Fast, energetic arpeggios using `square` or `sawtooth` waves).
4.  **Error:** The process exited with a non-zero code. (Dissonant, distorted chords).

### 2. Prompt-Driven Vibe
The wrapper intercepts the text you typed right before hitting Enter to inject "emotion" into the music:
*   **Urgent Mode:** If your prompt contains `fix`, `bug`, or `error`, the music shifts to a tense minor scale (`<c2 d2>`) with aggressive sawtooth synths.
*   **Creative Mode:** If your prompt contains `create`, `design`, or `make`, the music shifts to an uplifting pentatonic scale (`<e3 g3>`) with bright triangle synths.
*   **High Load Mode:** If your prompt is long (>50 characters), the BPM of the generating music doubles, reflecting the AI's heavy lifting.

---

## 🚀 Open Roadmap (Plan for Tomorrow)

This file serves as our save point. Tomorrow, we can pick up from here and expand the project in any of the following directions:

### Phase 3: Advanced Musicality (Strudel Enhancements)
*   **Richer Arrangements:** Upgrade the current simple synthesizers to multi-track Strudel patterns (e.g., adding hi-hats, snares, generative basslines, and reverb effects).
*   **Dynamic Transitions:** Implement crossfading or smoother BPM ramping between the `Idle` and `Generating` states to make it sound like a continuous DJ mix.

### Phase 4: CLI Deep Integration
*   **Tool-Specific Hooks:** Detect *which* CLI is running (e.g., `claude` vs `gemini`) and assign a unique sonic "theme" or key signature to each assistant.
*   **Command Execution Sensing:** If the AI agent starts executing a local shell command (e.g., running tests or building), play a specific "working/compiling" sound effect.

### Phase 5: Architecture & Themes (The "8-Bit" Update)
*   **Theme Engine:** Refactor the audio generator to support a registry of switchable themes. Allow users to pass flags like `vibe --theme nes claude` or `vibe --theme lofi gemini`.
*   **Chiptune / 8-Bit Styles:** Implement a native "Super Mario/NES" style theme using pure Strudel `square` and `triangle` waves, zero reverb, and rapid arpeggios to authentically simulate retro game console audio.
*   **Cross-Platform Support:** The current 100% transparent logging relies on the macOS `script` command. We need a robust fallback or equivalent (like `unbuffer` or `pty.js` compiled reliably) for Linux/Windows.

---

## 💻 Installation & Usage

**Prerequisites:** macOS, Node.js.

```bash
cd vibe-music
npm install
npm run build
npm link
```

Simply prepend `vibe` to your normal workflow:

```bash
# Chat with AI natively, but with music!
vibe claude
vibe gemini

# Or test with the mock script:
vibe node mock-ai.js
```

### 🧪 Testing Scripts & Experiments

We have several standalone testing scripts to try out different audio capabilities and engine features without running the full CLI wrapper:

*   `node test-mario.js` - A clean, optimized 8-bit Mario theme using pure Strudel square and triangle waves, complete with retro white noise percussion.
*   `node test-gameover2.js` - Tests the dissonant game over/error state sounds.
*   `node test-once.js` & `node test-once-coin.js` - Short, one-shot sound effect tests (e.g. coin collection).
*   `node test-error.js` - Simulates the error state transition.
