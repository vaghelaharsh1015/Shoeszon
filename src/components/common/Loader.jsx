export default function Loader({ label = 'Loading...' }) {
  return (
    <div
      style={{
        padding: '80px 24px',
        textAlign: 'center',
        fontSize: '0.8125rem',
        letterSpacing: '0.12em',
        textTransform: 'uppercase',
        color: 'var(--text-muted)',
      }}
      role="status"
      aria-live="polite"
    >
      {label}
    </div>
  );
}
