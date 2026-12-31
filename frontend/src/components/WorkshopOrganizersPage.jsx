import {
  ArrowUpDown,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Mail,
  Pencil,
  Phone,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import { Badge, Button, Card, ConfirmDialog, EmptyState, ErrorBanner, IconButton, Modal, TableSkeleton } from './ui/index.js';

const CATEGORY_TONE = {
  Engineering: 'blue',
  Design: 'warning',
  Community: 'success',
  Operations: 'neutral',
};

const STATUS_TONE = {
  Active: 'success',
  Pending: 'warning',
  'On Leave': 'neutral',
};

const CATEGORIES = ['Engineering', 'Design', 'Community', 'Operations'];
const STATUSES = ['Active', 'Pending', 'On Leave'];
const PAGE_SIZE = 5;

function buildInitialOrganizers(users) {
  const fromUsers = users.map((u, idx) => ({
    id: `user-${u.id}`,
    name: u.name,
    email: u.email,
    phone: u.phone || '+1 (555) 201-4400',
    category: CATEGORIES[idx % CATEGORIES.length],
    status: 'Active',
    workshops: idx === 0 ? 4 : 2,
    avatarColor: u.avatarColor || '#2563eb',
  }));

  const directoryExtras = [
    {
      id: 'org-101',
      name: 'Elena Rostova',
      email: 'elena@workvia.app',
      phone: '+1 (555) 390-1122',
      category: 'Design',
      status: 'Active',
      workshops: 3,
      avatarColor: '#0ea5e9',
    },
    {
      id: 'org-102',
      name: 'Marcus Vance',
      email: 'marcus@workvia.app',
      phone: '+1 (555) 482-7710',
      category: 'Community',
      status: 'Pending',
      workshops: 1,
      avatarColor: '#10b981',
    },
    {
      id: 'org-103',
      name: 'Priya Nair',
      email: 'priya@workvia.app',
      phone: '+1 (555) 619-8843',
      category: 'Operations',
      status: 'Active',
      workshops: 5,
      avatarColor: '#f59e0b',
    },
    {
      id: 'org-104',
      name: 'Liam O’Connor',
      email: 'liam@workvia.app',
      phone: '+1 (555) 745-3309',
      category: 'Engineering',
      status: 'On Leave',
      workshops: 2,
      avatarColor: '#8b5cf6',
    },
    {
      id: 'org-105',
      name: 'Sofia Alvarez',
      email: 'sofia@workvia.app',
      phone: '+1 (555) 812-5590',
      category: 'Community',
      status: 'Active',
      workshops: 3,
      avatarColor: '#ec4899',
    },
  ];

  const existingEmails = new Set(fromUsers.map((o) => o.email));
  return [...fromUsers, ...directoryExtras.filter((e) => !existingEmails.has(e.email))];
}

export function WorkshopOrganizersPage({ onActivityChange }) {
  const { showToast } = useToast();
  const [organizers, setOrganizers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: PAGE_SIZE, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('id');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [selectedOrganizer, setSelectedOrganizer] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [confirmDeleteOrg, setConfirmDeleteOrg] = useState(null);
  const [addOpen, setAddOpen] = useState(false);
  const [formError, setFormError] = useState('');

  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newCategory, setNewCategory] = useState('Engineering');
  const [newStatus, setNewStatus] = useState('Active');
  const [newWorkshops, setNewWorkshops] = useState('1');
  const [newNotes, setNewNotes] = useState('');

  const fetchOrganizers = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const res = await api.listOrganizers({
        search,
        category: categoryFilter,
        status: statusFilter,
        sortBy,
        sortOrder,
        page,
        limit: PAGE_SIZE,
      });
      setOrganizers(res.organizers);
      if (res.pagination) setPagination(res.pagination);
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter, statusFilter, sortBy, sortOrder, page]);

  useEffect(() => {
    fetchOrganizers();
  }, [fetchOrganizers]);

  function toggleSort(column) {
    if (sortBy === column) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
    setPage(1);
  }

  const totalPages = pagination.totalPages || 1;
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const pageRows = organizers;

  async function handleToggleActive(org) {
    const nextStatus = org.status === 'Active' ? 'Pending' : 'Active';
    try {
      const res = await api.updateOrganizer(org.id, { status: nextStatus });
      setOrganizers((prev) => prev.map((item) => (item.id === org.id ? res.organizer : item)));
      showToast({
        title: 'Status updated',
        message: `${org.name} is now ${nextStatus}.`,
        tone: 'info',
      });
    } catch (err) {
      showToast({ title: 'Update failed', message: err.message, tone: 'danger' });
    }
  }

  async function handleConfirmDelete() {
    if (!confirmDeleteOrg) return;
    const target = confirmDeleteOrg;
    try {
      await api.deleteOrganizer(target.id);
      setOrganizers((prev) => prev.filter((org) => org.id !== target.id));
      setConfirmDeleteOrg(null);
      showToast({
        title: 'Organizer removed',
        message: `${target.name} has been deleted from the database.`,
        tone: 'warning',
      });
    } catch (err) {
      showToast({ title: 'Delete failed', message: err.message, tone: 'danger' });
    }
  }

  function openAddModal() {
    setEditingId(null);
    resetAddForm();
    setAddOpen(true);
  }

  function openEditModal(org) {
    setEditingId(org.id);
    setNewName(org.name);
    setNewEmail(org.email);
    setNewPhone(org.phone);
    setNewCategory(org.category);
    setNewStatus(org.status);
    setNewWorkshops(String(org.workshops ?? 0));
    setNewNotes(org.notes || '');
    setAddOpen(true);
  }

  async function handleSaveOrganizer(e) {
    e.preventDefault();
    setFormError('');

    if (newName.trim().length < 2) {
      setFormError('Full name must be at least 2 characters.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (newPhone.trim() && !/^[\d\s+\-().]{7,20}$/.test(newPhone.trim())) {
      setFormError('Phone number must be 7-20 valid characters.');
      return;
    }

    const payload = {
      name: newName.trim(),
      email: newEmail.trim(),
      phone: newPhone.trim() || '+1 (555) 000-0000',
      category: newCategory,
      status: newStatus,
      workshops: Math.max(0, Number(newWorkshops) || 0),
      notes: newNotes.trim(),
    };

    try {
      if (editingId) {
        await api.updateOrganizer(editingId, payload);
        showToast({
          title: 'Organizer updated',
          message: `Saved changes for ${payload.name}.`,
          tone: 'success',
        });
      } else {
        await api.createOrganizer(payload);
        setPage(1);
        onActivityChange?.();
        showToast({
          title: 'Organizer added',
          message: `${payload.name} was saved to the database.`,
          tone: 'success',
        });
      }
      await fetchOrganizers();
      resetAddForm();
      setEditingId(null);
      setAddOpen(false);
    } catch (err) {
      setFormError(err.message);
    }
  }

  function resetAddForm() {
    setNewName('');
    setNewEmail('');
    setNewPhone('');
    setNewCategory('Engineering');
    setNewStatus('Active');
    setNewWorkshops('1');
    setNewNotes('');
  }

  return (
    <div className="content-section">
      <div className="section-header">
        <div>
          <h2 className="section-title">Organizer Directory</h2>
        </div>
        <Button variant="primary" icon={Plus} onClick={openAddModal}>
          Add Organizer
        </Button>
      </div>

      {/* Filter & Search Toolbar */}
      <Card className="table-toolbar">
        <div className="search-box" style={{ flex: 1, minWidth: 220 }}>
          <Search size={15} color="var(--text-muted)" />
          <input
            type="search"
            placeholder="Search organizers by name, email, or phone..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <div className="table-filters">
          <select
            className="select-input"
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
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
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </Card>

      <ErrorBanner message={loadError} onRetry={fetchOrganizers} />

      {/* Clean White Data Table */}
      <Card className="table-card">
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>
                  <button type="button" className="sort-th-btn" onClick={() => toggleSort('name')}>
                    Organizer <ArrowUpDown size={12} />
                  </button>
                </th>
                <th>Contact</th>
                <th>
                  <button type="button" className="sort-th-btn" onClick={() => toggleSort('category')}>
                    Category <ArrowUpDown size={12} />
                  </button>
                </th>
                <th>
                  <button type="button" className="sort-th-btn" onClick={() => toggleSort('status')}>
                    Status <ArrowUpDown size={12} />
                  </button>
                </th>
                <th>
                  <button type="button" className="sort-th-btn" onClick={() => toggleSort('workshops')}>
                    Workshops <ArrowUpDown size={12} />
                  </button>
                </th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <TableSkeleton rows={5} cols={6} />
              ) : pageRows.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <EmptyState
                      title="No organizers found"
                      description="Try clearing your search or category filters, or add a new organizer."
                      actionLabel={search || categoryFilter || statusFilter ? 'Reset Filters' : 'Add Organizer'}
                      onAction={() => {
                        if (search || categoryFilter || statusFilter) {
                          setSearch('');
                          setCategoryFilter('');
                          setStatusFilter('');
                          setPage(1);
                        } else {
                          openAddModal();
                        }
                      }}
                    />
                  </td>
                </tr>
              ) : (
                pageRows.map((org) => {
                  const initials = org.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase();
                  return (
                    <tr key={org.id}>
                      <td>
                        <div className="user-chip">
                          <span className="avatar" style={{ background: org.avatarColor }}>
                            {initials}
                          </span>
                          <div className="user-meta">
                            <div className="user-name">{org.name}</div>
                            <div className="user-email">{org.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="table-contact">
                          <Phone size={12} />
                          {org.phone}
                        </span>
                      </td>
                      <td>
                        <Badge tone={CATEGORY_TONE[org.category] || 'neutral'}>
                          {org.category}
                        </Badge>
                      </td>
                      <td>
                        <Badge tone={STATUS_TONE[org.status] || 'neutral'}>{org.status}</Badge>
                      </td>
                      <td>
                        <span className="tabular-num">{org.workshops}</span>
                      </td>
                      <td>
                        <div className="table-actions">
                          <IconButton
                            icon={Eye}
                            size={15}
                            label={`View ${org.name}`}
                            onClick={() => setSelectedOrganizer(org)}
                          />
                          <IconButton
                            icon={Pencil}
                            size={15}
                            label={`Edit ${org.name}`}
                            onClick={() => openEditModal(org)}
                          />
                          <IconButton
                            icon={CheckCircle2}
                            size={15}
                            label={org.status === 'Active' ? 'Set Pending' : 'Activate'}
                            onClick={() => handleToggleActive(org)}
                          />
                          <a
                            href={`mailto:${org.email}`}
                            className="icon-btn"
                            aria-label={`Email ${org.name}`}
                            title={`Email ${org.name}`}
                          >
                            <Mail size={15} />
                          </a>
                          <IconButton
                            icon={Trash2}
                            size={15}
                            label={`Remove ${org.name}`}
                            onClick={() => setConfirmDeleteOrg(org)}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="table-pagination">
          <span className="section-meta">
            Showing {pagination.total === 0 ? 0 : startIndex + 1}–
            {Math.min(startIndex + PAGE_SIZE, pagination.total)} of {pagination.total} organizers
          </span>

          <div className="pagination-controls">
            <Button
              variant="secondary"
              icon={ChevronLeft}
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Prev
            </Button>
            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
              <button
                key={p}
                type="button"
                className={`page-num-btn ${p === safePage ? 'active' : ''}`}
                onClick={() => setPage(p)}
                aria-current={p === safePage ? 'page' : undefined}
              >
                {p}
              </button>
            ))}
            <Button
              variant="secondary"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
              <ChevronRight size={15} />
            </Button>
          </div>
        </div>
      </Card>

      {selectedOrganizer && (
        <Modal title="Organizer Profile" onClose={() => setSelectedOrganizer(null)}>
          <div className="form-grid">
            <div className="user-chip">
              <span className="avatar" style={{ background: selectedOrganizer.avatarColor }}>
                {selectedOrganizer.name.slice(0, 2).toUpperCase()}
              </span>
              <div>
                <strong style={{ fontSize: 15 }}>{selectedOrganizer.name}</strong>
                <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                  {selectedOrganizer.email} · {selectedOrganizer.phone}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <Badge tone={CATEGORY_TONE[selectedOrganizer.category] || 'neutral'}>
                {selectedOrganizer.category}
              </Badge>
              <Badge tone={STATUS_TONE[selectedOrganizer.status] || 'neutral'}>
                {selectedOrganizer.status}
              </Badge>
            </div>
            <div className="modal-actions">
              <span />
              <Button variant="primary" onClick={() => setSelectedOrganizer(null)}>
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {addOpen && (
        <Modal
          title={editingId ? 'Edit Organizer' : 'Add Organizer'}
          onClose={() => {
            setAddOpen(false);
            setEditingId(null);
          }}
        >
          <form className="form-grid" onSubmit={handleSaveOrganizer}>
            {formError && (
              <div className="error-banner" role="alert">
                {formError}
              </div>
            )}
            <div className="organizer-form-grid">
              <div className="field">
                <label htmlFor="new-org-name">Full Name</label>
                <input
                  id="new-org-name"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Jordan Lee"
                />
              </div>

              <div className="field">
                <label htmlFor="new-org-email">Email Address</label>
                <input
                  id="new-org-email"
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="jordan@workvia.app"
                />
              </div>

              <div className="field">
                <label htmlFor="new-org-phone">Phone Number</label>
                <input
                  id="new-org-phone"
                  type="tel"
                  required
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="+1 (555) 234-5678"
                />
              </div>

              <div className="field">
                <label htmlFor="new-org-cat">Category</label>
                <select
                  id="new-org-cat"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="new-org-status">Status</label>
                <select
                  id="new-org-status"
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="new-org-workshops">Assigned Workshops</label>
                <input
                  id="new-org-workshops"
                  type="number"
                  min={0}
                  max={99}
                  value={newWorkshops}
                  onChange={(e) => setNewWorkshops(e.target.value)}
                />
              </div>

              <div className="field field-span-2">
                <label htmlFor="new-org-notes">Organizer Notes</label>
                <textarea
                  id="new-org-notes"
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Role responsibilities, specialization, or availability..."
                />
              </div>
            </div>

            <div className="modal-actions">
              <Button type="button" variant="secondary" icon={RotateCcw} onClick={resetAddForm}>
                Reset
              </Button>
              <div style={{ display: 'flex', gap: 8 }}>
                <Button type="button" variant="secondary" onClick={() => setAddOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" icon={UserPlus}>
                  {editingId ? 'Save Changes' : 'Add Organizer'}
                </Button>
              </div>
            </div>
          </form>
        </Modal>
      )}

      {confirmDeleteOrg && (
        <ConfirmDialog
          title="Delete Organizer"
          message={`Are you sure you want to remove ${confirmDeleteOrg.name} from the organizer directory? This action cannot be undone.`}
          confirmLabel="Delete Organizer"
          onConfirm={handleConfirmDelete}
          onCancel={() => setConfirmDeleteOrg(null)}
        />
      )}
    </div>
  );
}
