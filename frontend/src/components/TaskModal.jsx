import { Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import { Button, ConfirmDialog, Modal } from './ui/index.js';

export function TaskModal({ task, projects, users, defaultProjectId, onClose, onSaved, onDeleted }) {
  const { showToast } = useToast();
  const isEditing = Boolean(task?.id);
  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [projectId, setProjectId] = useState(task?.projectId || defaultProjectId || projects[0]?.id || '');
  const [status, setStatus] = useState(task?.status || 'todo');
  const [priority, setPriority] = useState(task?.priority || 'medium');
  const [dueDate, setDueDate] = useState(task?.dueDate || '');
  const [assigneeId, setAssigneeId] = useState(task?.assigneeId || '');
  const [comments, setComments] = useState([]);
  const [commentBody, setCommentBody] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  useEffect(() => {
    if (isEditing) {
      api
        .getTask(task.id)
        .then((res) => setComments(res.task.comments || []))
        .catch(() => {});
    }
  }, [isEditing, task?.id]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      const payload = {
        title,
        description,
        status,
        priority,
        dueDate: dueDate || null,
        assigneeId: assigneeId ? Number(assigneeId) : null,
      };

      if (isEditing) {
        await api.updateTask(task.id, payload);
        showToast({ title: 'Task updated', message: `"${title}" has been saved.`, tone: 'success' });
      } else {
        await api.createTask({ ...payload, projectId: Number(projectId) });
        showToast({ title: 'Task created', message: `"${title}" was added to the board.`, tone: 'success' });
      }
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!isEditing) return;
    setSaving(true);
    try {
      await api.deleteTask(task.id);
      showToast({ title: 'Task deleted', message: `"${task.title}" was removed.`, tone: 'warning' });
      setConfirmDeleteOpen(false);
      onDeleted();
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  async function handleAddComment(e) {
    e.preventDefault();
    if (!commentBody.trim()) return;
    try {
      const res = await api.addComment(task.id, commentBody.trim());
      setComments((prev) => [...prev, res.comment]);
      setCommentBody('');
      onSaved({ keepOpen: true });
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <Modal title={isEditing ? 'Task Details' : 'Create Task'} onClose={onClose}>
      {error && <div className="error-banner">{error}</div>}

      <form className="form-grid" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="task-title">Title</label>
          <input
            id="task-title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Finalize onboarding API"
          />
        </div>

        <div className="field">
          <label htmlFor="task-desc">Description</label>
          <textarea
            id="task-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add context, acceptance criteria, or links..."
          />
        </div>

        <div className="form-row">
          {!isEditing && (
            <div className="field">
              <label htmlFor="task-project">Project</label>
              <select
                id="task-project"
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="field">
            <label htmlFor="task-status">Status</label>
            <select id="task-status" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="task-priority">Priority</label>
            <select
              id="task-priority"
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
            <label htmlFor="task-due">Due Date</label>
            <input
              id="task-due"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="task-assignee">Assignee</label>
            <select
              id="task-assignee"
              value={assigneeId}
              onChange={(e) => setAssigneeId(e.target.value)}
            >
              <option value="">Unassigned</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="modal-actions">
          {isEditing ? (
            <Button
              variant="danger"
              icon={Trash2}
              onClick={() => setConfirmDeleteOpen(true)}
              disabled={saving}
            >
              Delete
            </Button>
          ) : (
            <span />
          )}

          <div style={{ display: 'flex', gap: 8 }}>
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Task'}
            </Button>
          </div>
        </div>
      </form>

      {isEditing && (
        <div className="comments-section">
          <strong style={{ fontSize: 13 }}>Comments ({comments.length})</strong>
          {comments.map((c) => (
            <div key={c.id} className="comment-item">
              <div className="comment-header">
                <span>{c.authorName}</span>
                <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>{c.createdAt}</span>
              </div>
              <div className="comment-body">{c.body}</div>
            </div>
          ))}
          <form onSubmit={handleAddComment} style={{ display: 'flex', gap: 8 }}>
            <input
              type="text"
              placeholder="Write a comment..."
              value={commentBody}
              onChange={(e) => setCommentBody(e.target.value)}
              style={{
                flex: 1,
                border: '1px solid var(--border)',
                borderRadius: 8,
                padding: '8px 10px',
                fontSize: 13,
              }}
            />
            <Button type="submit" variant="secondary">
              Post
            </Button>
          </form>
        </div>
      )}

      {confirmDeleteOpen && (
        <ConfirmDialog
          title="Delete Task"
          message={`Are you sure you want to delete "${task.title}"? This action cannot be undone.`}
          confirmLabel="Delete Task"
          loading={saving}
          onConfirm={handleConfirmDelete}
          onCancel={() => setConfirmDeleteOpen(false)}
        />
      )}
    </Modal>
  );
}
