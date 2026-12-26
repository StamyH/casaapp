// Imita GitHub Pages: 404 fuori da /casaapp/, 404.html per i file che non esistono.
// Le risposte sono datate tre giorni fa: l'app deve aprirsi senza rete anche con una copia vecchia.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { extname, join } from 'node:path';

const TIPI = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

const TRE_GIORNI_FA = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toUTCString();

createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  if (!pathname.startsWith('/casaapp/')) return res.writeHead(404).end('Fuori da /casaapp/');
  const invia = async (stato, file) => {
    const letto = await readFile(join('build', file));
    // Con il cookie "nuova" il service worker è diverso: come se fosse uscita una versione nuova
    const nuova = file === 'service-worker.js' && req.headers.cookie?.includes('nuova');
    const contenuto = gzipSync(nuova ? `${letto}\n// nuova` : letto);
    res
      .writeHead(stato, {
        Date: TRE_GIORNI_FA,
        'Content-Encoding': 'gzip',
        'Content-Type': TIPI[extname(file)] ?? 'text/plain',
      })
      .end(contenuto);
  };
  await invia(200, pathname.slice('/casaapp/'.length) || 'index.html').catch(() => invia(404, '404.html'));
}).listen(4801, () => console.log('ready'));
