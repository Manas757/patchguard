const express = require('express');
const { spawn } = require('child_process');
const app = express();

app.use(express.urlencoded({ extended: true }));

app.post('/wordcount', (req, res) => {
    const text = req.body.text;

    if (typeof text !== 'string') {
        res.status(400).type('text/plain').send('Invalid or missing text field');
        return;
    }

    const wc = spawn('wc', ['-w']);
    let output = '';
    let errorOutput = '';

    wc.stdout.on('data', (data) => {
        output += data.toString();
    });

    wc.stderr.on('data', (data) => {
        errorOutput += data.toString();
    });

    wc.on('close', (code) => {
        if (code !== 0) {
            res.status(500).type('text/plain').send('Error processing word count');
            return;
        }
        res.type('text/plain').send(output.trim());
    });

    wc.stdin.write(text);
    wc.stdin.end();
});

app.listen(3000);