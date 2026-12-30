export default function EmptyState({ message = 'No data' }) {
  return <p className="text-center text-muted">{message}</p>;
}
