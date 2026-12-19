const express = require('express');
const { execFile } = require('child_process');

const app = express();

app.get('/greet', (req, res) => {
  const name = typeof req.query.name === 'string' ? req.query.name : 'Guest';

  execFile('echo', [`Hello, ${name}!`], (error, stdout, stderr) => {
    if (error) {
      res.status(500).type('text/plain').send('Internal Server Error');
      return;
    }
    res.type('text/plain').send(stdout);
  });
});

app.listen(3000);