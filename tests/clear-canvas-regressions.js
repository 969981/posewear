const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');
const { origin, serveSite } = require('./fixtures/site');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 960 }, locale: 'zh-CN', reducedMotion: 'reduce', serviceWorkers: 'block',
    });
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    await page.route('**/*', serveSite());
    await page.addInitScript(() => { localStorage.introX = '1'; });
    await page.goto(origin + '/#studio');
    await page.waitForFunction(() => window.WB && window.PoseWearCanvas);
    await page.evaluate(async () => {
      await WB.show();
      const after = await (await fetch('icon-192.png')).blob();
      await WB.db.put({ t: 1, after, prov: 'openai', mode: 'gen', prompt: 'saved image' });
      await WB.db.put({ t: 2, taskState: 'interrupted', taskId: 'mock-resumable' });
      await WB.db.refreshHist();
    });
    await page.click('#wbHist [data-t="1"]');
    await page.click('#wbCanvasSwitch [data-cv=board]');
    const note = page.locator('#wbCanvasTools [data-cv-act=note]');
    const clear = page.locator('#wbCanvasTools [data-cv-act=clear]');
    const confirm = page.locator('#wbClearDialog button[value=confirm]');
    await note.click();
    await page.fill('#wbCanvasNotes textarea', 'soft shadows');
    await page.click('details.adv summary');
    await page.fill('#wbExtra', 'red dress');
    await page.fill('#wbNeg', 'text');
    await page.fill('#wbPrompt', 'edited draft');
    await clear.click();
    assert.match(await page.textContent('#wbClearDesc'), /手动编辑的提示词.*补充要求.*负向提示词.*无法撤销/);
    await page.keyboard.press('Escape');
    assert.equal(await page.inputValue('#wbPrompt'), 'edited draft');
    assert.equal(await page.inputValue('#wbCanvasNotes textarea'), 'soft shadows');

    // Pause each conversion after JPEG encoding, including the result-to-person shortcut.
    await page.evaluate(() => {
      window.pendingPhotos = [];
      const encode = HTMLCanvasElement.prototype.toBlob;
      HTMLCanvasElement.prototype.toBlob = function (callback, ...args) {
        encode.call(this, blob => pendingPhotos.push(() => callback(blob)), ...args);
      };
    });
    const photo = path.join(__dirname, 'fixtures/person.png');
    await page.click('#wbCanvasOutputs .cv-hub-acts [data-out-act=use]');
    for (const id of ['wbFile', 'wbGFile', 'wbPoseFile', 'wbHairFile', 'wbSceneFile']) {
      await page.setInputFiles('#' + id, photo);
    }
    await page.waitForFunction(() => pendingPhotos.length === 6);
    assert.ok(await page.isDisabled('#wbGo'));
    await clear.click();
    await confirm.click();
    assert.deepEqual(await page.evaluate(() => {
      const { prompt, extra, neg } = JSON.parse(localStorage.wbDraft);
      return [prompt, extra, neg, WB._W.results.length, PoseWearCanvas.linkedNotesText()];
    }), [null, '', '', 0, '']);
    await page.fill('#wbPrompt', 'new draft');
    assert.ok(await page.isEnabled('#wbGo'), 'Cleared uploads must not block a new draft');
    await page.setInputFiles('#wbGFile', photo);
    await page.waitForFunction(() => pendingPhotos.length === 7);
    await page.evaluate(() => pendingPhotos.splice(0, 6).forEach(finish => finish()));
    assert.ok(await page.isDisabled('#wbGo'), 'Old callbacks must not finish the new upload');
    assert.deepEqual(await page.evaluate(() => {
      const { persons, garments, poses, extraRefs } = WB._W;
      return [persons.length, garments.length, poses.length, extraRefs.length];
    }), [0, 0, 0, 0]);
    await page.evaluate(() => pendingPhotos.pop()());
    await page.waitForFunction(() => WB._W.garments.length === 1 && !document.querySelector('#wbGo').disabled);

    // Read storage in the same event loop turn as confirmation, before any debounce can fire.
    await note.click();
    await page.fill('#wbCanvasNotes textarea', 'moonlight');
    await page.waitForFunction(() => JSON.parse(localStorage.wbCanvas).notes[0]?.text === 'moonlight');
    await clear.click();
    assert.deepEqual(await confirm.evaluate(button => {
      button.click();
      return JSON.parse(localStorage.wbCanvas).notes;
    }), []);
    await page.reload();
    await page.waitForFunction(() => window.WB && window.PoseWearCanvas);
    await page.evaluate(() => WB.show());
    assert.equal(await page.locator('#wbCanvasNotes textarea').count(), 0);
    assert.equal(await page.inputValue('#wbPrompt'), '');
    assert.deepEqual(await page.evaluate(async () => (await WB.db.records()).map(r => r.prompt || r.taskId)),
      ['saved image', 'mock-resumable']);
    assert.deepEqual(errors, []);
    console.log('PASS canvas clear cancels pending uploads, persists immediately and preserves history and tasks');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
