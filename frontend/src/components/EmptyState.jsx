import { Inbox } from "lucide-react";

export default function EmptyState({ title = "No data yet", action }) {
  return (
    <div className="empty-state">
      <Inbox size={32} />
      <strong>{title}</strong>
      {action}
    </div>
  );
}
