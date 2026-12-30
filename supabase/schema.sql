-- Artha Berkah Travel: jalankan sekali di Supabase > SQL Editor. Aman dijalankan ulang.
-- Semua akses lewat server (secret key). RLS aktif tanpa kebijakan, jadi kunci publik tidak bisa membaca apa pun.

create table if not exists public.cars (
  id           bigint generated always as identity primary key,
  slug         text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) between 2 and 60),
  name         text not null check (length(name) between 1 and 80),
  category     text not null check (length(category) between 1 and 40),
  price        integer not null check (price between 10000 and 100000000),
  seats        integer not null check (seats between 1 and 60),
  transmission text not null check (length(transmission) between 1 and 30),
  fuel         text not null check (length(fuel) between 1 and 30),
  image        text not null check (length(image) between 1 and 300),
  available    boolean not null default true,
  rental_type  text not null check (rental_type in ('Lepas Kunci', 'Dengan Sopir')),
  features     text[] not null default '{}',
  badge        text not null default '' check (length(badge) <= 30),
  created_at   timestamptz not null default now()
);

create table if not exists public.staff (
  username   text primary key check (username ~ '^[a-z0-9][a-z0-9._@-]{2,39}$'),
  name       text not null,
  role       text not null check (role in ('admin', 'staff')),
  salt       text not null,
  hash       text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.invites (
  id         text primary key,
  code_hash  text not null unique,
  role       text not null check (role in ('admin', 'staff')),
  created_by text not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create table if not exists public.rate_hits (
  key text not null,
  at  timestamptz not null default now()
);
create index if not exists rate_hits_key_at on public.rate_hits (key, at);

alter table public.cars      enable row level security;
alter table public.staff     enable row level security;
alter table public.invites   enable row level security;
alter table public.rate_hits enable row level security;

revoke all on public.cars, public.staff, public.invites, public.rate_hits from anon, authenticated;
grant select, insert, update, delete on public.cars, public.staff, public.invites, public.rate_hits to service_role;

-- Mencatat satu percobaan lalu mengembalikan jumlah percobaan dalam jendela waktu.
-- Kunci advisory membuat permintaan serentak dihitung satu per satu.
create or replace function public.rate_hit(p_key text, p_seconds integer) returns integer
language plpgsql security invoker set search_path = '' as $$
declare n integer;
begin
  perform pg_advisory_xact_lock(hashtext(p_key));
  delete from public.rate_hits where at < now() - interval '1 day';
  insert into public.rate_hits (key, at) values (p_key, clock_timestamp());
  select count(*) into n from public.rate_hits
    where key = p_key and at > now() - make_interval(secs => p_seconds);
  return n;
end $$;

-- Memakai undangan dan membuat akun dalam satu transaksi, jadi satu kode tidak bisa dipakai dua kali.
-- Hasil: 'admin' / 'staff' bila berhasil, 'invalid' bila kode tidak berlaku, 'taken' bila username terpakai.
create or replace function public.register_staff(p_code_hash text, p_username text, p_name text, p_salt text, p_hash text)
returns text language plpgsql security invoker set search_path = '' as $$
declare r text;
begin
  delete from public.invites where code_hash = p_code_hash and expires_at > now() returning role into r;
  if r is null then return 'invalid'; end if;
  insert into public.staff (username, name, role, salt, hash) values (p_username, p_name, r, p_salt, p_hash);
  return r;
exception when unique_violation then
  return 'taken'; -- blok ini membatalkan penghapusan undangan di atas
end $$;

revoke all on function public.rate_hit(text, integer) from public, anon, authenticated;
revoke all on function public.register_staff(text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.rate_hit(text, integer) to service_role;
grant execute on function public.register_staff(text, text, text, text, text) to service_role;

-- Foto mobil: bisa dilihat publik, hanya server yang bisa mengunggah.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('cars', 'cars', true, 4194304, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
