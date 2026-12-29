const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters']
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
      maxlength: [60, 'Subject cannot exceed 60 characters']
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
      default: ''
    },
    tags: {
      type: [String],
      default: []
    },
    semester: {
      type: String,
      trim: true,
      default: 'General'
    },
    fileName: {
      type: String,
      required: true
    },
    fileSize: {
      type: Number,
      required: true
    },
    mimeType: {
      type: String,
      default: 'application/pdf'
    },
    fileData: {
      type: Buffer,
      required: true,
      select: false
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    downloads: {
      type: Number,
      default: 0,
      min: 0
    },
    views: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  { timestamps: true }
);

noteSchema.index({ subject: 1, createdAt: -1 });
noteSchema.index({ title: 'text', subject: 'text', description: 'text', tags: 'text' });

noteSchema.methods.toJSON = function toJSON() {
  const note = this.toObject({ virtuals: true });
  delete note.fileData;
  delete note.__v;
  return note;
};

module.exports = mongoose.models.Note || mongoose.model('Note', noteSchema);
