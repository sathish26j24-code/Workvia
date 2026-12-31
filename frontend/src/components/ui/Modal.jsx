import { X } from 'lucide-react';
import { useEffect } from 'react';
import { IconButton } from './Button.jsx';

export function Modal({ title, onClose, children }) {
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label={title}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{title}</h2>
          <IconButton icon={X} size={18} label="Close modal" onClick={onClose} />
        </div>
        {children}
      </div>
    </div>
  );
}
