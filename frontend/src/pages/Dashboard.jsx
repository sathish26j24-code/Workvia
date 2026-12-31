import { Plus, ShieldCheck, Sparkles, UserPlus } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { AnalyticsCharts } from '../components/AnalyticsCharts.jsx';
import { Header } from '../components/Header.jsx';
import { KanbanBoard } from '../components/KanbanBoard.jsx';
import { ProjectModal } from '../components/ProjectModal.jsx';
import { QuickOrganizerForm } from '../components/QuickOrganizerForm.jsx';
import { RecentActivity } from '../components/RecentActivity.jsx';
import { Sidebar } from '../components/Sidebar.jsx';
import { StatsBar } from '../components/StatsBar.jsx';
import { TaskModal } from '../components/TaskModal.jsx';
import { Badge, Button, Card } from '../components/ui/index.js';
import { useAuth } from '../context/AuthContext.jsx';

const SECTION_TITLES = {
  dashboard: 'Workspace Dashboard',
  organizers: 'Workshop Organizers',
  workshops: 'Workshops & Projects',
  community: 'Community Needs',
  reports: 'Reports & Analytics',
  settings: 'Workspace Settings',
};

export function Dashboard() {
  const { user, logout } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeSection, setActiveSection] = useState('dashboard');
  const [workspaces, setWorkspaces] = useState([]);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState(null);
  const [projects, setProjects] = useState([]);
  const [activeProjectId, setActiveProjectId] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [activities, setActivities] = useState([]);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [taskModalState, setTaskModalState] = useState({ open: false, task: null });
  const [projectModalOpen, setProjectModalOpen] = useState(false);

  const loadWorkspaces = useCallback(async () => {
    const [wsRes, usersRes] = await Promise.all([api.listWorkspaces(), api.listUsers()]);
    setWorkspaces(wsRes.workspaces);
    setUsers(usersRes.users);
    if (wsRes.workspaces.length > 0 && !activeWorkspaceId) {
      setActiveWorkspaceId(wsRes.workspaces[0].id);
    }
  }, [activeWorkspaceId]);

  const loadProjects = useCallback(async () => {
    if (!activeWorkspaceId) return;
    const res = await api.listProjects(activeWorkspaceId);
    setProjects(res.projects);
  }, [activeWorkspaceId]);

  const loadTasks = useCallback(async () => {
    const res = await api.listTasks({
      projectId: activeProjectId,
      priority: priorityFilter,
      search,
    });
    const workspaceProjectIds = new Set(projects.map((p) => p.id));
    setTasks(
      activeProjectId
        ? res.tasks
        : res.tasks.filter((t) => workspaceProjectIds.size === 0 || workspaceProjectIds.has(t.projectId))
    );
  }, [activeProjectId, priorityFilter, search, projects]);

  const loadActivities = useCallback(async () => {
    const res = await api.listActivities();
    setActivities(res.activities);
  }, []);

  useEffect(() => {
    loadWorkspaces();
    loadActivities();
  }, [loadWorkspaces, loadActivities]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  async function handleMoveTask(taskId, nextStatus) {
    await api.updateTask(taskId, { status: nextStatus });
    await Promise.all([loadTasks(), loadProjects(), loadActivities()]);
  }

  const activeWorkspace = workspaces.find((w) => w.id === activeWorkspaceId);
  const activeProject = projects.find((p) => p.id === activeProjectId);
  const inProgressCount = tasks.filter((t) => t.status === 'in_progress').length;
  const doneCount = tasks.filter((t) => t.status === 'done').length;

  const headerTitle =
    activeSection === 'dashboard' && activeProject
      ? activeProject.name
      : SECTION_TITLES[activeSection] || activeWorkspace?.name || 'Workvia';

  const headerSubtitle =
    activeSection === 'dashboard' && activeProject
      ? activeProject.description || 'Project board'
      : activeWorkspace?.description || 'Workspace overview';

  return (
    <div className="app-shell">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        workspaces={workspaces}
        activeWorkspaceId={activeWorkspaceId}
        onSelectWorkspace={(id) => {
          setActiveWorkspaceId(id);
          setActiveProjectId(null);
        }}
        projects={projects}
        activeProjectId={activeProjectId}
        onSelectProject={setActiveProjectId}
        onNewProject={() => setProjectModalOpen(true)}
      />

      <div className="main-area">
        <Header
          title={headerTitle}
          subtitle={headerSubtitle}
          search={search}
          onSearchChange={setSearch}
          priorityFilter={priorityFilter}
          onPriorityFilterChange={setPriorityFilter}
          onNewTask={() => setTaskModalState({ open: true, task: null })}
        />

        <main className="content-body">
          {activeSection === 'dashboard' && (
            <>
              <Card className="welcome-card">
                <div className="welcome-copy">
                  <span className="auth-soft-pill" style={{ marginLeft: 0, width: 'fit-content' }}>
                    <Sparkles size={12} />
                    {activeWorkspace?.name || 'Workvia Workspace'}
                  </span>
                  <h2>Welcome back, {user?.name?.split(' ')[0] || 'there'}</h2>
                  <p>
                    You have <strong>{inProgressCount}</strong> tasks in progress and{' '}
                    <strong>{doneCount}</strong> completed across{' '}
                    <strong>{projects.length}</strong> active projects.
                  </p>
                </div>
                <div className="welcome-actions">
                  <Button variant="secondary" onClick={() => setProjectModalOpen(true)}>
                    New Project
                  </Button>
                  <Button
                    variant="primary"
                    icon={Plus}
                    onClick={() => setTaskModalState({ open: true, task: null })}
                  >
                    Create Task
                  </Button>
                </div>
              </Card>

              <div className="content-section">
                <div className="section-header">
                  <h2 className="section-title">Organizer Overview</h2>
                  <span className="section-meta">{tasks.length} tasks shown</span>
                </div>
                <div className="organizer-overview-grid">
                  <StatsBar tasks={tasks} />
                  <QuickOrganizerForm
                    projects={projects}
                    defaultProjectId={activeProjectId}
                    onCreated={() => Promise.all([loadTasks(), loadProjects(), loadActivities()])}
                  />
                </div>
              </div>

              <div className="content-section">
                <div className="section-header">
                  <h2 className="section-title">Analytics & Recent Activity</h2>
                  <span className="section-meta">Live workspace insights</span>
                </div>
                <div className="insights-layout">
                  <AnalyticsCharts tasks={tasks} projects={projects} />
                  <RecentActivity activities={activities} />
                </div>
              </div>

              <div className="content-section">
                <div className="section-header">
                  <h2 className="section-title">Task Board</h2>
                  <span className="section-meta">Click any card to inspect or edit</span>
                </div>
                <KanbanBoard
                  tasks={tasks}
                  onSelectTask={(task) => setTaskModalState({ open: true, task })}
                  onMoveTask={handleMoveTask}
                />
              </div>
            </>
          )}

          {activeSection === 'organizers' && (
            <div className="content-section">
              <div className="section-header">
                <h2 className="section-title">Registered Organizers</h2>
                <span className="section-meta">{users.length} active members</span>
              </div>
              <div className="directory-grid">
                {users.map((member) => (
                  <Card key={member.id} className="directory-card">
                    <div className="user-chip">
                      <div className="avatar" style={{ background: member.avatarColor || '#2563eb' }}>
                        {member.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="user-meta">
                        <div className="user-name">{member.name}</div>
                        <div className="user-email">{member.email}</div>
                      </div>
                    </div>
                    <Badge tone={member.role === 'admin' ? 'blue' : 'neutral'}>
                      <UserPlus size={11} />
                      {member.role}
                    </Badge>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {activeSection === 'workshops' && (
            <div className="content-section">
              <div className="section-header">
                <h2 className="section-title">Workshops & Projects</h2>
                <Button variant="primary" icon={Plus} onClick={() => setProjectModalOpen(true)}>
                  New Workshop
                </Button>
              </div>
              <div className="directory-grid">
                {projects.map((proj) => {
                  const total = proj.totalTasks || 0;
                  const completed = proj.completedTasks || 0;
                  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
                  return (
                    <Card
                      key={proj.id}
                      interactive
                      className="workshop-card"
                      onClick={() => {
                        setActiveProjectId(proj.id);
                        setActiveSection('dashboard');
                      }}
                    >
                      <div className="task-card-top">
                        <span className="project-badge">
                          <span className="dot" style={{ background: proj.color }} />
                          <strong>{proj.name}</strong>
                        </span>
                        <Badge tone="blue">{pct}% done</Badge>
                      </div>
                      <p className="task-desc">{proj.description || 'Active workspace workshop'}</p>
                      <div className="workshop-progress-track">
                        <div
                          className="workshop-progress-fill"
                          style={{ width: `${pct}%`, background: proj.color }}
                        />
                      </div>
                      <span className="section-meta">
                        {completed} of {total} tasks completed
                      </span>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}

          {activeSection === 'community' && (
            <div className="content-section">
              <div className="section-header">
                <h2 className="section-title">Community Needs & Updates</h2>
                <Button
                  variant="primary"
                  icon={Plus}
                  onClick={() => setTaskModalState({ open: true, task: null })}
                >
                  Log Need
                </Button>
              </div>
              <div className="insights-layout">
                <KanbanBoard
                  tasks={tasks}
                  onSelectTask={(task) => setTaskModalState({ open: true, task })}
                  onMoveTask={handleMoveTask}
                />
                <RecentActivity activities={activities} />
              </div>
            </div>
          )}

          {activeSection === 'reports' && (
            <div className="content-section">
              <div className="section-header">
                <h2 className="section-title">Workspace Reports</h2>
                <span className="section-meta">Real-time completion metrics</span>
              </div>
              <StatsBar tasks={tasks} />
              <AnalyticsCharts tasks={tasks} projects={projects} />
            </div>
          )}

          {activeSection === 'settings' && (
            <div className="content-section">
              <div className="section-header">
                <h2 className="section-title">Account & Workspace Settings</h2>
              </div>
              <Card className="settings-card">
                <div className="settings-row">
                  <div>
                    <strong>Signed in as</strong>
                    <p>{user?.name} ({user?.email})</p>
                  </div>
                  <Badge tone="success">
                    <ShieldCheck size={12} />
                    Verified JWT Session
                  </Badge>
                </div>
                <div className="settings-row">
                  <div>
                    <strong>Active Workspace</strong>
                    <p>{activeWorkspace?.name || 'Workvia HQ'}</p>
                  </div>
                  <Button variant="danger" onClick={logout}>
                    Sign out
                  </Button>
                </div>
              </Card>
            </div>
          )}
        </main>
      </div>

      {taskModalState.open && (
        <TaskModal
          task={taskModalState.task}
          projects={projects}
          users={users}
          defaultProjectId={activeProjectId}
          onClose={() => setTaskModalState({ open: false, task: null })}
          onSaved={async (opts) => {
            await Promise.all([loadTasks(), loadProjects(), loadActivities()]);
            if (!opts?.keepOpen) {
              setTaskModalState({ open: false, task: null });
            }
          }}
          onDeleted={async () => {
            await Promise.all([loadTasks(), loadProjects(), loadActivities()]);
            setTaskModalState({ open: false, task: null });
          }}
        />
      )}

      {projectModalOpen && activeWorkspaceId && (
        <ProjectModal
          workspaceId={activeWorkspaceId}
          onClose={() => setProjectModalOpen(false)}
          onCreated={async () => {
            await Promise.all([loadProjects(), loadActivities()]);
            setProjectModalOpen(false);
          }}
        />
      )}
    </div>
  );
}
