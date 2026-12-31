import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from './Button.jsx';

export function ErrorBanner({ message, onRetry }) {
  if (!message) return null;
  return (
    <div className="error-banner ui-error-banner" role="alert">
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        <AlertCircle size={16} />
        <span>{message}</span>
      </span>
      {onRetry && (
        <Button variant="secondary" icon={RefreshCw} onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}
