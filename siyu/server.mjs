import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import AI from './ai.js';

const port = Number(process.env.PORT || 4173);
const listenHost = '127.0.0.1';
const defaultBase = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1';
const defaultModel = process.env.OPENAI_MODEL || 'gpt-4.1-mini';
const serverKey = process.env.OPENAI_API_KEY?.trim() || '';

const staticFiles = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/research.js', ['research.js', 'text/javascript; charset=utf-8']],
  ['/examples.js', ['examples.js', 'text/javascript; charset=utf-8']],
  ['/images.js', ['images.js', 'text/javascript; charset=utf-8']],
  ['/files.js', ['files.js', 'text/javascript; charset=utf-8']],
  ['/catalog.js', ['catalog.js', 'text/javascript; charset=utf-8']],
  ['/vendor/fflate.js', ['vendor/fflate.js', 'text/javascript; charset=utf-8']],
  ['/storage.js', ['storage.js', 'text/javascript; charset=utf-8']],
  ['/ai.js', ['ai.js', 'text/javascript; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
]);

function error(message, status = 400) {
  return Object.assign(new Error(message), { status });
}

function json(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(body));
}

async function readJson(request) {
  if (!/^application\/json(?:;|$)/i.test(request.headers['content-type'] || '')) throw error('请求应使用 JSON。', 415);
  let length = 0;
  const chunks = [];
  for await (const chunk of request) {
    length += chunk.length;
    if (length > 15 * 1024 * 1024) throw error('本次选择的资料超出服务请求大小。', 413);
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { throw error('请求中的 JSON 无效。'); }
}

function limit(value, max) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

async function assist(request, response) {
  if (request.headers.origin && request.headers.origin !== `http://${request.headers.host}`) throw error('此接口仅接受工作台发出的请求。', 403);
  const body = await readJson(request);
  let endpoint;
  let completion;
  try {
    endpoint = AI.providerUrl(limit(body?.base, 500) || defaultBase, true);
    completion = AI.requestBody(body?.action, body?.payload, limit(body?.model, 160) || defaultModel);
  } catch (exception) { throw error(exception.message); }
  const key = limit(body.key, 2000) || (endpoint.href === AI.providerUrl(defaultBase, true).href ? serverKey : '');
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json' };
  if (key) headers.Authorization = `Bearer ${key}`;

  let upstream;
  try {
    upstream = await fetch(new URL('chat/completions', endpoint), {
      method: 'POST', headers, redirect: 'error', signal: AbortSignal.timeout(85000),
      body: JSON.stringify(completion),
    });
  } catch (exception) {
    if (exception.name === 'TimeoutError') throw error('AI 服务响应超时。', 504);
    throw error('无法访问 AI 服务。请检查接口地址和网络。', 502);
  }

  if (!upstream.ok) {
    await upstream.body?.cancel();
    throw error(AI.errorMessage(upstream.status), 502);
  }
  const reply = await upstream.json().catch(() => { throw error('AI 服务返回的格式无效。', 502); });
  let result;
  try { result = AI.parseReply(reply); } catch (exception) { throw error(exception.message, 502); }
  json(response, 200, { result });
}

const server = createServer(async (request, response) => {
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('Referrer-Policy', 'same-origin');
  const path = (request.url || '/').split('?', 1)[0];
  const host = request.headers.host?.toLowerCase();
  if (host !== `127.0.0.1:${port}` && host !== `localhost:${port}`) return json(response, 403, { error: '请使用本机地址打开工作台。' });
  try {
    if (request.method === 'GET' && path === '/api/status') return json(response, 200, { base: defaultBase, model: defaultModel, hasServerKey: Boolean(serverKey) });
    if (request.method === 'POST' && path === '/api/assist') return await assist(request, response);
    if (request.method === 'GET' && path === '/favicon.ico') return response.writeHead(204).end();
    const staticFile = staticFiles.get(path);
    if (request.method === 'GET' && staticFile) {
      const [name, type] = staticFile;
      const contents = await readFile(new URL(name, import.meta.url));
      response.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache' });
      return response.end(contents);
    }
    return json(response, 404, { error: '找不到此页面。' });
  } catch (exception) {
    if (!response.headersSent) json(response, exception.status || 500, { error: exception.status ? exception.message : '本地工作台暂时无法完成此请求。' });
    else response.end();
  }
});

server.listen(port, listenHost, () => console.log(`思屿已启动 http://${listenHost}:${port}`));
