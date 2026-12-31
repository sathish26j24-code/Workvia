export function Card({ children, className = '', interactive = false, onClick, ...props }) {
  return (
    <div
      className={`ui-card ${interactive ? 'ui-card-interactive' : ''} ${className}`.trim()}
      onClick={onClick}
      {...props}
    >
      {children}
    </div>
  );
}
