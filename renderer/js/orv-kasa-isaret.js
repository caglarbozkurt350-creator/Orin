// 0.9.149 · Kasa eşitleme işareti. Durum verisine ve özete yalnız "bekliyor" (evet/hayır) ve telefondan gelen işaretin zamanı yazılır.
// Kasa arayüzü (orv-kasa.js) durum verisine yazmaz; buraya da yalnız boolean/zaman verir, kayıt bilgisi vermez.
var KI={};
KI.pc=function(var_){if(typeof OA=='undefined')return;var a=OA.st();if(!!a.kasaPcBekliyor===!!var_)return;if(var_)a.kasaPcBekliyor=1;else delete a.kasaPcBekliyor;OA.kaydet();OA.telefonaGonder()};
/** Telefondan gelen işaret hâlâ geçerli mi (son eşitlemeden yeni mi)? Eskiyse siler. */
KI.tel=function(esSon){if(typeof OA=='undefined')return false;var t=OA.st().kasaTelBekliyor;if(!t)return false;if(esSon&&Date.parse(esSon)>=t){KI.telSil();return false}return true};
KI.telSil=function(){if(typeof OA=='undefined'||!OA.st().kasaTelBekliyor)return;delete OA.st().kasaTelBekliyor;OA.kaydet()};
if(typeof bulutOzet=='function'){(function(){var _o=bulutOzet;bulutOzet=function(){var oz=_o.apply(this,arguments);if(typeof OA!='undefined'&&OA.st().kasaPcBekliyor)oz.kasaBekliyor=1;return oz}})()}
