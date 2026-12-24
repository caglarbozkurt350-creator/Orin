-- Orvane 0.9.127 · Telefonda tam masaüstü: masaüstünün bütün verisi, yalnız sahibin kendi hesabı.
-- Eşin okuduğu tablolara (orvane_aile, orvane_aile_olay) ve orvane_durum'a dokunmaz. Tekrar çalıştırmak güvenlidir; veri silmez.
-- bolum: durum.json parçası ("E", "S.bordro"...), "ek.<kanal>" (kur, belge adları gibi salt okunur sonuçlar) ya da "_" (dizin: {surum, b:{bolum: özet}}).
-- veri: JSON METNİ (jsonb değil): jsonb anahtar sırasını değiştirir; ekrandaki sıralar ve özet denetimi bozulmasın.
-- Parola, API anahtarı, oturum bilgisi ve şifre kasası bu tabloya yazılmaz (masaüstü tam-yayin.js süzer).

create table if not exists public.orvane_tam (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  bolum text not null check (char_length(bolum) between 1 and 120),
  ozet text not null,
  veri text not null,
  ts timestamptz not null default now(),
  primary key (user_id, bolum)
);

alter table public.orvane_tam enable row level security;
alter table public.orvane_tam force row level security;

-- Oturumsuz istek tabloya hiç erişemez
revoke all on public.orvane_tam from anon, public;
revoke all on public.orvane_tam from authenticated;
grant select, insert, update, delete on public.orvane_tam to authenticated;

-- Tek kural: satırın sahibi. Aile paylaşımı (orvane_aile.uyeler) burada geçmez; eş ayrı hesap olduğu için hiçbir satırı göremez.
drop policy if exists "tam veri yalniz sahibi" on public.orvane_tam;
create policy "tam veri yalniz sahibi" on public.orvane_tam for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
