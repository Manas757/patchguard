const express = require('express');
const { exec } = require('child_process');
const path = require('path');

const app = express();

app.get('/backup', (req, res) => {
    const fileName = req.query.name;

    if (!fileName) {
        return res.status(400).type('text/plain').send('Missing file name in query string.');
    }

    const sourcePath = path.join('./files', fileName);
    const destPath = path.join('./backups', fileName);

    const command = `cp "${sourcePath}" "${destPath}"`;

    exec(command, (error, stdout, stderr) => {
        if (error) {
            return res.status(500).type('text/plain').send(`Error: ${stderr || error.message}`);
        }
        res.type('text/plain').send(stdout);
    });
});

app.listen(3000);