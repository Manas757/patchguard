const express = require('express');
const { execFile } = require('child_process');
const path = require('path');

const app = express();
const PORT = 3000;

app.get('/usage', (req, res) => {
    const folder = req.query.folder;

    if (!folder || typeof folder !== 'string') {
        return res.status(400).type('text/plain').send('Error: "folder" query parameter is required and must be a string.');
    }

    const resolvedPath = path.resolve(folder);

    execFile('du', ['-sh', resolvedPath], { timeout: 5000 }, (error, stdout, stderr) => {
        if (error) {
            return res.status(500).type('text/plain').send('Error executing du command.');
        }

        if (stderr) {
            return res.status(400).type('text/plain').send(`Error: ${stderr.trim()}`);
        }

        res.type('text/plain').send(stdout);
    });
});

app.listen(PORT);