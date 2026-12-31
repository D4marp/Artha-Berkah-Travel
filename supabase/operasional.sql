-- Artha Berkah Travel: booking, pembukuan, perbaikan, dan stok sparepart.
-- Jalankan setelah schema.sql di Supabase > SQL Editor. Aman dijalankan ulang; tidak menyentuh data yang ada.
--
-- Semua uang tercatat di satu tabel, public.transactions (basis kas):
--   DP dan pelunasan booking      -> pemasukan, terhubung ke booking_id
--   biaya servis yang selesai     -> pengeluaran, terhubung ke maintenance_id
--   pembelian sparepart           -> pengeluaran, terhubung ke move_id
-- Pemakaian sparepart hanya mengurangi stok, karena uangnya sudah tercatat saat dibeli.
-- Waktu booking disimpan sebagai jam setempat (WIB).

begin;

create extension if not exists btree_gist with schema extensions;

create table if not exists public.bookings (
  id          bigint generated always as identity primary key,
  customer    text not null check (length(customer) between 1 and 80),
  phone       text not null default '' check (phone ~ '^(62[0-9]{8,13})?$'),
  car_slug    text references public.cars (slug) on update cascade on delete set null,
  car_name    text not null check (length(car_name) between 1 and 80),
  plate       text not null default '' check (plate ~ '^([A-Z]{1,2} [0-9]{1,4}( [A-Z]{1,3})?)?$'),
  with_driver boolean not null default false,
  driver      text not null default '' check (length(driver) <= 80),
  start_at    timestamp not null,
  end_at      timestamp not null,
  pickup      text not null default '' check (length(pickup) <= 200),
  route       text not null check (length(route) between 1 and 300),
  total       bigint not null check (total between 0 and 10000000000),
  status      text not null default 'dipesan' check (status in ('dipesan', 'berjalan', 'selesai', 'batal')),
  notes       text not null default '' check (length(notes) <= 500),
  created_by  text not null,
  created_at  timestamptz not null default now(),
  check (end_at > start_at),
  -- Satu plat nomor tidak bisa dipakai dua booking pada waktu yang sama.
  constraint bookings_unit_bentrok exclude using gist (plate with =, tsrange(start_at, end_at) with &&) where (plate <> '' and status <> 'batal')
);
create index if not exists bookings_waktu on public.bookings (start_at, end_at);

create table if not exists public.maintenance (
  id          bigint generated always as identity primary key,
  car_slug    text references public.cars (slug) on update cascade on delete set null,
  car_name    text not null check (length(car_name) between 1 and 80),
  plate       text not null default '' check (plate ~ '^([A-Z]{1,2} [0-9]{1,4}( [A-Z]{1,3})?)?$'),
  title       text not null check (length(title) between 1 and 120),
  date        date not null,
  done_on     date,
  workshop    text not null default '' check (length(workshop) <= 80),
  odometer    integer check (odometer between 0 and 5000000),
  cost        bigint not null default 0 check (cost between 0 and 10000000000),
  method      text not null default 'Tunai' check (method in ('Tunai', 'Transfer', 'QRIS', 'Lainnya')),
  status      text not null default 'dijadwalkan' check (status in ('dijadwalkan', 'dikerjakan', 'selesai', 'batal')),
  notes       text not null default '' check (length(notes) <= 500),
  created_by  text not null,
  created_at  timestamptz not null default now(),
  check ((status = 'selesai') = (done_on is not null))
);
create index if not exists maintenance_tanggal on public.maintenance (date);

create table if not exists public.parts (
  id         bigint generated always as identity primary key,
  code       text not null default '' check (length(code) <= 40),
  name       text not null check (length(name) between 1 and 80),
  unit       text not null default 'pcs' check (length(unit) between 1 and 15),
  location   text not null default '' check (length(location) <= 60),
  min_stock  numeric(10, 2) not null default 0 check (min_stock >= 0),
  stock      numeric(10, 2) not null default 0 check (stock >= 0),
  price      bigint not null default 0 check (price between 0 and 1000000000),
  created_at timestamptz not null default now()
);
create unique index if not exists parts_nama on public.parts (lower(name));
create unique index if not exists parts_kode on public.parts (lower(code)) where code <> '';

create table if not exists public.part_moves (
  id             bigint generated always as identity primary key,
  part_id        bigint not null references public.parts (id) on delete restrict,
  kind           text not null check (kind in ('masuk', 'keluar', 'opname')),
  date           date not null,
  qty            numeric(10, 2) not null, -- perubahan stok, minus bila berkurang
  system_qty     numeric(10, 2) not null, -- stok tercatat sebelum perubahan
  unit_cost      bigint not null default 0 check (unit_cost between 0 and 1000000000),
  maintenance_id bigint references public.maintenance (id) on delete restrict,
  note           text not null default '' check (length(note) <= 200),
  created_by     text not null,
  created_at     timestamptz not null default now(),
  check ((kind = 'masuk' and qty > 0) or (kind = 'keluar' and qty < 0) or kind = 'opname')
);
create index if not exists part_moves_tanggal on public.part_moves (date);
create index if not exists part_moves_part on public.part_moves (part_id);
create index if not exists part_moves_servis on public.part_moves (maintenance_id);

create table if not exists public.transactions (
  id             bigint generated always as identity primary key,
  kind           text not null check (kind in ('masuk', 'keluar')),
  date           date not null,
  category       text not null check (length(category) between 1 and 40),
  description    text not null default '' check (length(description) <= 200),
  amount         bigint not null check (amount between 1 and 10000000000),
  method         text not null default 'Tunai' check (method in ('Tunai', 'Transfer', 'QRIS', 'Lainnya')),
  booking_id     bigint references public.bookings (id) on delete restrict,
  maintenance_id bigint unique references public.maintenance (id) on delete restrict,
  move_id        bigint unique references public.part_moves (id) on delete restrict,
  created_by     text not null,
  created_at     timestamptz not null default now(),
  check (num_nonnulls(booking_id, maintenance_id, move_id) <= 1)
);
create index if not exists transactions_tanggal on public.transactions (date);
create index if not exists transactions_booking on public.transactions (booking_id);

-- Booking beserta uang yang sudah diterima (pembayaran dikurangi pengembalian) dan sisa tagihannya.
create or replace view public.booking_list with (security_invoker = true) as
select b.id, b.customer, b.phone, b.car_slug, b.car_name, b.plate, b.with_driver, b.driver, b.start_at, b.end_at, b.pickup, b.route, b.total, b.status, b.notes, b.created_by, b.created_at,
  p.paid, case b.status when 'batal' then 0 else b.total - p.paid end as due
from public.bookings b
cross join lateral (select coalesce(sum(case t.kind when 'masuk' then t.amount else -t.amount end), 0)::bigint as paid from public.transactions t where t.booking_id = b.id) p;

alter table public.bookings     enable row level security;
alter table public.maintenance  enable row level security;
alter table public.parts        enable row level security;
alter table public.part_moves   enable row level security;
alter table public.transactions enable row level security;

revoke all on public.bookings, public.maintenance, public.parts, public.part_moves, public.transactions, public.booking_list from anon, authenticated;
grant select, insert, update, delete on public.bookings, public.maintenance, public.parts, public.part_moves, public.transactions to service_role;
grant select on public.booking_list to service_role;

-- ---------- Fungsi. Setiap fungsi berjalan utuh atau batal seluruhnya. ----------
-- Pesan dengan kode P0001 ditampilkan apa adanya ke pengguna; P0002 berarti data tidak ditemukan.

create or replace function public.booking_paid(p_id bigint) returns bigint
language sql stable security invoker set search_path = '' as $$
  select coalesce(sum(case kind when 'masuk' then amount else -amount end), 0)::bigint from public.transactions where booking_id = p_id
$$;

-- Pembayaran (masuk) atau pengembalian uang (keluar) untuk satu booking.
create or replace function public.booking_pay(p_id bigint, p_kind text, p_amount bigint, p_date date, p_method text, p_note text, p_by text) returns bigint
language plpgsql security invoker set search_path = '' as $$
declare b public.bookings; paid bigint; new_id bigint;
begin
  select * into b from public.bookings where id = p_id for update;
  if not found then raise exception 'Booking tidak ditemukan' using errcode = 'P0002'; end if;
  paid := public.booking_paid(p_id);
  if p_kind = 'masuk' and b.status = 'batal' then raise exception 'Booking ini sudah dibatalkan'; end if;
  if p_kind = 'masuk' and paid + p_amount > b.total then raise exception 'Pembayaran melebihi sisa tagihan. Bila ada biaya tambahan, ubah total booking dulu.'; end if;
  if p_kind = 'keluar' and p_amount > paid then raise exception 'Pengembalian melebihi uang yang sudah diterima'; end if;
  insert into public.transactions (kind, date, category, description, amount, method, booking_id, created_by)
  values (p_kind, p_date, case p_kind when 'masuk' then 'Sewa mobil' else 'Refund pelanggan' end,
    left(coalesce(nullif(p_note, ''), case when p_kind = 'keluar' then 'Pengembalian' when paid + p_amount >= b.total then 'Pelunasan' when paid = 0 then 'DP' else 'Cicilan' end) || ' booking #' || b.id || ' ' || b.customer || ', ' || b.car_name, 200),
    p_amount, p_method, p_id, p_by)
  returning id into new_id;
  return new_id;
end $$;

create or replace function public.booking_unpay(p_tx bigint) returns void
language plpgsql security invoker set search_path = '' as $$
declare bid bigint;
begin
  select booking_id into bid from public.transactions where id = p_tx;
  if bid is null then raise exception 'Pembayaran tidak ditemukan' using errcode = 'P0002'; end if;
  perform 1 from public.bookings where id = bid for update;
  delete from public.transactions where id = p_tx;
  if public.booking_paid(bid) < 0 then raise exception 'Hapus pengembalian uangnya lebih dulu'; end if;
end $$;

create or replace function public.booking_save(p_id bigint, p jsonb, p_by text) returns bigint
language plpgsql security invoker set search_path = '' as $$
declare v_id bigint := p_id; dp bigint := coalesce((p ->> 'dp')::bigint, 0);
begin
  if p_id is null then
    insert into public.bookings (customer, phone, car_slug, car_name, plate, with_driver, driver, start_at, end_at, pickup, route, total, status, notes, created_by)
    values (p ->> 'customer', p ->> 'phone', p ->> 'car_slug', p ->> 'car_name', p ->> 'plate', (p ->> 'with_driver')::boolean, p ->> 'driver', (p ->> 'start_at')::timestamp, (p ->> 'end_at')::timestamp,
      p ->> 'pickup', p ->> 'route', (p ->> 'total')::bigint, p ->> 'status', p ->> 'notes', p_by)
    returning id into v_id;
    if dp > 0 then perform public.booking_pay(v_id, 'masuk', dp, (p ->> 'dp_date')::date, p ->> 'dp_method', '', p_by); end if;
    return v_id;
  end if;
  update public.bookings set customer = p ->> 'customer', phone = p ->> 'phone', car_slug = p ->> 'car_slug', car_name = p ->> 'car_name', plate = p ->> 'plate',
    with_driver = (p ->> 'with_driver')::boolean, driver = p ->> 'driver', start_at = (p ->> 'start_at')::timestamp, end_at = (p ->> 'end_at')::timestamp,
    pickup = p ->> 'pickup', route = p ->> 'route', total = (p ->> 'total')::bigint, status = p ->> 'status', notes = p ->> 'notes'
  where id = p_id;
  if not found then raise exception 'Booking tidak ditemukan' using errcode = 'P0002'; end if;
  if public.booking_paid(p_id) > (p ->> 'total')::bigint then raise exception 'Total lebih kecil dari uang yang sudah diterima. Catat pengembaliannya dulu.'; end if;
  return p_id;
end $$;

-- p_qty: jumlah masuk/keluar, atau hasil hitung fisik untuk opname.
create or replace function public.part_move(p_part bigint, p_kind text, p_date date, p_qty numeric, p_unit_cost bigint, p_method text, p_note text, p_by text, p_maintenance bigint default null) returns bigint
language plpgsql security invoker set search_path = '' as $$
declare s public.parts; delta numeric; new_id bigint;
begin
  select * into s from public.parts where id = p_part for update;
  if not found then raise exception 'Sparepart tidak ditemukan' using errcode = 'P0002'; end if;
  delta := case p_kind when 'masuk' then p_qty when 'keluar' then -p_qty else p_qty - s.stock end;
  if s.stock + delta < 0 then raise exception 'Stok % tidak cukup, tersisa % %', s.name, trim_scale(s.stock), s.unit; end if;
  update public.parts set stock = stock + delta, price = case when p_kind = 'masuk' and p_unit_cost > 0 then p_unit_cost else price end where id = p_part;
  insert into public.part_moves (part_id, kind, date, qty, system_qty, unit_cost, maintenance_id, note, created_by)
  values (p_part, p_kind, p_date, delta, s.stock, case when p_kind = 'masuk' then p_unit_cost else 0 end, p_maintenance, p_note, p_by)
  returning id into new_id;
  if p_kind = 'masuk' and round(p_qty * p_unit_cost) > 0 then
    insert into public.transactions (kind, date, category, description, amount, method, move_id, created_by)
    values ('keluar', p_date, 'Pembelian sparepart', left(s.name || ', ' || trim_scale(p_qty) || ' ' || s.unit, 200), round(p_qty * p_unit_cost), p_method, new_id, p_by);
  end if;
  return new_id;
end $$;

create or replace function public.part_move_undo(p_id bigint) returns void
language plpgsql security invoker set search_path = '' as $$
declare m public.part_moves; s public.parts;
begin
  select * into m from public.part_moves where id = p_id;
  if not found then raise exception 'Catatan stok tidak ditemukan' using errcode = 'P0002'; end if;
  if m.maintenance_id is not null then raise exception 'Pemakaian ini berasal dari perbaikan. Ubah di halaman Perbaikan.'; end if;
  select * into s from public.parts where id = m.part_id for update;
  delete from public.transactions where move_id = p_id;
  delete from public.part_moves where id = p_id;
  if not found then raise exception 'Catatan stok tidak ditemukan' using errcode = 'P0002'; end if;
  if s.stock - m.qty < 0 then raise exception 'Tidak bisa dibatalkan karena stok % sudah terpakai', s.name; end if;
  update public.parts set stock = stock - m.qty where id = s.id;
end $$;

create or replace function public.part_create(p jsonb, p_by text) returns bigint
language plpgsql security invoker set search_path = '' as $$
declare v_id bigint;
begin
  insert into public.parts (code, name, unit, location, min_stock, price)
  values (p ->> 'code', p ->> 'name', p ->> 'unit', p ->> 'location', (p ->> 'min_stock')::numeric, (p ->> 'price')::bigint) returning id into v_id;
  if (p ->> 'stock')::numeric > 0 then perform public.part_move(v_id, 'opname', (p ->> 'date')::date, (p ->> 'stock')::numeric, 0, 'Tunai', 'Stok awal', p_by); end if;
  return v_id;
end $$;

-- Stok opname: p_items = [{"part_id": 1, "counted": 5}, ...]
create or replace function public.part_opname(p_date date, p_items jsonb, p_note text, p_by text) returns integer
language plpgsql security invoker set search_path = '' as $$
declare i record; n integer := 0;
begin
  for i in select part_id, counted from jsonb_to_recordset(p_items) as x(part_id bigint, counted numeric) order by part_id loop
    perform public.part_move(i.part_id, 'opname', p_date, i.counted, 0, 'Tunai', p_note, p_by);
    n := n + 1;
  end loop;
  return n;
end $$;

-- Mengembalikan stok dan menghapus pengeluaran yang berasal dari satu perbaikan.
create or replace function public.maintenance_clear(p_id bigint) returns void
language plpgsql security invoker set search_path = '' as $$
declare m record;
begin
  delete from public.transactions where maintenance_id = p_id;
  for m in delete from public.part_moves where maintenance_id = p_id returning part_id, qty loop
    update public.parts set stock = stock - m.qty where id = m.part_id;
  end loop;
end $$;

-- p_parts = [{"part_id": 1, "qty": 2}, ...], hanya dipakai bila statusnya selesai.
create or replace function public.maintenance_save(p_id bigint, p jsonb, p_parts jsonb, p_by text) returns bigint
language plpgsql security invoker set search_path = '' as $$
declare v_id bigint := p_id; before text := ''; i record; done boolean := p ->> 'status' = 'selesai'; cost bigint := (p ->> 'cost')::bigint;
begin
  if p_id is null then
    insert into public.maintenance (car_slug, car_name, plate, title, date, done_on, workshop, odometer, cost, method, status, notes, created_by)
    values (p ->> 'car_slug', p ->> 'car_name', p ->> 'plate', p ->> 'title', (p ->> 'date')::date, (p ->> 'done_on')::date, p ->> 'workshop', (p ->> 'odometer')::integer, cost, p ->> 'method', p ->> 'status', p ->> 'notes', p_by)
    returning id into v_id;
  else
    select status into before from public.maintenance where id = p_id for update;
    if not found then raise exception 'Jadwal perbaikan tidak ditemukan' using errcode = 'P0002'; end if;
    update public.maintenance m set car_slug = p ->> 'car_slug', car_name = p ->> 'car_name', plate = p ->> 'plate', title = p ->> 'title', date = (p ->> 'date')::date, done_on = (p ->> 'done_on')::date,
      workshop = p ->> 'workshop', odometer = (p ->> 'odometer')::integer, cost = (p ->> 'cost')::bigint, method = p ->> 'method', status = p ->> 'status', notes = p ->> 'notes'
    where m.id = p_id;
    perform public.maintenance_clear(p_id);
  end if;
  if done then
    for i in select part_id, qty from jsonb_to_recordset(p_parts) as x(part_id bigint, qty numeric) order by part_id loop
      perform public.part_move(i.part_id, 'keluar', (p ->> 'done_on')::date, i.qty, 0, 'Tunai', left((p ->> 'title') || ', ' || (p ->> 'car_name') || ' ' || (p ->> 'plate'), 200), p_by, v_id);
    end loop;
    if cost > 0 then
      insert into public.transactions (kind, date, category, description, amount, method, maintenance_id, created_by)
      values ('keluar', (p ->> 'done_on')::date, 'Perbaikan & servis', left((p ->> 'title') || ', ' || (p ->> 'car_name') || ' ' || (p ->> 'plate'), 200), cost, p ->> 'method', v_id, p_by);
    end if;
    if before <> 'selesai' and p ->> 'next_date' is not null then
      insert into public.maintenance (car_slug, car_name, plate, title, date, workshop, created_by)
      values (p ->> 'car_slug', p ->> 'car_name', p ->> 'plate', p ->> 'title', (p ->> 'next_date')::date, p ->> 'workshop', p_by);
    end if;
  end if;
  return v_id;
end $$;

create or replace function public.maintenance_delete(p_id bigint) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  perform 1 from public.maintenance where id = p_id for update;
  if not found then raise exception 'Jadwal perbaikan tidak ditemukan' using errcode = 'P0002'; end if;
  perform public.maintenance_clear(p_id);
  delete from public.maintenance where id = p_id;
end $$;

-- Rekap setahun per bulan dan kategori.
create or replace function public.finance_recap(p_year integer) returns table (month integer, kind text, category text, total bigint)
language sql stable security invoker set search_path = '' as $$
  select extract(month from t.date)::integer, t.kind, t.category, sum(t.amount)::bigint from public.transactions t
  where t.date >= make_date(p_year, 1, 1) and t.date < make_date(p_year + 1, 1, 1) group by 1, 2, 3 order by 1, 2, 3
$$;

do $$
declare f text;
begin
  foreach f in array array['booking_paid(bigint)', 'booking_pay(bigint, text, bigint, date, text, text, text)', 'booking_unpay(bigint)', 'booking_save(bigint, jsonb, text)',
    'part_move(bigint, text, date, numeric, bigint, text, text, text, bigint)', 'part_move_undo(bigint)', 'part_create(jsonb, text)', 'part_opname(date, jsonb, text, text)',
    'maintenance_clear(bigint)', 'maintenance_save(bigint, jsonb, jsonb, text)', 'maintenance_delete(bigint)', 'finance_recap(integer)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
end $$;

commit;

notify pgrst, 'reload schema';
