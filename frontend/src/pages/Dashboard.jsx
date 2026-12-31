import { Plus, Sparkles } from 'lucide-react';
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
import { Button, Card } from '../components/ui/index.js';
import { useAuth } from '../context/AuthContext.jsx';

export function Dashboard() {
  const { user } = useAuth();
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

  return (
    <div className="app-shell">
      <Sidebar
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
          title={activeProject ? activeProject.name : activeWorkspace?.name || 'Workvia'}
          subtitle={
            activeProject
              ? activeProject.description || 'Project board'
              : activeWorkspace?.description || 'Workspace overview'
          }
          search={search}
          onSearchChange={setSearch}
          priorityFilter={priorityFilter}
          onPriorityFilterChange={setPriorityFilter}
          onNewTask={() => setTaskModalState({ open: true, task: null })}
        />

        <main className="content-body">
          {/* Welcome Message Banner */}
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

          {/* Summary Cards (2-col) + Quick Task Organizer Form (2-col) */}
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

          {/* Analytics Charts & Recent Activity */}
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

          {/* Task Board */}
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
