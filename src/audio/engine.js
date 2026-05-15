"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AudioEngine = void 0;
const puppeteer_core_1 = __importStar(require("puppeteer-core"));
const path_1 = __importDefault(require("path"));
class AudioEngine {
    browser = null;
    page = null;
    async init() {
        // Need to find the correct Chrome/Chromium executable path for macOS
        // Usually it's in Applications. 
        const executablePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
        this.browser = await puppeteer_core_1.default.launch({
            executablePath,
            headless: true, // We want it running in the background
            args: [
                '--autoplay-policy=no-user-gesture-required', // Allow audio to play without user interaction
                '--disable-web-security' // Prevent some CORS issues if loading local/remote assets
            ]
        });
        this.page = await this.browser.newPage();
        // Expose a way to log browser console to node console for debugging
        this.page.on('console', msg => console.log('Browser:', msg.text()));
        const filePath = path_1.default.join(__dirname, 'index.html');
        await this.page.goto(`file://${filePath}`);
        // Wait for and initialize the audio engine in the browser
        await this.page.waitForFunction('typeof window.startAudioEngine === "function"');
        await this.page.evaluate(() => {
            // @ts-ignore
            return window.startAudioEngine();
        });
    }
    async play(state) {
        if (!this.page)
            return;
        let code = '';
        switch (state) {
            case 'Idle':
                // Very ambient, slow
                code = `s("sine").room(0.8).cutoff(400).sustain(4).slow(2)`;
                break;
            case 'Thinking':
                // Steady, anticipation
                code = `note("<c3 e3>").s("kick").fast(2).room(0.2)`;
                break;
            case 'Generating':
                // Fast flow
                code = `note("c4 d4 e4 g4".fast(4)).s("synth").room(0.5).delay(0.5)`;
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
exports.AudioEngine = AudioEngine;
//# sourceMappingURL=engine.js.map