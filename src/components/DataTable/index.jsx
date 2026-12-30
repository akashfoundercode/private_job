import EmptyState from '../EmptyState';

export default function DataTable({ columns, rows, emptyMessage }) {
  return (
    <div className="overflow-x-auto rounded-md border border-line">
      <table className="w-full text-left">
        <thead className="bg-head">
          <tr>
            {columns.map((c) => (
              <th key={c.label} className="p-3.5 text-xs font-bold uppercase tracking-wider text-neutral-700">{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-t border-line transition hover:bg-page/50">
              {columns.map((c) => (
                <td key={c.label} className="p-3.5 text-sm font-medium text-neutral-800">{c.render ? c.render(r) : r[c.key]}</td>
              ))}
            </tr>
          ))}
          {!rows.length && (
            <tr>
              <td colSpan={columns.length} className="p-6">
                <EmptyState message={emptyMessage} />
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
