import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { Header } from '../components/Header.jsx';
import { KanbanBoard } from '../components/KanbanBoard.jsx';
import { ProjectModal } from '../components/ProjectModal.jsx';
import { Sidebar } from '../components/Sidebar.jsx';
import { StatsBar } from '../components/StatsBar.jsx';
import { TaskModal } from '../components/TaskModal.jsx';

export function Dashboard() {
  const [workspaces, setWorkspaces] = useState([]);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState(null);
  const [projects, setProjects] = useState([]);
  const [activeProjectId, setActiveProjectId] = useState(null);
  const [tasks, setTasks] = useState([]);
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

  useEffect(() => {
    loadWorkspaces();
  }, [loadWorkspaces]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  async function handleMoveTask(taskId, nextStatus) {
    await api.updateTask(taskId, { status: nextStatus });
    await Promise.all([loadTasks(), loadProjects()]);
  }

  const activeWorkspace = workspaces.find((w) => w.id === activeWorkspaceId);
  const activeProject = projects.find((p) => p.id === activeProjectId);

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
          <div className="content-section">
            <div className="section-header">
              <h2 className="section-title">Overview</h2>
              <span className="section-meta">{tasks.length} tasks shown</span>
            </div>
            <StatsBar tasks={tasks} />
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
            await Promise.all([loadTasks(), loadProjects()]);
            if (!opts?.keepOpen) {
              setTaskModalState({ open: false, task: null });
            }
          }}
          onDeleted={async () => {
            await Promise.all([loadTasks(), loadProjects()]);
            setTaskModalState({ open: false, task: null });
          }}
        />
      )}

      {projectModalOpen && activeWorkspaceId && (
        <ProjectModal
          workspaceId={activeWorkspaceId}
          onClose={() => setProjectModalOpen(false)}
          onCreated={async () => {
            await loadProjects();
            setProjectModalOpen(false);
          }}
        />
      )}
    </div>
  );
}
