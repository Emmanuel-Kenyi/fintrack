import { notificationsApi } from "../api/resources";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";
import PageHeader from "../components/PageHeader";
import { useToast } from "../context/ToastContext";
import useFetch from "../hooks/useFetch";
import { unwrapList } from "../utils/formatters";

export default function Notifications() {
  const toast = useToast();
  const { data, loading, reload } = useFetch(async () => unwrapList(await notificationsApi.list()), []);
  if (loading) return <LoadingState />;

  async function markRead(id) {
    await notificationsApi.markRead(id);
    toast.show("Notification marked read");
    reload();
  }

  return (
    <>
      <PageHeader title="Notifications" subtitle="Budget, expense, recurring, and savings alerts" />
      <section className="panel list-panel">
        {!data.length ? <EmptyState title="No notifications" /> : data.map((item) => (
          <article className={item.is_read ? "notification read" : "notification"} key={item.id}>
            <div><strong>{item.title}</strong><p>{item.message}</p><small>{item.notification_type}</small></div>
            {!item.is_read && <button className="secondary-button" onClick={() => markRead(item.id)}>Mark read</button>}
          </article>
        ))}
      </section>
    </>
  );
}
