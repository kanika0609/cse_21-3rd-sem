import { Link } from 'react-router-dom';
import {
  BookOpen,
  Download,
  Eye,
  FileText,
  Sparkles,
  Upload
} from 'lucide-react';
import { formatNumber } from '../utils/format.js';

export default function Hero({ stats, isAuthenticated }) {
  const statCards = [
    {
      label: 'Study notes',
      value: stats?.totalNotes ?? 0,
      icon: FileText
    },
    {
      label: 'Downloads',
      value: stats?.totalDownloads ?? 0,
      icon: Download
    },
    {
      label: 'Subjects',
      value: stats?.subjects?.length ?? 0,
      icon: BookOpen
    },
    {
      label: 'Total views',
      value: stats?.totalViews ?? 0,
      icon: Eye
    }
  ];

  return (
    <section className="hero-section">
      <div className="hero-copy">
        <span className="eyebrow">
          <Sparkles size={14} />
          MERN Stack Final Project
        </span>
        <h1>
          Your campus notes,
          <span> organized in one place.</span>
        </h1>
        <p className="hero-text">
          Search, preview, download and share study material with your
          classmates. Built with MongoDB, Express, React and Node.js.
        </p>

        <div className="hero-actions">
          <Link
            to={isAuthenticated ? '/upload' : '/register'}
            className="btn btn-primary btn-lg"
          >
            <Upload size={18} />
            {isAuthenticated ? 'Share your notes' : 'Get started free'}
          </Link>
          <a href="#notes" className="btn btn-outline btn-lg">
            <BookOpen size={18} />
            Browse library
          </a>
        </div>

        {!isAuthenticated && (
          <p className="demo-hint">
            <strong>Demo account:</strong> demo@campusnotes.dev &nbsp;·&nbsp;
            password: demo1234
          </p>
        )}
      </div>

      <div className="stats-grid" aria-label="Portal statistics">
        {statCards.map(({ label, value, icon: Icon }) => (
          <div className="stat-card" key={label}>
            <span className="stat-icon">
              <Icon size={20} />
            </span>
            <strong>{formatNumber(value)}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
