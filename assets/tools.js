/* EmbedCraft tools — pure generators + UI wiring. No backend. */
(function(){
"use strict";
function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function safeUrl(u){u=String(u||"").trim();if(!u)return "";if(!/^https?:\/\//i.test(u))u="https://"+u;try{var x=new URL(u);if(x.protocol!=="http:"&&x.protocol!=="https:")return "";return x.href;}catch(e){return "";}}
function color(c,d){return /^#[0-9a-f]{6}$/i.test(c||"")?c:d;}

function buildEmail(o){
  o=o||{};
  var bg=color(o.bg,"#f4f6fb"),head=color(o.header,"#0f766e"),text=color(o.text,"#1f2937"),btn=color(o.button,"#f97316");
  var logo=safeUrl(o.logo),img=safeUrl(o.image),link=safeUrl(o.buttonUrl)||"#";
  var paras=String(o.body||"").split(/\n\s*\n/).filter(function(p){return p.trim();}).map(function(p){
    return '            <p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:'+text+';">'+esc(p.trim()).replace(/\n/g,"<br>")+"</p>";}).join("\n");
  var lines=[
'<!DOCTYPE html>',
'<html lang="en" xmlns="http://www.w3.org/1999/xhtml">',
'<head>',
'<meta charset="utf-8">',
'<meta name="viewport" content="width=device-width,initial-scale=1">',
'<meta name="color-scheme" content="light">',
"<title>"+esc(o.subject||o.heading||"Email")+"</title>",
"</head>",
'<body style="margin:0;padding:0;background:'+bg+';font-family:Arial,Helvetica,sans-serif;">',
'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:'+bg+';padding:24px 12px;">',
"  <tr><td align=\"center\">",
'    <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;">',
'      <tr><td style="background:'+head+';padding:28px 32px;text-align:center;">',
logo?'        <img src="'+esc(logo)+'" alt="'+esc(o.brand||"Logo")+'" width="140" style="max-width:140px;height:auto;display:block;margin:0 auto 10px;">':"",
'        <div style="color:#ffffff;font-size:22px;font-weight:bold;">'+esc(o.brand||"Your Brand")+"</div>",
"      </td></tr>",
img?'      <tr><td><img src="'+esc(img)+'" alt="" width="600" style="width:100%;max-width:600px;height:auto;display:block;"></td></tr>':"",
'      <tr><td style="padding:32px;">',
'        <h1 style="margin:0 0 16px;font-size:28px;line-height:1.25;color:'+text+';">'+esc(o.heading||"Hello!")+"</h1>",
paras,
o.buttonText?'        <table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0;"><tr><td style="background:'+btn+';border-radius:999px;"><a href="'+esc(link)+'" target="_blank" style="display:inline-block;padding:14px 28px;color:#ffffff;text-decoration:none;font-weight:bold;font-size:16px;">'+esc(o.buttonText)+"</a></td></tr></table>":"",
"      </td></tr>",
'      <tr><td style="padding:20px 32px;background:#f8fafc;text-align:center;font-size:13px;line-height:1.6;color:#64748b;">'+esc(o.footer||"You received this email because you subscribed.")+"<br>"+
(o.address?esc(o.address)+"<br>":"")+
'<a href="#" style="color:#64748b;">Unsubscribe</a></td></tr>',
"    </table>",
"  </td></tr>",
"</table>",
"</body>",
"</html>"];
  return lines.filter(function(l){return l!=="";}).join("\n");
}

function buildMeta(o){
  o=o||{};var L=[];
  var title=o.title||"",desc=o.description||"",url=safeUrl(o.canonical),img=safeUrl(o.image);
  L.push("<title>"+esc(title)+"</title>");
  if(desc)L.push('<meta name="description" content="'+esc(desc)+'">');
  if(o.keywords)L.push('<meta name="keywords" content="'+esc(o.keywords)+'">');
  if(o.author)L.push('<meta name="author" content="'+esc(o.author)+'">');
  L.push('<meta name="robots" content="'+esc(o.robots||"index, follow")+'">');
  L.push('<meta name="viewport" content="'+esc(o.viewport||"width=device-width, initial-scale=1")+'">');
  if(url)L.push('<link rel="canonical" href="'+esc(url)+'">');
  L.push("<!-- Open Graph / Facebook -->");
  L.push('<meta property="og:type" content="'+esc(o.ogType||"website")+'">');
  if(o.siteName)L.push('<meta property="og:site_name" content="'+esc(o.siteName)+'">');
  L.push('<meta property="og:title" content="'+esc(o.ogTitle||title)+'">');
  if(desc||o.ogDescription)L.push('<meta property="og:description" content="'+esc(o.ogDescription||desc)+'">');
  if(url)L.push('<meta property="og:url" content="'+esc(url)+'">');
  if(img)L.push('<meta property="og:image" content="'+esc(img)+'">');
  L.push("<!-- Twitter -->");
  L.push('<meta name="twitter:card" content="'+esc(o.twitterCard||"summary_large_image")+'">');
  if(o.twitterSite)L.push('<meta name="twitter:site" content="'+esc(o.twitterSite.charAt(0)==="@"?o.twitterSite:"@"+o.twitterSite)+'">');
  L.push('<meta name="twitter:title" content="'+esc(o.ogTitle||title)+'">');
  if(desc||o.ogDescription)L.push('<meta name="twitter:description" content="'+esc(o.ogDescription||desc)+'">');
  if(img)L.push('<meta name="twitter:image" content="'+esc(img)+'">');
  return L.join("\n");
}

function buildIframe(o){
  o=o||{};var src=safeUrl(o.src);if(!src)return "";
  var w=Math.max(50,Math.min(4000,parseInt(o.width,10)||800));
  var h=Math.max(50,Math.min(4000,parseInt(o.height,10)||450));
  var border=o.border?("border:"+Math.max(0,Math.min(20,parseInt(o.borderWidth,10)||1))+"px solid "+color(o.borderColor,"#cbd5e1")+";"):"border:0;";
  var attrs=['src="'+esc(src)+'"','title="'+esc(o.title||"Embedded content")+'"','loading="'+(o.lazy===false?"eager":"lazy")+'"'];
  if(o.fullscreen)attrs.push("allowfullscreen");
  if(o.scrolling&&o.scrolling!=="auto")attrs.push('scrolling="'+esc(o.scrolling)+'"');
  var sb=(o.sandbox||[]).filter(function(t){return /^allow-[a-z-]+$/.test(t);});
  if(o.useSandbox)attrs.push('sandbox="'+esc(sb.join(" "))+'"');
  if(o.responsive){
    var ratio=(h/w*100).toFixed(2);
    return '<div style="position:relative;width:100%;max-width:'+w+'px;padding-bottom:'+ratio+'%;height:0;overflow:hidden;">\n'+
'  <iframe '+attrs.join(" ")+' style="position:absolute;top:0;left:0;width:100%;height:100%;'+border+'"></iframe>\n</div>';
  }
  return "<iframe "+attrs.join(" ")+' width="'+w+'" height="'+h+'" style="'+border+'max-width:100%;"></iframe>';
}

var api={esc:esc,safeUrl:safeUrl,buildEmail:buildEmail,buildMeta:buildMeta,buildIframe:buildIframe};
if(typeof module!=="undefined"&&module.exports){module.exports=api;}
if(typeof document==="undefined")return;

/* ---------- shared UI helpers ---------- */
function $(s,r){return (r||document).querySelector(s);}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
function toast(msg){var t=$("#toast");if(!t)return;t.textContent=msg;t.classList.add("show");setTimeout(function(){t.classList.remove("show");},2200);}
function copyText(txt){
  function done(){toast("Copied to clipboard");}
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(done).catch(function(){fallback();});}
  else fallback();
  function fallback(){var ta=document.createElement("textarea");ta.value=txt;ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();try{document.execCommand("copy");done();}catch(e){toast("Copy failed — select the code manually");}ta.remove();}
}
function download(name,txt){
  var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([txt],{type:"text/html;charset=utf-8"}));a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);toast("Downloaded "+name);
}
function wireOutput(outSel,copySel,dlSel,filename){
  var out=$(outSel);if(!out)return;
  var c=$(copySel);if(c)c.addEventListener("click",function(){copyText(out.value);});
  var d=$(dlSel);if(d)d.addEventListener("click",function(){download(filename,out.value);});
}
function val(id){var e=document.getElementById(id);return e?e.value.trim():"";}
function checked(id){var e=document.getElementById(id);return !!(e&&e.checked);}

/* theme + nav + search */
var root=document.documentElement;
try{var saved=localStorage.getItem("embedcraft-theme");if(saved)root.setAttribute("data-theme",saved);}catch(e){}
$$("[data-theme-toggle]").forEach(function(b){b.addEventListener("click",function(){
  var next=root.getAttribute("data-theme")==="light"?"dark":"light";root.setAttribute("data-theme",next);
  try{localStorage.setItem("embedcraft-theme",next);}catch(e){}
});});
var burger=$("[data-nav-toggle]"),nav=$("[data-nav]");
if(burger&&nav)burger.addEventListener("click",function(){var open=nav.classList.toggle("open");burger.setAttribute("aria-expanded",open);});
var search=$("#tool-search");
if(search)search.addEventListener("input",function(){
  var q=search.value.toLowerCase(),any=false;
  $$("[data-tool-card]").forEach(function(card){var show=card.textContent.toLowerCase().indexOf(q)>-1;card.style.display=show?"":"none";if(show)any=true;});
  var none=$("#no-results");if(none)none.hidden=any;
});
$$("[data-copy-link]").forEach(function(b){b.addEventListener("click",function(){copyText(location.href);});});

/* ---------- Email builder ---------- */
var TEMPLATES={
 welcome:{brand:"Acme Studio",subject:"Welcome aboard!",heading:"Welcome to Acme Studio 🎉",body:"Thanks for joining us. Your account is ready and you can start exploring right away.\n\nIf you need anything, just reply to this email — a real human will answer.",buttonText:"Open your dashboard",buttonUrl:"https://example.com/dashboard",footer:"You received this email because you created an account.",header:"#0f766e",button:"#f97316"},
 sale:{brand:"Northwind Shop",subject:"48 hours only: 30% off everything",heading:"30% off, ends soon",body:"Our biggest sale of the season is live. Use the code SAVE30 at checkout before the timer runs out.\n\nFree shipping on orders over $50.",buttonText:"Shop the sale",buttonUrl:"https://example.com/sale",footer:"You received this email because you subscribed to offers.",header:"#7c2d12",button:"#dc2626"},
 newsletter:{brand:"The Weekly Build",subject:"This week in web tools",heading:"Your weekly roundup",body:"Three new generators, one practical SEO checklist, and the embed trick most people get wrong.\n\nRead the full issue on the site.",buttonText:"Read this week's issue",buttonUrl:"https://example.com/newsletter",footer:"You received this email because you subscribed to the newsletter.",header:"#1e3a8a",button:"#2563eb"}
};
if($("#email-tool")){
  var out=$("#email-output"),frame=$("#email-preview");
  function emailOpts(){return{brand:val("em-brand"),subject:val("em-subject"),heading:val("em-heading"),body:val("em-body"),
    buttonText:val("em-btn-text"),buttonUrl:val("em-btn-url"),logo:val("em-logo"),image:val("em-image"),
    footer:val("em-footer"),address:val("em-address"),bg:val("em-bg"),header:val("em-header"),text:val("em-text"),button:val("em-button")};}
  function renderEmail(){var html=buildEmail(emailOpts());out.value=html;frame.srcdoc=html;
    $("#email-size").textContent=(new Blob([html]).size/1024).toFixed(1)+" KB · table-based, inline CSS";}
  $$("#email-tool input,#email-tool textarea,#email-tool select").forEach(function(el){el.addEventListener("input",renderEmail);el.addEventListener("change",renderEmail);});
  $$("[data-template]").forEach(function(b){b.addEventListener("click",function(){
    var t=TEMPLATES[b.getAttribute("data-template")];if(!t)return;
    var map={"em-brand":"brand","em-subject":"subject","em-heading":"heading","em-body":"body","em-btn-text":"buttonText","em-btn-url":"buttonUrl","em-footer":"footer","em-header":"header","em-button":"button"};
    Object.keys(map).forEach(function(id){var e=document.getElementById(id);if(e&&t[map[id]]!=null)e.value=t[map[id]];});
    renderEmail();toast("Template loaded");
  });});
  wireOutput("#email-output","#email-copy","#email-download","email-template.html");
  renderEmail();
}

/* ---------- Meta generator ---------- */
if($("#meta-tool")){
  var mout=$("#meta-output");
  function renderMeta(){
    var html=buildMeta({title:val("mt-title"),description:val("mt-desc"),keywords:val("mt-keywords"),author:val("mt-author"),
      robots:val("mt-robots"),viewport:val("mt-viewport"),canonical:val("mt-canonical"),siteName:val("mt-site"),
      ogType:val("mt-ogtype"),ogTitle:val("mt-ogtitle"),ogDescription:val("mt-ogdesc"),image:val("mt-image"),
      twitterCard:val("mt-twcard"),twitterSite:val("mt-twsite")});
    mout.value=html;
    $("#gp-title").textContent=val("mt-title")||"Your page title";
    $("#gp-url").textContent=(safeUrl(val("mt-canonical"))||"https://example.com/page").replace(/^https?:\/\//,"");
    $("#gp-desc").textContent=val("mt-desc")||"Your meta description will appear here in search results.";
    var tl=val("mt-title").length,dl=val("mt-desc").length;
    $("#mt-counts").textContent="Title "+tl+" chars"+(tl>60?" (over ~60, may truncate)":"")+" · Description "+dl+" chars"+(dl>160?" (over ~160, may truncate)":"");
  }
  $$("#meta-tool input,#meta-tool textarea,#meta-tool select").forEach(function(el){el.addEventListener("input",renderMeta);el.addEventListener("change",renderMeta);});
  wireOutput("#meta-output","#meta-copy","#meta-download","meta-tags.html");
  renderMeta();
}

/* ---------- Iframe generator ---------- */
if($("#iframe-tool")){
  var iout=$("#iframe-output"),wrap=$("#iframe-preview"),err=$("#iframe-error");
  function renderIframe(){
    var sb=$$("[data-sandbox-token]:checked").map(function(c){return c.getAttribute("data-sandbox-token");});
    var html=buildIframe({src:val("if-src"),title:val("if-title"),width:val("if-width"),height:val("if-height"),
      responsive:checked("if-responsive"),border:checked("if-border"),borderWidth:val("if-border-width"),borderColor:val("if-border-color"),
      fullscreen:checked("if-fullscreen"),scrolling:val("if-scrolling"),useSandbox:checked("if-sandbox"),sandbox:sb,lazy:checked("if-lazy")});
    if(!html){err.textContent="Enter a valid website URL, e.g. https://example.com";err.hidden=false;iout.value="";wrap.innerHTML="";return;}
    err.hidden=true;iout.value=html;
    /* preview uses the same generated markup; sandbox attribute applies if enabled */
    wrap.innerHTML=html;
  }
  $$("#iframe-tool input,#iframe-tool select").forEach(function(el){el.addEventListener("input",renderIframe);el.addEventListener("change",renderIframe);});
  wireOutput("#iframe-output","#iframe-copy","#iframe-download","iframe-embed.html");
  renderIframe();
}
})();
