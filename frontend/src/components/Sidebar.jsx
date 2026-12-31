import { FolderKanban, Layers, LogOut, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export function Sidebar({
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
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">W</div>
        <span className="brand-name">Workvia</span>
      </div>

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
          <button type="button" className="icon-btn" onClick={onNewProject} title="New project">
            <Plus size={15} />
          </button>
        </div>
        <div className="nav-list">
          <button
            type="button"
            className={`nav-item ${activeProjectId === null ? 'active' : ''}`}
            onClick={() => onSelectProject(null)}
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
              onClick={() => onSelectProject(project.id)}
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

      <div className="sidebar-footer">
        <div className="user-chip">
          <div className="avatar" style={{ background: user?.avatarColor || '#6366f1' }}>
            {initials}
          </div>
          <div className="user-meta">
            <div className="user-name">{user?.name}</div>
            <div className="user-email">{user?.email}</div>
          </div>
        </div>
        <button type="button" className="icon-btn" onClick={logout} title="Sign out">
          <LogOut size={16} />
        </button>
      </div>
    </aside>
  );
}
