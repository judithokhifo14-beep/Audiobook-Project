const cloudinary = require('../db/cloudinary');

// deletes one file from Cloudinary. type is 'image' for covers and 'video' for audio.
async function deleteFile(publicId, type) {
  if (!publicId) {
    return;
  }

  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: type });
  } catch (error) {
    console.log('Could not delete the file from Cloudinary: ' + error.message);
  }
}

module.exports = deleteFile;