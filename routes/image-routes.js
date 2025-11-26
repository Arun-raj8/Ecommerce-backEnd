const express = require('express');
const multer = require('multer');
const uniqid = require('uniqid');

const ImageKit = require('imagekit');

const router = express.Router();
router.use(express.static('public'));

const storage = multer.memoryStorage();
const upload = multer({ storage });

const imagekit = new ImageKit({
  publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
  urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT,
});
router.post('/upload-image', upload.single('img'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const response = await imagekit.upload({
      file: req.file.buffer,
      fileName: req.file.originalname,
    });

    return res.status(201).json({
      message: 'Image uploaded successfully',
      url: response.url,
    });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ message: 'Image upload failed', error: error.message });
  }
});

module.exports = router;
