const express = require('express');
const {
  listNotes,
  getNoteStats,
  getNote,
  downloadNote,
  createNote,
  updateNote,
  deleteNote,
  getMyNotes,
  getBookmarkedNotes,
  toggleBookmark
} = require('../controllers/noteController');
const { protect } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

const router = express.Router();

router.get('/', listNotes);
router.get('/stats', getNoteStats);
router.get('/my', protect, getMyNotes);
router.get('/bookmarks', protect, getBookmarkedNotes);

router.post('/', protect, upload.single('file'), createNote);

router.get('/:id/download', downloadNote);
router.get('/:id', getNote);

router.put('/:id', protect, updateNote);
router.delete('/:id', protect, deleteNote);
router.post('/:id/bookmark', protect, toggleBookmark);

module.exports = router;
