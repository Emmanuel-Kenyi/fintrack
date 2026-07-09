export default function StatCard({ label, value, icon: Icon, tone = "blue" }) {
  return (
    <section className={`stat-card ${tone}`}>
      <div>
        <p>{label}</p>
        <strong>{value}</strong>
      </div>
      <span className="stat-icon">{Icon && <Icon size={22} />}</span>
    </section>
  );
}
