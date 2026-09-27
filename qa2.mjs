export default async function run(page, ui) {
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.click('#gift', { force: true });
  for (let i = 0; i < 4; i++) {
    await page.waitForSelector('.choice-btn');
    await page.click('.choice-btn');
    if (await page.$('#error-box:not(.hidden)')) await page.click('#error-ok');
  }
  const emojiChecks = [];
  for (const [id, emoji] of [['pop-popper', '??'], ['pop-cake', '??'], ['pop-balloon', '??']]) {
    await page.waitForSelector(`#${id}.showing`, { timeout: 10000 });
    const t = await page.evaluate(([id, emoji]) => {
      const el = document.querySelector(`#${id} .pop-emoji`);
      return el ? { text: el.textContent, visible: !!el.offsetParent } : null;
    }, [id, emoji]);
    emojiChecks.push({ id, emoji, ...t });
    await page.waitForTimeout(900);
  }
  await page.waitForSelector('#main-screen.active', { timeout: 15000 });
  await page.waitForTimeout(1000);
  const chibi = await page.evaluate(() => {
    const els = [...document.querySelectorAll('.chibi-crawler')];
    return els.map(el => ({
      id: el.id,
      shown: el.classList.contains('shown'),
      visible: !!el.offsetParent,
      left: el.style.left, top: el.style.top,
      flip: el.style.getPropertyValue('--flip'),
      name: el.querySelector('.chibi-name')?.textContent
    }));
  });
  const cec = await page.$('#chibi-cecilion');
  const bb = await cec.boundingBox();
  await page.mouse.move(bb.x + 40, bb.y + 40);
  await page.mouse.down();
  await page.mouse.move(bb.x + 240, bb.y - 100, { steps: 8 });
  await page.mouse.up();
  await page.waitForTimeout(100);
  const afterDrag = await page.evaluate(() => {
    const el = document.getElementById('chibi-cecilion');
    return { left: el.style.left, top: el.style.top, dragging: el.classList.contains('dragging') };
  });
  await page.screenshot({ path: 'C:/Users/Jeff/OneDrive/Desktop/PONY 27TH BIRHTDAY/qa2-main.png' });
  return { emojiChecks, chibi, afterDrag, errors };
}
