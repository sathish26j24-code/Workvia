export function Button({
  children,
  variant = 'secondary',
  icon: Icon,
  type = 'button',
  className = '',
  ...props
}) {
  return (
    <button type={type} className={`btn btn-${variant} ${className}`.trim()} {...props}>
      {Icon && <Icon size={15} strokeWidth={2} />}
      {children}
    </button>
  );
}

export function IconButton({ icon: Icon, size = 16, label, className = '', ...props }) {
  return (
    <button
      type="button"
      className={`icon-btn ${className}`.trim()}
      aria-label={label}
      title={label}
      {...props}
    >
      <Icon size={size} strokeWidth={2} />
    </button>
  );
}
