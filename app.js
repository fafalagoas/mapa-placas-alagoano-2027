{

const C=window.FAF_CONFIG,sb=supabase.createClient(C.SUPABASE_URL,C.SUPABASE_ANON_KEY),WA=C.WHATSAPP,ADMIN_PAGE=document.body.dataset.admin==='1';
const logoUrl=p=>`${C.SUPABASE_URL}/storage/v1/object/public/${C.BUCKET}/${encodeURI(p)}`;
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// Spots, in the PDF's layout (x,y,w,h in map units)
const S=[];
for(let n=1;n<=12;n++){const y=418+(12-n)*30.45;S.push({id:'p'+n,num:n,kind:'Placa de campo',x:157,y,w:186,h:27,lx:157,lw:144,fixed:n<=3})}
for(let n=27;n<=38;n++){const y=418+(n-27)*30.45;S.push({id:'p'+n,num:n,kind:'Placa de campo',x:949,y,w:188,h:27,lx:991,lw:146,fixed:n>=36,right:1})}
[377,408,439,470,501,532,563].forEach((x,i)=>S.push({id:'p'+(13+i),num:13+i,kind:'Placa atrás do gol',x,y:201,w:27,h:186,v:1}));
[668,699,730,761,792,823,854].forEach((x,i)=>S.push({id:'p'+(20+i),num:20+i,kind:'Placa atrás do gol',x,y:201,w:27,h:186,v:1}));
S.push({id:'central',kind:'Placa central',name:'Placa central',x:602,y:201,w:55,h:186,v:1,fixed:1,camp:1});
S.push({id:'diag-e',kind:'Placa diagonal',name:'Diagonal esquerda',x:280,y:352,w:85,h:34,rot:35});
S.push({id:'diag-d',kind:'Placa diagonal',name:'Diagonal direita',x:897,y:352,w:85,h:34,rot:-35});
S.push({id:'prisma-1',kind:'Prisma',name:'Prisma 1',x:358,y:508,w:46,h:26});
S.push({id:'prisma-2',kind:'Prisma',name:'Prisma 2',x:358,y:668,w:46,h:26});
S.push({id:'prisma-3',kind:'Prisma',name:'Prisma 3',x:885,y:508,w:46,h:26});
S.push({id:'prisma-4',kind:'Prisma',name:'Prisma 4',x:885,y:668,w:46,h:26});
S.push({id:'circulo',kind:'Círculo central',name:'Círculo central',cx:643,cy:598,r:56});
S.push({id:'faixa',kind:'Faixa no gramado',name:'Faixa no gramado',x:568,y:712,w:150,h:24});
const byId=Object.fromEntries(S.map(s=>[s.id,s]));
const title=s=>s.name||('Placa '+s.num);

let lastK='',marcas={},placas={},pedidos={},sel=null,admin=false,canWrite=true,live=false;

const state=s=>s.camp?'camp':s.fixed?'home':placas[s.id]?.status==='confirmada'?'ok':placas[s.id]?'res':pedidos[s.id]?'req':'free';
const LBL={free:'Livre',req:'Solicitada',res:'Reservada',ok:'Confirmada',home:'Clube mandante',camp:'Alagoano 2027'};
const FILL={free:'var(--free)',req:'var(--req)',res:'var(--card)',ok:'#FFFFFF',home:'var(--home)'};

function label(s){
  const st=state(s);
  if(st==='home')return 'CLUBE MANDANTE';
  if(!live)return '';
  return placas[s.id]?.marca||pedidos[s.id]?.marca||'';
}

function shape(s){
  if(s.camp){const cx=s.x+s.w/2,cy=s.y+s.h/2;return `<rect class="box" x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="3" fill="#031b26"/><image href="alagoano-2027-branco.png" x="${cx-s.h/2+12}" y="${cy-s.w/2+6}" width="${s.h-24}" height="${s.w-12}" preserveAspectRatio="xMidYMid meet" transform="rotate(-90 ${cx} ${cy})"/>`}
  const st=live||s.fixed?state(s):'free',p=placas[s.id],logo=live&&p?.logo_path&&!s.fixed?logoUrl(p.logo_path):'';
  const dash=st==='res'?' stroke-dasharray="7 5" stroke="var(--res)" stroke-width="3"':st==='ok'?' stroke="var(--ok)" stroke-width="3"':' stroke="var(--line)" stroke-width="1"';
  const txtCol=st==='home'?'#fff':st==='ok'?'#031B28':st==='req'?'#031B28':st==='res'?'var(--ink)':'var(--freeInk)';
  const L=esc(label(s));
  let g='';
  if(s.r){
    g+=`<circle class="box" cx="${s.cx}" cy="${s.cy}" r="${s.r}" fill="${FILL[st]}" fill-opacity="${st==='free'?.85:1}"${dash}/>`;
    g+=logo?`<image href="${logo}" x="${s.cx-40}" y="${s.cy-30}" width="80" height="60" preserveAspectRatio="xMidYMid meet"/>`:`<text x="${s.cx}" y="${s.cy-4}" text-anchor="middle" font-size="15" fill="${txtCol}">${L||'CÍRCULO'}</text><text x="${s.cx}" y="${s.cy+14}" text-anchor="middle" font-size="15" fill="${txtCol}">${L?'':'CENTRAL'}</text>`;
    return g;
  }
  const tr=s.rot?` transform="rotate(${s.rot} ${s.x+s.w/2} ${s.y+s.h/2})"`:'';
  if(s.num&&!s.v){ // side boards: name box + number box
    const nx=s.right?s.x:s.x+s.lw+4,lx=s.right?s.x+42:s.x;
    g+=`<rect class="box" x="${lx}" y="${s.y}" width="${s.lw}" height="${s.h}" rx="3" fill="${FILL[st]}"${dash}/>`;
    g+=`<rect x="${nx}" y="${s.y}" width="38" height="${s.h}" rx="3" fill="${st==='home'?'var(--home)':'var(--card)'}" stroke="var(--ink)" stroke-width="1.2"/>`;
    g+=`<text x="${nx+19}" y="${s.y+19}" text-anchor="middle" font-size="17" fill="${st==='home'?'#fff':'var(--ink)'}">${s.num}</text>`;
    g+=logo?`<image href="${logo}" x="${lx+4}" y="${s.y+2}" width="${s.lw-8}" height="${s.h-4}" preserveAspectRatio="xMidYMid meet"/>`:`<text x="${lx+s.lw/2}" y="${s.y+18.5}" text-anchor="middle" font-size="${L.length>16?12:14}" fill="${txtCol}">${L}</text>`;
    return g;
  }
  if(s.v){ // vertical boards behind the goal
    g+=`<rect class="box" x="${s.x}" y="${s.y}" width="${s.w}" height="${s.num?145:186}" rx="3" fill="${FILL[st]}"${dash}/>`;
    if(s.num)g+=`<rect x="${s.x}" y="${s.y+149}" width="${s.w}" height="37" rx="3" fill="var(--card)" stroke="var(--ink)" stroke-width="1.2"/><text x="${s.x+s.w/2}" y="${s.y+174}" text-anchor="middle" font-size="16" fill="var(--ink)">${s.num}</text>`;
    const h=s.num?145:186,cx=s.x+s.w/2,cy=s.y+h/2;
    g+=logo?`<image href="${logo}" x="${cx-h/2+6}" y="${cy-s.w/2+3}" width="${h-12}" height="${s.w-6}" preserveAspectRatio="xMidYMid meet" transform="rotate(-90 ${cx} ${cy})"/>`
      :`<text x="${cx}" y="${cy+5}" text-anchor="middle" font-size="${s.num?13:16}" fill="${txtCol}" transform="rotate(-90 ${cx} ${cy})">${L||(s.num?'':'PLACA CENTRAL')}</text>`;
    return g;
  }
  g+=`<g${tr}><rect class="box" x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="3" fill="${FILL[st]}"${dash}/>`;
  g+=logo?`<image href="${logo}" x="${s.x+2}" y="${s.y+2}" width="${s.w-4}" height="${s.h-4}" preserveAspectRatio="xMidYMid meet"/>`:`<text x="${s.x+s.w/2}" y="${s.y+s.h/2+5}" text-anchor="middle" font-size="${s.kind==='Prisma'?10:12}" fill="${txtCol}">${L||(s.kind==='Prisma'?'PRISMA':s.kind==='Faixa no gramado'?'FAIXA':'DIAGONAL')}</text></g>`;
  return g;
}

function draw(){
  const pitch=`<rect x="353" y="414" width="580" height="369" rx="14" fill="var(--pitch)"/>
  <g fill="none" stroke="#fff" stroke-width="3" opacity=".9"><rect x="366" y="428" width="554" height="341"/><line x1="643" y1="428" x2="643" y2="769"/><rect x="366" y="503" width="134" height="190"/><rect x="380" y="540" width="40" height="116"/><path d="M500 548 a62 62 0 0 1 0 100"/><rect x="786" y="503" width="134" height="190"/><rect x="866" y="540" width="40" height="116"/><path d="M786 548 a62 62 0 0 0 0 100"/></g>
  <circle cx="432" cy="598" r="5" fill="#fff"/><circle cx="854" cy="598" r="5" fill="#fff"/>
  <line x1="278" y1="800" x2="610" y2="806" stroke="var(--ink)" stroke-width="3"/><line x1="676" y1="806" x2="1006" y2="800" stroke="var(--ink)" stroke-width="3"/>
  <g transform="translate(626 782)" fill="none" stroke="var(--ink)" stroke-width="3"><rect x="0" y="6" width="34" height="24" rx="5"/><circle cx="17" cy="18" r="7"/><path d="M10 6 l3-5 h8 l3 5"/></g>
  <text x="643" y="834" text-anchor="middle" font-size="12" fill="var(--muted)">CÂMERA PRINCIPAL</text>`;
  $('map').innerHTML=pitch+S.map(s=>`<g class="sp${s.fixed?' fixed':''}${sel===s.id?' sel':''}" data-id="${s.id}" ${s.fixed?'':'tabindex="0" role="button"'} aria-label="${esc(title(s)+', '+LBL[live||s.fixed?state(s):'free'])}">${shape(s)}</g>`).join('');
  counts();
}

function counts(){
  const c={free:0,req:0,res:0,ok:0};
  S.forEach(s=>{const st=state(s);if(st in c)c[st]++});
  $('counts').innerHTML=live?['free','req','res','ok'].map(k=>`<span><b>${c[k]}</b>${LBL[k].toLowerCase()}${c[k]===1?'':'s'}</span>`).join(''):'';
}

function pill(st){return `<span class="pill" style="background:${st==='res'?'transparent':FILL[st]};${st==='res'?'border:2px dashed var(--res)':st==='ok'?'border:2px solid var(--ok)':''};color:${st==='free'?'var(--freeInk)':st==='res'?'var(--ink)':st==='home'?'#fff':'#031B28'}">${LBL[st]}</span>`}

function panel(){
  const P=$('panel');
  if(!sel&&admin){P.innerHTML=`<h2>Painel</h2><p class="kind">Arraste uma marca de um lugar para outro, ou da lista de patrocinadores para um lugar livre. Soltar sobre outra marca troca as duas de lugar.</p><p class="note">Toque num lugar para editar marca, status e logo.</p>`;return}
  if(!sel){P.innerHTML=`<h2>Escolha um lugar</h2><p class="kind">Toque numa placa, prisma ou espaço do mapa para ver se está livre e pedir para a sua marca.</p><p class="note">Placas 1 a 3 e 36 a 38 são do clube mandante.</p>`;return}
  const s=byId[sel],st=state(s),p=placas[s.id],r=pedidos[s.id];
  let h=`<h2>${esc(title(s))}</h2><p class="kind">${esc(s.kind)}</p>${live?pill(st):''}`;
  if(p?.marca)h+=`<p style="margin:12px 0 0"><b>${esc(p.marca)}</b></p>`;
  if(p?.logo_path)h+=`<img class="logo" src="${esc(logoUrl(p.logo_path))}" alt="Logo ${esc(p.marca)}">`;
  if(!p&&r?.marca)h+=`<p style="margin:12px 0 0">Pedido de <b>${esc(r.marca)}</b>${r.contato?' · '+esc(r.contato):''}</p>`;
  if(!live){h+=`<p class="note" style="margin-top:12px">Carregando a ocupação…</p>`;}
  if(admin&&live){
    h+=`<form id="af"><label for="f-marca">Marca</label><input id="f-marca" list="marcas-dl" value="${esc(p?.marca||r?.marca||'')}" autocomplete="off">
      <label for="f-status">Status</label><select id="f-status"><option value="livre">Livre</option><option value="reservada"${p?.status==='reservada'||(!p&&r)?' selected':''}>Reservada</option><option value="confirmada"${p?.status==='confirmada'?' selected':''}>Confirmada</option></select>
      ${admin?`<label for="f-logo">Logo (PNG, JPG ou SVG)</label><input id="f-logo" type="file" accept="image/*">`:''}
      <button class="btn" type="submit">Salvar</button></form>`;
    if(r)h+=`<button class="btn alt" id="b-drop" type="button">Recusar pedido</button>`;
  }else if(live&&st==='free'){
    h+=`<form id="rf"><label for="r-marca">Nome da sua marca</label><input id="r-marca" autocomplete="organization" required>
      <label for="r-contato">Contato (telefone ou e-mail)</label><input id="r-contato" autocomplete="tel">
      ${canWrite!==false?`<button class="btn" type="submit">Pedir este lugar</button>`:''}</form>`;
  }
  if(!admin&&(st==='free'||!live)){
    const msg=`Olá! Tenho interesse na ${title(s)} (${s.kind}) do mapa de placas do Alagoano 2027.`;
    h+=`<a class="btn wa" id="wa" href="https://wa.me/${WA}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Pedir pelo WhatsApp da FAF</a><p class="note">Comercial FAF · (82) 99994-3164</p>`;
  }
  P.innerHTML=h;lastK=JSON.stringify([placas[sel],pedidos[sel],live,admin]);
  $('af')?.addEventListener('submit',saveAdmin);
  $('b-drop')?.addEventListener('click',()=>dropReq(s.id));
  $('rf')?.addEventListener('submit',sendReq);
  const rm=$('r-marca');if(rm){rm.addEventListener('input',()=>{const a=$('wa');if(a)a.href=`https://wa.me/${WA}?text=${encodeURIComponent(`Olá! A marca ${rm.value} tem interesse na ${title(s)} (${s.kind}) do mapa de placas do Alagoano 2027.`)}`})}
}

function mkList(){
  const L=Object.entries(marcas).sort((a,b)=>a[1].nome.localeCompare(b[1].nome));
  const where=n=>S.filter(s=>placas[s.id]?.marca?.trim().toLowerCase()===n.trim().toLowerCase()).map(title);
  $('mklist').innerHTML=L.length?L.map(([id,m])=>{const w=where(m.nome);return `<div class="mk"${admin?` data-nome="${esc(m.nome)}"`:''}><b>${esc(m.nome)}</b><span${w.length?'':' class="w"'}>${w.length?esc(w.join(', ')):'Aguardando escolha'}</span>${admin?`<button class="x" data-del="${esc(id)}" aria-label="Remover ${esc(m.nome)}">×</button>`:''}</div>`}).join(''):'<p class="note" style="text-align:center">Nenhuma marca confirmada ainda.</p>';
  $('marcas-dl').innerHTML=L.map(([,m])=>`<option value="${esc(m.nome)}">`).join('');
  $('mkf').hidden=!admin;
}
function reqList(){
  const box=$('reqs');
  const ids=Object.keys(pedidos).filter(id=>!placas[id]&&byId[id]);
  box.hidden=!(admin&&live&&ids.length);
  $('reqlist').innerHTML=ids.map(id=>`<div class="req"><b>${esc(title(byId[id]))} · ${esc(pedidos[id].marca)}</b><span class="note">${esc(pedidos[id].contato||'')}</span><div class="row"><button class="btn" data-ok="${id}">Reservar</button><button class="btn alt" data-no="${id}">Recusar</button></div></div>`).join('');
}

function msg(t){$('status').textContent=t||''}

async function saveAdmin(e){
  e.preventDefault();
  const s=byId[sel],marca=$('f-marca').value.trim(),status=$('f-status').value,f=$('f-logo')?.files?.[0];
  const btn=e.target.querySelector('button');btn.disabled=true;
  try{
    if(status==='livre'||!marca){ok(await sb.from('placas').delete().eq('spot',s.id))}
    else{
      let logo_path=placas[s.id]?.logo_path||null;
      if(f){logo_path=`${s.id}-${Date.now()}.${(f.name.split('.').pop()||'png').toLowerCase()}`;ok(await sb.storage.from(C.BUCKET).upload(logo_path,f,{contentType:f.type,upsert:true}))}
      ok(await sb.from('placas').upsert({spot:s.id,marca,status,logo_path,contato:placas[s.id]?.contato||pedidos[s.id]?.contato||null,updated_at:new Date().toISOString()}));
    }
    if(pedidos[s.id])ok(await sb.from('pedidos').delete().eq('spot',s.id));
    msg('');await load();
  }catch(err){msg('Não foi possível salvar: '+(err?.message||err))}
  btn.disabled=false;
}
async function dropReq(id){try{ok(await sb.from('pedidos').delete().eq('spot',id));await load()}catch(err){msg('Não foi possível recusar: '+(err?.message||err))}}
async function approve(id){const r=pedidos[id];try{ok(await sb.from('placas').upsert({spot:id,marca:r.marca,status:'reservada',contato:r.contato||null,updated_at:new Date().toISOString()}));ok(await sb.from('pedidos').delete().eq('spot',id));await load()}catch(err){msg('Não foi possível reservar: '+(err?.message||err))}}
async function sendReq(e){
  e.preventDefault();
  const s=byId[sel],marca=$('r-marca').value.trim(),contato=$('r-contato').value.trim();
  if(!marca)return;
  const btn=e.target.querySelector('button');if(btn)btn.disabled=true;
  try{
    const {error}=await sb.from('pedidos').insert({spot:s.id,marca,contato:contato||null});
    if(error&&(error.code==='23505'||/OCUPADO/.test(error.message)))msg('Esse lugar acabou de ser pedido por outra marca. Escolha outro.');
    else if(error)throw error;
    else{pedidos[s.id]={marca};msg('Pedido enviado. A FAF vai confirmar com você.');refresh()}
    await load();
  }catch(err){msg('Por aqui não deu para enviar o pedido. Use o botão do WhatsApp.')}
  if(btn)btn.disabled=false;
}

function select(id){if(!byId[id]||byId[id].fixed)return;sel=id;draw();panel();if(innerWidth<900)$('panel').scrollIntoView({behavior:'smooth',block:'start'})}
$('map').addEventListener('click',e=>{if(dragged){dragged=false;return}const g=e.target.closest('.sp');if(g)select(g.dataset.id)});
// Arrastar (só no painel): de um lugar para outro, ou da lista de marcas para um lugar livre.
let drag=null,dragged=false,over=null;
const ghost=document.createElement('div');ghost.className='ghost';ghost.hidden=true;document.body.append(ghost);
const spotAt=e=>{const g=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('.sp');return g&&!byId[g.dataset.id]?.fixed?g.dataset.id:null};
const hl=id=>{if(over===id)return;document.querySelector('.sp.over')?.classList.remove('over');over=id;if(id)document.querySelector(`.sp[data-id="${id}"]`)?.classList.add('over')};
$('map').addEventListener('pointerdown',e=>{const g=e.target.closest('.sp');if(!admin||!g||!placas[g.dataset.id])return;drag={from:g.dataset.id,marca:placas[g.dataset.id].marca,x:e.clientX,y:e.clientY,moved:false}});
$('mklist').addEventListener('pointerdown',e=>{const r=e.target.closest('.mk[data-nome]');if(!admin||!r||e.target.closest('[data-del]'))return;drag={marca:r.dataset.nome,x:e.clientX,y:e.clientY,moved:false}});
addEventListener('pointermove',e=>{if(!drag)return;if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;drag.moved=true;e.preventDefault();ghost.textContent=drag.marca;ghost.hidden=false;ghost.style.transform=`translate(${e.clientX+14}px,${e.clientY+14}px)`;hl(spotAt(e))},{passive:false});
addEventListener('pointerup',e=>{if(!drag)return;const d=drag;drag=null;ghost.hidden=true;hl(null);if(!d.moved)return;dragged=true;setTimeout(()=>dragged=false,0);const t=spotAt(e);if(t&&t!==d.from)dropOn(d,t)});
addEventListener('pointercancel',()=>{drag=null;ghost.hidden=true;hl(null)});
async function dropOn(d,t){
  const row=(spot,p)=>({spot,marca:p.marca,status:p.status||'reservada',logo_path:p.logo_path||null,contato:p.contato||null,updated_at:new Date().toISOString()});
  const src=d.from?placas[d.from]:null,dst=placas[t];
  try{
    if(src&&dst)ok(await sb.from('placas').upsert([row(t,src),row(d.from,dst)]));
    else if(src){ok(await sb.from('placas').upsert(row(t,src)));ok(await sb.from('placas').delete().eq('spot',d.from))}
    else if(dst){msg(`${title(byId[t])} já é de ${dst.marca}. Arraste essa marca para outro lugar primeiro.`);return}
    else{const same=Object.values(placas).find(p=>p.marca.trim().toLowerCase()===d.marca.trim().toLowerCase());ok(await sb.from('placas').upsert(row(t,{marca:d.marca,status:same?.status,logo_path:same?.logo_path,contato:same?.contato})))}
    if(pedidos[t])ok(await sb.from('pedidos').delete().eq('spot',t));
    msg('');await load();
  }catch(err){msg('Não foi possível mover: '+(err?.message||err))}
}
$('map').addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList?.contains('sp')){e.preventDefault();select(e.target.dataset.id)}});
$('mklist').addEventListener('click',async e=>{const b=e.target.closest('[data-del]');if(!b)return;try{ok(await sb.from('marcas').delete().eq('id',b.dataset.del));await load()}catch(err){msg('Não foi possível remover: '+(err?.message||err))}});
$('mkf').addEventListener('submit',async e=>{e.preventDefault();const n=$('mk-nome').value.trim();if(!n)return;try{ok(await sb.from('marcas').insert({nome:n}));$('mk-nome').value='';await load()}catch(err){msg('Não foi possível adicionar: '+(err?.message||err))}});
$('reqlist').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.ok)approve(b.dataset.ok);if(b.dataset.no)dropReq(b.dataset.no)});

const ok=r=>{if(r?.error)throw r.error;return r};
function refresh(){mkList();const f=document.activeElement?.closest?.('.sp')?.dataset.id;draw();reqList();if(f)document.querySelector(`.sp[data-id="${f}"]`)?.focus();const k=JSON.stringify([placas[sel],pedidos[sel],live,admin]);if(k!==lastK&&!$('panel').contains(document.activeElement))panel()}
let loadErr=false;
async function load(){
  const [p,r,m]=await Promise.all(admin
    ?[sb.from('placas').select('*'),sb.from('pedidos').select('*'),sb.from('marcas').select('id,nome')]
    :[sb.from('placas').select('spot,marca,status,logo_path'),sb.rpc('pedidos_publicos'),sb.from('marcas').select('id,nome')]);
  if(p.error||r.error||m.error){loadErr=true;msg('Não foi possível carregar a ocupação agora. Tente de novo mais tarde.');return}
  placas=Object.fromEntries(p.data.map(x=>[x.spot,x]));pedidos=Object.fromEntries(r.data.map(x=>[x.spot,x]));marcas=Object.fromEntries(m.data.map(x=>[x.id,x]));
  live=true;if(loadErr){loadErr=false;msg('')}refresh();
}
draw();panel();
if(ADMIN_PAGE){
  let ch=null;
  $('lf').addEventListener('submit',async e=>{e.preventDefault();$('lmsg').textContent='';const {error}=await sb.auth.signInWithPassword({email:$('em').value,password:$('pw').value});if(error)$('lmsg').textContent='E-mail ou senha incorretos.'});
  $('out').addEventListener('click',()=>sb.auth.signOut());
  sb.auth.onAuthStateChange((_e,s)=>{admin=!!s;$('login').hidden=admin;$('app').hidden=!admin;$('out').hidden=!admin;
    if(admin&&!ch){ch=sb.channel('mapa').on('postgres_changes',{event:'*',schema:'public'},()=>load()).subscribe();load()}
    if(!admin&&ch){sb.removeChannel(ch);ch=null}});
}else{load();setInterval(load,30000)}
}
