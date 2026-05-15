#!/usr/bin/env node
import { spawn } from 'child_process';
import { AudioEngine } from './audio/engine';

async function main() {
    const args = process.argv.slice(2);
    if (args.length === 0) {
        console.error("Usage: vibe <command> [args...]");
        process.exit(1);
    }

    const command = args[0] as string;
    const commandArgs = args.slice(1);

    console.log(`Starting Vibe wrapper for: ${command} ${commandArgs.join(' ')}`);

    const engine = new AudioEngine();
    await engine.init();
    console.log('🎵 Vibe Music Engine Initialized');
    
    // Start with Idle state
    await engine.play('Idle');

    const env = { ...process.env, FORCE_COLOR: '1' };
    const ptyProcess = spawn(command, commandArgs, {
        cwd: process.cwd(),
        env: env,
        stdio: ['pipe', 'pipe', 'pipe']
    });

    let currentState: 'Idle' | 'Thinking' | 'Generating' | 'Error' = 'Idle';
    let outputBuffer = '';
    let currentPromptBuffer = '';
    let lastPrompt = '';
    let idleTimeout: NodeJS.Timeout | null = null;
    let thinkingTimeout: NodeJS.Timeout | null = null;

    const setState = async (newState: 'Idle' | 'Thinking' | 'Generating' | 'Error', promptText?: string) => {
        if (currentState !== newState) {
            currentState = newState;
            await engine.play(currentState, promptText || lastPrompt);
        }
    };

    const resetIdleTimeout = () => {
        if (idleTimeout) clearTimeout(idleTimeout);
        idleTimeout = setTimeout(() => {
            if (currentState === 'Generating' || currentState === 'Thinking') {
                setState('Idle');
            }
        }, 2000); // 2 seconds of silence = Idle
    };

    const handleData = (data: Buffer) => {
        process.stdout.write(data);
        outputBuffer += data.toString();
        
        if (currentState === 'Idle' || currentState === 'Thinking') {
            setState('Generating');
        }
        resetIdleTimeout();
    };

    ptyProcess.stdout?.on('data', handleData);
    ptyProcess.stderr?.on('data', handleData);

    // Capture standard input and pass to child process
    process.stdin.on('data', async (data) => {
        const str = data.toString();

        // Handle Ctrl+C or Ctrl+D explicitly
        if (str === '\u0003' || str === '\u0004') {
            await engine.stop();
            process.exit(0);
        }

        ptyProcess.stdin?.write(data);
        
        // Handle backspace simply by ignoring, or let's just append normally
        // since we just need the vibe of the text.
        currentPromptBuffer += str;

        if (str.includes('\r') || str.includes('\n')) {
            const prompt = currentPromptBuffer.trim().replace(/[\r\n]/g, '');
            if (prompt.length > 0) {
                lastPrompt = prompt;
            }
            setState('Thinking', lastPrompt);
            currentPromptBuffer = '';
            resetIdleTimeout();
        }
    });

    ptyProcess.on('exit', async (exitCode) => {
        if (exitCode !== 0) {
            await setState('Error');
            setTimeout(async () => {
                await engine.stop();
                process.exit(exitCode ?? 1);
            }, 3000);
        } else {
            await engine.stop();
            process.exit(0);
        }
    });

    if (process.stdin.isTTY) {
        process.stdin.setRawMode(true);
    }
}

main().catch(err => {
    console.error(err);
    process.exit(1);
});
