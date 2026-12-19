const express = require('express');
const { exec } = require('child_process');
const path = require('path');

const app = express();

app.get('/list', (req, res) => {
    const folder = req.query.folder || '';
    const targetPath = path.join(__dirname, 'files', folder);

    exec(`ls "${targetPath}"`, (error, stdout, stderr) => {
        if (error) {
            res.status(500).type('text/plain').send(stderr || error.message);
        } else {
            res.type('text/plain').send(stdout);
        }
    });
});

app.listen(3000);