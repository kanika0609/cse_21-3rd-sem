import { useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const documents = [
  'FSD-Node.pdf',
  'React-Notes.pdf',
  'JavaScript-Notes.pdf'
];

function App() {
  const [search, setSearch] = useState('');

  const filteredDocuments = documents.filter(file =>
    file.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main className="page">
      <header className="hero">
        <p className="eyebrow">Semester Notes</p>
        <h1>FSD Notes Portal</h1>
        <p className="subtitle">
          Search and download curated study notes for Full Stack Development.
        </p>
      </header>

      <section className="panel">
        <div className="search-row">
          <input
            type="text"
            placeholder="Search notes by file name..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            aria-label="Search notes"
          />
          <span className="count">{filteredDocuments.length} note(s)</span>
        </div>

        {filteredDocuments.length === 0 ? (
          <p className="empty">No notes match "{search}".</p>
        ) : (
          <ul className="notes-list">
            {filteredDocuments.map(file => (
              <li key={file} className="note-item">
                <span className="file-icon">PDF</span>
                <span className="file-name">{file}</span>
                <a
                  className="download-btn"
                  href={`${API_URL}/files/${encodeURIComponent(file)}`}
                >
                  Download
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

export default App;
