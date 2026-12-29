import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Bookmark,
  Download,
  FileText,
  Plus
} from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import NotesGrid from '../components/NotesGrid.jsx';
import { formatNumber } from '../utils/format.js';

export default function DashboardPage() {
  const { user, token, updateBookmarks } = useAuth();

  const [tab, setTab] = useState('uploads');
  const [uploads, setUploads] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    Promise.all([
      apiRequest('/api/notes/my', { token }),
      apiRequest('/api/notes/bookmarks', { token })
    ])
      .then(([mine, marked]) => {
        if (!active) return;
        setUploads(mine.notes || []);
        setBookmarks(marked.notes || []);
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
  }, [token, refreshKey]);

  const bookmarkedIds = useMemo(
    () => new Set((user?.bookmarks || []).map(String)),
    [user]
  );

  const totalDownloads = useMemo(
    () => uploads.reduce((sum, note) => sum + (note.downloads || 0), 0),
    [uploads]
  );

  const handleToggleBookmark = async (noteId) => {
    setActionError('');
    try {
      const result = await apiRequest(`/api/notes/${noteId}/bookmark`, {
        method: 'POST',
        token
      });
      updateBookmarks(result.bookmarks);
      setRefreshKey((key) => key + 1);
    } catch (err) {
      setActionError(err.message);
    }
  };

  const handleDelete = async (noteId) => {
    const confirmed = window.confirm(
      'Delete this note permanently? This cannot be undone.'
    );
    if (!confirmed) return;

    setActionError('');
    try {
      await apiRequest(`/api/notes/${noteId}`, { method: 'DELETE', token });
      updateBookmarks(
        (user?.bookmarks || []).filter((id) => String(id) !== String(noteId))
      );
      setRefreshKey((key) => key + 1);
    } catch (err) {
      setActionError(err.message);
    }
  };

  const activeNotes = tab === 'uploads' ? uploads : bookmarks;

  return (
    <div className="container dashboard-page">
      <div className="page-heading dashboard-heading">
        <div>
          <span className="eyebrow subtle">Your space</span>
          <h1>Dashboard</h1>
          <p>Hello {user?.name?.split(' ')[0] || 'there'}, manage your uploads and bookmarks.</p>
        </div>
        <Link to="/upload" className="btn btn-primary">
          <Plus size={18} />
          Upload note
        </Link>
      </div>

      <div className="dashboard-stats">
        <div className="stat-card">
          <span className="stat-icon">
            <FileText size={20} />
          </span>
          <strong>{formatNumber(uploads.length)}</strong>
          <span>Notes uploaded</span>
        </div>
        <div className="stat-card">
          <span className="stat-icon">
            <Download size={20} />
          </span>
          <strong>{formatNumber(totalDownloads)}</strong>
          <span>Downloads on your notes</span>
        </div>
        <div className="stat-card">
          <span className="stat-icon">
            <Bookmark size={20} />
          </span>
          <strong>{formatNumber(bookmarks.length)}</strong>
          <span>Bookmarked notes</span>
        </div>
      </div>

      {actionError && (
        <div className="inline-alert" role="alert">
          <AlertCircle size={16} />
          {actionError}
        </div>
      )}

      <div className="card dashboard-card">
        <div className="tabs" role="tablist" aria-label="Dashboard sections">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'uploads'}
            className={`tab-btn ${tab === 'uploads' ? 'is-active' : ''}`}
            onClick={() => setTab('uploads')}
          >
            My uploads
            <span>{uploads.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'bookmarks'}
            className={`tab-btn ${tab === 'bookmarks' ? 'is-active' : ''}`}
            onClick={() => setTab('bookmarks')}
          >
            Bookmarks
            <span>{bookmarks.length}</span>
          </button>
        </div>

        <NotesGrid
          notes={activeNotes}
          loading={loading}
          error={error}
          bookmarkedIds={bookmarkedIds}
          isAuthenticated
          onToggleBookmark={handleToggleBookmark}
          onDelete={tab === 'uploads' ? handleDelete : undefined}
          emptyTitle={
            tab === 'uploads' ? 'No uploads yet' : 'No bookmarks yet'
          }
          emptyMessage={
            tab === 'uploads'
              ? 'Upload your first PDF note to see it here.'
              : 'Bookmark notes from the library to find them quickly later.'
          }
        />
      </div>
    </div>
  );
}
