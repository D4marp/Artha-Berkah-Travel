"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthShell, PasswordToggle } from "@/components/auth-shell";
import { apiBase, getSession, saveSession } from "@/lib/api";

const showDemo = process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_SHOW_DEMO === "1";
const demoAccounts = [
  { role: "Administrator", username: "admin", password: "Presisi#2026" },
  { role: "Staf operasional", username: "staff", password: "Staff#2026" },
];

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (getSession()) router.replace("/dashboard");
  }, [router]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${apiBase()}/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, password }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login gagal");
      saveSession(data.token, data.user);
      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof TypeError ? "Server tidak dapat dihubungi. Coba lagi sebentar lagi." : err instanceof Error ? err.message : "Login gagal");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell title="Masuk staf" text="Gunakan akun yang diberikan administrator.">
      <form className="grid gap-5" onSubmit={submit}>
        <label><span className="label">Username</span><input className="field" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" required autoFocus /></label>
        <label><span className="label">Password</span><PasswordToggle show={show} onToggle={() => setShow(!show)}><input className="field pr-16" type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required /></PasswordToggle></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="btn btn-lg btn-primary" disabled={loading}>{loading ? "Memeriksa..." : "Masuk"}</button>
      </form>
      {showDemo && (
        <div className="mt-8 rounded-lg bg-slate-50 p-4 text-sm">
          <p className="font-semibold text-slate-900">Akun demo (hanya tampil saat pengembangan)</p>
          {demoAccounts.map((a) => (
            <button type="button" key={a.username} className="mt-2 flex w-full justify-between gap-3 rounded-md border border-slate-200 bg-white px-3 py-2.5 text-left hover:border-slate-400" onClick={() => { setUsername(a.username); setPassword(a.password); }}>
              <span>{a.role}</span><span className="font-semibold text-brand-700">Isi otomatis</span>
            </button>
          ))}
        </div>
      )}
      <Link href="/" className="link mt-8 text-sm">Kembali ke website</Link>
    </AuthShell>
  );
}
