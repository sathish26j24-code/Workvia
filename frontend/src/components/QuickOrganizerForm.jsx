import { FolderPlus, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { api } from '../api/client.js';
import { Button, Card } from './ui/index.js';

export function QuickOrganizerForm({ projects, defaultProjectId, onCreated }) {
  const [title, setTitle] = useState('');
  const [projectId, setProjectId] = useState(defaultProjectId || projects[0]?.id || '');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const resolvedProjectId = projectId || defaultProjectId || projects[0]?.id || '';

  async function handleSubmit(e) {
    e.preventDefault();
    if (!resolvedProjectId) {
      setError('Create a project first before adding tasks.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      await api.createTask({
        projectId: Number(resolvedProjectId),
        title,
        priority,
        status: 'todo',
        dueDate: dueDate || null,
      });
      setTitle('');
      setPriority('medium');
      setDueDate('');
      onCreated();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function handleReset() {
    setTitle('');
    setPriority('medium');
    setDueDate('');
    setError('');
  }

  return (
    <Card className="organizer-card">
      <div className="chart-header">
        <div>
          <h3>Quick Task Organizer</h3>
          <p>Capture and schedule tasks directly into your workspace</p>
        </div>
        <span className="stat-icon stat-icon-blue">
          <FolderPlus size={16} />
        </span>
      </div>

      {error && (
        <div className="error-banner" role="alert">
          {error}
        </div>
      )}

      <form className="organizer-form" onSubmit={handleSubmit}>
        <div className="organizer-form-grid">
          <div className="field">
            <label htmlFor="org-title">Task Title</label>
            <input
              id="org-title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Review sprint deliverables"
            />
          </div>

          <div className="field">
            <label htmlFor="org-project">Project</label>
            <select
              id="org-project"
              value={resolvedProjectId}
              onChange={(e) => setProjectId(e.target.value)}
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="org-priority">Priority</label>
            <select
              id="org-priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="org-due">Due Date</label>
            <input
              id="org-due"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>
        </div>

        <div className="organizer-actions">
          <Button type="button" variant="secondary" icon={RotateCcw} onClick={handleReset}>
            Clear
          </Button>
          <Button type="submit" variant="primary" icon={FolderPlus} disabled={saving}>
            {saving ? 'Adding...' : 'Add to Organizer'}
          </Button>
        </div>
      </form>
    </Card>
  );
}
