import puppeteer, { Browser, Page } from 'puppeteer-core';
import path from 'path';

export class AudioEngine {
    private browser: Browser | null = null;
    private page: Page | null = null;

    async init() {
        // Need to find the correct Chrome/Chromium executable path for macOS
        // Usually it's in Applications. 
        const executablePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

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
        this.page.on('console', msg => console.log('Browser:', msg.text()));

        const filePath = path.join(__dirname, 'index.html');
        await this.page.goto(`file://${filePath}`);

        // Wait for and initialize the audio engine in the browser
        await this.page.waitForFunction('typeof window.startAudioEngine === "function"');
        await this.page.evaluate(() => {
            // @ts-ignore
            return window.startAudioEngine();
        });
    }

    async play(state: 'Idle' | 'Thinking' | 'Generating' | 'Error', promptText: string = '') {
        if (!this.page) return;

        let code = '';
        
        // Analyze prompt to determine vibe
        const text = promptText.toLowerCase();
        const isUrgent = text.includes('fix') || text.includes('error') || text.includes('bug');
        const isCreative = text.includes('create') || text.includes('design') || text.includes('make');
        const promptLength = promptText.length;
        
        // Base notes and instruments
        let thinkingNote = "<c3 e3>";
        let generatingArp = "c4 d4 e4 g4";
        let generatingSynth = "square";
        
        if (isUrgent) {
            thinkingNote = "<c2 d2>"; // Lower, more tense
            generatingArp = "c3 d#3 f3 g3"; // Minor scale
            generatingSynth = "sawtooth";
        } else if (isCreative) {
            thinkingNote = "<e3 g3>"; // Major, uplifting
            generatingArp = "e4 g4 a4 c5"; // Pentatonic
            generatingSynth = "triangle";
        }

        // Speed based on prompt length
        const baseSpeed = promptLength > 50 ? 4 : 2;
        const genSpeed = promptLength > 50 ? 8 : 4;

        switch (state) {
            case 'Idle':
                // Very ambient, slow
                code = `s("sine").room(0.8).cutoff(400).sustain(4).slow(2)`;
                break;
            case 'Thinking':
                // Steady, anticipation based on prompt
                code = `note("${thinkingNote}").s("triangle").fast(${baseSpeed}).room(0.2)`;
                break;
            case 'Generating':
                // Fast flow based on prompt
                code = `note("${generatingArp}".fast(${genSpeed})).s("${generatingSynth}").room(0.5).delay(0.5)`;
                break;
            case 'Error':
                // Dissonant, abrupt
                code = `note("c2 d#2 f#2").s("sawtooth").gain(0.8).distort(0.5)`;
                break;
        }

        if (code) {
            await this.page.evaluate((strudelCode) => {
                // @ts-ignore
                window.playPattern(strudelCode);
            }, code);
        }
    }

    async stop() {
        if (this.browser) {
            await this.browser.close();
        }
    }
}
