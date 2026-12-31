import {
  CheckCircle2,
  MapPin,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { api } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import { Badge, Button, Card, ConfirmDialog, EmptyState, ErrorBanner, IconButton, Modal, TableSkeleton } from './ui/index.js';

const INITIAL_NEEDS = [
  {
    id: 'need-1',
    title: 'Accessible Microphone & Audio Kit',
    description: 'Wireless lapel mics and live-captioning adapter for monthly community townhalls.',
    category: 'Equipment',
    requester: 'Maya Chen',
    location: 'Hall B · Main Campus',
    priority: 'urgent',
    status: 'Open',
    date: '2026-12-30',
  },
  {
    id: 'need-2',
    title: 'React & API Security Mentors',
    description: 'Two senior engineers needed for 3-hour Saturday office hours with student builders.',
    category: 'Mentorship',
    requester: 'Alex Rivera',
    location: 'Virtual + Lab 2',
    priority: 'high',
    status: 'In Review',
    date: '2026-12-29',
  },
  {
    id: 'need-3',
    title: 'Weekend Co-working Space Booking',
    description: 'Quiet 40-seat room with high-speed Wi-Fi for January hackathon sprint.',
    category: 'Venue',
    requester: 'Priya Nair',
    location: 'Innovation Hub',
    priority: 'medium',
    status: 'Fulfilled',
    date: '2026-12-27',
  },
  {
    id: 'need-4',
    title: 'Screen-Reader Usability Testing Stipends',
    description: 'Micro-grants for 5 community testers reviewing the Design System v1.0.',
    category: 'Funding',
    requester: 'Elena Rostova',
    location: 'Remote',
    priority: 'high',
    status: 'Open',
    date: '2026-12-26',
  },
  {
    id: 'need-5',
    title: 'Wheelchair Ramp Signage & Guides',
    description: 'Clear wayfinding boards for main entrance and elevator access.',
    category: 'Accessibility',
    requester: 'Sofia Alvarez',
    location: 'North Wing',
    priority: 'low',
    status: 'Fulfilled',
    date: '2026-12-24',
  },
];

const CATEGORIES = ['Equipment', 'Mentorship', 'Venue', 'Funding', 'Accessibility'];
const STATUSES = ['Open', 'In Review', 'Fulfilled'];
const PRIORITIES = ['urgent', 'high', 'medium', 'low'];

const STATUS_TONE = {
  Open: 'blue',
  'In Review': 'warning',
  Fulfilled: 'success',
};

const PRIORITY_META = {
  urgent: { label: 'Urgent', tone: 'danger', dot: 'var(--danger)' },
  high: { label: 'High', tone: 'warning', dot: 'var(--warning)' },
  medium: { label: 'Medium', tone: 'blue', dot: 'var(--brand)' },
  low: { label: 'Low', tone: 'neutral', dot: 'var(--text-muted)' },
};

export function CommunityNeedsPage({ onActivityChange }) {
  const { showToast } = useToast();
  const [needs, setNeeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [confirmDeleteNeed, setConfirmDeleteNeed] = useState(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Equipment');
  const [requester, setRequester] = useState('');
  const [location, setLocation] = useState('');
  const [priority, setPriority] = useState('medium');
  const [status, setStatus] = useState('Open');

  useEffect(() => {
    setLoadError('');
    api
      .listCommunityNeeds()
      .then((res) => setNeeds(res.needs))
      .catch((err) => setLoadError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return needs.filter((item) => {
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.requester.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q);
      const matchesStatus = !statusFilter || item.status === statusFilter;
      const matchesPriority = !priorityFilter || item.priority === priorityFilter;
      const matchesCategory = !categoryFilter || item.category === categoryFilter;
      return matchesSearch && matchesStatus && matchesPriority && matchesCategory;
    });
  }, [needs, search, statusFilter, priorityFilter, categoryFilter]);

  const [sortBy, setSortBy] = useState('id');
  const [sortOrder, setSortOrder] = useState('desc');

  const sortedFiltered = useMemo(() => {
    const dir = sortOrder === 'asc' ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const av = String(a[sortBy] || '').toLowerCase();
      const bv = String(b[sortBy] || '').toLowerCase();
      return av.localeCompare(bv) * dir;
    });
  }, [filtered, sortBy, sortOrder]);
  const openCount = needs.filter((n) => n.status === 'Open').length;
  const reviewCount = needs.filter((n) => n.status === 'In Review').length;
  const fulfilledCount = needs.filter((n) => n.status === 'Fulfilled').length;

  function openAddModal() {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setCategory('Equipment');
    setRequester('');
    setLocation('');
    setPriority('medium');
    setStatus('Open');
    setModalOpen(true);
  }

  function openEditModal(item) {
    setEditingId(item.id);
    setTitle(item.title);
    setDescription(item.description);
    setCategory(item.category);
    setRequester(item.requester);
    setLocation(item.location);
    setPriority(item.priority);
    setStatus(item.status);
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    const payload = {
      title: title.trim(),
      description: description.trim(),
      category,
      requester: requester.trim() || 'Community Member',
      location: location.trim() || 'Remote',
      priority,
      status,
    };

    try {
      if (editingId) {
        const res = await api.updateCommunityNeed(editingId, payload);
        setNeeds((prev) => prev.map((n) => (n.id === editingId ? res.need : n)));
        onActivityChange?.();
        showToast({
          title: 'Community need updated',
          message: `"${payload.title}" has been saved.`,
          tone: 'success',
        });
      } else {
        const res = await api.createCommunityNeed(payload);
        setNeeds((prev) => [res.need, ...prev]);
        onActivityChange?.();
        showToast({
          title: 'Community need logged',
          message: `"${payload.title}" saved to the database.`,
          tone: 'success',
        });
      }
      setModalOpen(false);
      setEditingId(null);
    } catch (err) {
      showToast({ title: 'Save failed', message: err.message, tone: 'danger' });
    }
  }

  async function handleMarkFulfilled(item) {
    const nextStatus = item.status === 'Fulfilled' ? 'Open' : 'Fulfilled';
    try {
      const res = await api.updateCommunityNeed(item.id, { status: nextStatus });
      setNeeds((prev) => prev.map((n) => (n.id === item.id ? res.need : n)));
      onActivityChange?.();
      showToast({
        title: `Marked as ${nextStatus}`,
        message: item.title,
        tone: nextStatus === 'Fulfilled' ? 'success' : 'info',
      });
    } catch (err) {
      showToast({ title: 'Update failed', message: err.message, tone: 'danger' });
    }
  }

  async function handleConfirmDelete() {
    if (!confirmDeleteNeed) return;
    const target = confirmDeleteNeed;
    try {
      await api.deleteCommunityNeed(target.id);
      setNeeds((prev) => prev.filter((n) => n.id !== target.id));
      setConfirmDeleteNeed(null);
      showToast({
        title: 'Record deleted',
        message: `"${target.title}" was removed.`,
        tone: 'warning',
      });
    } catch (err) {
      showToast({ title: 'Delete failed', message: err.message, tone: 'danger' });
    }
  }

  return (
    <div className="content-section">
      <div className="section-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <h2 className="section-title">Community Needs</h2>
          <Badge tone="blue">{openCount} Open</Badge>
          <Badge tone="warning">{reviewCount} In Review</Badge>
          <Badge tone="success">{fulfilledCount} Fulfilled</Badge>
        </div>
        <Button variant="primary" icon={Plus} onClick={openAddModal}>
          Log Community Need
        </Button>
      </div>

      {/* Search & Multi-Filter Toolbar */}
      <Card className="table-toolbar">
        <div className="search-box" style={{ flex: 1, minWidth: 220 }}>
          <Search size={15} color="var(--text-muted)" />
          <input
            type="search"
            placeholder="Search needs, requesters, or locations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="table-filters">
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
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="">All Priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {PRIORITY_META[p].label}
              </option>
            ))}
          </select>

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
            aria-label="Sort community needs"
            value={`${sortBy}:${sortOrder}`}
            onChange={(e) => {
              const [col, ord] = e.target.value.split(':');
              setSortBy(col);
              setSortOrder(ord);
            }}
          >
            <option value="id:desc">Sort: Newest</option>
            <option value="title:asc">Title (A–Z)</option>
            <option value="priority:asc">Priority</option>
            <option value="status:asc">Status</option>
          </select>
        </div>
      </Card>

      <ErrorBanner
        message={loadError}
        onRetry={() => {
          setLoading(true);
          setLoadError('');
          api
            .listCommunityNeeds()
            .then((res) => setNeeds(res.needs))
            .catch((err) => setLoadError(err.message))
            .finally(() => setLoading(false));
        }}
      />

      {/* Organized Records White Table */}
      <Card className="table-card">
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Community Need</th>
                <th>Category</th>
                <th>Requester & Location</th>
                <th>Priority</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <TableSkeleton rows={5} cols={6} />
              ) : sortedFiltered.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <EmptyState
                      title="No community needs found"
                      description="Try clearing your filters or log a new community need."
                      actionLabel="Log Community Need"
                      onAction={openAddModal}
                    />
                  </td>
                </tr>
              ) : (
                sortedFiltered.map((item) => {
                  const prio = PRIORITY_META[item.priority] || PRIORITY_META.medium;
                  return (
                    <tr key={item.id}>
                      <td style={{ maxWidth: 340 }}>
                        <div className="user-name">{item.title}</div>
                        <div className="activity-desc">{item.description}</div>
                      </td>
                      <td>
                        <Badge tone="neutral">{item.category}</Badge>
                      </td>
                      <td>
                        <div className="user-name">{item.requester}</div>
                        <span className="table-contact">
                          <MapPin size={12} />
                          {item.location}
                        </span>
                      </td>
                      <td>
                        <Badge tone={prio.tone} dotColor={prio.dot}>
                          {prio.label}
                        </Badge>
                      </td>
                      <td>
                        <Badge tone={STATUS_TONE[item.status] || 'neutral'}>{item.status}</Badge>
                      </td>
                      <td>
                        <div className="table-actions">
                          <IconButton
                            icon={CheckCircle2}
                            size={15}
                            label={
                              item.status === 'Fulfilled' ? 'Reopen need' : 'Mark as fulfilled'
                            }
                            onClick={() => handleMarkFulfilled(item)}
                          />
                          <IconButton
                            icon={Pencil}
                            size={15}
                            label={`Edit ${item.title}`}
                            onClick={() => openEditModal(item)}
                          />
                          <IconButton
                            icon={Trash2}
                            size={15}
                            label={`Delete ${item.title}`}
                            onClick={() => setConfirmDeleteNeed(item)}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
          <select
            className="select-input"
            aria-label="Sort community needs"
            value={`${sortBy}:${sortOrder}`}
            onChange={(e) => {
              const [col, ord] = e.target.value.split(':');
              setSortBy(col);
              setSortOrder(ord);
            }}
          >
            <option value="id:desc">Sort: Newest</option>
            <option value="title:asc">Title (A–Z)</option>
            <option value="priority:asc">Priority</option>
            <option value="status:asc">Status</option>
          </select>
        </div>
      </Card>

      {modalOpen && (
        <Modal
          title={editingId ? 'Edit Community Need' : 'Log Community Need'}
          onClose={() => setModalOpen(false)}
        >
          <form className="form-grid" onSubmit={handleSave}>
            <div className="organizer-form-grid">
              <div className="field field-span-2">
                <label htmlFor="need-title">Need Title</label>
                <input
                  id="need-title"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Live captioning equipment"
                />
              </div>

              <div className="field">
                <label htmlFor="need-requester">Requester</label>
                <input
                  id="need-requester"
                  required
                  value={requester}
                  onChange={(e) => setRequester(e.target.value)}
                  placeholder="e.g. Maya Chen"
                />
              </div>

              <div className="field">
                <label htmlFor="need-location">Location</label>
                <input
                  id="need-location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Main Hall / Remote"
                />
              </div>

              <div className="field">
                <label htmlFor="need-category">Category</label>
                <select
                  id="need-category"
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
                <label htmlFor="need-priority">Priority</label>
                <select
                  id="need-priority"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {PRIORITY_META[p].label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field field-span-2">
                <label htmlFor="need-status">Status</label>
                <select
                  id="need-status"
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

              <div className="field field-span-2">
                <label htmlFor="need-desc">Details</label>
                <textarea
                  id="need-desc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the community need and impact..."
                />
              </div>
            </div>

            <div className="modal-actions">
              <span />
              <div style={{ display: 'flex', gap: 8 }}>
                <Button variant="secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary">
                  {editingId ? 'Save Changes' : 'Submit Need'}
                </Button>
              </div>
            </div>
          </form>
        </Modal>
      )}

      {confirmDeleteNeed && (
        <ConfirmDialog
          title="Delete Community Need"
          message={`Are you sure you want to remove "${confirmDeleteNeed.title}"?`}
          confirmLabel="Delete Need"
          onConfirm={handleConfirmDelete}
          onCancel={() => setConfirmDeleteNeed(null)}
        />
      )}
    </div>
  );
}
