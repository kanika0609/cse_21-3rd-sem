import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Search } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Hero from '../components/Hero.jsx';
import NotesGrid from '../components/NotesGrid.jsx';
import Pagination from '../components/Pagination.jsx';

export default function HomePage() {
  const { user, token, updateBookmarks } = useAuth();
  const navigate = useNavigate();

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [subject, setSubject] = useState('All');
  const [semester, setSemester] = useState('All');
  const [sort, setSort] = useState('latest');
  const [page, setPage] = useState(1);

  const [data, setData] = useState({
    notes: [],
    page: 1,
    pages: 1,
    total: 0
  });
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [bookmarkBusy, setBookmarkBusy] = useState(null);

  useEffect(() => {
    let active = true;

    apiRequest('/api/notes/stats')
      .then((result) => {
        if (active) setStats(result);
      })
      .catch(() => {
        // Stats are decorative; the notes list has its own error state.
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    const params = new URLSearchParams({
      page: String(page),
      limit: '6',
      sort
    });

    if (search.trim()) params.set('search', search.trim());
    if (subject !== 'All') params.set('subject', subject);
    if (semester !== 'All') params.set('semester', semester);

    apiRequest(`/api/notes?${params.toString()}`)
      .then((result) => {
        if (!active) return;
        setData(result);
        if (result.page !== page) setPage(result.page);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message);
        setData({ notes: [], page: 1, pages: 1, total: 0 });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, subject, semester, sort, page]);

  const bookmarkedIds = useMemo(
    () => new Set((user?.bookmarks || []).map(String)),
    [user]
  );

  const hasFilters =
    Boolean(searchInput.trim()) || subject !== 'All' || semester !== 'All';

  const clearFilters = () => {
    setSearchInput('');
    setSearch('');
    setSubject('All');
    setSemester('All');
    setSort('latest');
    setPage(1);
  };

  const handleToggleBookmark = async (noteId) => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (bookmarkBusy) return;
    setNotice('');
    setBookmarkBusy(noteId);

    try {
      const result = await apiRequest(`/api/notes/${noteId}/bookmark`, {
        method: 'POST',
        token
      });
      updateBookmarks(result.bookmarks);
    } catch (err) {
      setNotice(err.message);
    } finally {
      setBookmarkBusy(null);
    }
  };

  const changeSubject = (value) => {
    setSubject(value);
    setPage(1);
  };

  return (
    <div className="home-page">
      <div className="container">
        <Hero stats={stats} isAuthenticated={Boolean(user)} />

        <section id="notes" className="notes-section">
          <div className="section-heading">
            <div>
              <span className="eyebrow subtle">Library</span>
              <h2>Explore study notes</h2>
              <p>
                {loading
                  ? 'Loading the latest notes...'
                  : `${data.total} note${data.total === 1 ? '' : 's'} found`}
              </p>
            </div>
          </div>

          <div className="filters-card">
            <div className="search-field">
              <Search size={18} />
              <input
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search by title, subject, description or tag..."
                aria-label="Search notes"
              />
            </div>

            <div className="filter-row">
              <div className="subject-chips" aria-label="Filter by subject">
                <button
                  type="button"
                  className={`chip ${subject === 'All' ? 'is-active' : ''}`}
                  onClick={() => changeSubject('All')}
                >
                  All subjects
                </button>
                {(stats?.subjects || []).map((item) => (
                  <button
                    key={item.name}
                    type="button"
                    className={`chip ${subject === item.name ? 'is-active' : ''}`}
                    onClick={() => changeSubject(item.name)}
                  >
                    {item.name}
                    <span>{item.count}</span>
                  </button>
                ))}
              </div>

              <div className="filter-selects">
                <label className="select-field">
                  <span>Semester</span>
                  <select
                    value={semester}
                    onChange={(event) => {
                      setSemester(event.target.value);
                      setPage(1);
                    }}
                  >
                    <option value="All">All semesters</option>
                    {(stats?.semesters || []).map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="select-field">
                  <span>Sort by</span>
                  <select
                    value={sort}
                    onChange={(event) => {
                      setSort(event.target.value);
                      setPage(1);
                    }}
                  >
                    <option value="latest">Newest first</option>
                    <option value="popular">Most downloaded</option>
                    <option value="title">Title A–Z</option>
                    <option value="oldest">Oldest first</option>
                  </select>
                </label>
              </div>
            </div>
          </div>

          {notice && (
            <div className="inline-alert" role="alert">
              <AlertCircle size={16} />
              {notice}
            </div>
          )}

          <NotesGrid
            notes={data.notes}
            loading={loading}
            error={error}
            bookmarkedIds={bookmarkedIds}
            isAuthenticated={Boolean(user)}
            onToggleBookmark={handleToggleBookmark}
            emptyTitle={hasFilters ? 'No matching notes' : 'No notes yet'}
            emptyMessage={
              hasFilters
                ? 'Try a different search term or clear the active filters.'
                : 'Be the first to upload study notes for your classmates.'
            }
            onClearFilters={hasFilters ? clearFilters : undefined}
          />

          <Pagination
            page={data.page}
            pages={data.pages}
            onPageChange={(nextPage) => {
              setPage(nextPage);
              document
                .getElementById('notes')
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
          />
        </section>
      </div>
    </div>
  );
}
