import { chromium } from 'playwright';
const OUT = process.argv[2];
const b = await chromium.launch({ headless: true });
const p = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
await p.goto('http://127.0.0.1:8010/sklep', { waitUntil: 'networkidle' });
await p.screenshot({ path: `${OUT}/sklep-tones.png`, fullPage: true });
await b.close();
console.log('ok');
