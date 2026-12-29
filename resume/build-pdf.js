// Renders resume/index.html to assets/maulik-chaudhary-resume.pdf with headless Chromium.
// The PDF uses the page's print styles: one plain black and white column.
// Usage (from the repository root): node resume/build-pdf.js
// Needs Playwright: npm i -g playwright && npx playwright install chromium
const path = require('path');
const { chromium } = require('playwright');

(async () => {
  const root = path.resolve(__dirname, '..');
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('file://' + path.join(root, 'resume', 'index.html'), { waitUntil: 'networkidle' });
  await page.emulateMedia({ media: 'print' });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({
    path: path.join(root, 'assets', 'maulik-chaudhary-resume.pdf'),
    format: 'A4',
    tagged: true,
    preferCSSPageSize: true,
  });
  await browser.close();
  console.log('Wrote assets/maulik-chaudhary-resume.pdf');
})();
