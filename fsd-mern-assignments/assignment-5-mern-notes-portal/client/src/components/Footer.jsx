import { Link } from 'react-router-dom';
import { BookOpen, Github } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <Link to="/" className="brand brand-small">
            <span className="brand-mark">
              <BookOpen size={17} />
            </span>
            <span>
              Campus<strong>Notes</strong>
            </span>
          </Link>
          <p className="footer-note">
            MERN Stack Final Project · Built by Kanika Singh
          </p>
        </div>

        <div className="footer-links">
          <Link to="/">Browse notes</Link>
          <Link to="/upload">Upload</Link>
          <Link to="/dashboard">Dashboard</Link>
          <a
            href="https://github.com/kanika0609/cse_21-3rd-sem"
            target="_blank"
            rel="noreferrer"
          >
            <Github size={15} />
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
