// Mock AI CLI script for testing
const readline = require('readline');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: true
});

function ask() {
    rl.question('🤖 AI Prompt > ', (answer) => {
        if (answer.trim() === 'exit') {
            console.log('Goodbye!');
            process.exit(0);
        }
        
        if (answer.trim() === 'error') {
            console.error('Fatal error occurred!');
            process.exit(1);
        }

        console.log('\n[Thinking...]');
        
        // Simulate thinking time
        setTimeout(() => {
            console.log('\n[Generating response]');
            let count = 0;
            
            // Simulate token streaming
            const interval = setInterval(() => {
                process.stdout.write(`token_${count} `);
                count++;
                if (count > 20) {
                    clearInterval(interval);
                    process.stdout.write('\n\n');
                    ask();
                }
            }, 100);
        }, 3000);
    });
}

console.log('Welcome to Mock AI CLI. Type "exit" to quit, "error" to simulate crash.');
ask();
