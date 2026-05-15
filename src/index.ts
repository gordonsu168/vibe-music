#!/usr/bin/env node
import { spawn } from 'child_process';
import { AudioEngine } from './audio/engine';
import fs from 'fs';
import path from 'path';
import os from 'os';

async function main() {
    let args = process.argv.slice(2);
    let theme = 'default';

    if (args.length >= 2 && args[0] === '--theme') {
        theme = args[1];
        args = args.slice(2);
    }

    if (args.length === 0) {
        console.error("Usage: vibe [--theme <name>] <command> [args...]");
        process.exit(1);
    }

    const command = args[0] as string;
    const commandArgs = args.slice(1);

    // Initialize audio engine silently
    const engine = new AudioEngine(theme);
    await engine.init();
    await engine.play('Idle');

    const isMac = process.platform === 'darwin';
    let ptyProcess;
    
    let logFile = '';
    let watcher: fs.FSWatcher | null = null;
    let pollInterval: NodeJS.Timeout | null = null;

    if (isMac) {
        // Use macOS `script` command to log the terminal session silently.
        // stdio: 'inherit' is the magic that passes 100% native control to the child CLI!
        logFile = path.join(os.tmpdir(), `vibe-${Date.now()}.log`);
        fs.writeFileSync(logFile, '');

        ptyProcess = spawn('script', ['-q', logFile, command, ...commandArgs], {
            cwd: process.cwd(),
            env: process.env,
            stdio: 'inherit' 
        });
    } else {
        // Fallback for non-macOS (no state tracking, but doesn't break CLI)
        ptyProcess = spawn(command, commandArgs, {
            cwd: process.cwd(),
            env: process.env,
            stdio: 'inherit' 
        });
    }

    let currentState: 'Idle' | 'Thinking' | 'Generating' | 'Error' = 'Idle';
    let idleTimeout: NodeJS.Timeout | null = null;
    let lastPrompt = '';
    let recentKeystrokes = ''; 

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
                recentKeystrokes = ''; // clear buffer on idle
            }
        }, 1500); // 1.5s of silence = Idle
    };

    const handleData = (str: string) => {
        recentKeystrokes += str;
        if (recentKeystrokes.length > 500) {
            recentKeystrokes = recentKeystrokes.slice(-500);
        }

        // If user hits enter
        if (str.includes('\r') || str.includes('\n')) {
            if (currentState === 'Idle') {
                lastPrompt = recentKeystrokes.replace(/[\r\n]/g, '').trim();
                setState('Thinking', lastPrompt);
            }
        }
        
        // Fast streaming data means generating
        if (str.length > 5 && (currentState === 'Idle' || currentState === 'Thinking')) {
            setState('Generating');
        }

        resetIdleTimeout();
    };

    if (logFile) {
        let filePosition = 0;
        const readLog = () => {
            try {
                const stat = fs.statSync(logFile);
                if (stat.size > filePosition) {
                    const fd = fs.openSync(logFile, 'r');
                    const buffer = Buffer.alloc(stat.size - filePosition);
                    fs.readSync(fd, buffer, 0, buffer.length, filePosition);
                    fs.closeSync(fd);
                    
                    filePosition = stat.size;
                    handleData(buffer.toString());
                }
            } catch (e) {
                // ignore
            }
        };

        // Combine watcher and polling for robust file tailing
        watcher = fs.watch(logFile, (eventType) => {
            if (eventType === 'change') readLog();
        });
        pollInterval = setInterval(readLog, 200);
    }

    ptyProcess.on('exit', async (exitCode) => {
        if (watcher) watcher.close();
        if (pollInterval) clearInterval(pollInterval);
        if (logFile && fs.existsSync(logFile)) fs.unlinkSync(logFile);

        if (exitCode !== 0) {
            await setState('Error');
            setTimeout(async () => {
                await engine.stop();
                process.exit(exitCode ?? 1);
            }, 6000);
        } else {
            // Give a short grace period to allow any concurrent 'Generating' state 
            // from the last output chunk to resolve before tearing down the browser.
            setTimeout(async () => {
                await engine.stop();
                process.exit(0);
            }, 500);
        }
    });
}

main().catch(err => {
    process.exit(1);
});
