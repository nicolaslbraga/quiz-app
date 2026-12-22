const http = require('node:http');
const path = require('node:path');
const { getDefaultConfig } = require('expo/metro-config');

const API_URL = process.env.API_URL ?? 'http://127.0.0.1:3333';

const config = getDefaultConfig(__dirname);

// The API is a separate project, so its files must not go into the app.
const apiFolder = path.join(__dirname, 'api', path.sep).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
config.resolver.blockList = [config.resolver.blockList, new RegExp(`^${apiFolder}`)].flat().filter(Boolean);

// Development only: sends /api to the local API. The phone reaches it through the same
// address as the app, so it also works with `expo start --tunnel`.
function proxyToApi(req, res) {
  const proxyRequest = http.request(
    new URL(req.originalUrl ?? req.url, API_URL),
    { method: req.method, headers: { ...req.headers, host: new URL(API_URL).host } },
    (apiResponse) => {
      res.writeHead(apiResponse.statusCode, apiResponse.headers);
      apiResponse.pipe(res);
    }
  );

  proxyRequest.on('error', () => {
    if (res.headersSent) {
      res.destroy();
      return;
    }
    res.writeHead(502, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ message: 'A API não está rodando. Use "npm run api" em outro terminal.' }));
  });
  res.on('close', () => proxyRequest.destroy());
  req.pipe(proxyRequest);
}

config.server.enhanceMiddleware = (middleware) => (req, res, next) =>
  req.url.startsWith('/api/') ? proxyToApi(req, res) : middleware(req, res, next);

module.exports = config;
