// シンプルなNode.jsローカルAPIサーバ雛形
const http = require('http');
const fs = require('fs');
const path = require('path');
const DATA_PATH = path.join(__dirname, 'data', 'flyers.json');

function readFlyers() {
  return JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
}

const server = http.createServer((req, res) => {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === 'GET' && req.url.startsWith('/api/flyers?prefCode=')) {
    const urlObj = new URL(req.url, 'http://localhost');
    const prefCode = urlObj.searchParams.get('prefCode');
    const flyers = readFlyers().filter(f => f.prefCode === prefCode);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(flyers));
    return;
  }

  if (req.method === 'POST' && req.url === '/api/flyers') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const flyer = JSON.parse(body);
        const flyers = readFlyers();
        flyers.push(flyer);
        fs.writeFileSync(DATA_PATH, JSON.stringify(flyers, null, 2));
        res.writeHead(201, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(flyer));
      } catch {
        res.writeHead(400);
        res.end('Invalid');
      }
    });
    return;
  }

  // Like endpoint
  if (req.method === 'POST' && req.url === '/api/flyers/like') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const { id } = JSON.parse(body);
        const flyers = readFlyers();
        const flyer = flyers.find(f => f.id === id);
        if (flyer) {
          flyer.likeCount = (flyer.likeCount || 0) + 1;
          flyer.updatedAt = new Date().toISOString();
          fs.writeFileSync(DATA_PATH, JSON.stringify(flyers, null, 2));
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(flyer));
        } else {
          res.writeHead(404);
          res.end('Not found');
        }
      } catch {
        res.writeHead(400);
        res.end('Invalid');
      }
    });
    return;
  }

  res.writeHead(404);
  res.end('Not found');
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log('API server running at http://localhost:' + PORT);
});
