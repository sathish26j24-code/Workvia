import { Inbox } from 'lucide-react';
import { Button } from './Button.jsx';

export function EmptyState({
  icon: Icon = Inbox,
  title = 'Nothing here yet',
  description = 'No records match your current view.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="ui-empty-state">
      <span className="stat-icon stat-icon-blue" style={{ width: 42, height: 42 }}>
        <Icon size={20} />
      </span>
      <strong>{title}</strong>
      {description && <p>{description}</p>}
      {actionLabel && onAction && (
        <Button variant="secondary" onClick={onAction} style={{ marginTop: 4 }}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
