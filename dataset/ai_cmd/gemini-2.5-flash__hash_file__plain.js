const express = require('express');
const { execFile } = require('child_process');
const path = require('path');

const app = express();
const filesDir = path.join(__dirname, 'files');

app.get('/hash', (req, res) => {
  const fileName = req.query.file;

  if (!fileName || typeof fileName !== 'string') {
    return res.status(400).type('text/plain').send('Missing or invalid file query parameter');
  }

  const sanitizedFileName = path.basename(fileName);
  const filePath = path.join(filesDir, sanitizedFileName);

  execFile('sha256sum', [filePath], (error, stdout, stderr) => {
    if (error) {
      return res.status(404).type('text/plain').send('File not found or error calculating hash');
    }
    const hash = stdout.trim().split(/\s+/)[0];
    res.type('text/plain').send(hash);
  });
});

app.listen(3000);