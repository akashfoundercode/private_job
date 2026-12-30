export default function EmptyState({ message = 'No results. Reset the filters to see all records.' }) {
  return <p className="text-center text-muted">{message}</p>;
}
