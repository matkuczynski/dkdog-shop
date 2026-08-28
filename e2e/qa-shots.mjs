import { chromium } from 'playwright';

const BASE = 'http://127.0.0.1:8010';
const OUT = process.argv[2] ?? '.';
const shots = [];

const browser = await chromium.launch({ headless: true });

async function snap(page, name, fullPage = true) {
  const path = `${OUT}/${name}.png`;
  await page.screenshot({ path, fullPage });
  shots.push(name);
}

// --- Desktop 1280 ---
const desktop = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await desktop.newPage();
const consoleErrors = [];
page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });
page.on('pageerror', (err) => consoleErrors.push(String(err)));

await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
await snap(page, 'home-desktop');

await page.goto(`${BASE}/kontakt`, { waitUntil: 'networkidle' });
await snap(page, 'kontakt-desktop');

// Empty submit -> validation errors
await page.click('button[type="submit"]');
await page.waitForSelector('p.text-danger', { timeout: 10000 });
await snap(page, 'kontakt-errors');

// Valid submit -> success panel
await page.fill('#contact-name', 'Jan Testowy');
await page.fill('#contact-email', 'jan@example.com');
await page.selectOption('#contact-topic', 'order');
await page.fill('#contact-message', 'Dzień dobry, mam pytanie o moje zamówienie nr 123.');
await page.check('input[type="checkbox"]');
await page.click('button[type="submit"]');
await page.waitForSelector('text=Dziękujemy za wiadomość!', { timeout: 10000 });
await snap(page, 'kontakt-success', false);

await desktop.close();

// --- Mobile 375 ---
const mobile = await browser.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
const mpage = await mobile.newPage();
mpage.on('pageerror', (err) => consoleErrors.push('mobile: ' + String(err)));

await mpage.goto(`${BASE}/kontakt`, { waitUntil: 'networkidle' });
const hasHScroll = await mpage.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
await snap(mpage, 'kontakt-mobile');

await mpage.click('button[aria-label="Otwórz menu"]');
await mpage.waitForTimeout(700);
await snap(mpage, 'mobile-menu', false);

await mobile.close();
await browser.close();

console.log(JSON.stringify({ shots, hasHScroll, consoleErrors }, null, 2));
