-- Orvane 0.9.131 · Telefondan yazma: kullanıcının kendi telefonunda yaptığı ekleme, düzeltme ve silmeler ("olay").
-- 0927-tam-veri.sql'den sonra çalıştırılır. Tekrar çalıştırmak güvenlidir; veri silmez, başka tabloya dokunmaz.
-- Telefon yalnız ekler. Bilgisayar olayı durum.json'a yazıp diske kaydettikten SONRA "islendi" koyar; işlenmemiş olay burada bekler.
-- (user_id, id) tektir: bağlantı koparsa telefon aynı olayı yeniden gönderir, ikinci satır oluşmaz.
-- Uygulama bu tablodan hiçbir şey silmez ve veriyi değiştiremez (yetkisi yok).

create table if not exists public.orvane_tam_olay (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  id text not null check (id ~ '^[A-Za-z0-9_-]{1,64}$'),
  sira bigint generated always as identity,
  veri text not null check (char_length(veri) <= 1000000),
  ts timestamptz not null default now(),
  islendi timestamptz,
  primary key (user_id, id)
);
create index if not exists orvane_tam_olay_bekleyen on public.orvane_tam_olay (user_id, sira) where islendi is null;

alter table public.orvane_tam_olay enable row level security;
alter table public.orvane_tam_olay force row level security;

revoke all on public.orvane_tam_olay from anon, public;
revoke all on public.orvane_tam_olay from authenticated;
grant select on public.orvane_tam_olay to authenticated;
grant insert (user_id, id, veri) on public.orvane_tam_olay to authenticated;
grant update (islendi) on public.orvane_tam_olay to authenticated;

-- Yalnız satırın sahibi. Eş ayrı hesaptır: göremez, yazamaz.
drop policy if exists "tam olay oku" on public.orvane_tam_olay;
create policy "tam olay oku" on public.orvane_tam_olay for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "tam olay ekle" on public.orvane_tam_olay;
create policy "tam olay ekle" on public.orvane_tam_olay for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "tam olay islendi" on public.orvane_tam_olay;
create policy "tam olay islendi" on public.orvane_tam_olay for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
