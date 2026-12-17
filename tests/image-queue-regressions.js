const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const { origin, serveSite } = require('./fixtures/site');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  try {
    const page = await browser.newPage({ serviceWorkers: 'block', locale: 'zh-CN' });
    const workers = [], requests = [], errors = [];
    const png = fs.readFileSync(path.join(__dirname, 'fixtures/mk1.png')).toString('base64');
    page.on('worker', worker => workers.push(worker.url()));
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', serveSite());
    await page.addInitScript(() => {
      localStorage.wbCfg = JSON.stringify({ prov: 'openai', model: 'first', key: 'fixture-only', proxy: true });
      localStorage.introX = '1';
    });
    let release;
    const held = new Promise(resolve => { release = resolve; });
    let releaseEditor;
    const heldEditor = new Promise(resolve => { releaseEditor = resolve; });
    let ready;
    const twoStarted = new Promise(resolve => { ready = resolve; });
    await page.route(origin + '/api/proxy', async route => {
      const req = route.request();
      const { model, prompt } = req.postDataJSON();
      requests.push([model, prompt]);
      if (requests.length === 2) ready();
      if (prompt === 'one') await held;
      if (prompt === 'current draft') await heldEditor;
      await route.fulfill({ json: { data: [{ b64_json: png }] } }).catch(() => {});
    });
    await page.goto(origin + '/#studio');
    await page.waitForFunction(() => window.WB);
    const states = await page.evaluate(() => {
      const a = WB.submit({ prompt: 'one', n: 3 });
      WB._cfg.model = 'second';
      const b = WB.submit({ prompt: 'two' });
      const c = WB.submit({ prompt: 'never sent' });
      WB._cfg.model = 'third';
      c.cancel();
      window.jobs = [a, b, c];
      return jobs.map(job => [job.id, job.state]);
    });
    assert.deepEqual(states, [[1, 'running'], [2, 'queued'], [3, 'cancelled']]);
    await Promise.race([twoStarted, page.waitForTimeout(8000).then(() => { throw Error('Worker requests missing'); })]);
    assert.equal(requests.length, 2);
    assert.equal(workers.length, 2);
    assert.ok(workers.every(url => url === origin + '/image-providers.js'));
    assert.match(await page.textContent('#wbQueued'), /1/);
    await page.locator('#wbPrompt').fill('current draft');
    assert.equal(await page.isEnabled('#wbGo'), true);
    assert.equal(await page.textContent('#wbAction'), '加入队列');
    release();
    const results = await page.evaluate(() => Promise.all(jobs.map(async job => {
      const result = await job.result;
      return [job.state, result.got.length, result.cancelled];
    })));
    assert.deepEqual(results, [['completed', 3, false], ['completed', 1, false], ['cancelled', 0, true]]);
    assert.deepEqual(requests, [['first', 'one'], ['first', 'one'], ['first', 'one'], ['second', 'two']]);
    assert.equal(await page.inputValue('#wbPrompt'), 'current draft');
    assert.ok(await page.isHidden('#wbBusy'));
    assert.equal(await page.evaluate(() => WB.db.hist().then(rows => rows.length)), 4);
    const cancelled = await page.evaluate(async () => {
      const a = WB.submit({ prompt: 'cancel running' });
      const b = WB.submit({ prompt: 'cancel pending' });
      WB.stop();
      return [(await a.result).cancelled, (await b.result).cancelled, WB.busy()];
    });
    assert.deepEqual(cancelled, [true, true, false]);
    assert.equal(requests.length, 4);
    await page.click('#wbGo');
    await page.fill('#wbPrompt', 'next draft');
    await page.click('#wbGo');
    assert.match(await page.textContent('#wbQueued'), /1/);
    assert.equal(await page.textContent('#wbStop'), '全部取消');
    await page.fill('#wbPrompt', 'not submitted');
    releaseEditor();
    await page.waitForFunction(() => !WB.busy());
    assert.deepEqual(requests.slice(4).map(r => r[1]), ['current draft', 'next draft']);
    assert.equal(await page.inputValue('#wbPrompt'), 'not submitted');
    assert.equal(await page.evaluate(() => WB._W.results[0].prompt), 'next draft');
    assert.equal(await page.evaluate(() => WB.db.hist().then(rows => rows.length)), 6);
    const taskRetention = await page.evaluate(async () => {
      await WB.db.put({ t: 900001, taskState: 'failed', mode: 'gen', prompt: 'failed row' });
      await WB.db.put({ t: 900002, taskState: 'cancelled', mode: 'gen', prompt: 'cancelled row' });
      await WB.db.put({ t: 900003, taskState: 'interrupted', taskId: 'task-resume-1', mode: 'gen', prompt: 'resumable row' });
      const firstRead = await WB.db.records();
      const secondRead = await WB.db.records();
      await WB.db.del(900003);
      return {
        hasFailedOrCancelled: firstRead.some(r => r.taskState === 'failed' || r.taskState === 'cancelled'),
        hasInterrupted: firstRead.some(r => r.t === 900003 && r.taskId === 'task-resume-1'),
        purgedOnSecondRead: !secondRead.some(r => r.t === 900001 || r.t === 900002),
      };
    });
    assert.deepEqual(taskRetention, { hasFailedOrCancelled: false, hasInterrupted: true, purgedOnSecondRead: true });
    assert.ok(await page.isHidden('#wbBusy'));
    // A prompt alone normally enables the button. Hold photo conversion to check
    // that a batch cannot capture the prompt without the newly selected image.
    await page.evaluate(() => {
      const encode = HTMLCanvasElement.prototype.toBlob;
      HTMLCanvasElement.prototype.toBlob = function (...args) {
        window.finishPhoto = () => encode.apply(this, args);
        HTMLCanvasElement.prototype.toBlob = encode;
      };
    });
    await page.setInputFiles('#wbFile', path.join(__dirname, 'fixtures/person.png'));
    await page.waitForFunction(() => !!window.finishPhoto);
    assert.ok(await page.isDisabled('#wbGo'));
    await page.evaluate(() => window.finishPhoto());
    await page.waitForFunction(() => WB._W.persons.length === 1 && !document.querySelector('#wbGo').disabled);
    assert.deepEqual(errors, []);
    console.log('PASS worker dispatch, two-image limit, FIFO, captured settings, editable draft, cancellation and history');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
