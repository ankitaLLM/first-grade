/* Minimal local server for browser testing. */
'use strict';

var fs = require('fs');
var http = require('http');
var path = require('path');

var root = path.resolve(__dirname, '..');
var port = Number(process.env.PORT || 8765);
var contentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml'
};

http.createServer(function (request, response) {
  var pathname = decodeURIComponent(request.url.split('?')[0]);
  var relativePath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  var filePath = path.resolve(root, relativePath);

  if (filePath.indexOf(root) !== 0) {
    response.writeHead(403);
    response.end('Forbidden');
    return;
  }

  fs.readFile(filePath, function (error, data) {
    if (error) {
      response.writeHead(404);
      response.end('Not found');
      return;
    }
    response.writeHead(200, { 'Content-Type': contentTypes[path.extname(filePath)] || 'application/octet-stream' });
    response.end(data);
  });
}).listen(port, '127.0.0.1', function () {
  console.log('Champion Academy is available at http://127.0.0.1:' + port);
});
