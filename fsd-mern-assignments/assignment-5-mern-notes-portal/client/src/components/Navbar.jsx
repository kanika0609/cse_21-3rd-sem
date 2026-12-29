import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Upload,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const closeMenu = () => setOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate('/');
  };

  const navClass = ({ isActive }) =>
    isActive ? 'nav-link is-active' : 'nav-link';

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={closeMenu}>
          <span className="brand-mark">
            <BookOpen size={20} />
          </span>
          <span>
            Campus<strong>Notes</strong>
          </span>
        </Link>

        <button
          type="button"
          className="nav-toggle"
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>

        <nav className={`nav-links ${open ? 'is-open' : ''}`}>
          <NavLink to="/" end className={navClass} onClick={closeMenu}>
            Browse notes
          </NavLink>

          {user && (
            <NavLink to="/upload" className={navClass} onClick={closeMenu}>
              <Upload size={16} />
              Upload
            </NavLink>
          )}

          {user && (
            <NavLink to="/dashboard" className={navClass} onClick={closeMenu}>
              <LayoutDashboard size={16} />
              Dashboard
            </NavLink>
          )}

          <div className="nav-auth">
            {user ? (
              <>
                <span className="nav-user">
                  <span className="avatar">
                    {user.name?.charAt(0).toUpperCase() || 'U'}
                  </span>
                  <span className="nav-user-name">{user.name}</span>
                </span>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={handleLogout}
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost" onClick={closeMenu}>
                  <LogIn size={16} />
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="btn btn-primary"
                  onClick={closeMenu}
                >
                  Create account
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
