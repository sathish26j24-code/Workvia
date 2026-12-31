import { ChevronDown, LogOut, Mail, Phone, ShieldCheck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { Badge } from './ui/index.js';

export function UserProfileDropdown() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'W';

  useEffect(() => {
    function handleOutsideClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    function handleKeyDown(e) {
      if (e.key === 'Escape') setOpen(false);
    }

    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <div className="profile-dropdown" ref={containerRef}>
      <button
        type="button"
        className="profile-trigger"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <span className="avatar" style={{ background: user?.avatarColor || '#2563eb' }}>
          {initials}
        </span>
        <span className="profile-trigger-text">
          <span className="profile-trigger-name">{user?.name}</span>
          <span className="profile-trigger-role">{user?.role || 'member'}</span>
        </span>
        <ChevronDown
          size={15}
          className={`profile-chevron ${open ? 'open' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="profile-menu" role="menu">
          <div className="profile-menu-header">
            <div className="profile-menu-top">
              <strong>{user?.name}</strong>
              <Badge tone="blue">{user?.role || 'member'}</Badge>
            </div>
            <div className="profile-menu-meta">
              <Mail size={12} />
              <span>{user?.email}</span>
            </div>
            {user?.phone && (
              <div className="profile-menu-meta">
                <Phone size={12} />
                <span>{user.phone}</span>
              </div>
            )}
          </div>

          <div className="profile-session-status">
            <ShieldCheck size={14} color="var(--success)" />
            <span>Authenticated JWT session</span>
          </div>

          <button
            type="button"
            role="menuitem"
            className="profile-logout-btn"
            onClick={() => {
              setOpen(false);
              logout();
            }}
          >
            <LogOut size={15} />
            <span>Sign out</span>
          </button>
        </div>
      )}
    </div>
  );
}
