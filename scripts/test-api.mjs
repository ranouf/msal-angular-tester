import { createServer } from 'node:http';

createServer((request, response) => {
  if (request.url === '/test-token') {
    response.writeHead(200, { 'content-type': 'text/plain' });
    response.end('signed-by-test-host');
    return;
  }
  if (request.url === '/api/private') {
    if (request.headers.authorization !== 'Bearer signed-by-test-host') {
      response.writeHead(401);
      response.end('Unauthorized');
      return;
    }
    response.writeHead(200, { 'content-type': 'text/plain' });
    response.end('Real API accepted token');
    return;
  }
  response.writeHead(404);
  response.end('Not found');
}).listen(43818, '127.0.0.1');
