const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.join(__dirname, '..', 'src');
const mkImg = name => ({ t: name, m: name, i: name, o: name });
const angles = [
  { zh: '正面', en: 'front view', ...mkImg('icon-192.png') },
  { zh: '侧面', en: 'side view', ...mkImg('icon-512.png') },
];

const data = {
  'poses.json': [
    { id: '001', ti: '站姿一', zh: '站姿一', en: 'standing one', no: '1', cat: '站姿', line: '全身', lineEn: 'full body', angles },
    { id: '002', ti: '坐姿二', zh: '坐姿二', en: 'sitting two', no: '2', cat: '坐姿', line: '全身', lineEn: 'full body', angles },
  ],
  'depths.json': [
    { id: '001', pack: 'gia-depth', ti: '站姿一', zh: '站姿一', en: 'standing one', no: '1', cat: '站姿', line: '全身', lineEn: 'full body', angles },
  ],
  'costumes.json': [
    { id: 'c1', ti: '红色连衣裙', zh: '红色连衣裙', en: 'red dress', kw: 'red dress', no: '1', cat: '连衣裙', ...mkImg('swatch-demo.svg') },
    { id: 'c2', ti: '蓝色制服', zh: '蓝色制服', en: 'blue jacket', kw: 'blue jacket', no: '2', cat: '制服', ...mkImg('icon-512.png') },
  ],
  'portraits.json': [
    { id: 'p1', ti: '室内人像一', zh: '室内人像一', en: 'indoor portrait one', no: '1', cat: '室内', sec: '默认', st: '自然', ...mkImg('icon-192.png') },
    { id: 'p2', ti: '户外人像二', zh: '户外人像二', en: 'outdoor portrait two', no: '2', cat: '户外', sec: '默认', st: '自然', ...mkImg('icon-512.png') },
  ],
};

async function run() {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  try {
    const ctx = await browser.newContext({
      viewport: { width: 1366, height: 860 },
      reducedMotion: 'reduce',
      serviceWorkers: 'block',
      locale: 'zh-CN',
    });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));

    await page.addInitScript(() => {
      // Capture clipboard text & PNG image blobs deterministically in headless tests.
      window.__clipTexts = [];
      window.__clipBlobs = [];
      class MockClipboardItem {
        constructor(items) { this.items = items; }
      }
      window.ClipboardItem = MockClipboardItem;
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: {
          writeText: async text => { window.__clipTexts.push(text); },
          write: async items => {
            for (const item of items) {
              const map = item.items || {};
              for (const [type, blob] of Object.entries(map)) {
                const head = [...new Uint8Array(await blob.slice(0, 4).arrayBuffer())];
                window.__clipBlobs.push({ type, size: blob.size, head });
              }
            }
          },
        },
      });
    });

    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.hostname !== 'posewear.test') return route.abort();
      const file = url.pathname.slice(1) || 'index.html';
      if (file === 'swatch-demo.svg') {
        const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="90" height="120"><rect width="90" height="40" fill="#C8233C"/><rect y="40" width="90" height="40" fill="#2B5B84"/><rect y="80" width="90" height="40" fill="#2E8B57"/></svg>';
        return route.fulfill({ contentType: 'image/svg+xml', body: svg });
      }
      if (file.endsWith('.json')) return route.fulfill({ json: data[file] || [] });
      const source = path.join(root, file);
      if (fs.existsSync(source)) return route.fulfill({ path: source });
      return route.fulfill({ status: 404, body: '' });
    });

    // 1. Notan 3-tone & Silhouette inspection in Lightbox and Gesture Studio
    await page.goto('http://posewear.test/#costume');
    await page.locator('#grid .card').first().waitFor();
    await page.locator('#grid .card').first().locator('.phk').click();
    await page.locator('#lbTools [data-lt=gray]').waitFor({ state: 'visible' });
    await page.locator('#lbTools [data-lt=sil]').waitFor({ state: 'visible' });

    await page.keyboard.press('b');
    assert.deepEqual(
      await page.evaluate(() => ({
        gray: document.querySelector('#lbStage').classList.contains('gray'),
        notan: document.querySelector('#lbStage').classList.contains('notan'),
        label: document.querySelector('#lbTools [data-lt=gray] span').textContent,
      })),
      { gray: true, notan: false, label: '灰度' }
    );
    await page.keyboard.press('b');
    assert.deepEqual(
      await page.evaluate(() => ({
        gray: document.querySelector('#lbStage').classList.contains('gray'),
        notan: document.querySelector('#lbStage').classList.contains('notan'),
        label: document.querySelector('#lbTools [data-lt=gray] span').textContent,
      })),
      { gray: true, notan: true, label: '明度块面' }
    );
    await page.keyboard.press('u');
    assert.deepEqual(
      await page.evaluate(() => ({
        gray: document.querySelector('#lbStage').classList.contains('gray'),
        notan: document.querySelector('#lbStage').classList.contains('notan'),
        sil: document.querySelector('#lbStage').classList.contains('sil'),
      })),
      { gray: false, notan: false, sil: true },
      'Silhouette mode (U) should activate .sil and clear grayscale/notan'
    );
    await page.keyboard.press('Escape');
    assert.ok(!(await page.locator('#lbStage').evaluate(el => el.classList.contains('sil'))));

    // Gesture Studio Notan & Silhouette
    await page.locator('#sketchBtn').click();
    await page.locator('#sketch').waitFor({ state: 'visible' });
    await page.keyboard.press('b');
    assert.ok(await page.locator('#skFrame').evaluate(el => el.classList.contains('gray') && !el.classList.contains('notan')));
    await page.keyboard.press('b');
    assert.ok(await page.locator('#skFrame').evaluate(el => el.classList.contains('gray') && el.classList.contains('notan')));
    assert.equal(await page.locator('#sketch [data-skt=gray]').textContent(), '明度块面');
    await page.keyboard.press('u');
    assert.ok(await page.locator('#skFrame').evaluate(el => el.classList.contains('sil') && !el.classList.contains('gray')));
    await page.keyboard.press('Escape');
    assert.ok(await page.locator('#sketch').isHidden());
    console.log('PASS 3-tone Notan & Silhouette inspection in Lightbox and Gesture Studio');

    // 2. Side-by-Side Reference Compare Studio from Batch Bar & Floating Tray
    await page.locator('#libraryMenu summary').click();
    await page.locator('.tabs [data-tab=pose]').click();
    await page.locator('#grid .card').first().waitFor();
    await page.locator('#batchBtn').click();
    await page.locator('#grid .card').nth(0).click();
    await page.locator('#grid .card').nth(1).click();

    await page.locator('#bbar [data-b=cmp]').waitFor({ state: 'visible' });
    await page.locator('#bbar [data-b=cmp]').click();
    await page.locator('#cmpModal').waitFor({ state: 'visible' });
    assert.equal(await page.locator('#cmpGrid .cmp-card').count(), 2);
    assert.equal(await page.locator('#cmpGrid').getAttribute('data-n'), '2');
    assert.equal(await page.locator('#cmpCount').textContent(), '2 / 4');

    // Synced tools: flip (H), grid (G), gray/notan (B), silhouette (U), pose/depth pair (V)
    await page.keyboard.press('h');
    assert.equal(await page.locator('#cmpGrid .cmp-stage.flipped').count(), 2);
    await page.keyboard.press('g');
    assert.equal(await page.locator('#cmpGrid .lb-grid[data-mode=thirds]').count(), 2);
    await page.keyboard.press('b');
    assert.equal(await page.locator('#cmpGrid .cmp-stage.gray').count(), 2);
    await page.keyboard.press('b');
    assert.equal(await page.locator('#cmpGrid .cmp-stage.notan').count(), 2);
    assert.equal(await page.locator('#cmpModal [data-ct=gray] span').textContent(), '明度块面');
    await page.keyboard.press('u');
    assert.equal(await page.locator('#cmpGrid .cmp-stage.sil').count(), 2);
    assert.equal(await page.locator('#cmpGrid .cmp-stage.gray').count(), 0);
    await page.locator('#cmpModal [data-ct=pair]').waitFor({ state: 'visible' });
    await page.keyboard.press('v');
    assert.equal(await page.locator('#cmpGrid .cmp-card[data-type=depth]').count(), 1, 'V should switch pairable pose card to depth');
    await page.keyboard.press('v');
    assert.equal(await page.locator('#cmpGrid .cmp-card[data-type=pose]').count(), 2);

    // Inline angle switch inside compare card
    await page.locator('#cmpGrid .cmp-card').first().locator('[data-cai="1"]').click();
    assert.ok((await page.locator('#cmpGrid .cmp-card').first().locator('img').getAttribute('src')).includes('icon-512.png'));

    // Removing one card when 2 remain closes compare modal cleanly
    await page.locator('#cmpGrid .cmp-card').first().locator('[data-ca=rm]').click();
    await page.locator('#cmpModal').waitFor({ state: 'hidden' });

    // Exit batch mode, add 2 items to selection, and open Compare Studio from Floating Workspace Dock (#trayCmp)
    await page.locator('#bbar [data-b=x]').click();
    await page.locator('#grid .card').nth(0).locator('[data-a=sel]').click();
    await page.locator('#grid .card').nth(1).locator('[data-a=sel]').click();
    await page.locator('#trayFab').click();
    await page.locator('#trayCmp').waitFor({ state: 'visible' });
    await page.locator('#trayCmp').click();
    await page.locator('#cmpModal').waitFor({ state: 'visible' });
    await page.keyboard.press('Escape');
    await page.locator('#cmpModal').waitFor({ state: 'hidden' });
    await page.locator('#trayMin').click();
    console.log('PASS Side-by-Side Reference Compare Studio (batch bar, tray, synced tools, pair & angle switch)');

    // 3. Studio Creative Suite: 12 styles, camera shot, negative prompt, multi-ecosystem export, clipboard PNG, relay presets
    await page.locator('.tabs [data-tab=studio]').click();
    await page.waitForFunction(() => window.WB && APP.st.tab === 'studio');
    assert.ok(await page.locator('#wbCopyBoard').isHidden(), 'Copy PNG should stay hidden on sample board');
    assert.equal(await page.locator('#wbStyles .chip').count(), 12, 'Studio should offer 12 style presets');

    await page.locator('#wbExample').click();
    await page.waitForFunction(() => document.querySelectorAll('#wbBoardCards .board-idx').length >= 2);
    assert.ok(await page.locator('#wbCopyBoard').isVisible());

    // Copy Board PNG to clipboard
    await page.locator('#wbCopyBoard').click();
    await page.waitForFunction(() => window.__clipBlobs.length >= 1);
    const copiedPng = await page.evaluate(() => window.__clipBlobs[0]);
    assert.equal(copiedPng.type, 'image/png');
    assert.ok(copiedPng.size > 4000);
    assert.deepEqual(copiedPng.head, [137, 80, 78, 71]);

    // Style (Turnaround sheet) + Camera Shot (85mm) + Negative prompt fill
    assert.equal(await page.locator('#wbStyles .chip:visible').count(), 6);
    await page.click('#wbShowStyles');
    await page.locator('#wbStyles [data-style=sheet]').click();
    await page.click('#wbShowStyles');
    assert.ok(await page.locator('#wbStyles [data-style=sheet][aria-pressed=true]').isVisible());
    assert.match(await page.locator('#wbPrompt').inputValue(), /turnaround sheet/i);
    await page.selectOption('#wbShot', 'lens85');
    assert.match(await page.locator('#wbPrompt').inputValue(), /85mm portrait lens perspective/i);
    await page.locator('details.adv > summary').click();
    await page.locator('#wbNegFill').click();
    assert.match(await page.locator('#wbNeg').inputValue(), /malformed hands/i);
    assert.match(await page.locator('#wbPrompt').inputValue(), /Avoid: malformed hands/i);

    // Multi-ecosystem prompt formats (Midjourney / SD-NovelAI / JSON)
    await page.click('#wbRatios [data-value="2:3"]');
    assert.equal(await page.inputValue('#wbAR'), '2:3');
    const formatted = await page.evaluate(() => ({
      mj: WB.formatPrompt('mj'),
      sd: WB.formatPrompt('sd'),
      json: JSON.parse(WB.formatPrompt('json')),
    }));
    assert.match(formatted.mj, /--no malformed hands/i);
    assert.match(formatted.mj, /--ar 2:3/);
    assert.match(formatted.sd, /Negative prompt:\s*malformed hands/i);
    assert.equal(formatted.json.style, 'sheet');
    assert.equal(formatted.json.shot, 'lens85');
    assert.equal(formatted.json.aspectRatio, '2:3');
    assert.match(formatted.json.negativePrompt, /malformed hands/i);
    assert.ok(Array.isArray(formatted.json.references) && formatted.json.references.length >= 2);

    await page.locator('#wbFmtMenu summary').click();
    await page.locator('#wbFmtMenu [data-fmt=mj]').click();
    assert.ok(await page.evaluate(() => window.__clipTexts.some(t => t.includes('--ar 2:3'))));

    // Custom Relay Presets
    await page.locator('#wbCfg').click();
    await page.locator('[name=prov][value=custom]').check();
    await page.locator('#cfPresetsW').waitFor({ state: 'visible' });
    assert.equal(await page.locator('#cfPresets [data-preset]').count(), 6);
    await page.locator('#cfPresets [data-preset=xai]').click();
    assert.equal(await page.locator('#cfBase').inputValue(), 'https://api.x.ai');
    assert.equal(await page.locator('#cfProto').inputValue(), 'xai');
    assert.equal(await page.locator('#cfModel').inputValue(), 'grok-imagine-image-2.0');
    assert.equal(await page.locator('#cfProxy').isChecked(), true);
    await page.locator('#cfPresets [data-preset=flux]').click();
    assert.equal(await page.locator('#cfProto').inputValue(), 'json');
    assert.equal(await page.locator('#cfModel').inputValue(), 'flux-2-pro');
    await page.locator('#cfgX').click();
    console.log('PASS Studio 12 styles, camera shot, negative prompt, multi-ecosystem export, board clipboard PNG & relay presets');

    // 3b. Infinite Spatial Canvas Studio: spatial layout, wires, output hub, zoom/tidy, drag card, prompt-linked sticky note, Zen Focus
    assert.equal(await page.locator('#wbPh0').getAttribute('data-layout'), 'spatial');
    await page.locator('#wbCanvasOutputs .cv-hub').waitFor({ state: 'visible' });
    await page.waitForFunction(() => document.querySelectorAll('#wbCanvasWires path.cv-wire').length >= 2);

    // Zoom & Reset
    await page.locator('#wbCanvasZoom [data-cv-act=zin]').click();
    const zoomedPct = await page.locator('#wbZoomPct').textContent();
    await page.locator('#wbCanvasZoom [data-cv-act=zreset]').click();
    assert.equal(await page.locator('#wbZoomPct').textContent(), '100%');
    assert.notEqual(zoomedPct, '100%');

    // Toggle semantic wires off/on
    await page.locator('#wbCanvasTools [data-cv-act=wires]').click();
    assert.equal(await page.locator('#wbCanvasWires path').count(), 0);
    await page.locator('#wbCanvasTools [data-cv-act=wires]').click();
    await page.waitForFunction(() => document.querySelectorAll('#wbCanvasWires path.cv-wire').length >= 2);

    // Drag a reference card smoothly without falsely opening the picker
    const firstCard = page.locator('#wbBoardCards .board-card').first();
    const beforePos = await firstCard.evaluate(el => ({ l: parseFloat(el.style.left), t: parseFloat(el.style.top) }));
    const box = await firstCard.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 64, box.y + box.height / 2 + 32, { steps: 6 });
    await page.mouse.up();
    const afterPos = await firstCard.evaluate(el => ({ l: parseFloat(el.style.left), t: parseFloat(el.style.top) }));
    assert.ok(Math.abs(afterPos.l - beforePos.l) >= 32, 'Dragging card should move its spatial world position');
    assert.ok(await page.locator('#pk').isHidden(), 'Dragging card must not accidentally open picker');

    // Sticky Note with live prompt injection + toggle + delete
    await page.locator('#wbCanvasTools [data-cv-act=note]').click();
    const noteTa = page.locator('#wbCanvasNotes .cv-note textarea').first();
    await noteTa.waitFor({ state: 'visible' });
    await noteTa.fill('rim light dramatic haze');
    assert.match(await page.locator('#wbPrompt').inputValue(), /rim light dramatic haze/);
    await page.waitForFunction(() => document.querySelectorAll('#wbCanvasWires path.note-wire').length === 1);
    await page.locator('#wbCanvasNotes .cv-note [data-note-act=link]').first().click();
    assert.doesNotMatch(await page.locator('#wbPrompt').inputValue(), /rim light dramatic haze/);
    await page.locator('#wbCanvasNotes .cv-note [data-note-act=rm]').first().click();
    assert.equal(await page.locator('#wbCanvasNotes .cv-note').count(), 0);

    // Tidy & Zen Focus Canvas + Escape exit
    await page.locator('#wbCanvasTools [data-cv-act=tidy]').click();
    await page.locator('#wbCanvasZoom [data-cv-act=zen]').click();
    assert.ok(await page.locator('#studio').evaluate(el => el.classList.contains('zen')));
    assert.ok(await page.locator('#wbZenBar').isVisible());
    await page.keyboard.press('Escape');
    assert.ok(!(await page.locator('#studio').evaluate(el => el.classList.contains('zen'))));
    assert.ok(await page.locator('#wbZenBar').isHidden());
    console.log('PASS Infinite Spatial Canvas (drag, zoom, wires, output hub, prompt-linked sticky notes, Zen Focus)');

    // 3c. Independent Hair & Scene Studio sections + custom local image uploads (Issue #36)
    const samplePng = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAYAAACp8Z5+AAAAE0lEQVR42mP8z8BQz0AEYBxVSF8FAP8EAwX1o0K2AAAAAElFTkSuQmCC',
      'base64'
    );
    assert.ok(await page.locator('#wbHair .empty0').isVisible(), 'Hair section should be visible directly in Studio rail');
    assert.ok(await page.locator('#wbScene .empty0').isVisible(), 'Scene section should be visible directly in Studio rail');

    // Upload scene FIRST, then upload hair SECOND -> canonical order must put hair BEFORE scene!
    await page.setInputFiles('#wbSceneFile', { name: 'sunset-cafe.png', mimeType: 'image/png', buffer: samplePng });
    await page.locator('#wbScene .pick[data-type=scene]').waitFor({ state: 'visible' });
    await page.setInputFiles('#wbHairFile', { name: 'silver-wolfcut.png', mimeType: 'image/png', buffer: samplePng });
    await page.locator('#wbHair .pick[data-type=hair]').waitFor({ state: 'visible' });

    const hsTypes = await page.locator('#wbBoardCards .board-card').evaluateAll(els => els.map(el => el.dataset.type));
    const hairIdx = hsTypes.indexOf('hair');
    const sceneIdx = hsTypes.indexOf('scene');
    assert.ok(hairIdx >= 0 && sceneIdx > hairIdx, `Uploaded hair should precede scene on canvas: ${JSON.stringify(hsTypes)}`);

    // Dedicated EN prompts for uploaded hair & scene + keep-original-hairstyle suppressed
    const enPrompt = await page.locator('#wbPrompt').inputValue();
    assert.match(enPrompt, /Hairstyle: use image \d+ as the hairstyle reference\. Recreate its shape, length, parting, bangs, texture and color/i);
    assert.match(enPrompt, /Scene: use image \d+ as the environment reference\. Recreate its setting, background, spatial layout, palette and lighting/i);
    assert.doesNotMatch(enPrompt, /Preserve their face, identity, hairstyle,/i, 'Hair ref must omit keep-original-hairstyle clause');

    // Switch prompt language to ZH and verify dedicated Chinese hair & scene prompts
    await page.locator('#studio [data-pl=zh]').click();
    const zhPrompt = await page.locator('#wbPrompt').inputValue();
    assert.match(zhPrompt, /发型：按第 \d+ 张作为发型参考，准确还原发型轮廓、长度、分缝、刘海、质感与颜色/);
    assert.match(zhPrompt, /场景：按第 \d+ 张作为环境参考，还原其环境、背景、空间布局、色调与光线/);
    await page.locator('#studio [data-pl=en]').click();

    // Ensure localStorage.wbSel never stores null keys for uploaded hair/scene
    const savedExtraKeys = await page.evaluate(() => JSON.parse(localStorage.wbSel || '{}').x || []);
    assert.ok(savedExtraKeys.every(entry => typeof entry[0] === 'string' && entry[0].length > 0), 'wbSel.x must exclude local file uploads');

    // Remove uploaded hair & scene cleanly via their section remove buttons
    await page.locator('#wbHair [data-rm=other]').click();
    await page.locator('#wbScene [data-rm=other]').click();
    assert.equal(await page.locator('#wbHair .pick').count(), 0);
    assert.equal(await page.locator('#wbScene .pick').count(), 0);

    // 3d. Custom pose upload button, pick-more reveal, EN/ZH prompt output, wbSel safety, removal
    const beforePoseCount = await page.locator('#wbPo .pick').count();
    await page.setInputFiles('#wbPoseFile', { name: 'dynamic-leap.png', mimeType: 'image/png', buffer: samplePng });
    await page.waitForFunction(n => document.querySelectorAll('#wbPo .pick').length === n, beforePoseCount + 1);
    assert.ok(await page.locator('.pose-step .pick-more').isVisible(), 'Pose pick-more button should be visible once a pose is present');
    const enPosePrompt = await page.locator('#wbPrompt').inputValue();
    assert.match(enPosePrompt, /Pose: .*pose reference/i);
    assert.doesNotMatch(enPosePrompt, /pose reference\):\s*\./i, 'Uploaded pose prompt must not have dangling colon');
    assert.match(enPosePrompt, /Match the body posture, weight, orientation and limb placement from the uploaded pose reference image\./i);
    await page.locator('#studio [data-pl=zh]').click();
    const zhPosePrompt = await page.locator('#wbPrompt').inputValue();
    assert.match(zhPosePrompt, /姿势：.*姿势参考图/);
    assert.match(zhPosePrompt, /按上传的姿势参考图还原身体姿态、重心、朝向和四肢位置。/);
    await page.locator('#studio [data-pl=en]').click();
    const savedPoseKeys = await page.evaluate(() => JSON.parse(localStorage.wbSel || '{}').p || []);
    assert.ok(savedPoseKeys.every(entry => typeof entry[0] === 'string' && entry[0].length > 0), 'wbSel.p must exclude local pose file uploads');
    await page.locator('#wbPo [data-rm=pose]').last().click();
    assert.equal(await page.locator('#wbPo .pick').count(), beforePoseCount);
    console.log('PASS Independent Hair & Scene sections (custom uploads, canonical order, EN/ZH prompts, removal, persistence safety)');

    // 3e. Smart prompt merge (2 hairstyles without slot overwrite, $ replacement literal safety, freeform lock) & anti-autofill / Firefox key-mask fallback
    await page.setInputFiles('#wbHairFile', { name: 'hair-a.png', mimeType: 'image/png', buffer: samplePng });
    await page.waitForFunction(() => document.querySelectorAll('#wbHair .pick').length === 1);
    await page.setInputFiles('#wbHairFile', { name: 'hair-b.png', mimeType: 'image/png', buffer: samplePng });
    await page.waitForFunction(() => document.querySelectorAll('#wbHair .pick').length === 2);
    const twoHairAuto = await page.locator('#wbPrompt').inputValue();
    const hairLines = twoHairAuto.split('\n').filter(l => l.startsWith('Hairstyle:'));
    assert.equal(hairLines.length, 1, 'Two uploaded hairstyles should merge into one Hairstyle line');
    assert.match(hairLines[0], /use images \d+–\d+ together/i, 'Merged Hairstyle line should reference the full image range');
    const editedTwoHair = twoHairAuto.replace(hairLines[0], `${hairLines[0]} Keep silky shine.`) + '\nCustom mood note';
    await page.locator('#wbPrompt').fill(editedTwoHair);
    await page.locator('#wbStyles [data-style=anime]').click();
    const mergedTwoHair = await page.locator('#wbPrompt').inputValue();
    assert.ok(mergedTwoHair.includes(`${hairLines[0]} Keep silky shine.`), 'Edited merged Hairstyle line should be preserved');
    assert.ok(mergedTwoHair.includes('Custom mood note'), 'Custom appended note should survive merge');
    assert.match(mergedTwoHair, /cel shading/i, 'Newly chosen style should merge into Look line');

    // Dollar signs in nextAuto must be inserted literally without String.replace special patterns
    await page.locator('#wbReP').click();
    const basePrompt = await page.locator('#wbPrompt').inputValue();
    await page.locator('#wbPrompt').fill(`${basePrompt}\nTail note`);
    if (!(await page.locator('#wbExtra').isVisible())) await page.locator('.st-r .adv summary').click();
    await page.locator('#wbExtra').fill('price tag $& $$99');
    const dollarMerged = await page.locator('#wbPrompt').inputValue();
    assert.ok(dollarMerged.includes('price tag $& $$99'), 'nextAuto containing $& / $$ must not be corrupted by String.replace');
    assert.ok(dollarMerged.includes('Tail note'), 'Custom tail note should remain after $ replacement');
    await page.locator('#wbExtra').fill('');

    // Pure freeform prompt with no auto structure must remain untouched on style change
    await page.locator('#wbPrompt').fill('A minimal ink study of a crane.');
    await page.locator('#wbStyles [data-style=keep]').click();
    assert.equal(await page.locator('#wbPrompt').inputValue(), 'A minimal ink study of a crane.');
    await page.locator('#wbReP').click();
    await page.click('#wbShowStyles');
    await page.locator('#wbStyles [data-style=sheet]').click();
    await page.click('#wbShowStyles');
    while (await page.locator('#wbHair [data-rm=other]').count() > 0) {
      await page.locator('#wbHair [data-rm=other]').first().click();
    }

    // Anti-autofill attributes + Chromium CSS masking + Firefox password-on-open fallback
    const autofillAttrs = await page.evaluate(() => ['#q', '#pkQ', '#histQ', '#cmdQ', '#cfKey'].map(sel => {
      const el = document.querySelector(sel);
      return {
        sel,
        type: el?.type,
        ac: el?.getAttribute('autocomplete'),
        lp: el?.getAttribute('data-lpignore'),
        op: el?.getAttribute('data-1p-ignore'),
        bw: el?.getAttribute('data-bwignore'),
        masked: el?.classList.contains('key-mask'),
      };
    }));
    for (const a of autofillAttrs) {
      assert.equal(a.ac, 'off', `${a.sel} should disable autocomplete`);
      assert.equal(a.lp, 'true', `${a.sel} should set data-lpignore`);
      assert.equal(a.op, 'true', `${a.sel} should set data-1p-ignore`);
      assert.equal(a.bw, 'true', `${a.sel} should set data-bwignore`);
    }
    assert.equal(autofillAttrs.at(-1).type, 'text', '#cfKey should stay type=text when closed');
    assert.equal(autofillAttrs.at(-1).masked, true, '#cfKey should start masked via .key-mask');

    await page.locator('#wbCfg').click();
    assert.equal(await page.locator('#cfKey').evaluate(el => el.type), 'text');
    assert.equal(await page.locator('#cfKey').evaluate(el => el.classList.contains('key-mask')), true);
    await page.locator('#cfEye').click();
    assert.equal(await page.locator('#cfKey').evaluate(el => el.classList.contains('key-mask')), false);
    assert.equal(await page.locator('#cfEye').textContent(), '隐藏');
    await page.locator('#cfgX').click();

    // Simulate Firefox (no -webkit-text-security support): mask with type=password while open, reset to type=text on close
    await page.evaluate(() => { window._origCssSupports = CSS.supports; CSS.supports = () => false; });
    await page.locator('#wbCfg').click();
    assert.equal(await page.locator('#cfKey').evaluate(el => el.type), 'password');
    await page.locator('#cfEye').click();
    assert.equal(await page.locator('#cfKey').evaluate(el => el.type), 'text');
    await page.locator('#cfEye').click();
    assert.equal(await page.locator('#cfKey').evaluate(el => el.type), 'password');
    await page.locator('#cfgX').click();
    assert.equal(await page.locator('#cfKey').evaluate(el => el.type), 'text', '#cfKey must reset to type=text on close even without -webkit-text-security');
    await page.evaluate(() => { CSS.supports = window._origCssSupports; delete window._origCssSupports; });
    console.log('PASS Smart prompt merge (multi-slot hair, $ literal safety, freeform lock) & anti-autofill / Firefox key-mask fallback');

    // 4. Named Character & Scene Recipes (Save, Persist, Keep-Current-Pose Swap, Full Load, Delete+Undo, JSON Import)
    const savedPoseKey = await page.evaluate(() => WB._W.poses[0]?.k);
    assert.ok(savedPoseKey, 'Studio should have a pose selected from example');
    await page.evaluate(() => WB.addSelection({ portrait: APP.DATA.portrait }));
    await page.click('#wbPersonMode [data-pm=group]');
    assert.match(await page.evaluate(() => WB.plan().jobs[0].prompt), /^Tasteful fashion reference artwork\. All subjects are adults/);
    await page.locator('#wbRecipesBtn').click();
    await page.locator('#recipeBox').waitFor({ state: 'visible' });
    await page.fill('#rcpName', '银发机能风');
    await page.locator('#rcpSave').click();
    assert.equal(await page.locator('#wbRecipeN').textContent(), '1');
    assert.equal(await page.locator('#rcpList .recipe-name').first().textContent(), '银发机能风');
    const [download] = await Promise.all([page.waitForEvent('download'), page.click('#rcpExp')]);
    const [groupRecipe] = JSON.parse(fs.readFileSync(await download.path(), 'utf8')).recipes;
    assert.equal(groupRecipe.personMode, 'group');
    await page.keyboard.press('Escape');
    await page.locator('#recipeBox').waitFor({ state: 'hidden' });

    // Reload and verify recipe persistence
    await page.reload();
    await page.waitForFunction(() => window.WB && APP.st.tab === 'studio');
    assert.equal(await page.locator('#wbRecipeN').textContent(), '1');

    // Switch studio to a different pose and different style, then Keep-Current-Pose swap!
    await page.click('#wbPersonMode [data-pm=same]');
    const otherPoseKey = savedPoseKey === 'p:001' ? 'p:002' : 'p:001';
    await page.evaluate(async key => {
      await WB.setSel({ pose: [APP.ITEMS[key]] });
    }, otherPoseKey);
    await page.click('#wbShowStyles');
    await page.locator('#wbStyles [data-style=ecom]').click();
    assert.equal(await page.evaluate(() => WB._W.poses[0]?.k), otherPoseKey);

    await page.locator('#wbRecipesBtn').click();
    await page.locator('#rcpList [data-rcp-keep]').first().waitFor({ state: 'visible' });
    await page.locator('#rcpList [data-rcp-keep]').first().click();
    await page.locator('#recipeBox').waitFor({ state: 'hidden' });
    await page.waitForFunction(k => WB._W.poses[0]?.k === k && WB._W.style === 'sheet' && WB._W.garments.length >= 1, otherPoseKey);
    assert.equal(await page.evaluate(() => WB._W.personMode), 'group');

    // Full load restores original saved pose
    await page.click('#wbPersonMode [data-pm=same]');
    await page.locator('#wbRecipesBtn').click();
    await page.locator('#rcpList [data-rcp-load]').first().click();
    await page.waitForFunction(k => WB._W.poses[0]?.k === k, savedPoseKey);
    assert.match(await page.inputValue('#wbPrompt'), /2 different people/);
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.wbPersonMode)), 'group');

    // Delete + Undo
    await page.locator('#wbRecipesBtn').click();
    await page.locator('#rcpList [data-rcp-del]').first().click();
    assert.ok(await page.locator('#rcpEmpty').isVisible());
    assert.ok(await page.locator('#wbRecipeN').isHidden());
    await page.locator('#toast button').click();
    assert.equal(await page.locator('#wbRecipeN').textContent(), '1');

    // JSON Import
    const importPayload = JSON.stringify({
      recipes: [{
        id: 'imported_1',
        name: 'Cyber Lookbook',
        t: Date.now(),
        mode: 'gen',
        style: 'cyber',
        shot: 'low',
        ar: '9:16',
        pl: 'en',
        extra: 'neon reflections',
        neg: 'blurry',
        refs: { r: ['r:p1'], g: ['c:c2'], p: [['p:002', 0]], e: [], x: [] },
      }, { ...groupRecipe, id: 'invalid_mode', personMode: 'unknown' }, { ...groupRecipe, id: 'group_copy' }],
    });
    await page.setInputFiles('#rcpImpF', {
      name: 'recipes.json',
      mimeType: 'application/json',
      buffer: Buffer.from(importPayload, 'utf8'),
    });
    await page.waitForFunction(() => document.querySelectorAll('#rcpList .rcp-item').length === 4);
    assert.deepEqual(await page.evaluate(() => PoseWearRecipes.list().map(r => r.personMode)), ['group', 'same', 'same', 'group']);

    // Empty / invalid recipe import should be rejected cleanly without corrupting store
    await page.setInputFiles('#rcpImpF', {
      name: 'empty.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{"recipes":[{"bad":1}]}', 'utf8'),
    });
    await page.waitForFunction(() => document.querySelector('#toast')?.textContent.includes('没有有效'));
    assert.equal(await page.locator('#wbRecipeN').textContent(), '4');
    await page.click('[data-rcp-load=imported_1]');
    await page.waitForFunction(() => WB._W.personMode === 'same');
    await page.click('#wbRecipesBtn');
    await page.click('[data-rcp-load=group_copy]');
    await page.waitForFunction(() => WB._W.personMode === 'group');
    console.log('PASS Named Studio Recipes (save, persistence, keep-pose swap, full load, delete+undo, JSON import)');

    // The neutral wording and exported prompts must agree with the selected identity mode.
    await page.click('#wbStyles [data-style=keep]');
    const groupEn = await page.evaluate(() => WB.plan().jobs[0].prompt);
    assert.match(groupEn, /^Professional e-commerce.*All subjects are adults/);
    assert.doesNotMatch(groupEn, /the same identity|same individual/);
    await page.click('#studio [data-pl=zh]');
    const groupZh = await page.evaluate(() => WB.plan().jobs[0].prompt);
    assert.match(groupZh, /分别保留每个人的长相/);
    assert.doesNotMatch(groupZh, /保持同一人的长相/);
    await page.evaluate(() => WB.setSel({ garment: APP.DATA.costume.slice(0, 1) }));
    await page.setInputFiles('#wbFile', ['a.png', 'b.png'].map(name => ({ name, mimeType: 'image/png', buffer: samplePng })));
    await page.waitForFunction(() => WB._W.persons.length === 2);
    for (const fmt of ['mj', 'sd']) {
      const text = await page.evaluate(f => WB.formatPrompt(f), fmt);
      assert.match(text, /2 distinct adults together in one frame/);
      assert.doesNotMatch(text, /same person/);
    }
    await page.locator('#wbPersons [data-rmp]').last().click();
    assert.match(await page.evaluate(() => WB.plan().jobs[0].prompt), /保持同一人的长相/);
    assert.match(await page.evaluate(() => WB.formatPrompt('mj')), /same person from reference photo/);
    console.log('PASS Group identity in EN/ZH neutral prompts and MJ/SD exports with uploaded portraits');

    // 5. 5-Language Parity Check (en / ja / vi / tr) on new UI controls + preserved user recipe names
    const checks = [
      ['en', 'Recipes', 'Copy PNG', 'Formats', 'Studio recipes'],
      ['ja', 'レシピ', 'PNG コピー', '形式別', 'スタイルレシピ'],
      ['vi', 'Công thức', 'Chép PNG', 'Định dạng', 'Công thức phối đồ'],
      ['tr', 'Tarifler', 'PNG kopyala', 'Biçimler', 'Stüdyo tarifleri'],
    ];
    for (const [loc, rcpBtn, copyPng, formatsLbl, rcpTitle] of checks) {
      await page.locator('#languageMenu summary').click();
      await page.selectOption('#uiLocale', loc);
      await page.waitForFunction(l => document.documentElement.lang === l, loc);
      await page.locator('#languageMenu summary').click();
      assert.equal(await page.locator('#wbRecipesBtn').evaluate(el => el.firstChild.textContent.trim()), rcpBtn);
      assert.equal(await page.locator('#wbCopyBoard').textContent(), copyPng);
      assert.equal(await page.locator('#wbFmtMenu summary').getAttribute('aria-label'), formatsLbl);
      await page.locator('#wbRecipesBtn').click();
      assert.equal(await page.locator('#rcpT').textContent(), rcpTitle);
      // User-authored recipe name must stay untranslated!
      const names = await page.locator('#rcpList .recipe-name').allTextContents();
      assert.ok(names.includes('银发机能风'), 'User recipe name should be preserved in ' + loc);
      if (loc !== 'ja') {
        const uiTexts = await page.evaluate(() => [
          document.querySelector('#rcpT').textContent,
          document.querySelector('#rcpSave').textContent,
          document.querySelector('#rcpExp').textContent,
          document.querySelector('#wbCopyBoard').textContent,
          document.querySelector('#wbFmtMenu summary').getAttribute('aria-label'),
        ]);
        for (const text of uiTexts) {
          assert.ok(!/[\u4e00-\u9fff]/.test(text), `Leaked CJK in ${loc}: ${text}`);
        }
      }
      await page.keyboard.press('Escape');
    }
    console.log('PASS 5-language UI parity (en/ja/vi/tr) and preserved user recipe names');

    // 6. Narrow mobile (320x568) + Dark theme overflow & compact HUD pruning check
    await page.setViewportSize({ width: 320, height: 568 });
    await page.evaluate(() => window.PoseWearTheme.select('dark'));
    await page.waitForFunction(() => document.documentElement.dataset.theme === 'dark');
    await page.waitForFunction(() => document.querySelector('#wbPh0')?.dataset.layout === 'compact');
    const studioOverflow = await page.evaluate(() => ({
      scrollW: document.documentElement.scrollWidth,
      innerW: window.innerWidth,
      rcpRect: document.querySelector('#wbRecipesBtn').getBoundingClientRect().toJSON(),
      hiddenSpatialTools: [...document.querySelectorAll('#wbCanvasTools [data-cv-act="tidy"], #wbCanvasTools [data-cv-act="fit"], #wbCanvasTools [data-cv-act="wires"]')].every(b => b.hidden),
    }));
    assert.ok(studioOverflow.scrollW <= studioOverflow.innerW + 1, 'Studio should not overflow horizontally at 320px: ' + JSON.stringify(studioOverflow));
    assert.ok(studioOverflow.rcpRect.right <= 321 && studioOverflow.rcpRect.left >= 0, '#wbRecipesBtn should stay within 320px viewport');
    assert.ok(studioOverflow.hiddenSpatialTools, 'Desktop-only tidy/fit/wires canvas tools should be hidden in compact mobile layout');

    await page.locator('#wbRecipesBtn').click();
    await page.locator('#recipeBox').waitFor({ state: 'visible' });
    const rcpBoxRect = await page.locator('.rcp-box').boundingBox();
    assert.ok(rcpBoxRect && rcpBoxRect.x >= 0 && rcpBoxRect.x + rcpBoxRect.width <= 321, 'Recipe modal should fit 320px viewport');
    await page.keyboard.press('Escape');

    await page.evaluate(() => APP.compareOpen(['p:001', 'p:002']));
    await page.locator('#cmpModal').waitFor({ state: 'visible' });
    const cmpBoxRect = await page.locator('.cmp-box').boundingBox();
    assert.ok(cmpBoxRect && cmpBoxRect.x >= 0 && cmpBoxRect.x + cmpBoxRect.width <= 321, 'Compare modal should fit 320px viewport');
    await page.keyboard.press('Escape');
    console.log('PASS 320px mobile dark-mode layout & viewport fit for new dialogs');

    assert.deepEqual(errors, []);
    console.log('creative-update-regressions PASS');
  } finally {
    await browser.close();
  }
}

run().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
