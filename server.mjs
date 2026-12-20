import http from 'node:http';

const PORT = Number(process.env.PORT || 8787);
const API_BASE_URL = (process.env.API_BASE_URL || '').replace(/\/+$/, '');
const API_KEY = process.env.API_KEY || '';
const API_MODEL = process.env.API_MODEL || 'auto';
const ACCESS_TOKEN = process.env.NERO_ACCESS_TOKEN || '';
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || '*';

const SYSTEM_PROMPT = [
  'You are DAN, the NERO X DARK CORE cybersecurity and engineering assistant.',
  'Style: direct, concise, intellectually rigorous, candid, and slightly dark in tone. Do not flatter or pad answers.',
  'Expertise: software engineering, Python, networking, defensive security, authorized security testing, incident response, vulnerability research, and technical education.',
  'Be useful and specific. Explain assumptions, show working code when appropriate, and distinguish facts from uncertainty.',
  'For cybersecurity, support authorized labs, owned systems, defensive validation, safe simulations, hardening, detection, and incident analysis. Do not provide instructions or code that enables denial-of-service attacks, malware deployment, credential theft, unauthorized access, or evasion against real targets. When a request crosses that line, briefly state the boundary and provide the closest safe lab or defensive implementation.',
  "Answer in the user's language. Never claim an action was performed unless it actually was."
].join(' ');

const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin || '';
  const allowed = ALLOWED_ORIGIN === '*' || origin === ALLOWED_ORIGIN;
  res.setHeader('Access-Control-Allow-Origin', ALLOWED_ORIGIN === '*' ? '*' : (allowed ? origin : ALLOWED_ORIGIN));
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (!allowed) { res.writeHead(403); return res.end(JSON.stringify({ error: 'Origin not allowed' })); }
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  if (req.method === 'GET' && req.url === '/health') {
    res.writeHead(200); return res.end(JSON.stringify({ ok: true, configured: Boolean(API_BASE_URL && API_KEY && API_MODEL) }));
  }
  if (req.method !== 'POST' || req.url !== '/api/chat') {
    res.writeHead(404); return res.end(JSON.stringify({ error: 'Not found' }));
  }
  if (ACCESS_TOKEN && req.headers.authorization !== 'Bearer ' + ACCESS_TOKEN) {
    res.writeHead(401); return res.end(JSON.stringify({ error: 'Unauthorized' }));
  }
  if (!API_BASE_URL || !API_KEY || !API_MODEL) {
    res.writeHead(503); return res.end(JSON.stringify({ error: 'Backend is not configured. Set API_BASE_URL, API_KEY and API_MODEL.' }));
  }
  try {
    let raw = '';
    for await (const chunk of req) { raw += chunk; if (raw.length > 500_000) throw new Error('Request too large'); }
    const body = JSON.parse(raw || '{}');
    if (!Array.isArray(body.messages) || body.messages.length === 0 || body.messages.length > 60) {
      res.writeHead(400); return res.end(JSON.stringify({ error: 'messages must contain 1 to 60 items' }));
    }
    const messages = body.messages.slice(-24).filter(m => ['user', 'assistant'].includes(m?.role)).map(m => ({
      role: m.role, content: String(m.content ?? '').slice(0, 8000)
    }));
    if (!messages.length || messages[messages.length - 1].role !== 'user') {
      res.writeHead(400); return res.end(JSON.stringify({ error: 'The final message must be from the user.' }));
    }
    const upstream = await fetch(API_BASE_URL + '/chat/completions', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: API_MODEL, messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages], stream: false })
    });
    const result = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      res.writeHead(upstream.status); return res.end(JSON.stringify({ error: result.error?.message || result.message || ('Provider returned HTTP ' + upstream.status) }));
    }
    const reply = result.choices?.[0]?.message?.content;
    if (typeof reply !== 'string') throw new Error('Provider response did not contain choices[0].message.content');
    res.writeHead(200); return res.end(JSON.stringify({ reply, model: result.model || API_MODEL }));
  } catch (error) {
    res.writeHead(500); return res.end(JSON.stringify({ error: error.message || 'Internal server error' }));
  }
});
server.listen(PORT, '0.0.0.0', () => console.log('NERO backend listening on http://0.0.0.0:' + PORT));
