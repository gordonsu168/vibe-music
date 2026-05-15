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
    
    await page.evaluate(() => {
        window.playPattern(`
(setcps(1.2), stack(
  sound("square").note("b4 f5 ~ f5 f5 e5 d5 c5 e4 ~ ~ e4 c4 ~ ~").sustain(0.1).gain(0.4),
  sound("triangle").note("~ ~ ~ g3 g3 a3 b3 c4 g2 ~ ~ c3 ~ ~ ~").gain(0.5)
))
        `);
    });
    
    await new Promise(r => setTimeout(r, 4000));
    await browser.close();
    server.close();
    process.exit(0);
})();
