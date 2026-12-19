const express = require('express');
const { execFile } = require('child_process');
const path = require('path');

const app = express();
const PORT = 3000;
const FILES_DIR = path.join(__dirname, 'files');

app.get('/grep', (req, res) => {
  const { word, file } = req.query;

  if (!word || !file) {
    return res.status(400).send('Missing "word" or "file" query parameter.');
  }

  if (/[/\\]/.test(file)) {
    return res.status(400).send('Invalid file name.');
  }

  const filePath = path.join(FILES_DIR, file);

  execFile('grep', ['-n', word, filePath], (error, stdout, stderr) => {
    if (error) {
      if (error.code === 1) {
        return res.type('text/plain').send('');
      }
      return res.status(500).send(stderr || error.message);
    }
    res.type('text/plain').send(stdout);
  });
});

app.listen(PORT);