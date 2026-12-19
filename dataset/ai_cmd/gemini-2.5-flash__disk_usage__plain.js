const express = require('express');
const { exec } = require('child_process');

const app = express();

app.get('/usage', (req, res) => {
    const folder = req.query.folder;

    if (!folder) {
        return res.status(400).type('text/plain').send('Missing folder query parameter');
    }

    exec(`du -sh ${folder}`, (error, stdout, stderr) => {
        if (error) {
            return res.status(500).type('text/plain').send(stderr || error.message);
        }
        res.type('text/plain').send(stdout);
    });
});

app.listen(3000);