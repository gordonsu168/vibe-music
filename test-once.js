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
    
    await page.evaluate(() => {
        try {
            window.playPattern(`
stack(
  sound("square").note("c5 ~ g4 ~ e4 ~ a4 b4 a4 g#4 a#4 g#4 g4 ~ ~ ~").sustain(0.15).gain(0.4),
  sound("triangle").note("~ ~ ~ ~ ~ ~ f3 ~ ~ c#3 ~ ~ c3 ~ ~ ~").gain(0.5)
).slow(2).once()
            `);
        } catch(e) {
            console.error('EVAL ERROR:', e);
        }
    });
    
    await new Promise(r => setTimeout(r, 6000));
    await browser.close();
    server.close();
    process.exit(0);
})();
