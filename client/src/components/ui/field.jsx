export function Field({ id, label, required, error, hint, children }) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium text-surface-200">
        {label}{required && <span className="ml-1 text-critical-red-300" aria-hidden="true">*</span>}
      </label>
      {children}
      {hint && !error && <p className="text-xs leading-5 text-surface-500">{hint}</p>}
      {error && <p className="text-xs leading-5 text-critical-red-300" role="alert">{error}</p>}
    </div>
  );
}
