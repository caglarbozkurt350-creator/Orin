// Orvane · güncelleme ve ham dosya adreslerinin TEK kaynağı.
// Telefon kopyası (mobil/src/veri/adresler.ts) `npm run paylas` ile buradan üretilir; package.json build.publish aynı depoyu göstermeli (tools/guvenlik-test.js denetler).
const SAHIP = 'caglarbozkurt350-creator', DEPO = 'Orin', REPO = SAHIP + '/' + DEPO;
const HAM = 'https://raw.githubusercontent.com/' + REPO + '/main/';
module.exports = {
  SAHIP, DEPO, REPO,
  ONAYLI_LISTE: HAM + 'onayli-surumler.json',
  ONERILER: HAM + 'gelistirme/oneriler.json',
  APK_BILGI: HAM + 'mobil/apk.json',
  SURUM_TABANI: v => 'https://github.com/' + REPO + '/releases/download/v' + v + '/',
  SURUM_SAYFASI: v => 'https://github.com/' + REPO + '/releases/tag/v' + v,
  API: 'https://api.github.com/repos/' + REPO
};
