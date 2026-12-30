import http from 'node:http';
import { createReadStream } from 'node:fs';
import { Readable } from 'node:stream';
const file = new URL('./public/students.json', import.meta.url);
http
  .createServer((req, res) => {
    res.setHeader('Content-Type', 'application/json');
    if (req.method === 'GET' && req.url === '/students') {
      const data = createReadStream(file);
      data.on('error', () => {
        res.statusCode = 500;
        res.end('{"error":"Missing data file"}');
      });
      data.pipe(res);
    } else {
      res.statusCode = 404;
      Readable.from([Buffer.from('{"message":"Use GET /students"}')]).pipe(res);
    }
  })
  .listen(3001, '127.0.0.1', () => console.log('http://127.0.0.1:3001/students'));
