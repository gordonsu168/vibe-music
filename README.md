# Vibe Music CLI (`vibe`) 🎵

A terminal wrapper that brings **live-coding music (via Strudel)** to your AI CLI workflows. It listens to what you type and how the AI responds, dynamically generating ambient, electronic music based on the context.

## How It Works

`vibe` intercepts the standard input (`stdin`) and standard output (`stdout`) of any CLI tool you run through it. 
It uses a hidden headless Chrome browser to run [Strudel](https://strudel.cc/), a live-coding music environment based on the Web Audio API.

### The 4 States of Vibe
1. **Idle:** Waiting for your input. (Slow, ambient `sine` waves).
2. **Thinking:** You just pressed Enter. (A steady pulsing `triangle` wave acting as a heartbeat).
3. **Generating:** The AI is rapidly streaming output. (Fast arpeggios using `square` or `sawtooth` waves).
4. **Error:** The process exited with a non-zero code. (Dissonant, distorted chords).

### Prompt-Driven Vibe (Phase 2)
The music dynamically alters based on the text you typed right before hitting enter!
* **Urgent Mode:** If your prompt contains `fix`, `bug`, or `error`, the music shifts to a minor scale with aggressive sawtooth synths.
* **Creative Mode:** If your prompt contains `create`, `design`, or `make`, the music shifts to an uplifting pentatonic scale.
* **High Load Mode:** If your prompt is very long (>50 characters), the BPM/speed of the Thinking and Generating music doubles to reflect the complexity.

## Installation

This project is built with Node.js and TypeScript.

```bash
# Clone or navigate to the project directory
cd vibe-music

# Install dependencies
npm install

# Build the TypeScript files
npm run build

# Link the CLI globally so you can use 'vibe' anywhere
npm link
```

## Usage

Simply prepend `vibe` to whatever CLI command you normally run!

**Test with the mock AI script:**
```bash
vibe node mock-ai.js
```

**Use with real AI Assistants:**
```bash
vibe claude-code
# or
vibe gemini
# or even just a normal shell!
vibe bash
```

## Troubleshooting
* **No Sound:** Headless Chrome sometimes blocks Web Audio. The wrapper is configured to launch Chrome with `headless: false` but moves the window completely off-screen (`-2000, -2000`) so it doesn't bother you.
* **Process Won't Exit:** `Ctrl+C` is properly intercepted by the wrapper to gracefully close the audio engine before terminating the wrapped process.

## Built With
* [Node.js `child_process`](https://nodejs.org/api/child_process.html)
* [Puppeteer-core](https://pptr.dev/)
* [Strudel Web Audio](https://strudel.cc/)