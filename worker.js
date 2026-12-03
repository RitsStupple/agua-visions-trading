import { onRequestPost } from './functions/api/quote.js';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === '/api/quote') {
      if (request.method === 'POST') {
        return onRequestPost({ request, env, ctx });
      }
      return new Response(JSON.stringify({ ok: false, error: 'Method Not Allowed' }), {
        status: 405,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          Allow: 'POST',
        },
      });
    }

    return env.ASSETS.fetch(request);
  },
};
