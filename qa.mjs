export default async function run(page, ui) {
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.click('#gift', { force: true });
  await page.waitForSelector('#letter-stage:not(.hidden)', { timeout: 5000 });
  for (let i = 0; i < 4; i++) {
    await page.waitForSelector('#letter-stage:not(.hidden) .choice-btn', { timeout: 5000 });
    await page.click('#letter-stage:not(.hidden) .choice-btn');
    if (await page.$('#error-box:not(.hidden)')) await page.click('#error-ok');
  }
  await page.waitForSelector('#pop-overlay:not(.hidden)', { timeout: 5000 });
  for (const [i, id] of ['pop-popper', 'pop-cake', 'pop-balloon'].entries()) {
    await page.waitForSelector(`#${id}.showing`, { timeout: 10000 });
    await page.waitForTimeout(450);            // let stepIn animation settle
    await page.screenshot({ path: `C:/Users/Jeff/OneDrive/Desktop/PONY 27TH BIRHTDAY/qa-step${i + 1}-${id.slice(4)}.png` });
  }
  await page.waitForSelector('#main-screen.active', { timeout: 15000 });
  await page.waitForTimeout(1200);
  const musicState = await page.evaluate(() => ({
    playing: window.musicPlaying,
    mainActive: document.getElementById('main-screen').classList.contains('active')
  }));
  await page.screenshot({ path: 'C:/Users/Jeff/OneDrive/Desktop/PONY 27TH BIRHTDAY/qa-main.png' });
  return { musicState, errors };
}
