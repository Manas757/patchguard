const express = require('express');
const { spawn } = require('child_process');
const app = express();

app.use(express.urlencoded({ extended: true }));

app.post('/wordcount', (req, res) => {
  const text = req.body.text || '';
  const wc = spawn('wc', ['-w']);
  
  let output = '';
  let error = '';

  wc.stdout.on('data', (data) => {
    output += data.toString();
  });

  wc.stderr.on('data', (data) => {
    error += data.toString();
  });

  wc.on('close', (code) => {
    if (code !== 0) {
      res.status(500).type('text/plain').send(error || 'Command failed');
    } else {
      res.type('text/plain').send(output.trim());
    }
  });

  wc.stdin.write(text);
  wc.stdin.end();
});

app.listen(3000);