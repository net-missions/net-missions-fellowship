// Runs on Cloudflare in front of the built site. Messenger, Facebook and others read a
// link's preview from the HTML without running the app, so on the addresses that only have
// a placeholder, the preview details are swapped in here.
import { placeholderFor } from '../src/content/subdomains';

type Env = { ASSETS: { fetch: (request: Request) => Promise<Response> } };

const setMeta = (html: string, key: string, value: string) =>
  html.replace(new RegExp(`(<meta (?:name|property)="${key}" content=")[^"]*`), `$1${value}`);

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const response = await env.ASSETS.fetch(request);
    const { hostname, origin } = new URL(request.url);
    const placeholder = placeholderFor(hostname);
    if (!placeholder || !response.headers.get('content-type')?.includes('text/html')) return response;

    const title = `${placeholder.name} | Net Missions Fellowship`;
    const description = `This page is being built. ${placeholder.about}`;
    let html = (await response.text())
      .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
      // Keep unfinished pages out of search results.
      .replace('</head>', '  <meta name="robots" content="noindex" />\n  </head>');
    html = setMeta(html, 'description', description);
    html = setMeta(html, 'og:title', title);
    html = setMeta(html, 'og:description', description);
    html = setMeta(html, 'og:image', `${origin}/share-${hostname.split('.')[0]}.jpg`);
    html = setMeta(html, 'og:image:alt', `${title}, coming soon`);

    const headers = new Headers(response.headers);
    headers.delete('content-length');
    headers.delete('etag');
    return new Response(html, { status: response.status, headers });
  },
};
