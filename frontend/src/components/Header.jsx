import { Menu, Plus, Search } from 'lucide-react';
import { Button, IconButton } from './ui/index.js';
import { UserProfileDropdown } from './UserProfileDropdown.jsx';

export function Header({
  title,
  subtitle,
  search,
  onSearchChange,
  priorityFilter,
  onPriorityFilterChange,
  onNewTask,
  onOpenMobileMenu,
}) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <IconButton
          icon={Menu}
          size={20}
          label="Open navigation menu"
          className="mobile-only-btn"
          onClick={onOpenMobileMenu}
        />
        <div className="topbar-title">
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
      </div>

      <div className="topbar-actions">
        <div className="search-box">
          <Search size={15} color="var(--text-muted)" />
          <input
            type="search"
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        <select
          className="select-input"
          value={priorityFilter}
          onChange={(e) => onPriorityFilterChange(e.target.value)}
          aria-label="Filter by priority"
        >
          <option value="">All Priorities</option>
          <option value="urgent">Urgent</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>

        <Button variant="primary" icon={Plus} onClick={onNewTask}>
          New Task
        </Button>

        <UserProfileDropdown />
      </div>
    </header>
  );
}
