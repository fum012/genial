export default function Loader({ label = 'Cargando…' }) {
  return (
    <div className="flex items-center justify-center gap-3 py-20 text-ink-400">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-ink-200 border-t-genial-600" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}
