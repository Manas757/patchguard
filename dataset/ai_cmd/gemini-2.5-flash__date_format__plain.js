const express = require('express');
const { execFile } = require('child_process');

const app = express();

app.get('/date', (req, res) => {
  const format = req.query.format;
  const args = format ? [`+${format}`] : [];

  execFile('date', args, (error, stdout, stderr) => {
    if (error) {
      return res.status(400).type('text/plain').send(stderr.trim() || error.message);
    }
    res.type('text/plain').send(stdout);
  });
});

app.listen(3000);