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
Object.defineProperty(exports, "__esModule", { value: true });
const pty = __importStar(require("node-pty"));
const engine_1 = require("./audio/engine");
async function main() {
    const args = process.argv.slice(2);
    if (args.length === 0) {
        console.error("Usage: vibe <command> [args...]");
        process.exit(1);
    }
    const command = args[0];
    const commandArgs = args.slice(1);
    console.log(`Starting Vibe wrapper for: ${command} ${commandArgs.join(' ')}`);
    const engine = new engine_1.AudioEngine();
    await engine.init();
    console.log('🎵 Vibe Music Engine Initialized');
    // Start with Idle state
    await engine.play('Idle');
    const ptyProcess = pty.spawn(command, commandArgs, {
        name: 'xterm-color',
        cols: process.stdout.columns || 80,
        rows: process.stdout.rows || 24,
        cwd: process.cwd(),
        env: process.env
    });
    let currentState = 'Idle';
    let outputBuffer = '';
    let idleTimeout = null;
    let thinkingTimeout = null;
    const setState = async (newState) => {
        if (currentState !== newState) {
            currentState = newState;
            await engine.play(currentState);
        }
    };
    const resetIdleTimeout = () => {
        if (idleTimeout)
            clearTimeout(idleTimeout);
        idleTimeout = setTimeout(() => {
            if (currentState === 'Generating' || currentState === 'Thinking') {
                setState('Idle');
            }
        }, 2000); // 2 seconds of silence = Idle
    };
    ptyProcess.onData((data) => {
        process.stdout.write(data);
        outputBuffer += data;
        // If we get data quickly, we are generating
        if (currentState === 'Idle' || currentState === 'Thinking') {
            setState('Generating');
        }
        resetIdleTimeout();
    });
    // Capture standard input and pass to pty
    process.stdin.on('data', (data) => {
        ptyProcess.write(data.toString());
        // When user types and hits enter, transition to thinking
        if (data.toString().includes('\r') || data.toString().includes('\n')) {
            setState('Thinking');
            // Thinking might end up being overridden by Generating if data streams immediately.
            resetIdleTimeout();
        }
    });
    ptyProcess.onExit(async ({ exitCode, signal }) => {
        if (exitCode !== 0) {
            await setState('Error');
            // play error sound for a bit before exiting
            setTimeout(async () => {
                await engine.stop();
                process.exit(exitCode);
            }, 3000);
        }
        else {
            await engine.stop();
            process.exit(0);
        }
    });
    // Handle window resize
    process.stdout.on('resize', () => {
        ptyProcess.resize(process.stdout.columns, process.stdout.rows);
    });
    // Make stdin raw so we can capture individual keystrokes like a real terminal
    if (process.stdin.isTTY) {
        process.stdin.setRawMode(true);
    }
}
main().catch(err => {
    console.error(err);
    process.exit(1);
});
//# sourceMappingURL=index.js.map