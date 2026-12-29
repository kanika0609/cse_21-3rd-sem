const Note = require('../models/Note');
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

module.exports = { listNotes, getNoteStats, getNote, downloadNote };
