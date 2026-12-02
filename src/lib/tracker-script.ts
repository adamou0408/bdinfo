// /t.js 的內容（src/app/t.js/route.ts）。說明見 docs/handoff/shared-intake.md。
// referrer 只在第一次送（換頁後 document.referrer 不會變，重送會重複算來源）。

export const TRACKER_JS = `(function(){try{
var n=navigator,w=window,d=document;
if(n.doNotTrack=="1"||w.doNotTrack=="1"||n.msDoNotTrack=="1"||n.globalPrivacyControl)return;
var s=d.currentScript;if(!s||!s.src)return;
var e=new URL(s.src).origin+"/api/track",last=null,ref=d.referrer||"";
function send(){var l=w.location;if(l.pathname===last)return;last=l.pathname;
var q=new URLSearchParams(l.search),b=JSON.stringify({path:l.pathname,referrer:ref,utm_source:q.get("utm_source")||"",utm_campaign:q.get("utm_campaign")||""});
ref="";
if(n.sendBeacon&&n.sendBeacon(e,b))return;
if(w.fetch)fetch(e,{method:"POST",body:b,keepalive:true,credentials:"omit",headers:{"Content-Type":"text/plain"}}).catch(function(){});}
["pushState","replaceState"].forEach(function(k){var o=history[k];history[k]=function(){var r=o.apply(this,arguments);setTimeout(send,0);return r;};});
w.addEventListener("popstate",send);
send();
}catch(_){}})();
`;
