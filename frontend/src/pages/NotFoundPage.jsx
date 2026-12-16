import { Link } from 'react-router-dom';
import { ArrowLeft, FileQuestion } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="auth-shell">
      <div className="state-card" style={{ maxWidth: 440, width: '100%' }}>
        <div className="state-icon">
          <FileQuestion size={24} />
        </div>
        <h1 className="state-title">Page not found</h1>
        <p className="state-desc">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link to="/dashboard" className="btn btn-primary btn-sm">
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
