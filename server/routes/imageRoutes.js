const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');

// Multer storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}_${file.originalname}`);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|webp/;
    const mimetype = filetypes.test(file.mimetype);
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());

    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Only images (JPEG, PNG, WebP) are allowed!'));
  }
});

const { uploadImage, processImage, getHistory, deleteImage } = require('../controllers/imageController');
const auth = require('../utils/auth');
const optionalAuth = require('../utils/optionalAuth');

// Routes
router.post('/upload', optionalAuth, upload.single('image'), uploadImage);
router.post('/process/:id', optionalAuth, processImage);
router.get('/history', auth, getHistory);
router.delete('/:id', auth, deleteImage);

module.exports = router;
