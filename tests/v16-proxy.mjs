// v16：/api/proxy 端口与协议策略单元测试（node 直跑，不经浏览器）
// node tests/v16-proxy.mjs
import { onRequest } from '../functions/api/proxy.js';
let pass = 0, fail = 0;
const ok = (n, c, d) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (d ? ' :: ' + d : '')); c ? pass++ : fail++; };
const SELF = 'https://posewear.pages.dev';
async function call(target, headers = {}, withOrigin = true, method = 'POST') {
  const h = new Headers(headers);
  if (withOrigin) h.set('origin', SELF);
  if (target) h.set('x-target-url', target);
  const req = new Request(SELF + '/api/proxy', { method, headers: h, body: method === 'POST' ? '{}' : undefined });
  const r = await onRequest({ request: req, env: {} });
  const t = await r.text().catch(() => '');
  return { status: r.status, body: t.slice(0, 120) };
}
let forwarded;
globalThis.fetch = async (url, init) => { forwarded = init.headers; return new Response('{}') };
let r = await call('https://example.com:8443/v1/images/generations', { 'x-proxy-custom': '1', 'cookie':'test-cookie', 'authorization':'Bearer test-only', 'x-unrelated':'test' });
ok('custom https 非443 端口放行', r.status === 200, r.status + ' ' + r.body);
ok('只转发上游必需的请求头', forwarded.get('authorization') === 'Bearer test-only' && !forwarded.has('cookie') && !forwarded.has('x-unrelated'));
r = await call('https://other.example/v1/models', { 'x-proxy-custom':'1' });
ok('任意公网中转可放行', r.status === 200, r.status + ' ' + r.body);
r = await call('http://example.com:8080/v1/images/edits', { 'x-proxy-custom': '1' });
ok('custom http 非443 端口放行', r.status === 200, r.status + ' ' + r.body);
r = await call('https://api.openai.com:8443/v1/images/generations', {});
ok('官方域名带端口仍拒绝', r.status === 400, r.status + ' ' + r.body);
r = await call('https://192.168.1.5:8188/v1/images/generations', { 'x-proxy-custom': '1' });
ok('自定义内网地址仍拒绝', r.status === 403, r.status + ' ' + r.body);
r = await call('https://example.com:8443/v1/chat/completions', { 'x-proxy-custom': '1' });
ok('自定义非图片路径仍拒绝', r.status === 403, r.status + ' ' + r.body);
r = await call('https://example.com/v1/images/generations', { 'x-proxy-custom': '1' }, false);
ok('无同源来源仍拒绝', r.status === 403, r.status + ' ' + r.body);
const task='https://api.apimart.ai/v1/tasks/task_abc';
const custom={'x-proxy-custom':'1',authorization:'Bearer test-only'};
const get = (url,headers=custom) => call(url,headers,true,'GET');
ok('APIMart GET task', (await get(task)).status === 200 && forwarded.get('authorization') === custom.authorization);
ok('APIMart POST task blocked', (await call(task,custom)).status === 403);
ok('APIMart HTTPS only', (await get(task.replace('https:', 'http:'))).status === 400);
ok('APIMart task host only', (await get(task.replace('api.apimart.ai','example.com'))).status === 403);
ok('APIMart task ID required', (await get(task.replace('task_abc',''))).status === 403);
ok('APIMart task subpaths blocked', (await get(task+'/extra')).status === 403);
globalThis.fetch = async (url,init) => {
  forwarded=init.headers;
  return new Response('fixture',{headers:{'content-type':'image/png'}});
};
const imageHeaders={...custom,'x-proxy-kind':'image'};
const image='https://upload.apimart.ai/f/image/result.png';
ok('APIMart image without credentials', (await get(image,imageHeaders)).status === 200 && !forwarded);
ok('APIMart other files blocked', (await get(image.replace('/image/','/other/'),imageHeaders)).status === 403);
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
