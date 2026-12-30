export default function Loader({ label = 'Loading…' }) {
  return (
    <div className="flex min-h-[200px] items-center justify-center p-6 text-muted">
      <span>{label}</span>
    </div>
  );
}
