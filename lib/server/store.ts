import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { randomBytes } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { cars as seedCars, type Car } from "@/data/cars";
import { fromApi, toApi, type ApiCar } from "@/lib/cars";

export type Staff = { username: string; name: string; role: "admin" | "staff"; salt: string; hash: string; created_at: string };
export type Invite = { id: string; code_hash: string; role: "admin" | "staff"; created_by: string; expires_at: string };
export type RegisterResult = "admin" | "staff" | "invalid" | "taken";

export interface Store {
  kind: "supabase" | "lokal";
  db?: SupabaseClient; // dipakai lib/server/ops.ts, hanya ada di Supabase
  listCars(): Promise<Car[]>;
  createCar(car: Car): Promise<Car | "taken">;
  updateCar(slug: string, patch: Partial<Car>): Promise<Car | null>;
  deleteCar(slug: string): Promise<boolean>;
  savePhoto(bytes: Buffer, ext: string, type: string): Promise<string>;
  listStaff(): Promise<Staff[]>;
  findStaff(username: string): Promise<Staff | null>;
  deleteStaff(username: string): Promise<boolean>;
  listInvites(): Promise<Invite[]>;
  createInvite(invite: Invite): Promise<void>;
  deleteInvite(id: string): Promise<boolean>;
  register(codeHash: string, staff: Omit<Staff, "role" | "created_at">): Promise<RegisterResult>;
  // Mencatat satu percobaan dan mengembalikan jumlahnya dalam jendela waktu.
  rateHit(key: string, seconds: number): Promise<number>;
}

// ---------- Supabase (produksi) ----------

const CAR_COLUMNS = "slug,name,category,price,seats,transmission,fuel,image,available,rental_type,features,badge";

function supabaseStore(db: SupabaseClient): Store {
  const check = <T>({ data, error }: { data: T; error: { message: string } | null }): T => {
    if (error) throw new Error(`Supabase: ${error.message}`);
    return data;
  };
  return {
    kind: "supabase",
    db,
    async listCars() {
      return (check(await db.from("cars").select(CAR_COLUMNS).order("id")) ?? []).map((c) => fromApi(c as ApiCar));
    },
    async createCar(car) {
      const res = await db.from("cars").insert(toApi(car)).select(CAR_COLUMNS).single();
      if (res.error?.code === "23505") return "taken";
      return fromApi(check(res) as ApiCar);
    },
    async updateCar(slug, patch) {
      const row = Object.fromEntries(Object.entries(patch).map(([k, v]) => (k === "rentalType" ? ["rental_type", v] : k === "badge" ? [k, v ?? ""] : [k, v])));
      const data = check(await db.from("cars").update(row).eq("slug", slug).select(CAR_COLUMNS).maybeSingle());
      return data ? fromApi(data as ApiCar) : null;
    },
    async deleteCar(slug) {
      return (check(await db.from("cars").delete().eq("slug", slug).select("slug")) ?? []).length > 0;
    },
    async savePhoto(bytes, ext, type) {
      const name = `${randomBytes(16).toString("hex")}${ext}`;
      check(await db.storage.from("cars").upload(name, bytes, { contentType: type, cacheControl: "31536000" }));
      return db.storage.from("cars").getPublicUrl(name).data.publicUrl;
    },
    async listStaff() {
      return check(await db.from("staff").select("*").order("created_at")) as Staff[];
    },
    async findStaff(username) {
      return check(await db.from("staff").select("*").eq("username", username).maybeSingle()) as Staff | null;
    },
    async deleteStaff(username) {
      return (check(await db.from("staff").delete().eq("username", username).select("username")) ?? []).length > 0;
    },
    async listInvites() {
      const now = new Date().toISOString();
      check(await db.from("invites").delete().lt("expires_at", now));
      return check(await db.from("invites").select("id,code_hash,role,created_by,expires_at").gt("expires_at", now).order("created_at")) as Invite[];
    },
    async createInvite(invite) {
      check(await db.from("invites").insert(invite));
    },
    async deleteInvite(id) {
      return (check(await db.from("invites").delete().eq("id", id).select("id")) ?? []).length > 0;
    },
    async register(codeHash, s) {
      return check(await db.rpc("register_staff", { p_code_hash: codeHash, p_username: s.username, p_name: s.name, p_salt: s.salt, p_hash: s.hash })) as RegisterResult;
    },
    async rateHit(key, seconds) {
      return check(await db.rpc("rate_hit", { p_key: key, p_seconds: seconds })) as number;
    },
  };
}

// ---------- File lokal (hanya `next dev` tanpa Supabase) ----------

export const LOCAL_DIR = path.join(process.cwd(), ".data");
type LocalData = { cars: Car[]; staff: Staff[]; invites: Invite[] };

function localStore(): Store {
  const file = path.join(LOCAL_DIR, "db.json");
  const hits = new Map<string, number[]>();
  let queue: Promise<unknown> = Promise.resolve();

  const read = async (): Promise<LocalData> => {
    try {
      return JSON.parse(await readFile(file, "utf8"));
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== "ENOENT") throw err;
      return { cars: seedCars, staff: [], invites: [] };
    }
  };
  // Perubahan diantrekan supaya dua permintaan bersamaan tidak saling menimpa.
  const change = <T>(fn: (d: LocalData) => T): Promise<T> => {
    const run = queue.then(async () => {
      const data = await read();
      const result = fn(data);
      await mkdir(LOCAL_DIR, { recursive: true });
      await writeFile(`${file}.tmp`, JSON.stringify(data, null, 2));
      await rename(`${file}.tmp`, file);
      return result;
    });
    queue = run.catch(() => {});
    return run;
  };
  const drop = <T>(list: T[], match: (x: T) => boolean) => {
    const i = list.findIndex(match);
    if (i >= 0) list.splice(i, 1);
    return i >= 0;
  };
  const active = (i: Invite) => Date.parse(i.expires_at) > Date.now();

  return {
    kind: "lokal",
    listCars: async () => (await read()).cars,
    createCar: (car) => change((d) => (d.cars.some((c) => c.slug === car.slug) ? "taken" : (d.cars.push(car), car))),
    updateCar: (slug, patch) => change((d) => {
      const car = d.cars.find((c) => c.slug === slug);
      return car ? Object.assign(car, patch) : null;
    }),
    deleteCar: (slug) => change((d) => drop(d.cars, (c) => c.slug === slug)),
    async savePhoto(bytes, ext) {
      const name = `${randomBytes(16).toString("hex")}${ext}`;
      await mkdir(path.join(LOCAL_DIR, "uploads"), { recursive: true });
      await writeFile(path.join(LOCAL_DIR, "uploads", name), bytes);
      return `/api/uploads/${name}`;
    },
    listStaff: async () => (await read()).staff,
    findStaff: async (username) => (await read()).staff.find((s) => s.username === username) ?? null,
    deleteStaff: (username) => change((d) => drop(d.staff, (s) => s.username === username)),
    listInvites: async () => (await read()).invites.filter(active),
    createInvite: (invite) => change((d) => void d.invites.push(invite)),
    deleteInvite: (id) => change((d) => drop(d.invites, (i) => i.id === id)),
    register: (codeHash, s) => change((d) => {
      const invite = d.invites.find((i) => i.code_hash === codeHash && active(i));
      if (!invite) return "invalid";
      if (d.staff.some((x) => x.username === s.username)) return "taken";
      drop(d.invites, (i) => i.id === invite.id);
      d.staff.push({ ...s, role: invite.role, created_at: new Date().toISOString() });
      return invite.role;
    }),
    async rateHit(key, seconds) {
      const now = Date.now();
      const recent = [...(hits.get(key) ?? []).filter((t) => now - t < seconds * 1000), now];
      hits.set(key, recent);
      return recent.length;
    },
  };
}

// Disimpan di globalThis agar tidak dibuat ulang setiap kali `next dev` memuat ulang modul.
const cache = globalThis as unknown as { __store?: Store | null };

// null = produksi tanpa Supabase: situs publik tetap tampil dari data awal, dashboard menolak dengan 503.
export function getStore(): Store | null {
  if (cache.__store !== undefined) return cache.__store;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (url && key) cache.__store = supabaseStore(createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }));
  else cache.__store = process.env.NODE_ENV === "development" ? localStore() : null;
  return cache.__store;
}
