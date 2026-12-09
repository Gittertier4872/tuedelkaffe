-- Tüdelkaffe · supabase/01_schema.sql
-- Tabellen, Prüfregeln, Rechte (Row Level Security) und Profil bei der Registrierung.
-- Grundlage: datenmodell.md, Abschnitte 2.1 bis 2.8 und 6 (Stand 04.12.2026).
-- Demo-Shop, alle Daten erfunden.
--
-- Im Supabase SQL Editor ausführen, als Erstes. Das Skript darf mehrfach laufen
-- und löscht keine Daten. Bei einem Fehler wird nichts übernommen (begin/commit).
-- Hinweis: "create table if not exists" ändert bestehende Tabellen nicht.
--
-- Achtung beim Testen: Der SQL Editor arbeitet als Rolle "postgres" und umgeht
-- alle Rechte. Was Besucher und Kunden dürfen, zeigt nur ein Test über die
-- Website oder mit dem Publishable Key.

begin;

-- ---------------------------------------------------------------------------
-- Schema private: Hilfsfunktionen, nicht über die API erreichbar
-- ---------------------------------------------------------------------------

create schema if not exists private;

revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;

-- ---------------------------------------------------------------------------
-- Tabellen
-- ---------------------------------------------------------------------------

-- 2.1 Kategorien
create table if not exists public.categories (
  id          text primary key,
  name        text not null,
  description text,

  constraint categories_id_format   check (id ~ '^[a-z]+$'),
  constraint categories_name_filled check (btrim(name) <> '')
);

-- 2.2 Welten
create table if not exists public.worlds (
  id   text primary key,
  name text not null,

  constraint worlds_id_format   check (id ~ '^[a-z]+$'),
  constraint worlds_name_filled check (btrim(name) <> '')
);

-- 2.3 Produkte
create table if not exists public.products (
  id           text        primary key,
  category_id  text        not null references public.categories (id) on delete restrict,
  world_id     text        not null references public.worlds (id) on delete restrict,
  name         text        not null,
  short_text   text        not null,
  contents     jsonb       not null default '[]'::jsonb,
  price_cents  integer     not null,
  details      jsonb       not null default '{}'::jsonb,
  image_url    text,
  image_alt    text,
  image_credit text,
  active       boolean     not null default true,
  created_at   timestamptz not null default now(),

  constraint products_id_format        check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint products_name_filled      check (btrim(name) <> '' and char_length(name) <= 200),
  constraint products_short_text_filled check (btrim(short_text) <> '' and char_length(short_text) <= 500),
  constraint products_contents_list    check (jsonb_typeof(contents) = 'array'),
  constraint products_details_object   check (jsonb_typeof(details) = 'object'),
  constraint products_price_min        check (price_cents >= 0),
  constraint products_image_complete   check (
    image_url is null
    or (btrim(coalesce(image_alt, '')) <> '' and btrim(coalesce(image_credit, '')) <> '')
  )
);

-- 2.4 Workshop-Termine
create table if not exists public.workshops (
  id               text        primary key,
  world_id         text        not null references public.worlds (id) on delete restrict,
  title            text        not null,
  format           text        not null,
  starts_at        timestamptz not null,
  duration_minutes integer     not null,
  price_cents      integer     not null,
  capacity         integer     not null,
  active           boolean     not null default true,

  constraint workshops_id_format      check (id ~ '^w[0-9]+$'),
  constraint workshops_title_filled   check (btrim(title) <> ''),
  constraint workshops_format_values  check (format in ('vor_ort', 'online')),
  constraint workshops_duration_min   check (duration_minutes > 0),
  constraint workshops_price_min      check (price_cents >= 0),
  constraint workshops_capacity_min   check (capacity >= 0)
);

-- 2.5 Kundenprofile: eine Zeile je Login-Konto
create table if not exists public.profiles (
  id          uuid        primary key references auth.users (id) on delete cascade,
  first_name  text        not null default '',
  last_name   text        not null default '',
  street      text,
  postal_code text,
  city        text,
  country     text        not null default 'DE',
  role        text        not null default 'kunde',
  created_at  timestamptz not null default now(),

  constraint profiles_first_name_length check (char_length(first_name) <= 100),
  constraint profiles_last_name_length  check (char_length(last_name) <= 100),
  constraint profiles_street_length     check (char_length(street) <= 200),
  constraint profiles_city_length       check (char_length(city) <= 100),
  constraint profiles_country_values    check (country in ('DE', 'AT', 'CH')),
  -- DE: genau 5 Ziffern, AT und CH: genau 4 Ziffern
  constraint profiles_postal_code_format check (
    postal_code is null
    or (country = 'DE' and postal_code ~ '^[0-9]{5}$')
    or (country in ('AT', 'CH') and postal_code ~ '^[0-9]{4}$')
  ),
  constraint profiles_role_values check (role in ('kunde', 'admin'))
);

-- 2.6 Gutscheincodes
create table if not exists public.coupons (
  code            text    primary key,
  kind            text    not null,
  value           integer not null,
  min_order_cents integer not null default 0,
  description     text    not null,
  active          boolean not null default true,

  constraint coupons_code_format     check (code ~ '^[A-Z0-9]+$'),
  constraint coupons_kind_values     check (kind in ('prozent', 'betrag')),
  constraint coupons_value_min       check (value > 0),
  constraint coupons_percent_max     check (kind <> 'prozent' or value <= 100),
  constraint coupons_min_order_min   check (min_order_cents >= 0),
  constraint coupons_description_filled check (btrim(description) <> '')
);

-- 2.7 Bestellungen: Bestellnummer fortlaufend ab 1001
create table if not exists public.orders (
  id              bigint      generated always as identity (start with 1001) primary key,
  customer_id     uuid        not null references public.profiles (id) on delete restrict,
  status          text        not null default 'eingegangen',
  shipping_method text,
  payment_method  text        not null,
  coupon_code     text        references public.coupons (code) on delete restrict,
  discount_cents  integer     not null default 0,
  shipping_cents  integer     not null,
  total_cents     integer     not null,
  created_at      timestamptz not null default now(),

  constraint orders_status_values   check (status in ('eingegangen', 'versendet', 'storniert')),
  constraint orders_shipping_values check (shipping_method in ('standard', 'express', 'abholung')),
  constraint orders_payment_values  check (payment_method in ('rechnung', 'paypal', 'vorkasse')),
  constraint orders_discount_min    check (discount_cents >= 0),
  constraint orders_shipping_min    check (shipping_cents >= 0),
  constraint orders_total_min       check (total_cents >= 0)
);

-- 2.8 Bestellpositionen: Produkt ODER Workshop
create table if not exists public.order_items (
  id               bigint  generated always as identity primary key,
  order_id         bigint  not null references public.orders (id) on delete cascade,
  product_id       text    references public.products (id) on delete restrict,
  workshop_id      text    references public.workshops (id) on delete restrict,
  variant          text,
  quantity         integer not null,
  unit_price_cents integer not null,

  constraint order_items_one_item check (num_nonnulls(product_id, workshop_id) = 1),
  -- Jedes Produkt (mit derselben Variante) und jeder Workshop höchstens einmal je Bestellung
  constraint order_items_unique unique nulls not distinct (order_id, product_id, workshop_id, variant),
  constraint order_items_quantity_range check (quantity between 1 and 10),
  constraint order_items_unit_price_min check (unit_price_cents >= 0)
);

-- Indizes auf Fremdschlüsseln
create index if not exists products_category_id_idx   on public.products (category_id);
create index if not exists products_world_id_idx      on public.products (world_id);
create index if not exists workshops_world_id_idx     on public.workshops (world_id);
create index if not exists orders_customer_id_idx     on public.orders (customer_id);
create index if not exists orders_coupon_code_idx     on public.orders (coupon_code);
create index if not exists order_items_product_id_idx on public.order_items (product_id);
create index if not exists order_items_workshop_id_idx on public.order_items (workshop_id);

-- ---------------------------------------------------------------------------
-- Funktionen
-- ---------------------------------------------------------------------------

-- Admin-Prüfung: Ist die angemeldete Person Admin?
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;

revoke all on function private.is_admin() from public, anon, authenticated;
grant execute on function private.is_admin() to authenticated;

-- Registrierung: legt das Profil an, Namen aus den Registrierungsangaben.
-- Rolle immer "kunde". Fehlt ein Name, bleibt das Feld leer; zu lange Namen
-- werden gekürzt. So scheitert die Registrierung nie an den Prüfregeln.
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, first_name, last_name)
  values (
    new.id,
    left(coalesce(btrim(new.raw_user_meta_data ->> 'first_name'), ''), 100),
    left(coalesce(btrim(new.raw_user_meta_data ->> 'last_name'), ''), 100)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function private.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- ---------------------------------------------------------------------------
-- Zeilenschutz (RLS) auf allen Tabellen
-- ---------------------------------------------------------------------------

alter table public.categories  enable row level security;
alter table public.worlds      enable row level security;
alter table public.products    enable row level security;
alter table public.workshops   enable row level security;
alter table public.profiles    enable row level security;
alter table public.coupons     enable row level security;
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;

-- ---------------------------------------------------------------------------
-- Rechte: erst alles entziehen, dann ausdrücklich vergeben.
-- Das Recht öffnet die Tür, die Policy unten entscheidet, welche Zeilen.
-- ---------------------------------------------------------------------------

revoke all on table public.categories  from public, anon, authenticated;
revoke all on table public.worlds      from public, anon, authenticated;
revoke all on table public.products    from public, anon, authenticated;
revoke all on table public.workshops   from public, anon, authenticated;
revoke all on table public.profiles    from public, anon, authenticated;
revoke all on table public.coupons     from public, anon, authenticated;
revoke all on table public.orders      from public, anon, authenticated;
revoke all on table public.order_items from public, anon, authenticated;

-- Kategorien, Welten, Produkte, Workshops: alle lesen; anlegen und ändern nur der Admin (Policy)
grant select on table public.categories, public.worlds, public.products, public.workshops
  to anon, authenticated;
grant insert, update on table public.categories, public.worlds, public.products, public.workshops
  to authenticated;

-- Profile: lesen; ändern nur Name und Adresse, nie die Rolle
grant select on table public.profiles to authenticated;
grant update (first_name, last_name, street, postal_code, city, country)
  on table public.profiles to authenticated;

-- Gutscheincodes: nur Angemeldete (Policy: nur Admin)
grant select, insert, update on table public.coupons to authenticated;

-- Bestellungen: lesen; Status ändern nur der Admin (Policy). Anlegen noch nicht,
-- siehe datenmodell.md Abschnitt 6 ("Noch offen").
grant select on table public.orders to authenticated;
grant update (status) on table public.orders to authenticated;
grant select on table public.order_items to authenticated;

-- ---------------------------------------------------------------------------
-- Policies
-- ---------------------------------------------------------------------------

-- categories
drop policy if exists "Alle lesen Kategorien" on public.categories;
create policy "Alle lesen Kategorien"
  on public.categories for select to anon, authenticated
  using (true);

drop policy if exists "Admin legt Kategorien an" on public.categories;
create policy "Admin legt Kategorien an"
  on public.categories for insert to authenticated
  with check ((select private.is_admin()));

drop policy if exists "Admin ändert Kategorien" on public.categories;
create policy "Admin ändert Kategorien"
  on public.categories for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- worlds
drop policy if exists "Alle lesen Welten" on public.worlds;
create policy "Alle lesen Welten"
  on public.worlds for select to anon, authenticated
  using (true);

drop policy if exists "Admin legt Welten an" on public.worlds;
create policy "Admin legt Welten an"
  on public.worlds for insert to authenticated
  with check ((select private.is_admin()));

drop policy if exists "Admin ändert Welten" on public.worlds;
create policy "Admin ändert Welten"
  on public.worlds for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- products
drop policy if exists "Besucher lesen aktive Produkte" on public.products;
create policy "Besucher lesen aktive Produkte"
  on public.products for select to anon
  using (active);

drop policy if exists "Angemeldete lesen aktive Produkte, Admin alle" on public.products;
create policy "Angemeldete lesen aktive Produkte, Admin alle"
  on public.products for select to authenticated
  using (active or (select private.is_admin()));

drop policy if exists "Admin legt Produkte an" on public.products;
create policy "Admin legt Produkte an"
  on public.products for insert to authenticated
  with check ((select private.is_admin()));

drop policy if exists "Admin ändert Produkte" on public.products;
create policy "Admin ändert Produkte"
  on public.products for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- workshops
drop policy if exists "Besucher lesen aktive Workshops" on public.workshops;
create policy "Besucher lesen aktive Workshops"
  on public.workshops for select to anon
  using (active);

drop policy if exists "Angemeldete lesen aktive Workshops, Admin alle" on public.workshops;
create policy "Angemeldete lesen aktive Workshops, Admin alle"
  on public.workshops for select to authenticated
  using (active or (select private.is_admin()));

drop policy if exists "Admin legt Workshops an" on public.workshops;
create policy "Admin legt Workshops an"
  on public.workshops for insert to authenticated
  with check ((select private.is_admin()));

drop policy if exists "Admin ändert Workshops" on public.workshops;
create policy "Admin ändert Workshops"
  on public.workshops for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- profiles
drop policy if exists "Eigenes Profil lesen, Admin alle" on public.profiles;
create policy "Eigenes Profil lesen, Admin alle"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()));

drop policy if exists "Eigenes Profil ändern" on public.profiles;
create policy "Eigenes Profil ändern"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- coupons
drop policy if exists "Admin liest Gutscheincodes" on public.coupons;
create policy "Admin liest Gutscheincodes"
  on public.coupons for select to authenticated
  using ((select private.is_admin()));

drop policy if exists "Admin legt Gutscheincodes an" on public.coupons;
create policy "Admin legt Gutscheincodes an"
  on public.coupons for insert to authenticated
  with check ((select private.is_admin()));

drop policy if exists "Admin ändert Gutscheincodes" on public.coupons;
create policy "Admin ändert Gutscheincodes"
  on public.coupons for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- orders
drop policy if exists "Eigene Bestellungen lesen, Admin alle" on public.orders;
create policy "Eigene Bestellungen lesen, Admin alle"
  on public.orders for select to authenticated
  using (customer_id = (select auth.uid()) or (select private.is_admin()));

drop policy if exists "Admin ändert den Status" on public.orders;
create policy "Admin ändert den Status"
  on public.orders for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- order_items
drop policy if exists "Positionen eigener Bestellungen lesen, Admin alle" on public.order_items;
create policy "Positionen eigener Bestellungen lesen, Admin alle"
  on public.order_items for select to authenticated
  using (
    exists (
      select 1
      from public.orders o
      where o.id = order_items.order_id
        and o.customer_id = (select auth.uid())
    )
    or (select private.is_admin())
  );

commit;

-- ---------------------------------------------------------------------------
-- Prüfen. Erwartet: 8 Zeilen, alle mit "Zeilenschutz an", dazu die Anzahl der
-- Policies je Tabelle: categories 3, coupons 3, order_items 1, orders 2,
-- products 4, profiles 2, workshops 4, worlds 3.
-- ---------------------------------------------------------------------------

select c.relname as tabelle,
       case when c.relrowsecurity then 'Zeilenschutz an' else 'Zeilenschutz AUS (falsch!)' end as zeilenschutz,
       (select count(*) from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname) as policies
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relname in ('categories', 'worlds', 'products', 'workshops', 'profiles', 'coupons', 'orders', 'order_items')
order by c.relname;
