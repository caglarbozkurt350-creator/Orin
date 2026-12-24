// Orvane 0.9.127 · RLS denemesi: gerçek Postgres (PGlite, bellek içi), ağ yok, canlı Supabase'e dokunmaz.
// Kullanım: npm i --no-save @electric-sql/pglite && node tools/rls-test.js   (ya da PGLITE=<klasör>/node_modules/@electric-sql/pglite)
const fs = require('fs'), path = require('path');
const SQL = f => fs.readFileSync(path.join(__dirname, '..', 'supabase', f), 'utf8');
const SAHIP = '00000000-0000-4000-8000-000000000001', ES = '00000000-0000-4000-8000-000000000002', EP = 'uye@test.invalid';
(async () => {
  const { PGlite } = require(process.env.PGLITE || '@electric-sql/pglite'), db = new PGlite(); let hata = 0;
  const t = (n, ok, m) => { if (!ok) hata++; console.log((ok ? '  ✓ ' : '  ✗ ') + n + (ok ? '' : ' → ' + JSON.stringify(m))); };
  // Supabase'in auth şeması ve rolleri (auth.uid / auth.jwt aynı ayardan okur); Supabase gibi tablolara varsayılan yetki verilir
  await db.exec(`create role anon; create role authenticated; create schema auth; create table auth.users(id uuid primary key);
    insert into auth.users values ('${SAHIP}'),('${ES}');
    create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
    create function auth.uid() returns uuid language sql stable as $$ select (auth.jwt() ->> 'sub')::uuid $$;
    grant usage on schema auth, public to anon, authenticated;
    alter default privileges in schema public grant all on tables to anon, authenticated; alter default privileges in schema public grant all on sequences to anon, authenticated;`);
  await db.exec(SQL('orvane.sql')); await db.exec(SQL('0927-tam-veri.sql')); await db.exec(SQL('0927-tam-veri.sql'));
  t('SQL iki kez çalışır', true);
  const kim = async (rol, uid, ep, sql) => { await db.exec('begin'); try { await db.exec(`set local role ${rol}`); await db.query(`select set_config('request.jwt.claims', $1, true)`, [uid ? JSON.stringify({ sub: uid, email: ep }) : '']); const r = await db.query(sql); await db.exec('commit'); return { n: r.rows.length, d: r.affectedRows, rows: r.rows }; } catch (e) { await db.exec('rollback'); return { hata: e.message }; } };
  const sahip = s => kim('authenticated', SAHIP, 'sahip@test.invalid', s), es = s => kim('authenticated', ES, EP, s), anon = s => kim('anon', null, null, s);
  let r = await sahip(`insert into orvane_tam(bolum,ozet,veri) values ('_','x','{}'),('S.bordro','y','{}') returning bolum`); t('Sahip yazar', r.n === 2, r);
  await sahip(`insert into orvane_durum(veri) values ('{}')`);
  r = await sahip(`insert into orvane_aile(uyeler,veri) values (array['${EP}'],'{"aile":1}')`); t('Sahip aile özetini yayınlar', !r.hata, r);
  r = await es('select veri from orvane_aile'); t('Eş aile özetini okur (bugünkü izin sürüyor)', r.n === 1, r);
  r = await es(`insert into orvane_aile_olay(id,sahip,tur) values ('a','${SAHIP}','es_harcama')`); t('Eş kendi olayını yazar (bugünkü izin sürüyor)', !r.hata, r);
  r = await es('select * from orvane_tam'); t('Eş tam veriyi OKUYAMAZ', r.n === 0, r);
  r = await es(`select * from orvane_tam where user_id='${SAHIP}' and bolum='S.bordro'`); t('Eş kimliği bilse de okuyamaz', r.n === 0, r);
  r = await es('select * from orvane_durum'); t('Eş orvane_durum okuyamaz', r.n === 0, r);
  r = await es(`insert into orvane_tam(user_id,bolum,ozet,veri) values ('${SAHIP}','E','z','{}')`); t('Eş sahip adına yazamaz', /row-level security/.test(r.hata || ''), r);
  r = await es(`insert into orvane_tam(user_id,bolum,ozet,veri) values ('${SAHIP}','_','z','{}') on conflict (user_id,bolum) do update set veri='bozuk'`); t('Eş upsert ile ezemez', !!r.hata, r);
  r = await es(`update orvane_tam set veri='bozuk'`); t('Eş değiştiremez', r.d === 0, r);
  r = await es('delete from orvane_tam'); t('Eş silemez', r.d === 0, r);
  r = await es(`insert into orvane_tam(bolum,ozet,veri) values ('kendi','k','{}')`); r = await es(`update orvane_tam set user_id='${SAHIP}'`); t('Eş kendi satırını sahibe devredemez', !!r.hata, r);
  for (const s of ['select * from orvane_tam', `insert into orvane_tam(user_id,bolum,ozet,veri) values ('${SAHIP}','q','q','q')`, `update orvane_tam set veri='q'`, 'delete from orvane_tam']) { r = await anon(s); t('Oturumsuz reddedilir: ' + s.split(' ')[0], /permission denied/.test(r.hata || ''), r); }
  r = await sahip('select bolum,veri from orvane_tam order by bolum'); t('Sahip kendi verisini aynen okur', r.n === 2 && r.rows.every(x => x.veri === '{}'), r);
  // 0.9.131 · telefondan yazma olayları
  await db.exec(SQL('0931-tam-olay.sql')); await db.exec(SQL('0931-tam-olay.sql')); t('Olay SQL’i iki kez çalışır', true);
  const O = "insert into orvane_tam_olay(user_id,id,veri) values ", CIFT = ' on conflict (user_id,id) do nothing';
  r = await sahip(`${O}('${SAHIP}','t1','{}'),('${SAHIP}','t2','{}')${CIFT}`); t('Sahip olay ekler', r.d === 2, r);
  r = await sahip(`${O}('${SAHIP}','t1','BASKA')${CIFT}`); t('Aynı olay ikinci kez eklenmez, ilki değişmez', !r.hata && r.d === 0 && (await sahip(`select veri from orvane_tam_olay where id='t1'`)).rows[0].veri === '{}', r);
  r = await sahip(`insert into orvane_tam_olay(user_id,id,veri,islendi) values ('${SAHIP}','t3','{}',now())`); t('Olay "işlendi" olarak eklenemez', /permission denied/.test(r.hata || ''), r);
  r = await sahip(`update orvane_tam_olay set veri='bozuk'`); t('Olayın içeriği değiştirilemez', /permission denied/.test(r.hata || ''), r);
  r = await sahip('delete from orvane_tam_olay'); t('Olay silinemez', /permission denied/.test(r.hata || ''), r);
  r = await es('select * from orvane_tam_olay'); t('Eş olayları okuyamaz', !r.hata && r.n === 0, r);
  r = await es(`${O}('${SAHIP}','es1','{}')`); t('Eş sahip adına olay ekleyemez', /row-level security/.test(r.hata || ''), r);
  r = await es('update orvane_tam_olay set islendi=now()'); t('Eş "işlendi" diyemez', r.d === 0, r);
  r = await sahip(`update orvane_tam_olay set islendi=now() where id='t1'`); t('Sahip "işlendi" der', r.d === 1, r);
  r = await sahip('select id from orvane_tam_olay where islendi is null order by sira'); t('Bekleyenler sırayla okunur', r.rows.map(x => x.id).join() === 't2', r);
  for (const s of ['select * from orvane_tam_olay', `${O}('${SAHIP}','q','q')`, 'update orvane_tam_olay set islendi=now()', 'delete from orvane_tam_olay']) { r = await anon(s); t('Oturumsuz olaya erişemez: ' + s.split(' ')[0], /permission denied/.test(r.hata || ''), r); }
  console.log(hata ? 'RLS HATA: ' + hata : 'RLS TAMAM'); process.exit(hata ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
