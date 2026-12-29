import { Link } from 'react-router-dom';
import {
  Bookmark,
  BookmarkCheck,
  Download,
  Eye,
  FileText,
  Trash2
} from 'lucide-react';
import { getDownloadUrl } from '../api/client.js';
import { formatBytes, formatDate, formatNumber } from '../utils/format.js';

export default function NoteCard({
  note,
  bookmarked = false,
  onToggleBookmark,
  onDelete,
  isAuthenticated = false
}) {
  const uploader = note.uploadedBy?.name || 'CampusNotes';
  const tags = Array.isArray(note.tags) ? note.tags : [];

  return (
    <article className="note-card">
      <div className="note-card-top">
        <span className="subject-badge">
          <FileText size={14} />
          {note.subject}
        </span>
        <div className="card-actions">
          {isAuthenticated ? (
            <button
              type="button"
              className={`icon-btn ${bookmarked ? 'is-active' : ''}`}
              onClick={() => onToggleBookmark?.(note._id)}
              aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark note'}
              title={bookmarked ? 'Remove bookmark' : 'Bookmark note'}
            >
              {bookmarked ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
            </button>
          ) : (
            <Link
              to="/login"
              className="icon-btn"
              aria-label="Sign in to bookmark"
              title="Sign in to bookmark"
            >
              <Bookmark size={18} />
            </Link>
          )}
          {onDelete && (
            <button
              type="button"
              className="icon-btn danger"
              onClick={() => onDelete(note._id)}
              aria-label="Delete note"
              title="Delete note"
            >
              <Trash2 size={18} />
            </button>
          )}
        </div>
      </div>

      <h3 className="note-title">
        <Link to={`/notes/${note._id}`}>{note.title}</Link>
      </h3>

      {note.description && <p className="note-description">{note.description}</p>}

      <div className="note-tags">
        {note.semester && <span className="tag tag-semester">{note.semester}</span>}
        {tags.slice(0, 3).map((tag) => (
          <span key={tag} className="tag">
            #{tag}
          </span>
        ))}
        {tags.length > 3 && <span className="tag">+{tags.length - 3}</span>}
      </div>

      <div className="note-meta">
        <span>{uploader}</span>
        <span>{formatDate(note.createdAt)}</span>
        <span>{formatBytes(note.fileSize)}</span>
      </div>

      <div className="note-footer">
        <div className="note-stats">
          <span title="Downloads">
            <Download size={15} />
            {formatNumber(note.downloads)}
          </span>
          <span title="Views">
            <Eye size={15} />
            {formatNumber(note.views)}
          </span>
        </div>

        <div className="note-footer-actions">
          <Link to={`/notes/${note._id}`} className="btn btn-ghost btn-sm">
            Details
          </Link>
          <a
            href={getDownloadUrl(note._id)}
            className="btn btn-primary btn-sm"
            download
          >
            <Download size={15} />
            Download
          </a>
        </div>
      </div>
    </article>
  );
}
