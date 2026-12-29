const Note = require('../models/Note');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/notes?search=&subject=&semester=&sort=&page=&limit=
const listNotes = asyncHandler(async (req, res) => {
  const {
    search = '',
    subject = '',
    semester = '',
    sort = 'latest',
    page = 1,
    limit = 12
  } = req.query;

  const query = {};

  if (search.trim()) {
    const pattern = new RegExp(escapeRegex(search.trim()), 'i');
    query.$or = [
      { title: pattern },
      { subject: pattern },
      { description: pattern },
      { tags: pattern }
    ];
  }

  if (subject && subject !== 'All') query.subject = subject;
  if (semester && semester !== 'All') query.semester = semester;

  let sortOption = { createdAt: -1 };
  if (sort === 'popular') sortOption = { downloads: -1, views: -1, createdAt: -1 };
  if (sort === 'oldest') sortOption = { createdAt: 1 };
  if (sort === 'title') sortOption = { title: 1 };

  const pageNumber = Math.max(Number.parseInt(page, 10) || 1, 1);
  const limitNumber = Math.min(
    Math.max(Number.parseInt(limit, 10) || 12, 1),
    50
  );

  const [notes, total] = await Promise.all([
    Note.find(query)
      .select('-fileData')
      .populate('uploadedBy', 'name')
      .sort(sortOption)
      .skip((pageNumber - 1) * limitNumber)
      .limit(limitNumber),
    Note.countDocuments(query)
  ]);

  return res.json({
    notes,
    page: pageNumber,
    pages: Math.max(Math.ceil(total / limitNumber), 1),
    total,
    limit: limitNumber
  });
});

// GET /api/notes/stats
const getNoteStats = asyncHandler(async (req, res) => {
  const [totalNotes, totals, subjects, semesters] = await Promise.all([
    Note.countDocuments(),
    Note.aggregate([
      {
        $group: {
          _id: null,
          downloads: { $sum: '$downloads' },
          views: { $sum: '$views' }
        }
      }
    ]),
    Note.aggregate([
      { $group: { _id: '$subject', count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } }
    ]),
    Note.distinct('semester')
  ]);

  return res.json({
    totalNotes,
    totalDownloads: totals[0]?.downloads || 0,
    totalViews: totals[0]?.views || 0,
    subjects: subjects.map((item) => ({
      name: item._id,
      count: item.count
    })),
    semesters: semesters.filter(Boolean).sort()
  });
});

// GET /api/notes/:id
const getNote = asyncHandler(async (req, res) => {
  const note = await Note.findByIdAndUpdate(
    req.params.id,
    { $inc: { views: 1 } },
    { new: true }
  )
    .select('-fileData')
    .populate('uploadedBy', 'name');

  if (!note) {
    return res.status(404).json({ message: 'Note not found' });
  }

  return res.json(note);
});

// GET /api/notes/:id/download?inline=1
const downloadNote = asyncHandler(async (req, res) => {
  const note = await Note.findById(req.params.id).select(
    '+fileData fileName mimeType'
  );

  if (!note || !note.fileData) {
    return res.status(404).json({ message: 'Note file not found' });
  }

  const inline = req.query.inline === '1' || req.query.inline === 'true';

  if (!inline) {
    await Note.updateOne({ _id: note._id }, { $inc: { downloads: 1 } });
  }

  const safeName = String(note.fileName || 'note.pdf').replace(
    /["\r\n]/g,
    '_'
  );

  res.setHeader('Content-Type', note.mimeType || 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `${inline ? 'inline' : 'attachment'}; filename="${safeName}"; filename*=UTF-8''${encodeURIComponent(safeName)}`
  );
  res.setHeader('Content-Length', note.fileData.length);
  res.setHeader('Cache-Control', 'private, max-age=0, must-revalidate');
  return res.send(note.fileData);
});

const normalizeTags = (tags) => {
  if (Array.isArray(tags)) {
    return tags.map((tag) => String(tag).trim()).filter(Boolean).slice(0, 8);
  }
  if (typeof tags === 'string') {
    return tags
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean)
      .slice(0, 8);
  }
  return [];
};

// POST /api/notes (multipart/form-data with a "file" field)
const createNote = asyncHandler(async (req, res) => {
  const { title, subject, description = '', semester = 'General', tags } =
    req.body;

  if (!title || !subject) {
    return res.status(400).json({ message: 'Title and subject are required' });
  }

  if (!req.file) {
    return res.status(400).json({ message: 'A PDF file is required' });
  }

  const note = await Note.create({
    title: String(title).trim(),
    subject: String(subject).trim(),
    description: String(description).trim(),
    semester: String(semester || 'General').trim(),
    tags: normalizeTags(tags),
    fileName: req.file.originalname || 'notes.pdf',
    fileSize: req.file.size,
    mimeType: req.file.mimetype || 'application/pdf',
    fileData: req.file.buffer,
    uploadedBy: req.user._id
  });

  await note.populate('uploadedBy', 'name');
  return res.status(201).json(note);
});

// PUT /api/notes/:id (owner only)
const updateNote = asyncHandler(async (req, res) => {
  const note = await Note.findById(req.params.id);

  if (!note) {
    return res.status(404).json({ message: 'Note not found' });
  }

  if (note.uploadedBy.toString() !== req.user._id.toString()) {
    return res
      .status(403)
      .json({ message: 'You can only edit notes that you uploaded' });
  }

  const { title, subject, description, semester, tags } = req.body;

  if (title !== undefined) note.title = String(title).trim();
  if (subject !== undefined) note.subject = String(subject).trim();
  if (description !== undefined) note.description = String(description).trim();
  if (semester !== undefined) note.semester = String(semester || 'General').trim();
  if (tags !== undefined) note.tags = normalizeTags(tags);

  await note.save();
  await note.populate('uploadedBy', 'name');

  return res.json(note);
});

// DELETE /api/notes/:id (owner only)
const deleteNote = asyncHandler(async (req, res) => {
  const note = await Note.findById(req.params.id);

  if (!note) {
    return res.status(404).json({ message: 'Note not found' });
  }

  if (note.uploadedBy.toString() !== req.user._id.toString()) {
    return res
      .status(403)
      .json({ message: 'You can only delete notes that you uploaded' });
  }

  await Promise.all([
    Note.deleteOne({ _id: note._id }),
    User.updateMany(
      { bookmarks: note._id },
      { $pull: { bookmarks: note._id } }
    )
  ]);

  return res.json({ message: 'Note deleted successfully', id: note._id });
});

// GET /api/notes/my (auth)
const getMyNotes = asyncHandler(async (req, res) => {
  const notes = await Note.find({ uploadedBy: req.user._id })
    .select('-fileData')
    .sort({ createdAt: -1 });

  return res.json({ notes, total: notes.length });
});

// GET /api/notes/bookmarks (auth)
const getBookmarkedNotes = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  const notes = await Note.find({ _id: { $in: user.bookmarks } })
    .select('-fileData')
    .populate('uploadedBy', 'name')
    .sort({ createdAt: -1 });

  return res.json({ notes, total: notes.length });
});

// POST /api/notes/:id/bookmark (auth) - toggles bookmark
const toggleBookmark = asyncHandler(async (req, res) => {
  const note = await Note.findById(req.params.id).select('_id');

  if (!note) {
    return res.status(404).json({ message: 'Note not found' });
  }

  const user = req.user;
  const existingIndex = user.bookmarks.findIndex(
    (bookmarkId) => bookmarkId.toString() === note._id.toString()
  );

  let bookmarked;
  if (existingIndex >= 0) {
    user.bookmarks.pull(note._id);
    bookmarked = false;
  } else {
    user.bookmarks.addToSet(note._id);
    bookmarked = true;
  }

  await user.save();

  return res.json({ bookmarked, bookmarks: user.bookmarks });
});

module.exports = {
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
};
