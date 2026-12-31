import {
  Calendar,
  LayoutGrid,
  MapPin,
  Pencil,
  Plus,
  Search,
  Table as TableIcon,
  Trash2,
  User,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import { Badge, Button, Card, CardGridSkeleton, ConfirmDialog, EmptyState, ErrorBanner, IconButton, Modal, TableSkeleton } from './ui/index.js';

const INITIAL_WORKSHOPS = [
  {
    id: 'ws-1',
    name: 'Full-Stack API Architecture Sprint',
    organizer: 'Alex Rivera',
    category: 'Engineering',
    location: 'Lab 1 · Innovation Center',
    date: '2027-01-06',
    status: 'Scheduled',
    color: '#2563eb',
  },
  {
    id: 'ws-2',
    name: 'Accessible Design Systems Lab',
    organizer: 'Elena Rostova',
    category: 'Design',
    location: 'Studio B · Main Campus',
    date: '2027-01-08',
    status: 'In Progress',
    color: '#0ea5e9',
  },
  {
    id: 'ws-3',
    name: 'Community Builder Onboarding',
    organizer: 'Maya Chen',
    category: 'Community',
    location: 'Virtual · Zoom Room A',
    date: '2026-12-29',
    status: 'Completed',
    color: '#10b981',
  },
  {
    id: 'ws-4',
    name: 'Q1 Operations & Resource Planning',
    organizer: 'Priya Nair',
    category: 'Operations',
    location: 'Conference Room 302',
    date: '2027-01-14',
    status: 'Draft',
    color: '#f59e0b',
  },
];

const CATEGORIES = ['Engineering', 'Design', 'Community', 'Operations'];
const STATUSES = ['Scheduled', 'In Progress', 'Completed', 'Draft'];

const CATEGORY_TONE = {
  Engineering: 'blue',
  Design: 'warning',
  Community: 'success',
  Operations: 'neutral',
};

const STATUS_TONE = {
  Scheduled: 'blue',
  'In Progress': 'warning',
  Completed: 'success',
  Draft: 'neutral',
};

export function WorkshopsPage({ users = [], onActivityChange }) {
  const { showToast } = useToast();
  const [workshops, setWorkshops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('id');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [confirmDeleteWs, setConfirmDeleteWs] = useState(null);

  const [name, setName] = useState('');
  const [organizer, setOrganizer] = useState(users[0]?.name || 'Alex Rivera');
  const [category, setCategory] = useState('Engineering');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');
  const [status, setStatus] = useState('Scheduled');

  const fetchWorkshops = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const res = await api.listWorkshops({
        search,
        category: categoryFilter,
        status: statusFilter,
        sortBy,
        sortOrder,
        page,
        limit: 12,
      });
      setWorkshops(res.workshops);
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter, statusFilter, sortBy, sortOrder, page]);

  useEffect(() => {
    fetchWorkshops();
  }, [fetchWorkshops]);

  const filtered = workshops;

  function handleSortChange(val) {
    const [col, ord] = val.split(':');
    setSortBy(col);
    setSortOrder(ord);
    setPage(1);
  }

  function openAddModal() {
    setEditingId(null);
    setName('');
    setOrganizer(users[0]?.name || 'Alex Rivera');
    setCategory('Engineering');
    setLocation('');
    setDate('');
    setStatus('Scheduled');
    setModalOpen(true);
  }

  function openEditModal(ws) {
    setEditingId(ws.id);
    setName(ws.name);
    setOrganizer(ws.organizer);
    setCategory(ws.category);
    setLocation(ws.location);
    setDate(ws.date);
    setStatus(ws.status);
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    const payload = {
      name: name.trim(),
      organizer: organizer.trim(),
      category,
      location: location.trim() || 'TBD',
      date: date || '2027-01-15',
      status,
    };

    try {
      if (editingId) {
        const res = await api.updateWorkshop(editingId, payload);
        setWorkshops((prev) => prev.map((w) => (w.id === editingId ? res.workshop : w)));
        showToast({
          title: 'Workshop updated',
          message: `"${payload.name}" has been saved.`,
          tone: 'success',
        });
      } else {
        const res = await api.createWorkshop(payload);
        setWorkshops((prev) => [res.workshop, ...prev]);
        onActivityChange?.();
        showToast({
          title: 'Workshop created',
          message: `"${payload.name}" was saved to the database.`,
          tone: 'success',
        });
      }
      setModalOpen(false);
      setEditingId(null);
    } catch (err) {
      showToast({ title: 'Save failed', message: err.message, tone: 'danger' });
    }
  }

  async function handleConfirmDelete() {
    if (!confirmDeleteWs) return;
    const target = confirmDeleteWs;
    try {
      await api.deleteWorkshop(target.id);
      setWorkshops((prev) => prev.filter((w) => w.id !== target.id));
      setConfirmDeleteWs(null);
      showToast({
        title: 'Workshop deleted',
        message: `"${target.name}" was removed.`,
        tone: 'warning',
      });
    } catch (err) {
      showToast({ title: 'Delete failed', message: err.message, tone: 'danger' });
    }
  }

  return (
    <div className="content-section">
      <div className="section-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <h2 className="section-title">Workshop Management</h2>
          <Badge tone="blue">{filtered.length} Workshops</Badge>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div className="view-toggle" role="group" aria-label="View mode">
            <button
              type="button"
              className={`view-toggle-btn ${viewMode === 'cards' ? 'active' : ''}`}
              onClick={() => setViewMode('cards')}
              aria-label="Cards view"
              title="Cards view"
            >
              <LayoutGrid size={15} />
            </button>
            <button
              type="button"
              className={`view-toggle-btn ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => setViewMode('table')}
              aria-label="Table view"
              title="Table view"
            >
              <TableIcon size={15} />
            </button>
          </div>
          <Button variant="primary" icon={Plus} onClick={openAddModal}>
            New Workshop
          </Button>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <Card className="table-toolbar">
        <div className="search-box" style={{ flex: 1, minWidth: 220 }}>
          <Search size={15} color="var(--text-muted)" />
          <input
            type="search"
            placeholder="Search workshops, organizers, or locations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="table-filters">
          <select
            className="select-input"
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            className="select-input"
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            className="select-input"
            aria-label="Sort workshops"
            value={`${sortBy}:${sortOrder}`}
            onChange={(e) => handleSortChange(e.target.value)}
          >
            <option value="id:desc">Sort: Newest</option>
            <option value="name:asc">Name (A–Z)</option>
            <option value="date:asc">Date (Earliest)</option>
            <option value="date:desc">Date (Latest)</option>
            <option value="status:asc">Status</option>
          </select>
        </div>
      </Card>

      <ErrorBanner message={loadError} onRetry={fetchWorkshops} />

      {loading ? (
        viewMode === 'cards' ? (
          <CardGridSkeleton count={3} />
        ) : (
          <Card className="table-card">
            <table className="data-table">
              <tbody>
                <TableSkeleton rows={4} cols={6} />
              </tbody>
            </table>
          </Card>
        )
      ) : viewMode === 'cards' ? (
        <div className="directory-grid">
          {filtered.length === 0 ? (
            <Card style={{ gridColumn: '1 / -1' }}>
              <EmptyState
                title="No workshops found"
                description="Adjust your search or filters, or schedule a new workshop."
                actionLabel="New Workshop"
                onAction={openAddModal}
              />
            </Card>
          ) : (
            filtered.map((w) => (
              <Card key={w.id} interactive className="workshop-card">
                <div className="task-card-top">
                  <Badge tone={CATEGORY_TONE[w.category] || 'neutral'}>{w.category}</Badge>
                  <Badge tone={STATUS_TONE[w.status] || 'neutral'}>{w.status}</Badge>
                </div>

                <div className="workshop-name-row">
                  <span className="dot" style={{ background: w.color }} />
                  <h3>{w.name}</h3>
                </div>

                <div className="workshop-meta-list">
                  <span>
                    <User size={13} />
                    {w.organizer}
                  </span>
                  <span>
                    <MapPin size={13} />
                    {w.location}
                  </span>
                  <span>
                    <Calendar size={13} />
                    {w.date}
                  </span>
                </div>

                <div className="workshop-card-actions">
                  <IconButton
                    icon={Pencil}
                    size={15}
                    label={`Edit ${w.name}`}
                    onClick={() => openEditModal(w)}
                  />
                  <IconButton
                    icon={Trash2}
                    size={15}
                    label={`Delete ${w.name}`}
                    onClick={() => setConfirmDeleteWs(w)}
                  />
                </div>
              </Card>
            ))
          )}
        </div>
      ) : (
        <Card className="table-card">
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Workshop Name</th>
                  <th>Organizer</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="empty-state">
                      No workshops match your current filters.
                    </td>
                  </tr>
                ) : (
                  filtered.map((w) => (
                    <tr key={w.id}>
                      <td>
                        <span className="project-badge">
                          <span className="dot" style={{ background: w.color }} />
                          <strong>{w.name}</strong>
                        </span>
                      </td>
                      <td>{w.organizer}</td>
                      <td>
                        <Badge tone={CATEGORY_TONE[w.category] || 'neutral'}>{w.category}</Badge>
                      </td>
                      <td>
                        <span className="table-contact">
                          <MapPin size={12} />
                          {w.location}
                        </span>
                      </td>
                      <td>
                        <span className="table-contact">
                          <Calendar size={12} />
                          {w.date}
                        </span>
                      </td>
                      <td>
                        <Badge tone={STATUS_TONE[w.status] || 'neutral'}>{w.status}</Badge>
                      </td>
                      <td>
                        <div className="table-actions">
                          <IconButton
                            icon={Pencil}
                            size={15}
                            label={`Edit ${w.name}`}
                            onClick={() => openEditModal(w)}
                          />
                          <IconButton
                            icon={Trash2}
                            size={15}
                            label={`Delete ${w.name}`}
                            onClick={() => setConfirmDeleteWs(w)}
                          />
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {modalOpen && (
        <Modal
          title={editingId ? 'Edit Workshop' : 'New Workshop'}
          onClose={() => setModalOpen(false)}
        >
          <form className="form-grid" onSubmit={handleSave}>
            <div className="organizer-form-grid">
              <div className="field field-span-2">
                <label htmlFor="ws-name">Workshop Name</label>
                <input
                  id="ws-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Modern React Performance Lab"
                />
              </div>

              <div className="field">
                <label htmlFor="ws-organizer">Organizer</label>
                <input
                  id="ws-organizer"
                  required
                  value={organizer}
                  onChange={(e) => setOrganizer(e.target.value)}
                  placeholder="e.g. Alex Rivera"
                />
              </div>

              <div className="field">
                <label htmlFor="ws-category">Category</label>
                <select
                  id="ws-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="ws-location">Location</label>
                <input
                  id="ws-location"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Studio B / Virtual"
                />
              </div>

              <div className="field">
                <label htmlFor="ws-date">Date</label>
                <input
                  id="ws-date"
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>

              <div className="field field-span-2">
                <label htmlFor="ws-status">Status</label>
                <select
                  id="ws-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="modal-actions">
              <span />
              <div style={{ display: 'flex', gap: 8 }}>
                <Button variant="secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary">
                  {editingId ? 'Save Changes' : 'Create Workshop'}
                </Button>
              </div>
            </div>
          </form>
        </Modal>
      )}

      {confirmDeleteWs && (
        <ConfirmDialog
          title="Delete Workshop"
          message={`Are you sure you want to delete "${confirmDeleteWs.name}"?`}
          confirmLabel="Delete Workshop"
          onConfirm={handleConfirmDelete}
          onCancel={() => setConfirmDeleteWs(null)}
        />
      )}
    </div>
  );
}
