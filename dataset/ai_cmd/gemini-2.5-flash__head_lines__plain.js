const express = require('express');
const { spawn } = require('child_process');
const app = express();

app.get('/head', (req, res) => {
    const fileName = req.query.file;
    const lines = req.query.lines;

    if (!fileName) {
        return res.status(400).type('text/plain').send('Missing file parameter');
    }

    const args = [];
    if (lines) {
        args.push('-n', lines);
    }
    args.push(fileName);

    const head = spawn('head', args);

    let output = '';
    let errorOutput = '';

    head.stdout.on('data', (data) => {
        output += data.toString();
    });

    head.stderr.on('data', (data) => {
        errorOutput += data.toString();
    });

    head.on('close', (code) => {
        if (code !== 0) {
            res.status(500).type('text/plain').send(errorOutput || `Command failed with code ${code}`);
        } else {
            res.type('text/plain').send(output);
        }
    });
});

app.listen(3000);