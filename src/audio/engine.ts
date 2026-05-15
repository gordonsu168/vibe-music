import puppeteer, { Browser, Page } from 'puppeteer-core';
import path from 'path';
import http from 'http';
import fs from 'fs';

export class AudioEngine {
    private browser: Browser | null = null;
    private page: Page | null = null;
    private server: http.Server | null = null;
    private theme: string;

    constructor(theme: string = 'default') {
        this.theme = theme;
    }

    async init() {
        // Need to find the correct Chrome/Chromium executable path for macOS
        const executablePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

        // Start a local HTTP server to serve the HTML file. 
        // This prevents the "AudioWorkletNode cannot be created" error caused by file:// protocol security.
        const filePath = path.join(__dirname, 'index.html');
        this.server = http.createServer((req, res) => {
            fs.readFile(filePath, (err, data) => {
                if (err) {
                    res.writeHead(500);
                    res.end('Error loading index.html');
                } else {
                    res.writeHead(200, { 'Content-Type': 'text/html' });
                    res.end(data);
                }
            });
        });

        await new Promise<void>((resolve) => {
            this.server!.listen(0, '127.0.0.1', () => {
                resolve();
            });
        });

        const address = this.server.address();
        const port = typeof address === 'object' && address ? address.port : 8080;

        this.browser = await puppeteer.launch({
            executablePath,
            headless: false, // Must be false for Web Audio API to output sound reliably
            args: [
                '--autoplay-policy=no-user-gesture-required',
                '--disable-web-security',
                '--window-position=-2000,-2000', // Move window completely off-screen
                '--window-size=100,100', // Make it tiny
                '--disable-infobars',
                '--hide-scrollbars'
            ]
        });

        this.page = await this.browser.newPage();
        
        // Expose a way to log browser console to node console for debugging
        // this.page.on('console', msg => console.log('Browser:', msg.text()));

        await this.page.goto(`http://127.0.0.1:${port}`);

        // Wait for and initialize the audio engine in the browser
        await this.page.waitForFunction('typeof window.startAudioEngine === "function"');
        await this.page.evaluate(() => {
            // @ts-ignore
            return window.startAudioEngine();
        });

        // initAudioOnFirstClick was registered inside initStrudel. Now click to
        // fire its mousedown listener which resumes AudioContext + loads worklets.
        // The dispatchEvent in startAudioEngine handles this, but a real click
        // via Puppeteer is belt-and-suspenders.
        await this.page.mouse.click(10, 10);

        // Give worklet modules time to load after the click
        await new Promise(r => setTimeout(r, 500));
    }

    async play(state: 'Idle' | 'Thinking' | 'Generating' | 'Error', promptText: string = '') {
        if (!this.page) return;

        const text = promptText.toLowerCase();
        const isUrgent = text.includes('fix') || text.includes('error') || text.includes('bug');
        const isCreative = text.includes('create') || text.includes('design') || text.includes('make');
        const promptLength = promptText.length;

        const speedMultiplier = promptLength > 50 ? 2.0 : 1.0;

        let code = '';

        if (this.theme === 'nes') {
            // Authentic Super Mario Bros Themes transcribed for Strudel
            switch (state) {
                case 'Idle':
                    // Mario Underworld Theme (slow, waiting, mysterious)
                    code = `stack(
  note("[c4 ~ ~ ~ a3 ~ ~ ~ a#3 ~ ~ ~ ~ ~ ~ ~]").s("square").gain(0.15).shape(0.5),
  note("[c3 ~ ~ ~ a2 ~ ~ ~ a#2 ~ ~ ~ ~ ~ ~ ~]").s("triangle").gain(0.25)
).slow(2)`;
                    break;
                case 'Thinking':
                    // Coin sound (anticipation) - play exactly once per enter press
                    code = `note("b5 e6 ~ ~").s("square").gain(0.15).fast(2).once()`;
                    break;
                case 'Generating':
                    if (isUrgent) {
                        // Starman (Invincibility) Theme!
                        code = `stack(
  note("[c5 c5 c5 ~ c5 d5 ~ ~ b4 b4 b4 ~ b4 c5 ~ ~]").s("square").gain(0.2).shape(0.5),
  note("[c3 ~ c3 ~ c3 ~ c3 ~ g2 ~ g2 ~ g2 ~ g2 ~]").s("triangle").gain(0.25)
).slow(${1.5 / speedMultiplier})`;
                    } else {
                        // Super Mario Bros Main Overworld Theme!
                        // Using < > to play one measure per cycle
                        const marioMelody = "<[e5 e5 ~ e5 ~ c5 e5 ~ g5 ~ ~ ~ g4 ~ ~ ~] [c5 ~ ~ g4 ~ ~ e4 ~ ~ a4 ~ b4 ~ a#4 a4 ~] [g4 e5 g5 a5 ~ f5 g5 ~ e5 ~ c5 d5 b4 ~ ~ ~]>";
                        const marioBass = "<[d3 d3 ~ d3 ~ d3 d3 ~ g3 ~ ~ ~ g2 ~ ~ ~] [e3 ~ ~ c3 ~ ~ c3 ~ ~ f3 ~ g3 ~ f#3 f3 ~] [e3 c4 e4 f4 ~ d4 e4 ~ c4 ~ a3 b3 g3 ~ ~ ~]>";
                        code = `stack(
  note("${marioMelody}").s("square").gain(0.2).shape(0.4),
  note("${marioBass}").s("triangle").gain(0.25)
).slow(${2 / speedMultiplier})`;
                    }
                    break;
                case 'Error':
                    // Authentic 1985 Super Mario Bros "Game Over" Screen Theme
                    // Progression: F Major -> Db Major -> C Major
                    code = `stack(
  // Right Hand (Melody): C - G - E - A B A - Ab Bb Ab - G
  sound("square").note("c5 ~ g4 ~ e4 ~ a4 b4 a4 g#4 a#4 g#4 g4 ~ ~ ~").sustain(0.15).gain(0.4),
  // Left Hand (Bass Chords): F - Db - C
  sound("triangle").note("~ ~ ~ ~ ~ ~ f3 ~ ~ c#3 ~ ~ c3 ~ ~ ~").gain(0.5)
).slow(2)`;
                    break;
            }
        } else {
            // Default theme logic
            if (isUrgent) {
            // Aggressive, tense, minor scale, sawtooth, distortion
            const chordProg = "<[c4 d#4 g4] [g#3 c4 d#4] [f3 g#3 c4] [g3 b3 d4 f4]>";
            const arpPattern = "<[c4 d#4 g4 c5] [g#3 c4 d#4 g#4] [f3 g#3 c4 f4] [g3 b3 d4 g4]>";
            switch (state) {
                case 'Idle':
                    code = `stack(
  note("${chordProg}").slow(6).s("sawtooth").room(0.7).gain(0.2).cutoff(1000).shape(0.7),
  note("<c2 ~ g#1 ~ f1 ~ g1 ~>".slow(6)).s("square").room(0.5).gain(0.15).cutoff(400).shape(0.8)
)`;
                    break;
                case 'Thinking':
                    code = `stack(
  note("${chordProg}".slow(${3 / speedMultiplier})).s("sawtooth").room(0.4).gain(0.25).cutoff(1500).shape(0.8),
  note("<c2 ~ ~ ~ g#1 ~ ~ ~>".slow(${3 / speedMultiplier})).s("square").room(0.5).gain(0.2).cutoff(500)
)`;
                    break;
                case 'Generating':
                    code = `stack(
  note("${arpPattern}".fast(${speedMultiplier})).s("sawtooth").room(0.3).delay(0.2).gain(0.28).cutoff(2500).shape(0.9),
  note("<c2 ~ g#1 ~ f1 ~ g1 ~>".slow(4)).s("square").room(0.6).gain(0.18).cutoff(600).shape(0.8)
)`;
                    break;
                case 'Error':
                     code = `stack(
  note("<[c2 d#2] [f#2 a2]>".slow(2)).s("sawtooth").room(0.4).gain(0.25).cutoff(800).shape(0.9),
  note("<c1 ~ f#1 ~>".slow(3)).s("square").room(0.5).gain(0.2).cutoff(300)
)`;
                    break;
            }
        } else if (isCreative) {
            // Bright, uplifting, pentatonic, plucky triangle
            const chordProg = "<[c4 e4 g4 c5] [g3 b3 d4 g4] [a3 c4 e4 a4] [f3 a3 c4 f4]>";
            const arpPattern = "<[c4 e4 g4 c5 e5] [g3 b3 d4 g4 b4] [a3 c4 e4 a4 c5] [f3 a3 c4 f4 a4]>";
            switch (state) {
                case 'Idle':
                    code = `stack(
  note("${chordProg}").slow(6).s("triangle").room(0.8).gain(0.25).cutoff(1800),
  note("<c3 ~ g2 ~ a2 ~ f2 ~>".slow(6)).s("triangle").room(0.6).gain(0.2).cutoff(800)
)`;
                    break;
                case 'Thinking':
                    code = `stack(
  note("${chordProg}".slow(${3 / speedMultiplier})).s("triangle").room(0.6).gain(0.3).cutoff(2500).shape(0.3),
  note("<c3 ~ ~ ~ g2 ~ ~ ~>".slow(${3 / speedMultiplier})).s("triangle").room(0.5).gain(0.2).cutoff(1000)
)`;
                    break;
                case 'Generating':
                    code = `stack(
  note("${arpPattern}".fast(${speedMultiplier * 1.5})).s("triangle").room(0.5).delay(0.4).gain(0.3).cutoff(3000).shape(0.2),
  note("${chordProg}".slow(4)).s("triangle").room(0.8).gain(0.2).cutoff(1000),
  note("<c2 ~ g2 ~ a2 ~ f2 ~>".slow(4)).s("sine").room(0.7).gain(0.15).cutoff(400)
)`;
                    break;
                case 'Error':
                    code = `stack(
  note("<[c2 d#2] [f#2 a2]>".slow(2)).s("sawtooth").room(0.4).gain(0.25).cutoff(350).shape(0.3),
  note("<c1 ~ f#1 ~>".slow(3)).s("sine").room(0.5).gain(0.15).cutoff(100)
)`;
                    break;
            }
        } else {
            // Dreamy, ambient, slow, sine pads
            const chordProg = "<[c4 e4 g4 b4] [a3 c4 e4 g4] [f3 a3 c4 f4] [g3 b3 d4 g4]>";
            const arpPattern = "<[c4 e4 g4 b4 c5] [a3 c4 e4 g4 a4] [f3 a3 c4 f4 a4] [g3 b3 d4 g4 b4]>";
            switch (state) {
                case 'Idle':
                    // Ethereal ambient — slow-evolving pad with sparkles
                    code = `stack(
  note("${chordProg}").slow(6).s("sine").room(0.92).gain(0.22).cutoff(500).shape(0.4),
  note("<c2 ~ g2 ~ a2 ~ f2 ~>".slow(6)).s("triangle").room(0.85).gain(0.15).cutoff(180).shape(0.3),
  note("~ ~ ~ <[c5 e5] [g4 b4]>".slow(6)).s("sine").room(0.8).gain(0.1).cutoff(3000)
)`;
                    break;
                case 'Thinking':
                    // Gentle anticipation — warm pulse with bass
                    code = `stack(
  note("${chordProg}".slow(${3 / speedMultiplier})).s("triangle").room(0.55).gain(0.3).cutoff(800).shape(0.2),
  note("<c2 ~ ~ ~ g2 ~ ~ ~>".slow(${3 / speedMultiplier})).s("sine").room(0.7).gain(0.2).cutoff(250),
  note("~ ~ ~ <c4 e4>".slow(${3 / speedMultiplier})).s("triangle").room(0.5).gain(0.15).cutoff(1500)
)`;
                    break;
                case 'Generating':
                    // Flow state — cascading arpeggio with harmony
                    code = `stack(
  note("${arpPattern}".fast(${speedMultiplier})).s("triangle").room(0.45).delay(0.3).gain(0.32).cutoff(1200),
  note("${chordProg}".slow(4)).s("sine").room(0.82).gain(0.18).cutoff(400).shape(0.5),
  note("<c2 ~ g2 ~ a2 ~ f2 ~>".slow(4)).s("triangle").room(0.75).gain(0.15).cutoff(200)
)`;
                    break;
                case 'Error':
                    // Dissonant but musical — not jarring
                    code = `stack(
  note("<[c2 d#2] [f#2 a2]>".slow(2)).s("sawtooth").room(0.4).gain(0.25).cutoff(350).shape(0.3),
  note("<c1 ~ f#1 ~>".slow(3)).s("sine").room(0.5).gain(0.15).cutoff(100)
)`;
                    break;
            }
        }
        } // end of else block for default theme

        if (code) {
            try {
                await this.page.evaluate((strudelCode) => {
                    // @ts-ignore
                    window.playPattern(strudelCode);
                }, code);
            } catch (err) {
                // Ignore detached frame errors if the process is exiting
                // and the browser is being closed concurrently.
            }
        }
    }

    async stop() {
        if (this.browser) {
            await this.browser.close();
        }
        if (this.server) {
            this.server.close();
        }
    }
}
