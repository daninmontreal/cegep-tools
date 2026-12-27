// cegep-proxy — CEGEP 申请平台跨域代理
// sram.qc.ca 与各 CEGEP 官网无 CORS 头，网页经这里转发：
//   GET https://cegep-proxy.daninmontreal.workers.dev/?u=<encodeURIComponent(目标URL)>
// 只允许白名单公开站点，其余 403。部署：cd cegep-proxy && npx wrangler deploy

const ALLOWED_HOSTS = new Set([
  'www.sram.qc.ca', 'sram.qc.ca', 'admission.sram.qc.ca',
  'www.collegeahuntsic.qc.ca', 'claurendeau.qc.ca', 'www.bdeb.qc.ca',
  'www.dawsoncollege.qc.ca', 'www.cegepmontpetit.ca', 'www.cgodin.qc.ca',
  'www.johnabbott.qc.ca', 'cegep-lanaudiere.qc.ca', 'www.clg.qc.ca',
  'www.cmaisonneuve.qc.ca', 'www.collegemv.qc.ca', 'www.cmontmorency.qc.ca',
  'www.crosemont.qc.ca', 'www.cegepsth.qc.ca', 'www.cstjean.qc.ca',
  'www.cegepsl.qc.ca', 'www.cegepst.qc.ca', 'www.colval.qc.ca',
  'www.vaniercollege.qc.ca', 'www.cvm.qc.ca', 'www.champlainonline.com',
  'www.ena.ca', 'www.quebec.ca', 'quebec.ca',
  'api.mymemory.translated.net', 'www.sracq.qc.ca', 'sracq.qc.ca', 'fedecegeps.ca', 'www.fedecegeps.ca', 'marianopolis.edu', 'www.brebeuf.qc.ca', 'brebeuf.qc.ca',
]);
const ALLOWED_ORIGIN = 'https://daninmontreal.github.io';
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';

function corsHeaders(req) {
  const origin = req.headers.get('Origin') || '';
  const h = {
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  };
  if (origin === ALLOWED_ORIGIN || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
    h['Access-Control-Allow-Origin'] = origin;
  }
  return h;
}

export default {
  async fetch(req) {
    const cors = corsHeaders(req);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (req.method !== 'GET') return new Response('Method not allowed', { status: 405, headers: cors });
    const target = new URL(req.url).searchParams.get('u');
    if (!target) return new Response('Missing ?u= parameter', { status: 400, headers: cors });
    let url;
    try { url = new URL(target); } catch (e) {
      return new Response('Bad target URL', { status: 400, headers: cors });
    }
    if (url.protocol !== 'https:' || !ALLOWED_HOSTS.has(url.hostname)) {
      return new Response('Host not allowed', { status: 403, headers: cors });
    }
    let upstream = null, lastErr = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        upstream = await fetch(url.toString(), {
          headers: { 'User-Agent': UA, Accept: 'text/html,application/json,*/*' },
          redirect: 'follow',
        });
        if (![520, 502, 503, 504].includes(upstream.status)) break;
      } catch (e) { lastErr = e; upstream = null; }
      if (attempt < 2) await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
    }
    if (!upstream) {
      return new Response('Upstream fetch failed: ' + (lastErr && lastErr.message), { status: 502, headers: cors });
    }
    const body = await upstream.arrayBuffer();
    const headers = {
      ...cors,
      'Content-Type': upstream.headers.get('Content-Type') || 'text/html; charset=utf-8',
    };
    if (upstream.ok) headers['Cache-Control'] = 'public, max-age=3600';
    return new Response(body, { status: upstream.status, headers });
  },
};
