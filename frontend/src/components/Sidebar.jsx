import {
  CalendarRange,
  FileBarChart2,
  FolderKanban,
  HeartHandshake,
  Layers,
  LayoutDashboard,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { IconButton } from './ui/index.js';

const NAV_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'organizers', label: 'Workshop Organizers', icon: Users },
  { key: 'workshops', label: 'Workshops', icon: CalendarRange },
  { key: 'community', label: 'Community Needs', icon: HeartHandshake },
  { key: 'reports', label: 'Reports', icon: FileBarChart2 },
  { key: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  activeSection,
  onSelectSection,
  workspaces,
  activeWorkspaceId,
  onSelectWorkspace,
  projects,
  activeProjectId,
  onSelectProject,
  onNewProject,
}) {
  const { user, logout } = useAuth();
  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'W';

  return (
    <>
      {mobileOpen && (
        <div
          className="sidebar-mobile-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside
        className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}
        aria-label="Workspace navigation"
      >
        <div className="sidebar-brand-row">
          <div className="brand" style={{ padding: 0 }}>
            {collapsed ? (
              <img src="/workvia-logo.png" alt="Workvia" className="brand-logo-compact" />
            ) : (
              <img src="/workvia-logo.png" alt="Workvia" className="brand-logo-img" />
            )}
          </div>
          <IconButton
            icon={collapsed ? PanelLeftOpen : PanelLeftClose}
            size={17}
            label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="desktop-only-btn"
            onClick={onToggleCollapse}
          />
          <IconButton
            icon={X}
            size={17}
            label="Close navigation"
            className="mobile-only-btn"
            onClick={onCloseMobile}
          />
        </div>

      {/* Primary Navigation */}
      <div>
        {!collapsed && (
          <div className="sidebar-section-header">
            <span>Navigation</span>
          </div>
        )}
        <nav className="nav-list">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.key;
            return (
              <button
                key={item.key}
                type="button"
                title={item.label}
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => {
                  onSelectSection(item.key);
                  onCloseMobile?.();
                }}
              >
                <span className="nav-item-left">
                  <Icon size={16} />
                  {!collapsed && <span className="nav-item-label">{item.label}</span>}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {!collapsed && (
        <>
          <div>
            <div className="sidebar-section-header">
              <span>Workspaces</span>
            </div>
            <div className="nav-list">
              {workspaces.map((ws) => (
                <button
                  key={ws.id}
                  type="button"
                  className={`nav-item ${ws.id === activeWorkspaceId ? 'active' : ''}`}
                  onClick={() => onSelectWorkspace(ws.id)}
                >
                  <span className="nav-item-left">
                    <Layers size={15} />
                    <span className="nav-item-label">{ws.name}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="sidebar-section-header">
              <span>Projects</span>
              <IconButton icon={Plus} size={15} label="New project" onClick={onNewProject} />
            </div>
            <div className="nav-list">
              <button
                type="button"
                className={`nav-item ${activeProjectId === null ? 'active' : ''}`}
                onClick={() => {
                  onSelectProject(null);
                  onSelectSection('dashboard');
                }}
              >
                <span className="nav-item-left">
                  <FolderKanban size={15} />
                  <span className="nav-item-label">All Projects</span>
                </span>
              </button>
              {projects.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  className={`nav-item ${activeProjectId === project.id ? 'active' : ''}`}
                  onClick={() => {
                    onSelectProject(project.id);
                    onSelectSection('dashboard');
                  }}
                >
                  <span className="nav-item-left">
                    <span className="dot" style={{ background: project.color }} />
                    <span className="nav-item-label">{project.name}</span>
                  </span>
                  <span className="count-pill">{project.totalTasks ?? 0}</span>
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      <div className="sidebar-footer">
        <div className="user-chip">
          <div className="avatar" style={{ background: user?.avatarColor || '#2563eb' }}>
            {initials}
          </div>
          {!collapsed && (
            <div className="user-meta">
              <div className="user-name">{user?.name}</div>
              <div className="user-email">{user?.email}</div>
            </div>
          )}
        </div>
        {!collapsed && <IconButton icon={LogOut} size={16} label="Sign out" onClick={logout} />}
      </div>
    </aside>
    </>
  );
}
