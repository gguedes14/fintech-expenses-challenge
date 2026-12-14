interface StatCardProps {
  label: string;
  value: string;
  hint?: string;
  tone?: 'income' | 'expense';
}

export function StatCard({ label, value, hint, tone }: StatCardProps) {
  return (
    <div className="stat-card">
      <span className="stat-label">{label}</span>
      <strong className={`stat-value ${tone ?? ''}`}>{value}</strong>
      {hint && <span className="stat-hint">{hint}</span>}
    </div>
  );
}
