#!/bin/sh
set -eu
OUT="AI23N-MONTREAL-HTML-EXEC.html"
cat > "$OUT" <<'HTML'
<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>AI23N MONTRÉAL — BUILD HTML EXEC</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#070b12;color:#e8eef7;font-family:system-ui,Arial,sans-serif}
.wrap{max-width:720px;margin:0 auto;padding:18px}
.card{background:#0d1524;border:1px solid #1e2d4a;border-radius:14px;padding:16px;margin:12px 0}
h1{font-size:22px;margin:6px 0}h2{font-size:16px;margin:0 0 10px}
label{display:block;font-size:13px;margin:10px 0 4px}input,select{width:100%;padding:11px;border-radius:10px;border:1px solid #2a3d63;background:#070b12;color:#fff;font-size:15px}
button{width:100%;padding:12px;border:0;border-radius:10px;background:#00e676;color:#04120a;font-weight:800;font-size:15px;margin-top:14px}
.badge{display:inline-block;background:#00e67622;border:1px solid #00e676;color:#00e676;padding:4px 10px;border-radius:99px;font-size:12px;font-weight:700}
.mono{font-family:monospace;font-size:12px;white-space:pre-wrap;word-break:break-all;background:#05080f;padding:10px;border-radius:10px;border:1px solid #1e2d4a}
small{color:#8fa3c0}
</style></head>
<body><div class="wrap">
<div class="card"><span class="badge">AI23N • MONTRÉAL • 100% LOCAL • 0 API • 0 CLOUD</span>
<h1>NETSECUREPRO IA — AI23N MONTRÉAL</h1>
<small>Montréal, QC — CAD $. Aucune dépendance externe. Aucun CDN. Fonctionne en mode avion.</small></div>
<div class="card"><h2>1 — Générateur local</h2>
<label>Nom du projet</label><input id="title" value="Fatora Cloud — Montréal">
<label>Montant CAD $</label><input id="amount" type="number" value="79">
<label>Catégorie</label><select id="cat"><option>Tech & SaaS</option><option>Services</option><option>Restauration</option><option>Commerce</option><option>Éducation</option></select>
<button onclick="build()">GÉNÉRER HTML EXEC</button>
<div id="out" class="mono" style="margin-top:12px">En attente…</div>
<button onclick="download()">TÉLÉCHARGER LE HTML GÉNÉRÉ</button></div>
<div class="card"><h2>2 — Lead réel Montréal (disque local)</h2>
<label>Nom complet</label><input id="name" value="TEST REEL MTL">
<label>Téléphone Montréal</label><input id="phone" value="5146867825">
<label>Code postal</label><input id="postal" value="H2X 1Y5">
<button onclick="sendLead()">ENVOYER LEAD → /api/lead OU FICHIER LOCAL</button>
<div id="leadOut" class="mono" style="margin-top:12px">En attente…</div></div>
<div class="card"><small>Règle zero-trust : aucun numéro de carte, aucune expiration, aucun CVV n'est jamais envoyé ni enregistré. Seul le lead part.</small></div>
</div>
<script>
var generated="";
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}
function build(){
  var t=document.getElementById("title").value||"Projet";
  var a=document.getElementById("amount").value||"0";
  var c=document.getElementById("cat").value;
  generated="<!DOCTYPE html><html><head><meta charset='utf-8'><title>"+esc(t)+"</title><style>body{font-family:system-ui;background:#070b12;color:#fff;padding:20px}button{padding:12px;border:0;border-radius:10px;background:#00e676;font-weight:800}</style></head><body><h1>"+esc(t)+"</h1><p>"+esc(c)+" — "+esc(a)+" $ CAD — Montréal, QC</p><p>AI23N MONTRÉAL — 100% LOCAL</p><button onclick=\"alert('Commande locale Montréal')\">Commander</button></body></html>";
  document.getElementById("out").textContent="OK — "+generated.length+" octets\nTitre: "+t+"\nMontant: "+a+" $ CAD\nCatégorie: "+c+"\nVille: Montréal, QC";
}
function download(){
  if(!generated){build()}
  var b=new Blob([generated],{type:"text/html"});
  var u=URL.createObjectURL(b);var a=document.createElement("a");a.href=u;a.download="AI23N-MONTREAL-GENERATED.html";a.click();setTimeout(function(){URL.revokeObjectURL(u)},1000);
}
async function sendLead(){
  var p=document.getElementById("phone").value.replace(/\D/g,"");
  if(p.length===10){p="+1 "+p.slice(0,3)+" "+p.slice(3,6)+" "+p.slice(6)}
  var lead={name:document.getElementById("name").value,phone:p,postal:document.getElementById("postal").value,message:document.getElementById("title").value+" - "+(document.getElementById("amount").value||0)+" $ CAD - Montréal",city:"Montréal, QC",createdAt:new Date().toISOString(),source:"AI23N-MONTREAL-ZERO-DEP"};
  try{
    var r=await fetch("http://127.0.0.1:8081/api/lead",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(lead)});
    var j=await r.text();
    document.getElementById("leadOut").textContent="ENVOYÉ SERVEUR LOCAL 8081\n"+j;
    return;
  }catch(e){
    var b=new Blob([JSON.stringify([lead],null,2)],{type:"application/json"});
    var u=URL.createObjectURL(b);var a=document.createElement("a");a.href=u;a.download="leads-montreal.json";a.click();setTimeout(function(){URL.revokeObjectURL(u)},1000);
    document.getElementById("leadOut").textContent="PAS DE SERVEUR — FICHIER leads-montreal.json TÉLÉCHARGÉ\n"+JSON.stringify(lead,null,2);
  }
}
build();
</script></body></html>
HTML
echo "OK: $OUT"
ls -l "$OUT"
grep -c "http://\|https://\|cdn\|unpkg\|jsdelivr" "$OUT" || echo "0 LIEN EXTERNE — OK"
