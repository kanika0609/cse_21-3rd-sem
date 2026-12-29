import { AlertCircle, FileText } from 'lucide-react';
import NoteCard from './NoteCard.jsx';

export default function NotesGrid({
  notes = [],
  loading = false,
  error = '',
  bookmarkedIds = new Set(),
  isAuthenticated = false,
  onToggleBookmark,
  onDelete,
  emptyTitle = 'No notes found',
  emptyMessage = 'Try a different search term or clear the active filters.',
  onClearFilters
}) {
  if (loading) {
    return (
      <div className="notes-grid" aria-label="Loading notes">
        {Array.from({ length: 6 }).map((_, index) => (
          <div className="note-card skeleton-card" key={index}>
            <span className="skeleton skeleton-badge" />
            <span className="skeleton skeleton-title" />
            <span className="skeleton skeleton-line" />
            <span className="skeleton skeleton-line short" />
            <span className="skeleton skeleton-footer" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-card state-error">
        <AlertCircle size={32} />
        <h3>Could not load notes</h3>
        <p>{error}</p>
      </div>
    );
  }

  if (!notes.length) {
    return (
      <div className="state-card">
        <FileText size={32} />
        <h3>{emptyTitle}</h3>
        <p>{emptyMessage}</p>
        {onClearFilters && (
          <button type="button" className="btn btn-outline" onClick={onClearFilters}>
            Clear filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="notes-grid">
      {notes.map((note) => (
        <NoteCard
          key={note._id}
          note={note}
          bookmarked={bookmarkedIds.has(note._id)}
          isAuthenticated={isAuthenticated}
          onToggleBookmark={onToggleBookmark}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
