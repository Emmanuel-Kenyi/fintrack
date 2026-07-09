import { useState } from "react";
import { authApi } from "../api/resources";
import PageHeader from "../components/PageHeader";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { apiError } from "../utils/formatters";

export default function Profile() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState(user || {});
  const [password, setPassword] = useState({ old_password: "", new_password: "" });

  async function saveProfile(event) {
    event.preventDefault();
    try {
      const { data } = await authApi.updateProfile(form);
      setUser(data);
      toast.show("Profile updated");
    } catch (err) {
      toast.show(apiError(err), "error");
    }
  }

  async function savePassword(event) {
    event.preventDefault();
    try {
      await authApi.changePassword(password);
      setPassword({ old_password: "", new_password: "" });
      toast.show("Password changed");
    } catch (err) {
      toast.show(apiError(err), "error");
    }
  }

  return (
    <>
      <PageHeader title="Profile" subtitle="Personal settings and security" />
      <div className="two-column">
        <form className="panel form-grid single" onSubmit={saveProfile}>
          <label>Full name<input value={form.full_name || ""} onChange={(e) => setForm({ ...form, full_name: e.target.value })} /></label>
          <label>Email<input disabled value={form.email || ""} /></label>
          <label>Phone<input value={form.phone_number || ""} onChange={(e) => setForm({ ...form, phone_number: e.target.value })} /></label>
          <label>Currency<select value={form.preferred_currency || "UGX"} onChange={(e) => setForm({ ...form, preferred_currency: e.target.value })}><option>UGX</option><option>SSP</option><option>USD</option><option>KES</option></select></label>
          <button className="primary-button">Save profile</button>
        </form>
        <form className="panel form-grid single" onSubmit={savePassword}>
          <label>Current password<input type="password" value={password.old_password} onChange={(e) => setPassword({ ...password, old_password: e.target.value })} /></label>
          <label>New password<input type="password" value={password.new_password} onChange={(e) => setPassword({ ...password, new_password: e.target.value })} /></label>
          <button className="secondary-button">Change password</button>
        </form>
      </div>
    </>
  );
}
