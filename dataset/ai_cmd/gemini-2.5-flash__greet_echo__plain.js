const express = require('express');
const { execSync } = require('child_process');

const app = express();

app.get('/greet', (req, res) => {
  const name = req.query.name || 'World';
  
  try {
    const output = execSync(`echo "Hello, ${name}!"`).toString();
    res.type('text/plain').send(output);
  } catch (error) {
    res.status(500).type('text/plain').send('Error executing command');
  }
});

app.listen(3000);