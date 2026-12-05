// Addresses that are not built yet. The website serves a placeholder on each of them.
// When one gets its own app, move its domain there in Cloudflare and delete it here.
const placeholders: Record<string, { name: string; about: string }> = {
  admin: { name: 'Admin', about: 'Tools for running the church will be here.' },
  finance: { name: 'Finance', about: 'Church finance records will be here.' },
  discipleship: { name: 'Discipleship', about: 'Discipleship resources for our church will be here.' },
};

export const placeholderFor = (hostname: string) => placeholders[hostname.split('.')[0]];
