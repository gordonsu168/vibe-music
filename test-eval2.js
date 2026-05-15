const puppeteer = require('puppeteer-core');
const http = require('http');
const fs = require('fs');
const path = require('path');
(async () => {
    const filePath = path.join(__dirname, 'dist/audio/index.html');
    const server = http.createServer((req, res) => {
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(fs.readFileSync(filePath));
    });
    await new Promise(r => server.listen(0, '127.0.0.1', r));
    const port = server.address().port;
    const browser = await puppeteer.launch({
        executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        headless: false,
    });
    const page = await browser.newPage();
    await page.goto('http://127.0.0.1:' + port);
    await page.waitForFunction('typeof window.startAudioEngine === "function"');
    await page.evaluate(() => window.startAudioEngine());
    await new Promise(r => setTimeout(r, 1000));
    
    page.on('console', msg => console.log('BROWSER LOG:', msg.text()));
    
    const result = await page.evaluate(() => {
        try {
            const code = `
setcps(0.35)

stack(
  sound("square")
    .note("e5 c5 ~ g4 ~ ~ ~ g4 a4 f4 f4 a4 b4 g4 g4 b4 c5 ~ ~ ~")
    .sustain(0.12)
    .gain(0.6),

  sound("square")
    .note("g4 e4 ~ c4 ~ ~ ~ b3 c4 a3 a3 c4 d4 b3 b3 d4 e4 ~ ~ ~")
    .sustain(0.15)
    .gain(0.4)
)
            `;
            // simulate playPattern
            if (window.evaluateCode) {
                const pattern = window.evaluateCode(code);
                return typeof pattern === 'object' ? "Pattern Returned" : String(pattern);
            }
            return "evaluateCode not found";
        } catch(e) {
            return "ERROR: " + e.message;
        }
    });
    console.log("Evaluation Result:", result);
    
    await browser.close();
    server.close();
    process.exit(0);
})();
