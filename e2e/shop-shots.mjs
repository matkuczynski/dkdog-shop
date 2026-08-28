import { chromium } from 'playwright';

const BASE = 'http://127.0.0.1:8010';
const OUT = process.argv[2] ?? '.';
const browser = await chromium.launch({ headless: true });
const errors = [];

const desktop = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await desktop.newPage();
page.on('pageerror', (err) => errors.push(String(err)));

await page.goto(`${BASE}/sklep`, { waitUntil: 'networkidle' });
await page.screenshot({ path: `${OUT}/sklep-desktop.png`, fullPage: true });

await page.click('button:has-text("Przysmaki")');
await page.waitForTimeout(900);
await page.screenshot({ path: `${OUT}/sklep-filtered.png`, fullPage: false });

await page.goto(`${BASE}/produkt/zwacz-wolowy-500g`, { waitUntil: 'networkidle' });
await page.screenshot({ path: `${OUT}/produkt-desktop.png`, fullPage: true });

await desktop.close();

const mobile = await browser.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
const mpage = await mobile.newPage();
mpage.on('pageerror', (err) => errors.push('mobile: ' + String(err)));

await mpage.goto(`${BASE}/sklep`, { waitUntil: 'networkidle' });
const shopScroll = await mpage.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
await mpage.screenshot({ path: `${OUT}/sklep-mobile.png`, fullPage: false });

await mpage.goto(`${BASE}/produkt/zwacz-wolowy-500g`, { waitUntil: 'networkidle' });
const productScroll = await mpage.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

await mobile.close();
await browser.close();

console.log(JSON.stringify({ shopScroll, productScroll, errors }));
