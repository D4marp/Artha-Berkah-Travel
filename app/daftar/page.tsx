"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";
import { AuthShell, PasswordToggle } from "@/components/auth-shell";
import { BRAND_NAME } from "@/data/business";
import { apiBase } from "@/lib/api";

export default function DaftarPage() {
  return (
    <Suspense>
      <Form />
    </Suspense>
  );
}

function Form() {
  const params = useSearchParams();
  const [code, setCode] = useState((params.get("kode") ?? "").toUpperCase());
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ username: string; role: string } | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("Konfirmasi password tidak sama.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`${apiBase()}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invite_code: code, name, username, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Pendaftaran gagal");
      setDone({ username: data.username, role: data.role });
    } catch (err) {
      setError(err instanceof TypeError ? "Server tidak dapat dihubungi. Coba lagi nanti." : err instanceof Error ? err.message : "Pendaftaran gagal");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <AuthShell title="Akun berhasil dibuat" text={<>Akun <strong>{done.username}</strong> ({done.role === "admin" ? "Administrator" : "Staf"}) siap dipakai. Kode undangannya sudah tidak berlaku.</>}>
        <Link className="btn btn-lg btn-primary" href="/login">Masuk sekarang</Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Buat akun staf" text={`Khusus penerima undangan dari administrator ${BRAND_NAME}. Kode berlaku sekali, selama 24 jam.`}>
      <form className="grid gap-5" onSubmit={submit}>
        <label><span className="label">Kode undangan</span><input className="field font-mono tracking-wider" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="XXXX-XXXX-XXXX-XXXX" autoComplete="off" spellCheck={false} required /></label>
        <label><span className="label">Nama lengkap</span><input className="field" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required maxLength={60} /></label>
        <label><span className="label">Username</span><input className="field" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" required minLength={3} maxLength={40} placeholder="Huruf kecil, angka, titik, strip" /></label>
        <label><span className="label">Password</span><PasswordToggle show={show} onToggle={() => setShow(!show)}><input className="field pr-16" type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" required minLength={12} aria-describedby="aturan" /></PasswordToggle><span id="aturan" className="mt-1.5 block text-sm text-slate-500">Minimal 12 karakter, tanpa nama usaha, kata umum, atau urutan angka.</span></label>
        <label><span className="label">Ulangi password</span><input className="field" type={show ? "text" : "password"} value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" required minLength={12} /></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="btn btn-lg btn-primary" disabled={busy}>{busy ? "Membuat akun..." : "Buat akun"}</button>
      </form>
      <Link href="/login" className="link mt-8 text-sm">Sudah punya akun? Masuk</Link>
    </AuthShell>
  );
}
