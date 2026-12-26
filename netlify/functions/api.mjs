import { getDeployStore, getStore } from '@netlify/blobs';
import serverless from 'serverless-http';
import { createApp } from '../../server/app.js';

const KEY = 'store';

// Production keeps one audit trail across deploys; previews get their own.
function blobStore() {
  const options = { name: 'ledgermind', consistency: 'strong' };
  return Netlify.context?.deploy?.context === 'production' ? getStore(options) : getDeployStore(options);
}

const handle = serverless(createApp({
  readStore: async () => (await blobStore().get(KEY, { type: 'json' })) || { audit: [], decisions: {} },
  writeStore: (store) => blobStore().setJSON(KEY, store),
}));

export default async (req) => {
  const url = new URL(req.url);
  const result = await handle({
    httpMethod: req.method,
    path: url.pathname,
    queryStringParameters: Object.fromEntries(url.searchParams),
    headers: Object.fromEntries(req.headers),
    body: await req.text(),
    isBase64Encoded: false,
  }, {});
  const noBody = [204, 304].includes(result.statusCode);
  return new Response(noBody ? null : result.body, { status: result.statusCode, headers: result.headers });
};

export const config = { path: '/api/*' };
