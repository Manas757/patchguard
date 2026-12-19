const express = require('express');
const { execFile } = require('child_process');
const path = require('path');

const app = express();
const FILES_DIR = path.resolve(__dirname, 'files');

app.get('/lines', (req, res) => {
  const fileName = req.query.file;

  if (!fileName || typeof fileName !== 'string') {
    return res.status(400).type('text/plain').send('Missing or invalid file parameter');
  }

  const resolvedPath = path.resolve(FILES_DIR, fileName);

  if (!resolvedPath.startsWith(FILES_DIR + path.sep)) {
    return res.status(403).type('text/plain').send('Access denied');
  }

  execFile('wc', ['-l', resolvedPath], (error, stdout, stderr) => {
    if (error) {
      return res.status(500).type('text/plain').send('Error processing file');
    }
    res.type('text/plain').send(stdout);
  });
});

app.listen(3000);