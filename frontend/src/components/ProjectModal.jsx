import { useState } from 'react';
import { api } from '../api/client.js';
import { Button, Modal } from './ui/index.js';

const COLORS = ['#2563eb', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];

export function ProjectModal({ workspaceId, onClose, onCreated }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(COLORS[0]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await api.createProject({ workspaceId, name, description, color });
      onCreated();
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <Modal title="New Project" onClose={onClose}>
      {error && <div className="error-banner">{error}</div>}

      <form className="form-grid" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="project-name">Project Name</label>
          <input
            id="project-name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Growth Experiments"
          />
        </div>

        <div className="field">
          <label htmlFor="project-desc">Description</label>
          <textarea
            id="project-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What is this project delivering?"
          />
        </div>

        <div className="field">
          <label>Color Tag</label>
          <div style={{ display: 'flex', gap: 8 }}>
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: '50%',
                  background: c,
                  border: color === c ? '3px solid var(--text-navy)' : '2px solid transparent',
                }}
                aria-label={`Select color ${c}`}
                aria-pressed={color === c}
              />
            ))}
          </div>
        </div>

        <div className="modal-actions">
          <span />
          <div style={{ display: 'flex', gap: 8 }}>
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Creating...' : 'Create Project'}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
