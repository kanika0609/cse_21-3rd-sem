const multer = require('multer');
const path = require('path');

const storage = multer.memoryStorage();

const fileFilter = (req, file, callback) => {
  const extension = path.extname(file.originalname || '').toLowerCase();
  const isPdf =
    file.mimetype === 'application/pdf' || extension === '.pdf';

  if (!isPdf) {
    const error = new Error('Only PDF files are allowed');
    error.status = 400;
    return callback(error);
  }

  return callback(null, true);
};

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1
  },
  fileFilter
});

module.exports = { upload };
