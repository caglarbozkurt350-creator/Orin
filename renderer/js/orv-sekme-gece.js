// Orvane 0.9.74 · Gece: ana sekmede tek alt şerit. Gece kabuğunun alt satırı (ve Sağlık/İlaç bölüm şeridi) sayfalara zaten götürür;
// Ailem ve İş Günleri sayfalarının kendi üst şeridi (aynı sayfaları yineleyen) Gece'de gizlenir. Mevcut tema aynen (şerit durur).
// Sayfa içi gerçek alt bölümler (Menü liste/market, Merkez sekmeleri, İzin Yıllık/Mazeret…) başka işlevle çağrıldığı için dokunulmaz.
(function(){var s0=OA.sekmeler;if(typeof s0!='function'||s0.__sg)return;
var YINELEYEN={'OA.aiGit':1,'OB.isGit':1};
OA.sekmeler=function(liste,aktif,fn){if(YINELEYEN[fn]&&ORV.yd&&ORV.yd())return '';return s0.apply(this,arguments)};
OA.sekmeler.__sg=1})();
