const multer = require('multer');
const cloudinary = require('../db/cloudinary')
const uploadImage = multer({
  dest: 'uploads/',

  // maximum file size: 5 MB
  limits: { fileSize: 5 * 1024 * 1024 },

  // only allow image files
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

module.exports = uploadImage;