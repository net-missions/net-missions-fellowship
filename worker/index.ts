// Runs on Cloudflare in front of the built site. Messenger, Facebook and others read a
// link's preview from the HTML without running the app, so on the addresses that only have
// a placeholder, the preview details are swapped in here.
import { placeholderFor } from '../src/content/subdomains';

type Env = { ASSETS: { fetch: (request: Request) => Promise<Response> } };

const setMeta = (html: string, key: string, value: string) =>
  html.replace(new RegExp(`(<meta (?:name|property)="${key}" content=")[^"]*`), `$1${value}`);

// anchored.netmissionsfellowship.com serves the camp site that lives in public/anchored/.
const campHost = 'anchored';

const serveCamp = async (request: Request, env: Env) => {
  const url = new URL(request.url);
  url.pathname = `/anchored${url.pathname}`;
  const response = await env.ASSETS.fetch(new Request(url, request));
  const location = response.headers.get('location');
  if (!location) return response;
  // Keep the /anchored folder out of redirects, so visitors only ever see the subdomain.
  const headers = new Headers(response.headers);
  headers.set('location', location.replace(/^(https?:\/\/[^/]+)?\/anchored(?=\/|$)/, '$1') || '/');
  return new Response(null, { status: response.status, headers });
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (new URL(request.url).hostname.split('.')[0] === campHost) return serveCamp(request, env);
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
