const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  next();
});

app.get('/files/:file', (req, res) => {
  const fileName = path.basename(req.params.file);
  const filePath = path.join(__dirname, 'files', fileName);
  res.download(filePath, err => {
    if (err && !res.headersSent) {
      res.status(404).send('File not found');
    }
  });
});

if (require.main === module) {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

module.exports = app;
