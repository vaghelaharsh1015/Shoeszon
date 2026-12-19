import EmptyState from '../components/common/EmptyState';

export default function NotFoundPage() {
  return (
    <div className="container page-shell">
      <EmptyState
        title="Page Not Found"
        description="The page you requested does not exist or has been moved."
        actionLabel="Return to Showcase"
        actionTo="/"
      />
    </div>
  );
}
