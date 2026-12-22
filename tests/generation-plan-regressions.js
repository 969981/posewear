const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const { origin, serveSite } = require('./fixtures/site');

const mkPng = fs.readFileSync(path.join(__dirname, 'fixtures/mk1.png'));
const itemBase = (id, zh, en, prefix, extra = {}) => ({
  id,
  ti: zh,
  zh,
  en,
  cat: '测试',
  t: `${prefix}/t/${id}.webp`,
  m: `${prefix}/m/${id}.webp`,
  i: `${prefix}/i/${id}.webp`,
  o: `${prefix}/o/${id}.webp`,
  ...extra,
});

const catalogs = {
  'portraits.json': [
    itemBase('p1', '人像一', 'portrait one', 'r'),
    itemBase('p2', '人像二', 'portrait two', 'r'),
    itemBase('p3', '人像三', 'portrait three', 'r'),
    itemBase('p4', '人像四', 'portrait four', 'r'),
  ],
  'costumes.json': [
    itemBase('c1', '白衬衫', 'white shirt', 'c'),
    itemBase('c2', '百褶裙', 'pleated skirt', 'c'),
    itemBase('c3', '牛仔裤', 'blue jeans', 'c'),
  ],
  'poses.json': [
    {
      ...itemBase('pose1', '站姿', 'standing pose', 'p'),
      line: '全身',
      lineEn: 'full body',
      angles: [
        { zh: '正面', en: 'front view', t: 'p/t/pose1-f.webp', i: 'p/i/pose1-f.webp', o: 'p/o/pose1-f.webp' },
        { zh: '侧面', en: 'side view', t: 'p/t/pose1-s.webp', i: 'p/i/pose1-s.webp', o: 'p/o/pose1-s.webp' },
      ],
    },
    {
      ...itemBase('pose2', '坐姿', 'sitting pose', 'p'),
      line: '全身',
      lineEn: 'full body',
      angles: [
        { zh: '正面', en: 'front view', t: 'p/t/pose2-f.webp', i: 'p/i/pose2-f.webp', o: 'p/o/pose2-f.webp' },
      ],
    },
  ],
  'hair.json': [
    itemBase('h1', '黑长直', 'long straight black hair', 'h'),
    itemBase('h2', '高马尾', 'high ponytail', 'h'),
    itemBase('h3', '短波波', 'short bob hair', 'h'),
  ],
  'scenes.json': [
    itemBase('s1', '咖啡馆', 'cozy cafe', 's'),
    itemBase('s2', '雨夜街道', 'rainy night street', 's'),
    itemBase('s3', '海滩', 'sunny beach', 's'),
  ],
  'props.json': [
    itemBase('t1', '木吉他', 'wooden guitar', 't'),
    itemBase('t2', '油纸伞', 'paper umbrella', 't'),
  ],
};

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  try {
    const page = await browser.newPage({ serviceWorkers: 'block', locale: 'zh-CN', reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));

    const serve = serveSite(catalogs);
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.pathname.endsWith('.webp')) {
        return route.fulfill({ body: mkPng, contentType: 'image/png', headers: { 'access-control-allow-origin': '*' } });
      }
      return serve(route);
    });

    await page.addInitScript(() => {
      localStorage.introX = '1';
      localStorage.wbCfg = JSON.stringify({ prov: 'openai', key: 'fixture-only', model: 'gpt-image-1', proxy: false });
      localStorage.wbBm = JSON.stringify('each');
    });

    await page.goto(origin + '/#studio');
    await page.waitForFunction(() => window.WB && window.APP);
    await page.evaluate(async () => {
      await WB.show();
      await Promise.all(['portrait', 'costume', 'pose', 'hair', 'scene', 'prop'].map(APP.load));
    });

    // 1. 3 portraits + 2 poses: same vs group person mode, each vs sheet
    await page.evaluate(async () => {
      await WB.setSel({
        portrait: APP.DATA.portrait.slice(0, 4), // should cap at 3
        pose: APP.DATA.pose.slice(0, 2),
      });
    });
    assert.equal(await page.evaluate(() => WB._W.persons.length), 3, 'Should keep 3 portraits (not truncate to 1)');
    assert.ok(await page.locator('#wbPersonMode').isVisible(), '#wbPersonMode should show when >= 2 portraits');
    assert.equal(await page.locator('#wbEst').innerText(), '将生成 2 张');

    const samePlan = await page.evaluate(() => WB.plan());
    assert.equal(samePlan.jobs.length, 2);
    assert.deepEqual(samePlan.jobs.map(j => j.imageCount), [4, 4]);
    assert.match(samePlan.jobs[0].prompt, /images 1–3 show the person \(same individual\)/);
    assert.match(samePlan.jobs[0].prompt, /Pose: image 4 \(pose sketch\): standing pose/);
    assert.match(samePlan.jobs[1].prompt, /Pose: image 4 \(pose sketch\): sitting pose/);
    assert.doesNotMatch(samePlan.jobs[0].prompt, /image 5|panels/);

    // Switch to group mode (多人同框)
    await page.locator('#wbPersonMode [data-pm=group]').click();
    assert.equal(await page.evaluate(() => WB._W.personMode), 'group');
    const groupEn = await page.evaluate(() => WB.plan().jobs[0].prompt);
    assert.match(groupEn, /images 1–3 show 3 different people/);
    assert.match(groupEn, /person 1 in image 1, person 2 in image 2, person 3 in image 3/);
    assert.match(groupEn, /do not merge their faces/);

    await page.locator('#studio [data-pl=zh]').click();
    const groupZh = await page.evaluate(() => WB.plan().jobs[0].prompt);
    assert.match(groupZh, /第 1–3 张分别是 3 位不同人物的照片，需同框出现/);
    assert.match(groupZh, /人物 1 为第 1 张、人物 2 为第 2 张、人物 3 为第 3 张/);
    assert.match(groupZh, /不要将多张脸融合/);

    // Switch to sheet mode (拼一张)
    await page.locator('#wbBatch [data-bm=sheet]').click();
    const sheetPlan = await page.evaluate(() => WB.plan());
    assert.equal(sheetPlan.jobs.length, 1);
    assert.equal(sheetPlan.jobs[0].imageCount, 5);
    assert.match(sheetPlan.jobs[0].prompt, /在同一张图中画 2 格/);

    // Back to each + EN + same for dirty-prompt split test
    await page.locator('#wbBatch [data-bm=each]').click();
    await page.locator('#wbPersonMode [data-pm=same]').click();
    await page.locator('#studio [data-pl=en]').click();

    // 2. Edited prompt + split by pose (each): preserve user edits AND re-index pose image numbers
    await page.locator('.adv summary').click();
    const edited = await page.evaluate(() => {
      const cur = document.querySelector('#wbPrompt').value;
      return cur.replace(/^Look:.*$/m, 'Look: dramatic studio spotlight.');
    });
    await page.fill('#wbPrompt', edited);
    const dirtyPlan = await page.evaluate(() => WB.plan());
    assert.equal(dirtyPlan.jobs.length, 2);
    assert.match(dirtyPlan.jobs[0].original, /Look: dramatic studio spotlight\./);
    assert.match(dirtyPlan.jobs[0].original, /Pose: image 4 \(pose sketch\): standing pose/);
    assert.doesNotMatch(dirtyPlan.jobs[0].original, /image 5/);
    assert.match(dirtyPlan.jobs[1].original, /Look: dramatic studio spotlight\./);
    assert.match(dirtyPlan.jobs[1].original, /Pose: image 4 \(pose sketch\): sitting pose/);
    assert.doesNotMatch(dirtyPlan.jobs[1].original, /image 5/);

    // Completely free-form prompt stays untouched
    await page.fill('#wbPrompt', 'Completely custom prompt');
    assert.equal(await page.evaluate(() => WB.plan().jobs[0].original), 'Completely custom prompt');

    // Reset dirty prompt
    await page.click('#wbReP');

    // 3. Multiple hairstyles + multiple scenes merged into single lines, capped at 2, hair before scene
    await page.evaluate(async () => {
      await WB.setSel({
        portrait: [APP.DATA.portrait[0]],
        garment: APP.DATA.costume.slice(0, 3), // should cap at 2
        pose: [APP.DATA.pose[0]],
        extra: [
          ...APP.DATA.scene.slice(0, 3), // passed before hair, should cap at 2 and sort after hair
          ...APP.DATA.hair.slice(0, 3),  // should cap at 2 and sort before scene
          ...APP.DATA.prop.slice(0, 2),  // two props sharing prefix key
        ],
      });
    });
    const mergedState = await page.evaluate(() => ({
      garments: WB._W.garments.length,
      hair: WB._W.extraRefs.filter(r => APP.ITEMS[r.k]?.type === 'hair').length,
      scene: WB._W.extraRefs.filter(r => APP.ITEMS[r.k]?.type === 'scene').length,
      extraTypes: WB._W.extraRefs.map(r => APP.ITEMS[r.k]?.type),
      prompt: document.querySelector('#wbPrompt').value,
    }));
    assert.equal(mergedState.garments, 2);
    assert.equal(mergedState.hair, 2);
    assert.equal(mergedState.scene, 2);
    assert.deepEqual(mergedState.extraTypes, ['hair', 'hair', 'scene', 'scene', 'prop', 'prop']);
    assert.equal((mergedState.prompt.match(/^Hairstyle:/gm) || []).length, 1, 'Multiple hairs must merge into one Hairstyle line');
    assert.equal((mergedState.prompt.match(/^Scene:/gm) || []).length, 1, 'Multiple scenes must merge into one Scene line');
    assert.match(mergedState.prompt, /Hairstyle: use images 5–6 together/);
    assert.match(mergedState.prompt, /Scene: use images 7–8 together/);
    assert.match(mergedState.prompt, /Prop \(image 9\): wooden guitar/);
    assert.match(mergedState.prompt, /Prop \(image 10\): paper umbrella/);

    // Duplicate-key smart merge: editing the 2nd Prop line survives a style change (non-forced reprompt)
    const withProp2Edit = mergedState.prompt.replace(
      'Prop (image 10): paper umbrella',
      'Prop (image 10): translucent red oil-paper umbrella'
    );
    await page.fill('#wbPrompt', withProp2Edit);
    await page.locator('#wbShowStyles').click();
    await page.locator('#wbStyles [data-style=cyber]').click();
    const afterPropCheck = await page.inputValue('#wbPrompt');
    assert.match(afterPropCheck, /Look:.*cinematic night street scene/);
    assert.match(afterPropCheck, /Prop \(image 10\): translucent red oil-paper umbrella/);
    assert.doesNotMatch(afterPropCheck, /Prop \(image 9\): translucent/);

    // 4. Tray draft handoff does NOT overwrite wbBm='each', and keeps up to 3 portraits
    await page.evaluate(async () => {
      localStorage.wbBm = JSON.stringify('each');
      WB._W.bm = 'each';
      await WB.setSel(
        { portrait: APP.DATA.portrait.slice(0, 3), pose: APP.DATA.pose.slice(0, 2) },
        '',
        { prompt: '', lang: 'en', count: '1', ratio: 'auto' }
      );
    });
    assert.equal(await page.evaluate(() => WB._W.bm), 'each', 'setSel with draft must not overwrite user wbBm');
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.wbBm)), 'each');
    assert.equal(await page.evaluate(() => WB._W.persons.length), 3);

    // 5. neutralize() respects stylized style / custom scene
    await page.evaluate(async () => {
      localStorage.wbNeutral = 'true';
      document.querySelector('#wbNeutral').checked = true;
      await WB.setSel({
        portrait: [APP.DATA.portrait[0]],
        garment: [APP.DATA.costume[0]],
        extra: [APP.DATA.scene[0]],
      });
    });
    const sceneNeutral = await page.evaluate(() => WB.plan().jobs[0].prompt);
    assert.doesNotMatch(sceneNeutral, /Professional e-commerce/);
    assert.match(sceneNeutral, /Tasteful fashion reference artwork/);

    // Standard non-stylized try-on without scene/light still gets e-commerce frame
    await page.evaluate(async () => {
      WB._W.style = 'keep';
      await WB.setSel({
        portrait: [APP.DATA.portrait[0]],
        garment: [APP.DATA.costume[0]],
      });
    });
    const stdNeutral = await page.evaluate(() => WB.plan().jobs[0].prompt);
    assert.match(stdNeutral, /Professional e-commerce/);

    // 6. maxInputImages pre-check warning for xAI (>5 images)
    await page.evaluate(async () => {
      Object.assign(WB._cfg, { prov: 'custom', proto: 'xai', base: 'https://api.x.ai', model: 'grok-imagine-image-2.0', key: 'fixture-only', proxy: true });
      WB._W.bm = 'sheet';
      await WB.setSel({
        portrait: APP.DATA.portrait.slice(0, 3),
        garment: APP.DATA.costume.slice(0, 2),
        pose: [APP.DATA.pose[0]],
      });
    });
    const warnText = await page.locator('#wbWarn').innerText();
    assert.match(warnText, /最多支持 5 张参考图.*6 张/);
    assert.ok(await page.locator('#wbWarn').isVisible());
    assert.ok(await page.isDisabled('#wbGo'));
    assert.ok(await page.isDisabled('#wbZenGo'));
    const requests = [];
    await page.route(origin + '/api/proxy', route => {
      requests.push(route.request().postDataJSON());
      return route.fulfill({ status: 429, json: { error: { message: 'mock limit' } } });
    });
    const blocked = await page.evaluate(async () => {
      const selection = {
        portrait: APP.DATA.portrait.slice(0, 3),
        garment: APP.DATA.costume.slice(0, 2),
        pose: [APP.DATA.pose[0]],
      };
      Object.values(selection).flat().forEach(it => APP.toggleSel(it.k));
      const handle = WB.submit({ selection });
      return [handle.id, handle.state, (await handle.result).errs[0]?.message, WB.activeTasks().length];
    });
    assert.deepEqual(blocked, [null, 'failed', warnText, 0]);
    await page.click('#trayFab');
    assert.equal(await page.innerText('#tgWarn'), warnText);
    assert.ok(await page.isDisabled('#tgGo'));
    await page.locator('#trayItems button[data-k]').last().click();
    assert.ok(await page.isHidden('#tgWarn'));
    assert.ok(await page.isEnabled('#tgGo'));
    await page.click('#trayClear');
    await page.click('#trayMin');
    assert.equal(requests.length, 0);

    // A six-image board can send two five-image requests, but neither can
    // be retried through a newly selected single-image endpoint.
    await page.evaluate(() => WB.setSel({
      portrait: APP.DATA.portrait.slice(0, 3),
      garment: [APP.DATA.costume[0]],
      pose: APP.DATA.pose.slice(0, 2),
    }));
    assert.ok(await page.isDisabled('#wbGo'));
    await page.click('#wbBatch [data-bm=each]');
    assert.ok(await page.isHidden('#wbWarn'));
    assert.ok(await page.isEnabled('#wbGo'));
    await page.click('#wbGo');
    await page.waitForSelector('#wbRetry');
    assert.deepEqual(requests.map(body => body.images.length), [5, 5]);
    await page.evaluate(async () => {
      Object.assign(WB._cfg, { proto: 'json', jsonField: 'single' });
      await WB.setSel({ portrait: [APP.DATA.portrait[0]] });
    });
    assert.ok(await page.isEnabled('#wbGo'));
    await page.click('#wbRetry');
    assert.match(await page.textContent('#toast'), /最多支持 1 张参考图.*5 张/);
    assert.ok(await page.isVisible('#wbErr'));
    assert.equal(await page.evaluate(() => WB.activeTasks().length), 0);
    assert.equal(requests.length, 2);
    await page.evaluate(() => { WB._cfg.proto = 'xai'; });

    // Verify maxInputImages helper values directly
    const limits = await page.evaluate(() => {
      const fn = window.PoseWearImageProviders.maxInputImages;
      return {
        xai: fn({ prov: 'custom', proto: 'xai' }, 'grok-imagine-image-2.0'),
        dalle2: fn({ prov: 'openai' }, 'dall-e-2'),
        gptImage: fn({ prov: 'openai' }, 'gpt-image-1'),
        gptImage2: fn({ prov: 'openai' }, 'gpt-image-2'),
        gptImage2Flare: fn({ prov: 'openai', base: 'https://api.openai.com/v1' }, 'gpt-image-2.5-flare'),
        otherBase: fn({ prov: 'openai', base: 'https://relay.example/v1' }, 'gpt-image-2'),
        custom: fn({ prov: 'custom', proto: 'edits' }, 'gpt-image-2'),
        jsonSingle: fn({ prov: 'custom', proto: 'json', jsonField: 'single' }, 'foo'),
        jsonArray: fn({ prov: 'custom', proto: 'json', jsonField: 'images' }, 'foo'),
      };
    });
    assert.equal(limits.xai, 5);
    assert.equal(limits.dalle2, 1);
    assert.equal(limits.gptImage, Infinity);
    assert.equal(limits.gptImage2, 16);
    assert.equal(limits.gptImage2Flare, 16);
    assert.equal(limits.otherBase, Infinity);
    assert.equal(limits.custom, Infinity);
    assert.equal(limits.jsonSingle, 1);
    assert.equal(limits.jsonArray, Infinity);
    // Direct provider calls must fail before POST rather than silently drop references.
    for (const config of [
      [{ proto: 'xai' }, 'grok', 6],
      [{ proto: 'edits' }, 'dall-e-2', 2],
      [{ proto: 'json', jsonField: 'single' }, 'single', 2],
      [{ prov: 'openai', base: '' }, 'gpt-image-2', 17],
    ]) {
      const error = await page.evaluate(async ([settings, model, count]) => {
        const image = new Blob(['fixture'], { type: 'image/png' });
        try {
          await PoseWearImageProviders.generateImage({
            settings: { ...WB._cfg, ...settings }, model,
            images: Array(count).fill(image), prompt: 'test', ratio: 'auto', signal: new AbortController().signal,
          });
        } catch (e) {
          return e.message;
        }
      }, config);
      assert.match(error, /最多支持 .*张参考图/);
    }
    assert.equal(requests.length, 2);

    // 7. Seedream 400 image error must NOT silently retry without reference images
    const seedreamResult = await page.evaluate(async () => {
      const calls = [];
      const oldFetch = window.fetch;
      const oldWorker = window.Worker;
      try {
        window.Worker = undefined;
        window.fetch = async (url, opts) => {
          calls.push({ url, body: JSON.parse(opts.body) });
          return new Response(JSON.stringify({ error: { message: 'Invalid image parameter' } }), {
            status: 400,
            headers: { 'content-type': 'application/json' },
          });
        };
        const img = new Blob(['x'], { type: 'image/png' });
        await window.PoseWearImageProviders.generateImage({
          settings: { prov: 'seedream', key: 'fixture-only', proxy: false },
          model: 'doubao-seedream-4-5-251128',
          images: [img],
          prompt: 'test',
          ratio: 'auto',
          signal: new AbortController().signal,
        });
        return { calls, threw: false };
      } catch (err) {
        return { calls, threw: true, message: err.message };
      } finally {
        window.fetch = oldFetch;
        window.Worker = oldWorker;
      }
    });
    assert.equal(seedreamResult.threw, true);
    assert.equal(seedreamResult.calls.length, 1, 'Seedream must not silently fall back to text-only POST');

    // 8. One-click clear canvas button with confirmation dialog
    await page.evaluate(async () => {
      await WB.setSel({
        portrait: [APP.DATA.portrait[0]],
        garment: [APP.DATA.costume[0]],
        pose: [APP.DATA.pose[0]],
      });
    });
    await page.locator('#wbCanvasTools [data-cv-act="note"]').click();
    await page.locator('#wbCanvasNotes .cv-note textarea').first().waitFor({ state: 'visible' });
    const clearBtn = page.locator('#wbCanvasTools [data-cv-act="clear"]');
    assert.ok(await clearBtn.isVisible(), 'Clear canvas button should be visible when canvas has content');
    await clearBtn.click();
    await page.locator('#wbClearDialog[open]').waitFor({ state: 'visible' });
    await page.locator('#wbClearDialog button[value="cancel"]').click();
    await page.locator('#wbClearDialog[open]').waitFor({ state: 'hidden' });
    assert.equal(await page.evaluate(() => WB._W.persons.length), 1, 'Cancel must keep references');
    assert.equal(await page.locator('#wbCanvasNotes .cv-note').count(), 1, 'Cancel must keep notes');
    await clearBtn.click();
    await page.locator('#wbClearDialog[open]').waitFor({ state: 'visible' });
    await page.locator('#wbClearDialog button[value="confirm"]').click();
    await page.locator('#wbClearDialog[open]').waitFor({ state: 'hidden' });
    await page.waitForFunction(() => WB._W.persons.length === 0);
    const cleared = await page.evaluate(() => ({
      persons: WB._W.persons.length,
      garments: WB._W.garments.length,
      poses: WB._W.poses.length,
      extraRefs: WB._W.extraRefs.length,
      notes: document.querySelectorAll('#wbCanvasNotes .cv-note').length,
      toast: document.querySelector('#toast')?.textContent || '',
    }));
    assert.deepEqual(
      { persons: cleared.persons, garments: cleared.garments, poses: cleared.poses, extraRefs: cleared.extraRefs, notes: cleared.notes },
      { persons: 0, garments: 0, poses: 0, extraRefs: 0, notes: 0 }
    );
    assert.match(cleared.toast, /已清除画布/);
    assert.ok(await clearBtn.isHidden(), 'Clear canvas button should hide after clearing');

    // Inspect actual worker requests. The edited lines below all change number when split.
    const sent = [];
    await page.route(origin + '/api/proxy', route => {
      const body = route.request().postDataJSON();
      sent.push({ prompt: body.prompt, count: body.images.length });
      return route.fulfill({ json: { data: [{ b64_json: mkPng.toString('base64') }] } });
    });
    await page.evaluate(async () => {
      Object.assign(WB._cfg, { proto: 'json', jsonField: 'images', base: 'https://relay.example', model: 'fixture' });
      await WB.setSel({
        portrait: [APP.DATA.portrait[0]], pose: APP.DATA.pose,
        extra: [APP.DATA.hair[0], ...APP.DATA.prop],
      });
    });
    await page.click('#wbCanvasTools [data-cv-act=note]');
    await page.fill('#wbCanvasNotes textarea', 'rim light');
    const mixedDraft = (await page.inputValue('#wbPrompt'))
      .replace('long straight black hair', 'curly black hair')
      .replace('paper umbrella', 'blue umbrella')
      .replace('sitting pose', 'sitting cross-legged')
      .replace('Use the sketch', 'Keep hands open. Use the sketch');
    await page.fill('#wbPrompt', mixedDraft);
    await page.click('#wbGo');
    await page.waitForFunction(() => !WB.busy());
    assert.equal(sent.length, 2);
    for (const { prompt, count } of sent) {
      assert.equal(count, 5);
      assert.match(prompt, /Hairstyle: use image 3 .*curly black hair/);
      assert.match(prompt, /Prop \(image 5\): blue umbrella/);
      assert.match(prompt, /Keep hands open/);
      assert.match(prompt, /Additional: rim light/);
      assert.doesNotMatch(prompt, /image 6|paper umbrella/);
    }
    assert.equal(sent.filter(x => /image 2 .*sitting cross-legged/.test(x.prompt)).length, 1);
    assert.equal(sent.filter(x => /image 2 .*standing pose/.test(x.prompt)).length, 1);

    // Appending a second portrait must move the outfit in the dock, actual request and handoff.
    await page.evaluate(() => {
      APP.toggleSel(APP.DATA.portrait[0].k);
      APP.toggleSel(APP.DATA.costume[0].k);
    });
    await page.click('#trayFab');
    await page.click('#trayComboBox summary');
    await page.click('#tray [data-tl=zh]');
    await page.fill('#tgPrompt', (await page.inputValue('#tgPrompt')) + '\n晴天');
    await page.evaluate(() => APP.toggleSel(APP.DATA.portrait[1].k));
    const updated = await page.inputValue('#tgPrompt');
    assert.match(updated, /第 3 张是放在隐形人台上的服装/);
    assert.match(updated, /晴天$/);
    assert.doesNotMatch(updated, /rim light/);
    await page.click('#tgGo');
    await page.waitForFunction(() => !WB.busy());
    assert.equal(sent[2].count, 3);
    assert.match(sent[2].prompt, /第 3 张是放在隐形人台上的服装/);
    assert.match(sent[2].prompt, /晴天$/);
    await page.click('#tgStudio');
    assert.match(await page.inputValue('#wbPrompt'), /第 3 张是放在隐形人台上的服装/);
    assert.match(await page.inputValue('#wbPrompt'), /晴天/);

    // Pre-limit records may contain more than two hairstyles. Do not reuse their stale numbering.
    const legacy = await page.evaluate(async () => {
      const record = {
        prov: 'custom', model: 'fixture', mode: 'gen',
        prompt: 'Hairstyle: use image 3.\nScene: use image 4.',
        inputs: { lang: 'en', extraRefs: [...APP.DATA.hair, APP.DATA.scene[0]].map(({ k }) => ({ k })) },
      };
      const warnings = await WB.restoreRecord(record);
      return { warnings, original: record.prompt };
    });
    assert.match(legacy.warnings.join(' '), /参考图数量已变化/);
    assert.match(legacy.original, /image 4/);
    await page.click('#wbGo');
    await page.waitForFunction(() => !WB.busy());
    assert.equal(sent[3].count, 3);
    assert.match(sent[3].prompt, /Hairstyle: use images 1–2 together/);
    assert.match(sent[3].prompt, /Scene: use image 3/);
    assert.doesNotMatch(sent[3].prompt, /image 4/);

    assert.deepEqual(errors, []);
    console.log('PASS generation plan, multi-person modes, merged hair/scene, dirty-prompt re-indexing, tray consistency, style-aware neutralize, xAI limit warning, and Seedream error propagation');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
