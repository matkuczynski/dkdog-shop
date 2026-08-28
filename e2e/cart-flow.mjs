// End-to-end review: sweeps every public page for JS errors (the BenefitRow
// class of bug), then drives the full add-to-cart journey. Exits non-zero on
// any error or failed check.
import { chromium } from 'playwright';

const BASE = 'http://127.0.0.1:8010';
const OUT = process.argv[2] ?? '.';
const errors = [];
const checks = [];

function check(name, condition) {
    checks.push({ name, ok: !!condition });
    if (!condition) console.error(`CHECK FAILED: ${name}`);
}

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await context.newPage();
page.on('pageerror', (e) => errors.push(`pageerror: ${String(e)}`));
page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console(${page.url()}): ${m.text()}`);
});

// --- Part 1: error sweep across all public pages + interactions ---
const sweep = ['/', '/sklep', '/sklep?meat=konina', '/sklep?search=zwacz', '/produkt/zwacz-wolowy-500g', '/produkt/lapka-kacza-100g', '/kontakt', '/koszyk'];
for (const path of sweep) {
    await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle' });
}
await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
await page.click('button[aria-label="Szukaj"]');
await page.fill('input[role="combobox"]', 'k');
await page.waitForSelector('#search-results li');
await page.keyboard.press('Escape');

// Hit tygodnia carousel: slides render, next arrow scrolls, prev appears.
const carousel = page.getByTestId('hit-carousel');
check('hit carousel renders 9 slides', (await carousel.locator('li').count()) === 9);
check('carousel starts at the left edge', (await carousel.evaluate((el) => el.scrollLeft)) === 0);
check('prev arrow hidden at start', (await page.locator('button[aria-label="Przewiń w lewo"]').count()) === 0);
await page.click('button[aria-label="Przewiń w prawo"]');
await page.waitForFunction(() => document.querySelector('[data-testid="hit-carousel"]').scrollLeft > 100);
check('next arrow scrolls the carousel', true);
await page.waitForSelector('button[aria-label="Przewiń w lewo"]');
check('prev arrow appears after scrolling', true);

// --- Part 2: the add-to-cart journey ---
const badge = () => page.getByTestId('cart-badge');

await page.goto(`${BASE}/produkt/zwacz-wolowy-500g`, { waitUntil: 'networkidle' });
await page.click('button[aria-label="Zwiększ ilość"]'); // qty 2
await page.getByRole('button', { name: 'Do koszyka' }).first().click();
await page.waitForSelector('[data-testid="cart-badge"]');
check('badge shows 2 after adding qty 2', (await badge().textContent()) === '2');

await page.goto(`${BASE}/sklep?search=kacza`, { waitUntil: 'networkidle' });
await page
    .locator('article', { hasText: 'Łapka Kacza' })
    .filter({ hasText: '100 g' })
    .getByRole('button', { name: 'Do koszyka' })
    .click();
await page.waitForFunction(() => document.querySelector('[data-testid="cart-badge"]')?.textContent === '3');
check('badge shows 3 after card quick-add', true);

await page.goto(`${BASE}/koszyk`, { waitUntil: 'networkidle' });
check('cart has 2 rows', (await page.locator('[data-testid^="cart-row-"]').count()) === 2);
check('subtotal 87,00', (await page.textContent('body')).includes('87,00 zł'));
check('kurier total 101,90', (await page.textContent('body')).includes('101,90 zł'));

await page.click('input[name="shipping"][value="paczkomat"]');
await page.waitForFunction(() => document.body.textContent.includes('98,90 zł'));
check('paczkomat total 98,90', true);
await page.screenshot({ path: `${OUT}/koszyk-filled.png`, fullPage: true });

const beefRumenRow = page.getByTestId('cart-row-zwacz-wolowy-500g');
await beefRumenRow.getByRole('button', { name: 'Zwiększ ilość' }).click(); // 3 szt.
await page.waitForFunction(() => document.querySelector('[data-testid="cart-badge"]')?.textContent === '4');
await beefRumenRow.getByRole('button', { name: 'Zwiększ ilość' }).click(); // 4 szt. -> 167 zł -> free shipping
await page.waitForFunction(() => document.body.textContent.includes('Masz darmową dostawę'));
check('free shipping reached at 167,00', (await page.textContent('body')).includes('167,00 zł'));
check('shipping shows Gratis', (await page.textContent('body')).includes('Gratis'));
await page.screenshot({ path: `${OUT}/koszyk-free.png`, fullPage: true });

await page.getByRole('button', { name: 'Usuń Łapka Kacza 100g z koszyka' }).click();
await page.waitForFunction(() => document.querySelectorAll('[data-testid^="cart-row-"]').length === 1);
check('row removed via trash', true);

await page.getByRole('button', { name: 'Usuń Żwacz Wołowy 500g z koszyka' }).click();
await page.waitForFunction(() => document.body.textContent.includes('Twój koszyk jest pusty'));
check('empty state after removing everything', true);
check('badge hidden when empty', (await page.locator('[data-testid="cart-badge"]').count()) === 0);
await page.screenshot({ path: `${OUT}/koszyk-empty.png` });

await browser.close();

const failed = checks.filter((c) => !c.ok);
console.log(JSON.stringify({ checks: checks.length, failed: failed.map((f) => f.name), errors }, null, 1));
if (failed.length > 0 || errors.length > 0) process.exit(1);
