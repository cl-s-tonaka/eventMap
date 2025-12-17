// シンプルなNode.jsローカルAPIサーバ雛形
const http = require('http');
const fs = require('fs');
const path = require('path');
const DATA_PATH = path.join(__dirname, 'data', 'flyers.json');

function readFlyers() {
  return JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
}

const server = http.createServer((req, res) => {
  if (req.method === 'GET' && req.url.startsWith('/api/flyers?prefCode=')) {
    const urlObj = new URL(req.url, 'http://localhost');
    const prefCode = urlObj.searchParams.get('prefCode');
    const flyers = readFlyers().filter(f => f.prefCode === prefCode);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(flyers));
    return;
  }
  res.writeHead(404);
  res.end('Not found');
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log('API server running at http://localhost:' + PORT);
});
