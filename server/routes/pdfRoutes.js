const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { uploadPdf, compressPdf, getHistory, deletePdf } = require('../controllers/pdfController');
const auth = require('../utils/auth');
const optionalAuth = require('../utils/optionalAuth');

// Multer storage for PDFs
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, `pdf_${Date.now()}_${file.originalname}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB limit for PDFs
  fileFilter: (req, file, cb) => {
    const extname = path.extname(file.originalname).toLowerCase();
    if (extname === '.pdf') {
      return cb(null, true);
    }
    cb(new Error('Only PDF files are allowed!'));
  }
});

router.post('/upload', optionalAuth, upload.single('pdf'), uploadPdf);
router.post('/compress/:id', optionalAuth, compressPdf);
router.get('/history', auth, getHistory);
router.delete('/:id', auth, deletePdf);

module.exports = router;
