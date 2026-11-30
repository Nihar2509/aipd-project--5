const express = require('express');
const multer = require('multer');

const router = express.Router();

const {
  getFaculty,
  addFaculty,
  updateFaculty,
  deleteFaculty
} = require('../controllers/facultyController');

const {
  previewFacultyExcel,
  importFacultyExcel
} = require('../controllers/facultyImportController');

// Excel upload configuration
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024 // 10 MB
  }
});

// Existing faculty routes
router.get('/', getFaculty);
router.post('/', addFaculty);
router.put('/:id', updateFaculty);
router.delete('/:id', deleteFaculty);

// Excel import routes
router.post('/import/preview', upload.single('file'), previewFacultyExcel);
router.post('/import', upload.single('file'), importFacultyExcel);

module.exports = router;