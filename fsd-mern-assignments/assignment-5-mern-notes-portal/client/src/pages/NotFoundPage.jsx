import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="container narrow-page">
      <div className="state-card not-found-card">
        <Compass size={36} />
        <h1>404</h1>
        <h3>Page not found</h3>
        <p>The page you are looking for does not exist or has moved.</p>
        <Link to="/" className="btn btn-primary">
          Back to CampusNotes
        </Link>
      </div>
    </div>
  );
}
