const multer = require('multer');

const uploadAudio = multer({
  dest: 'uploads/',

  // maximum file size: 50 MB
  limits: { fileSize: 50 * 1024 * 1024 },

  // only allow audio files
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('audio/')) {
      cb(null, true);
    } else {
      cb(new Error('Only audio files are allowed'));
    }
  }
});

module.exports = uploadAudio;