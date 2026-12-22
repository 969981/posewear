const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const { origin, serveSite } = require('./fixtures/site');

async function checkOfficialOpenAI(page) {
  const defaults = ['gpt-image-2.5-sunburst', 'gpt-image-2.5-flare', 'gpt-image-2'];
  const image = path.join(__dirname, 'fixtures/mk1.png');
  const calls = [];
  await page.route('https://api.openai.com/**', async route => {
    const req = route.request();
    const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'POST, OPTIONS' };
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    const form = req.headers()['content-type'].includes('multipart')
      ? await new Response(req.postDataBuffer(), { headers: req.headers() }).formData() : null;
    calls.push([new URL(req.url()).pathname, form ? form.get('model') : req.postDataJSON().model, form?.getAll('image[]').length || 0]);
    await route.fulfill({ headers, json: { data: [{ b64_json: fs.readFileSync(image, 'base64') }] } });
  });
  await page.click('#wbCfg');
  assert.equal(await page.inputValue('#cfModel'), '');
  assert.equal(await page.getAttribute('#cfModel', 'placeholder'), defaults[0]);
  assert.deepEqual(await page.locator('#cfModels option').evaluateAll(opts => opts.map(o => o.value)), defaults);
  assert.ok((await page.textContent('#cfHelp')).includes(defaults[0]));
  await page.fill('#cfKey', 'fixture-only');
  await page.click('#cfSave');
  await page.reload();
  await page.waitForFunction(() => window.WB);
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.wbCfg).model), '');
  const generate = () => page.evaluate(async () => (await WB.quick({ prompt: 'still life' })).got[0]?.model);
  assert.equal(await generate(), defaults[0]);
  await page.setInputFiles('#wbFile', image);
  await page.waitForFunction(() => WB._W.persons.length === 1);
  assert.equal(await generate(), defaults[0]);

  // Explicit models, including previously saved IDs, must never be silently reassigned.
  await page.click('#wbCfg');
  await page.fill('#cfModel', 'gpt-image-1');
  await page.click('#cfSave');
  await page.reload();
  await page.waitForFunction(() => window.WB);
  assert.equal(await generate(), 'gpt-image-1');
  assert.deepEqual(calls, [
    ['/v1/images/generations', defaults[0], 0],
    ['/v1/images/edits', defaults[0], 1],
    ['/v1/images/generations', 'gpt-image-1', 0],
  ]);
  console.log('PASS OpenAI model choices, blank model for generation and editing, and explicit model persistence');
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  try {
    const page = await browser.newPage({ serviceWorkers: 'block', locale: 'zh-CN' });
    await page.route('**/*', serveSite());
    await page.goto(origin + '/#studio');
    await checkOfficialOpenAI(page);
    await page.click('#wbCfg');
    assert.equal(await page.inputValue('#cfModel'), 'gpt-image-1');
    await page.check('[name=prov][value=custom]');
    assert.equal(await page.getAttribute('#cfModel', 'placeholder'), 'gpt-image-1');
    await page.fill('#cfKey', 'previous');
    await page.click('[data-preset=xai]');
    assert.equal(await page.inputValue('#cfKey'), '');
    assert.equal(await page.inputValue('#cfBase'), 'https://api.x.ai');
    assert.equal(await page.inputValue('#cfModel'), 'grok-imagine-image-2.0');
    assert.ok(await page.isChecked('#cfProxy'));
    assert.ok(await page.isHidden('#cfFieldW'));
    await page.click('[data-preset=openai]');
    assert.equal(await page.inputValue('#cfBase'), '');
    assert.equal(await page.inputValue('#cfProto'), 'edits');
    assert.equal(await page.inputValue('#cfModel'), 'gpt-image-1');
    assert.ok(!(await page.isChecked('#cfProxy')));
    await page.fill('#cfBase', 'https://relay.example/v1');
    await page.fill('#cfKey', 'fixture-only');
    await page.selectOption('#cfProto', 'json');
    await page.selectOption('#cfJsonField', 'image_urls');
    await page.selectOption('#cfSizeMode', 'ratio');
    await page.click('#cfSave');
    await page.reload();
    await page.waitForFunction(() => window.WB);
    assert.equal(await page.evaluate(() => WB._cfg.proto), 'json');
    assert.equal(await page.evaluate(() => WB._cfg.jsonField), 'image_urls');

    const run = (mode, overrides = {}) => page.evaluate(async ({ mode, overrides }) => {
      const calls = [];
      const controller = new AbortController();
      const api = window.PoseWearImageProviders;
      const settings = { ...WB._cfg, ...overrides };
      const oldFetch = window.fetch, oldTimer = window.setTimeout, oldWorker = window.Worker;
      const image = new Blob(['fixture'], { type: 'image/png' });
      const ref = 'data:image/png;base64,Zml4dHVyZQ==';
      let task;
      try {
        // Unit fixtures intercept window.fetch. The WB.quick checks below use real workers.
        window.Worker = undefined;
        window.setTimeout = (fn, ms, ...args) => oldTimer(fn, ms === 5000 ? 1 : ms, ...args);
        window.fetch = async (url, opts) => {
          if (url.startsWith('data:')) return oldFetch(url, opts);
          const h = new Headers(opts.headers);
          const body = opts.body instanceof FormData ? Object.fromEntries(opts.body) : opts.body && JSON.parse(opts.body);
          calls.push({ url, target: h.get('x-target-url'), method: opts.method, auth: h.get('Authorization'), body });
          if (url.startsWith('https://cdn.relay.example/')) return new Response(image, { headers: { 'content-type': 'image/png' } });
          if (mode === 'chat') return Response.json({ choices: [{ message: { content: '![image](' + ref + ')' } }] });
          if (mode === 'gemini') return Response.json({ candidates: [{ content: { parts: [{ inlineData: { data: 'Zml4dHVyZQ==', mimeType: 'image/png' } }] } }] });
          if (mode === 'bytes') return new Response(image, { headers: { 'content-type': 'image/png' } });
          if (mode === 'json') return Response.json({ data: [{ b64_json: 'Zml4dHVyZQ==' }] });
          if (mode === 'size') return Response.json({ error: { message: 'unsupported size for gpt-image-2' } }, { status: 400 });
          if (opts.method === 'POST') return Response.json({ code: 200, data: [{ status: 'submitted', task_id: 'task_abc' }] });
          if (mode === 'poll400') return Response.json({ error: { message: 'missing image field' } }, { status: 400 });
          if (mode === 'fail') return Response.json({ data: { status: 'failed', error: { message: 'fixture-only denied' } } });
          if (calls.length === 2) return Response.json({ data: { status: 'processing' } });
          return Response.json({ data: { status: 'completed', result: { images: [{ url: ['https://cdn.relay.example/out/demo.png'] }] } } });
        };
        const result = await api.generateImage({
          settings, images: [image], signal: controller.signal, ratio: '2:3', model: settings.model, prompt: 'test',
          onTask(id) {
            task = id;
            if (mode === 'cancel') queueMicrotask(() => controller.abort());
          }
        });
        return { calls, task, content: await result.blob.text() };
      } catch (error) {
        return { calls, task, error: api.nice(error) };
      } finally {
        window.fetch = oldFetch;
        window.setTimeout = oldTimer;
        window.Worker = oldWorker;
      }
    }, { mode, overrides });

    const { content, calls, task } = await run('task');
    assert.equal(content, 'fixture');
    assert.equal(task, 'task_abc');
    assert.deepEqual(calls[0].body, { model: 'gpt-image-1', prompt: 'test', size: '2:3', n: 1, image_urls: ['data:image/png;base64,Zml4dHVyZQ=='] });
    assert.deepEqual(calls.slice(0, 3).map(c => c.url), ['images/generations', 'tasks/task_abc', 'tasks/task_abc'].map(p => 'https://relay.example/v1/' + p));
    assert.ok(calls.slice(0, 3).every(c => c.auth === 'Bearer fixture-only'));
    assert.ok(calls.slice(3).every(c => !c.auth));
    assert.equal(calls.filter(c => c.method === 'POST').length, 1);
    for (const proto of ['edits', 'json', 'gemini', 'chat', 'xai']) {
      const asyncResult = await run('task', { proto, proxy: false, base: 'https://relay.example/v1' });
      assert.equal(asyncResult.content, 'fixture', proto);
      assert.equal(asyncResult.calls[1].url, 'https://relay.example/v1/tasks/task_abc');
      assert.equal(asyncResult.calls.filter(c => c.method === 'POST').length, 1);
    }
    const pollFailure = await run('poll400', { proto: 'edits' });
    assert.match(pollFailure.error, /missing image field/);
    assert.deepEqual(pollFailure.calls.map(c => c.method), ['POST', 'GET']);
    assert.equal((await run('fail')).error, '*** denied');
    const cancel = await run('cancel');
    assert.equal(cancel.error, '已取消');
    assert.equal(cancel.calls.length, 1);

    // Exercise the shared workbench deadline and the browser's real request serialization.
    const requests = [];
    await page.route('https://relay.example/**', async route => {
      const req = route.request();
      requests.push([req.method(), req.url()]);
      const headers = { 'access-control-allow-origin': '*', 'content-type': 'application/json' };
      if (req.method() === 'OPTIONS') {
        return route.fulfill({ status: 204, headers: { ...headers, 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
      }
      if (req.method() === 'POST') {
        assert.deepEqual(req.postDataJSON(), { model: 'gpt-image-1', prompt: 'still life', size: 'auto', n: 1 });
        return route.fulfill({ headers, json: { code: 200, data: [{ task_id: 'task_123' }] } });
      }
      return route.fulfill({ headers, json: { data: { status: 'completed', result: { images: [{ url: ['data:image/png;base64,Zml4dHVyZQ=='] }] } } } });
    });
    const quick = () => page.evaluate(async () => {
      const result = await WB.quick({ prompt: 'still life', ar: 'auto', n: 1 });
      return { count: result.got.length, error: result.errs[0]?.message };
    });
    assert.equal((await quick()).count, 1);
    assert.deepEqual(requests, [
      ['POST', 'https://relay.example/v1/images/generations'],
      ['GET', 'https://relay.example/v1/tasks/task_123']
    ]);
    await page.evaluate(() => { window.__TMO = 500; });
    assert.match((await quick()).error, /task_123.*\n任务查询超时/);
    assert.equal(requests.length, 3);

    await page.click('#wbCfg');
    await page.selectOption('#cfProto', 'json');
    await page.fill('#cfBase', 'https://relay.example/gateway/v1/images/generations?version=2');
    await page.uncheck('#cfProxy');
    await page.selectOption('#cfJsonField', 'images');
    await page.selectOption('#cfSizeMode', 'omit');
    await page.selectOption('#cfResponseFormat', 'b64_json');
    await page.click('#cfSave');
    const json = await run('json');
    assert.equal(json.content, 'fixture');
    assert.equal(json.calls[0].url, 'https://relay.example/gateway/v1/images/generations?version=2');
    assert.equal(json.calls[0].body.response_format, 'b64_json');
    assert.ok(!('size' in json.calls[0].body));
    assert.equal(json.calls[0].body.images.length, 1);
    assert.equal((await run('bytes')).content, 'fixture');
    const chat = await run('chat', { proto: 'chat' });
    assert.equal(chat.content, 'fixture');
    assert.match(chat.calls[0].url, /\/v1\/chat\/completions\?/);
    assert.equal(chat.calls[0].body.messages[0].content[1].type, 'image_url');
    assert.equal((await run('size', { proto: 'edits' })).calls.length, 1);
    const gem = await run('gemini', { proto: 'gemini', geminiAuth: 'bearer' });
    assert.equal(gem.content, 'fixture');
    assert.equal(gem.calls[0].auth, 'Bearer fixture-only');
    await page.evaluate(() => localStorage.setItem('wbCfg', JSON.stringify({
      prov: 'custom', base: 'http://127.0.0.1:8000/v1', model: 'gpt-image-1', proto: 'edits', field: 'image'
    })));
    await page.reload();
    await page.click('#wbCfg');
    assert.equal(await page.locator('#cfPresets .on').count(), 1);
    assert.equal(await page.getAttribute('#cfPresets .on', 'data-preset'), 'localgw');
    assert.equal(await page.inputValue('#cfField'), 'image');
    assert.equal(await page.inputValue('#cfSizeMode'), 'pixels');
    assert.equal(await page.inputValue('#cfResponseFormat'), '');
    console.log('PASS relay settings, task polling, abort, redaction, image download, JSON, binary and chat responses');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
