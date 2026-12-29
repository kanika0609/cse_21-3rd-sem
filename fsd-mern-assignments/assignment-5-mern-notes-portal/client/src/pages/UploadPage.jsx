import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  FileText,
  Loader2,
  UploadCloud,
  X
} from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatBytes } from '../utils/format.js';

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const SUBJECT_SUGGESTIONS = [
  'Full Stack Development',
  'React',
  'JavaScript',
  'Node.js',
  'DBMS',
  'Data Structures',
  'Operating Systems'
];

export default function UploadPage() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    subject: '',
    semester: 'Semester 5',
    description: '',
    tags: ''
  });
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const updateField = (field) => (event) =>
    setForm((previous) => ({ ...previous, [field]: event.target.value }));

  const validateAndSetFile = (selected) => {
    setError('');
    if (!selected) return;

    const isPdf =
      selected.type === 'application/pdf' ||
      selected.name.toLowerCase().endsWith('.pdf');

    if (!isPdf) {
      setError('Only PDF files can be uploaded.');
      return;
    }

    if (selected.size > MAX_FILE_SIZE) {
      setError('PDF file must be 5 MB or smaller.');
      return;
    }

    setFile(selected);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    validateAndSetFile(event.dataTransfer.files?.[0]);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!form.title.trim() || !form.subject.trim()) {
      setError('Title and subject are required.');
      return;
    }

    if (!file) {
      setError('Please attach a PDF file.');
      return;
    }

    setSubmitting(true);

    try {
      const payload = new FormData();
      payload.append('title', form.title.trim());
      payload.append('subject', form.subject.trim());
      payload.append('semester', form.semester);
      payload.append('description', form.description.trim());
      payload.append('tags', form.tags.trim());
      payload.append('file', file);

      const note = await apiRequest('/api/notes', {
        method: 'POST',
        token,
        body: payload
      });

      navigate(`/notes/${note._id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container narrow-page upload-page">
      <div className="page-heading">
        <span className="eyebrow subtle">Share knowledge</span>
        <h1>Upload study notes</h1>
        <p>Add a PDF note with a clear title, subject and helpful tags.</p>
      </div>

      <form className="card upload-form" onSubmit={handleSubmit}>
        {error && (
          <div className="inline-alert" role="alert">
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        <div className="form-grid">
          <label className="form-field">
            <span>Title</span>
            <input
              type="text"
              value={form.title}
              onChange={updateField('title')}
              placeholder="e.g. Express Middleware Notes"
              maxLength={120}
              required
            />
          </label>

          <label className="form-field">
            <span>Subject</span>
            <input
              type="text"
              list="subject-suggestions"
              value={form.subject}
              onChange={updateField('subject')}
              placeholder="e.g. Full Stack Development"
              maxLength={60}
              required
            />
            <datalist id="subject-suggestions">
              {SUBJECT_SUGGESTIONS.map((subject) => (
                <option key={subject} value={subject} />
              ))}
            </datalist>
          </label>
        </div>

        <div className="form-grid">
          <label className="form-field">
            <span>Semester</span>
            <select value={form.semester} onChange={updateField('semester')}>
              <option value="General">General</option>
              <option value="Semester 1">Semester 1</option>
              <option value="Semester 2">Semester 2</option>
              <option value="Semester 3">Semester 3</option>
              <option value="Semester 4">Semester 4</option>
              <option value="Semester 5">Semester 5</option>
              <option value="Semester 6">Semester 6</option>
              <option value="Semester 7">Semester 7</option>
              <option value="Semester 8">Semester 8</option>
            </select>
          </label>

          <label className="form-field">
            <span>Tags (comma separated)</span>
            <input
              type="text"
              value={form.tags}
              onChange={updateField('tags')}
              placeholder="express, middleware, backend"
            />
          </label>
        </div>

        <label className="form-field">
          <span>Description</span>
          <textarea
            rows={4}
            value={form.description}
            onChange={updateField('description')}
            placeholder="What does this note cover?"
            maxLength={1000}
          />
        </label>

        <div className="form-field">
          <span>PDF file</span>
          <div
            className={`dropzone ${dragging ? 'is-dragging' : ''} ${file ? 'has-file' : ''}`}
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
          >
            {file ? (
              <div className="selected-file">
                <FileText size={28} />
                <div>
                  <strong>{file.name}</strong>
                  <span>{formatBytes(file.size)}</span>
                </div>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setFile(null)}
                  aria-label="Remove selected file"
                >
                  <X size={18} />
                </button>
              </div>
            ) : (
              <>
                <UploadCloud size={32} />
                <p>
                  Drag and drop a PDF here, or{' '}
                  <label className="file-picker-label">
                    browse files
                    <input
                      type="file"
                      accept="application/pdf,.pdf"
                      onChange={(event) => validateAndSetFile(event.target.files?.[0])}
                    />
                  </label>
                </p>
                <small>Maximum file size: 5 MB</small>
              </>
            )}
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="btn btn-ghost" onClick={() => navigate('/')}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? <Loader2 className="spin" size={18} /> : <UploadCloud size={18} />}
            {submitting ? 'Uploading...' : 'Publish note'}
          </button>
        </div>
      </form>
    </div>
  );
}
