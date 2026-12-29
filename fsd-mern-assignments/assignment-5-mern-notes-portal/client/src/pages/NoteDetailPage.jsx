import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  CalendarDays,
  Download,
  Eye,
  FileText,
  GraduationCap,
  HardDrive,
  Loader2,
  Trash2,
  User
} from 'lucide-react';
import { apiRequest, getDownloadUrl } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatBytes, formatDate, formatNumber } from '../utils/format.js';

export default function NoteDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token, updateBookmarks } = useAuth();

  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    apiRequest(`/api/notes/${id}`)
      .then((result) => {
        if (active) setNote(result);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const bookmarked = (user?.bookmarks || [])
    .map(String)
    .includes(String(id));
  const uploaderId = note?.uploadedBy?._id || note?.uploadedBy;
  const isOwner = Boolean(user && uploaderId === user._id);

  const handleBookmark = async () => {
    if (!user) {
      navigate('/login', { state: { from: { pathname: `/notes/${id}` } } });
      return;
    }

    setActionError('');
    setBusy(true);
    try {
      const result = await apiRequest(`/api/notes/${id}/bookmark`, {
        method: 'POST',
        token
      });
      updateBookmarks(result.bookmarks);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(
      `Delete "${note?.title}"? This action cannot be undone.`
    );
    if (!confirmed) return;

    setActionError('');
    setBusy(true);
    try {
      await apiRequest(`/api/notes/${id}`, { method: 'DELETE', token });
      navigate('/dashboard');
    } catch (err) {
      setActionError(err.message);
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="page-loader">
        <Loader2 className="spin" size={28} />
        <p>Loading note...</p>
      </div>
    );
  }

  if (error || !note) {
    return (
      <div className="container narrow-page">
        <div className="state-card state-error">
          <AlertCircle size={32} />
          <h3>Note not available</h3>
          <p>{error || 'The note may have been removed.'}</p>
          <Link to="/" className="btn btn-primary">
            Back to notes
          </Link>
        </div>
      </div>
    );
  }

  const tags = Array.isArray(note.tags) ? note.tags : [];

  return (
    <div className="detail-page">
      <div className="container">
        <Link to="/" className="back-link">
          <ArrowLeft size={16} />
          Back to notes
        </Link>

        {actionError && (
          <div className="inline-alert" role="alert">
            <AlertCircle size={16} />
            {actionError}
          </div>
        )}

        <div className="detail-layout">
          <div className="detail-main">
            <div className="detail-header card">
              <div className="detail-badges">
                <span className="subject-badge">{note.subject}</span>
                {note.semester && (
                  <span className="tag tag-semester">{note.semester}</span>
                )}
              </div>

              <h1>{note.title}</h1>
              {note.description && (
                <p className="detail-description">{note.description}</p>
              )}

              {tags.length > 0 && (
                <div className="note-tags">
                  {tags.map((tag) => (
                    <span key={tag} className="tag">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="detail-actions">
                <a
                  href={getDownloadUrl(note._id)}
                  className="btn btn-primary btn-lg"
                  download
                >
                  <Download size={18} />
                  Download PDF
                </a>
                <button
                  type="button"
                  className={`btn btn-outline ${bookmarked ? 'is-bookmarked' : ''}`}
                  onClick={handleBookmark}
                  disabled={busy}
                >
                  {bookmarked ? (
                    <BookmarkCheck size={18} />
                  ) : (
                    <Bookmark size={18} />
                  )}
                  {bookmarked ? 'Bookmarked' : 'Bookmark'}
                </button>
                {isOwner && (
                  <button
                    type="button"
                    className="btn btn-danger-ghost"
                    onClick={handleDelete}
                    disabled={busy}
                  >
                    <Trash2 size={18} />
                    Delete
                  </button>
                )}
              </div>
            </div>

            <div className="preview-card">
              <div className="preview-header">
                <span>
                  <FileText size={18} />
                  PDF preview
                </span>
                <small>{note.fileName}</small>
              </div>
              <iframe
                src={getDownloadUrl(note._id, true)}
                title={`${note.title} PDF preview`}
                className="pdf-frame"
              />
            </div>
          </div>

          <aside className="detail-sidebar">
            <div className="card side-card">
              <h3>Note details</h3>
              <dl className="detail-list">
                <div>
                  <dt>
                    <User size={15} /> Uploaded by
                  </dt>
                  <dd>{note.uploadedBy?.name || 'CampusNotes'}</dd>
                </div>
                <div>
                  <dt>
                    <GraduationCap size={15} /> Semester
                  </dt>
                  <dd>{note.semester || 'General'}</dd>
                </div>
                <div>
                  <dt>
                    <HardDrive size={15} /> File size
                  </dt>
                  <dd>{formatBytes(note.fileSize)}</dd>
                </div>
                <div>
                  <dt>
                    <CalendarDays size={15} /> Uploaded on
                  </dt>
                  <dd>{formatDate(note.createdAt)}</dd>
                </div>
                <div>
                  <dt>
                    <Download size={15} /> Downloads
                  </dt>
                  <dd>{formatNumber(note.downloads)}</dd>
                </div>
                <div>
                  <dt>
                    <Eye size={15} /> Views
                  </dt>
                  <dd>{formatNumber(note.views)}</dd>
                </div>
              </dl>
            </div>

            <div className="card side-card tip-card">
              <h3>Quick tip</h3>
              <p>
                Use the in-browser preview to scan the notes before
                downloading. Bookmarks are saved to your account.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
