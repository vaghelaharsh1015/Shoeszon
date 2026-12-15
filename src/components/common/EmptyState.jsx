import { Link } from 'react-router-dom';

export default function EmptyState({
  title,
  description,
  actionLabel = 'Explore Sneakers',
  actionTo = '/shop',
}) {
  return (
    <div
      style={{
        border: '1px solid var(--border-light)',
        borderRadius: 'var(--radius-md)',
        backgroundColor: 'var(--bg-surface)',
        padding: '64px 24px',
        textAlign: 'center',
        maxWidth: '560px',
        margin: '32px auto',
      }}
    >
      <h2
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: '1.375rem',
          fontWeight: 700,
          textTransform: 'uppercase',
          marginBottom: '10px',
        }}
      >
        {title}
      </h2>
      <p
        style={{
          fontSize: '0.9375rem',
          color: 'var(--text-secondary)',
          marginBottom: '26px',
        }}
      >
        {description}
      </p>
      <Link to={actionTo} className="btn btn-primary">
        {actionLabel}
      </Link>
    </div>
  );
}
