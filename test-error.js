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
        args: [
            '--autoplay-policy=no-user-gesture-required',
            '--window-position=-2000,-2000',
            '--window-size=100,100',
        ]
    });

    const page = await browser.newPage();
    await page.goto('http://127.0.0.1:' + port);
    await page.waitForFunction('typeof window.startAudioEngine === "function"');
    await page.evaluate(() => window.startAudioEngine());
    await page.mouse.click(10, 10);
    await new Promise(r => setTimeout(r, 500));

    console.log('Playing NES Error (Game Over) sound...');
    await page.evaluate(() => {
        window.playPattern(`
stack(
  note("c5 g4 e4 [c4 ~] f4 [g4 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~]").s("square").gain(0.2),
  note("[c3 ~] g2 e2 [c2 ~] f2 [g2 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~]").s("triangle").gain(0.3)
).slow(2).once()
        `);
    });

    console.log('Playing for 6 seconds...');
    await new Promise(r => setTimeout(r, 6000));

    await browser.close();
    server.close();
    console.log('Done.');
    process.exit(0);
})();
