'use strict';

const fs = require('node:fs');
const path = require('node:path');
const express = require('express');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const docsDir = path.join(__dirname, 'docs');

// Preview server only (not used by GitHub Pages).
// Mount docs/ at both "/" (AI Studio local preview) and "/bidi-scope/" (GitHub Pages project path simulation).
app.use('/bidi-scope', express.static(docsDir));
app.use('/', express.static(docsDir));

app.use((req, res) => {
  const notFoundPage = path.join(docsDir, '404.html');
  if (fs.existsSync(notFoundPage)) {
    return res.status(404).sendFile(notFoundPage);
  }
  return res.status(404).type('text/plain').send('404 Not Found');
});

app.listen(PORT, HOST, () => {
  console.log(`Bidi Scope 3.0 local preview listening on http://${HOST}:${PORT}`);
});
