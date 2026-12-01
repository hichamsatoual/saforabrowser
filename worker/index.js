// Serves the Tag Manager container from this domain. The container ID is the
// GTM_ID secret in Cloudflare, so it is not stored in this public repository.
// Without the secret, /site-tag.js returns an empty script.
const script = (body, cache) => new Response(body, {
  headers: {
    'Content-Type': 'application/javascript; charset=utf-8',
    'Cache-Control': cache,
    'X-Content-Type-Options': 'nosniff',
  },
});

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/site-tag.js') return env.ASSETS.fetch(request);

    const id = (env.GTM_ID || '').trim();
    if (!/^GTM-[A-Z0-9]+$/.test(id)) return script('', 'no-store');
    if (url.searchParams.has('preview')) {
      return new Response(null, {
        status: 302,
        headers: { Location: `https://www.googletagmanager.com/gtm.js?id=${id}`, 'Cache-Control': 'no-store' },
      });
    }
    try {
      const res = await fetch(`https://www.googletagmanager.com/gtm.js?id=${id}`, {
        cf: { cacheTtl: 900, cacheEverything: true },
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) return script('', 'no-store');
      return script(res.body, 'public, max-age=900');
    } catch {
      return script('', 'no-store'); // never break the site because of the tag
    }
  },
};
