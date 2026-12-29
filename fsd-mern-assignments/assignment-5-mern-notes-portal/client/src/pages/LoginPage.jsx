import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Loader2, LogIn, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import AuthShell from '../components/AuthShell.jsx';

const DEMO_CREDENTIALS = {
  email: 'demo@campusnotes.dev',
  password: 'demo1234'
};

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = location.state?.from?.pathname || '/';

  if (user) {
    return <Navigate to={redirectTo} replace />;
  }

  const updateField = (field) => (event) =>
    setForm((previous) => ({ ...previous, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await login({
        email: form.email.trim(),
        password: form.password
      });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to bookmark notes, upload PDFs and manage your library."
      footer={
        <p>
          New to CampusNotes?{' '}
          <Link to="/register" state={location.state}>
            Create an account
          </Link>
        </p>
      }
    >
      {error && (
        <div className="inline-alert" role="alert">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="form-field">
          <span>Email address</span>
          <input
            type="email"
            value={form.email}
            onChange={updateField('email')}
            placeholder="you@college.edu"
            autoComplete="email"
            required
          />
        </label>

        <label className="form-field">
          <span>Password</span>
          <input
            type="password"
            value={form.password}
            onChange={updateField('password')}
            placeholder="Enter your password"
            autoComplete="current-password"
            minLength={6}
            required
          />
        </label>

        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? <Loader2 className="spin" size={18} /> : <LogIn size={18} />}
          {submitting ? 'Signing in...' : 'Sign in'}
        </button>
      </form>

      <button
        type="button"
        className="demo-login-btn"
        onClick={() => setForm(DEMO_CREDENTIALS)}
      >
        <Sparkles size={16} />
        Use demo credentials
      </button>
    </AuthShell>
  );
}
