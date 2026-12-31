export function Skeleton({ width = '100%', height = 14, radius = 8, className = '' }) {
  return (
    <span
      className={`ui-skeleton ${className}`.trim()}
      style={{ width, height, borderRadius: radius }}
      aria-hidden="true"
    />
  );
}

export function TableSkeleton({ rows = 5, cols = 5 }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, rIdx) => (
        <tr key={rIdx} aria-hidden="true">
          {Array.from({ length: cols }).map((__, cIdx) => (
            <td key={cIdx}>
              <Skeleton width={cIdx === 0 ? '78%' : '62%'} height={14} />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

export function CardGridSkeleton({ count = 3 }) {
  return (
    <div className="directory-grid" aria-busy="true" aria-label="Loading items">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="ui-card workshop-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
            <Skeleton width={80} height={20} radius={999} />
            <Skeleton width={70} height={20} radius={999} />
          </div>
          <Skeleton width="75%" height={18} />
          <Skeleton width="55%" height={13} />
          <Skeleton width="65%" height={13} />
        </div>
      ))}
    </div>
  );
}
