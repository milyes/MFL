#!/data/data/com.termux/files/usr/bin/bash
# AI22 BUILD — 0 dependance — 0 API — 0 cloud — 100% local
set -eu
cd ~/MFL
mkdir -p prompt
cat > prompt/__BINMON6.HTML <<'HTML'
<!doctype html><meta charset="utf-8"><title>AI23N MONTRÉAL HTML5 EXEC</title>
<h1>AI23N • MONTRÉAL • HTML5 • 100% LOCAL • 0 API</h1>
<p>Source : prompt/__BINMON6.HTML — Montréal, QC — CAD $ — 0 CDN. 0 cloud.</p>
<h2>BLOC 1 — Générateur local</h2>
<p>Projet <input id="p" value="Fatora Cloud — Montréal"> Montant CAD $ <input id="m" value="79"> Catégorie <input id="c" value="Tech & SaaS"></p>
<button onclick="document.getElementById('o').textContent=document.getElementById('p').value+' — '+document.getElementById('m').value+' $ CAD — '+document.getElementById('c').value">GÉNÉRER</button>
<p id="o">En attente…</p>
<h2>BLOC 2 — Lead réel Montréal</h2>
<p>Nom <input id="n" value="TEST REEL MTL"> Téléphone <input id="t" value="+1 514 686 7825"> Postal <input id="z" value="H2X 1Y5"></p>
<button onclick="var l={name:document.getElementById('n').value,phone:document.getElementById('t').value,postal:document.getElementById('z').value,message:document.getElementById('o').textContent,city:'Montréal, QC',source:'AI23N-MONTREAL-HTML5-ZERO-DEP'};var b=new Blob([JSON.stringify(l,null,2)],{type:'application/json'});var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='leads-montreal.json';a.click();document.getElementById('s').textContent='Lead réel (disque local) — '+l.name">ENVOYER LEAD</button>
<p id="s">En attente…</p>
<p>Zero-trust : jamais de carte, jamais de CVV, jamais d'expiration. Seul name/phone/message part.</p>
<p>RÈGLE D'OR : NOUS NE STOCKONS RIEN. VOUS STOCKEZ VOTRE COPIE.</p>
HTML
python3 build_bin.py prompt/__BINMON6.HTML prompt/AI23N-EXEC.pkg
python3 -c "import struct; d=open('prompt/AI23N-EXEC.pkg','rb').read(); n=int.from_bytes(d[8:12],'big'); open('prompt/BIN.html','wb').write(d[12+27:12+27+n]); print('BIN OK:', n)"
ls -lh prompt/__BINMON6.HTML prompt/AI23N-EXEC.pkg prompt/BIN.html
echo "BUILD OK — AI22 1LINE BIN"
