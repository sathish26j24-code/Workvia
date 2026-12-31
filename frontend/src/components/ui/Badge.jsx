export function Badge({ children, tone = 'neutral', dotColor, icon: Icon, className = '' }) {
  return (
    <span className={`ui-badge ui-badge-${tone} ${className}`.trim()}>
      {dotColor && <span className="dot" style={{ background: dotColor }} />}
      {Icon && <Icon size={12} strokeWidth={2} />}
      {children}
    </span>
  );
}
