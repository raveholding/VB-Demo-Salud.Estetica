/* ===== V27.45 · Estética Vincular Business en Spa y Consultorio (capa de presentación sobre el motor de turnos) =====
   · Barra lateral en 9 secciones claras con íconos de color: Resumen · Agenda y turnos · Ventas y caja · Clientes (Pacientes) ·
     Servicios y stock · Finanzas · Equipo · Turnero y web · Sistema. Sin duplicados.
   · «¿Qué querés hacer?» arriba del Resumen con botones grandes (Vender, Nuevo turno, Hoy, Agenda, Caja, Fichas, Club, Finanzas).
   · Finanzas habilitado (módulo de Almacén RAVE V27.45) con datos de ejemplo del local: cuentas, compromisos y movimientos.
   · Cajas cerradas: un corte Z sellado por día y por sucursal con los datos de ejemplo.
   · Si hoy el local está cerrado (domingo), la agenda abre en el próximo día hábil.
   Sólo presentación y datos de ejemplo: no cambia permisos ni cómo se cobra. */
const VBN_CSS=`.f2-day{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:.5rem}.f2-q{position:fixed;right:1rem;bottom:1rem;z-index:30;border-radius:999px;min-height:52px;padding:0 1.1rem;box-shadow:0 6px 18px rgba(0,0,0,.25)}
@media print{.f2-q{display:none}}
:root{--fin-in:#2e9e5b;--fin-out:#d9604c}html[data-theme=dark]{--fin-in:#4cc27f;--fin-out:#ff8a73}
.fin-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:.7rem;margin-bottom:1rem}
.fin-k{gap:.2rem}.fin-k span{font-size:.85rem;color:var(--mut);font-weight:600}.fin-k b{font-size:1.45rem;font-variant-numeric:tabular-nums}.fin-k small{color:var(--mut);font-size:.8rem}.fin-k.neg b{color:var(--red)}
.fin-chart{width:100%;height:auto;max-height:300px;display:block}.fin-leg{display:flex;flex-wrap:wrap;gap:.35rem .9rem;align-items:center}
.fin-sw{display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:middle;margin-right:.25rem}.fin-sw.ln{height:3px;background:var(--ink)}
.fin-a{margin:.3rem 0;padding:.45rem .7rem;border-radius:8px}.fin-a.red{background:var(--redbg);color:var(--red);font-weight:600}.fin-a.amb{background:var(--warnbg)}.fin-a.ok{background:var(--okbg);color:var(--ok);font-weight:600}
tr.fin-neg td{color:var(--red)}tr.fin-pend td{opacity:.75}
.fin-ans{white-space:pre-wrap;font:inherit;margin:.6rem 0 0;min-height:1.2em}
.fin-bk{margin-bottom:.4rem}
tr.ac-first td{border-top:2px solid var(--line)}tr.ac-tit td{font-weight:700;background:var(--bg2,transparent)}tr.ac-tot td{border-top:2px solid var(--ink)}

#qa-box{margin:0 0 1rem}
#qa-box h2{font-size:1.05rem;margin:0 0 .6rem}
#qa-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(148px,1fr));gap:.7rem}
#qa-grid button{display:flex;align-items:center;gap:.7rem;min-height:72px;padding:.8rem 1rem;border-radius:18px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:700 1.05rem/1.2 inherit;text-align:left;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.06);transition:transform .08s,border-color .15s}
#qa-grid button:hover,#qa-grid button:focus-visible{border-color:var(--gold)}
#qa-grid button:active{transform:scale(.97)}
#qa-grid button .qi{font-size:1.85rem;line-height:1;flex:none}
#qa-grid button small{display:block;font-weight:500;font-size:.78rem;color:var(--mut);margin-top:.15rem}
#qa-grid button.pri{background:linear-gradient(135deg,var(--gold),color-mix(in srgb,var(--gold) 65%,#fff));color:#fff;border-color:transparent;box-shadow:0 10px 24px color-mix(in srgb,var(--gold) 35%,transparent)}
#qa-grid button.pri small{color:rgba(255,255,255,.9)}
#qa-grid button.warn{border-color:#d9a441}
#side a[data-ux] .qs-e{display:inline-grid;place-items:center;flex:none;width:1.7rem;font-size:1.15rem;line-height:1}
#side a.ux-pos-btn .qs-e{font-size:1.25rem}
#side .ux-sec{letter-spacing:.3px}
#top .bcr-top select{max-width:180px;text-overflow:ellipsis}
@media(min-width:901px) and (max-width:2100px){#top #devtag{display:none}#top .ux-search{max-width:220px}}
@media(max-width:600px){#qa-grid{grid-template-columns:repeat(2,minmax(0,1fr))}#qa-grid button{min-width:0;padding:.7rem .6rem;gap:.5rem;font-size:1rem}#qa-grid button>span:last-child{min-width:0;overflow-wrap:anywhere}#qa-grid button.pri{grid-column:1/-1;min-height:80px;font-size:1.2rem}}
@media(max-width:900px){#vb-tab button{min-height:56px}#view{padding-bottom:6.5rem!important}#top a[href="#menu"]{display:none!important}#top{overflow-x:auto;scrollbar-width:none}#top::-webkit-scrollbar{display:none}}`;
{const st=document.createElement('style');st.id='vbn-css';st.textContent=VBN_CSS;document.head.appendChild(st);}
const VBN_MED=!!window.VB_MED;
const VBN_SEC=['Resumen','Agenda y turnos','Ventas y caja','Clientes','Servicios y stock','Finanzas','Equipo','Menú y web','Sistema','Otros'];
const VBN_OF={inicio:'Resumen',centro:'Resumen',mddash:'Resumen',
 bchoy:'Agenda y turnos',bcagenda:'Agenda y turnos',bcdia:'Agenda y turnos',mdsala:'Agenda y turnos',bccrm:'Agenda y turnos',bcmis:'Agenda y turnos',
 caja:'Ventas y caja',cajasx:'Ventas y caja',arqueo:'Ventas y caja',cierres:'Ventas y caja',presup:'Ventas y caja',mdplan:'Ventas y caja',bcgift:'Ventas y caja',pedidos:'Ventas y caja',
 bcficha:'Clientes',mdhce:'Clientes',clientes:'Clientes',fidel:'Clientes',fidplus:'Clientes',monedero:'Clientes',cupones:'Clientes',crm:'Clientes',bcmkt:'Clientes',push:'Clientes',botwa:'Clientes',
 bcins:'Servicios y stock',bcstock:'Servicios y stock',inventario:'Servicios y stock',mermas:'Servicios y stock',proveedores:'Servicios y stock',precios:'Servicios y stock',etiquetas:'Servicios y stock',
 finanzas:'Finanzas',contable:'Finanzas',mdcob:'Finanzas',
 bcbarb:'Equipo',bcrank:'Equipo',mdliq:'Equipo',personal:'Equipo',rrhh:'Equipo',portal:'Equipo',tareas:'Equipo',seguridad:'Equipo',
 menuadmin:'Menú y web',legal:'Menú y web',
 config:'Sistema',modulos:'Sistema',roles:'Sistema',auditoria:'Sistema',integ:'Sistema',impex:'Sistema',dispositivos:'Sistema',nube:'Sistema',copias:'Sistema'};
const VBN_EMO={vender:'🛒',inicio:'📊',centro:'✨',mddash:'📈',bchoy:'📍',bcagenda:'📅',bcdia:'☀️',mdsala:'🪑',bccrm:'✅',bcmis:'📈',
 caja:'💵',presup:'📝',mdplan:'📝',bcgift:'🎁',bcficha:'🗂️',mdhce:'🩺',club:'⭐',clientes:'👥',crm:'💬',bcmkt:'📣',push:'🔔',
 bcins:'🧴',bcstock:'🏬',inventario:'📦',mermas:'♻️',proveedores:'🤝',precios:'🏷️',finanzas:'💰',contable:'📒',mdcob:'🏥',
 bcbarb:'🧑‍⚕️',bcrank:'🏆',mdliq:'🧾',personal:'🕒',rrhh:'🧑‍💼',portal:'🙋',tareas:'✅',menuadmin:'🌐',legal:'⚖️',
 config:'⚙️',modulos:'🧩',roles:'🔐',auditoria:'🕵️',integ:'🔌',impex:'📤',dispositivos:'🖨️',nube:'☁️',copias:'💾'};
function vbnRub(){try{return typeof RK==='function'?RK():'';}catch(e){return '';}}
function vbnEmo(k){if(k==='bcbarb'){const r=vbnRub();return r==='barberia'?'💈':r==='medico'||r==='odonto'||VBN_MED?'🧑‍⚕️':r==='tatuajes'?'🖋️':'💆';}return VBN_EMO[k];}
function vbnSecs(){try{Object.keys(VBN_OF).forEach(k=>{UX_SEC_OF[k]=VBN_OF[k];});Object.keys(UX_SEC_OF).forEach(k=>{if(!VBN_SEC.includes(UX_SEC_OF[k]))UX_SEC_OF[k]=VBN_OF[k]||'Otros';});
 if(UX_SEC_ORDER.join('|')!==VBN_SEC.join('|'))UX_SEC_ORDER.splice(0,UX_SEC_ORDER.length,...VBN_SEC);
 if(!vbnSecs.nav&&Array.isArray(NAV)){vbnSecs.nav=1;const i=NAV.findIndex(x=>x[0]==='bcgift');if(i>=0){const g=NAV.splice(i,1)[0];const j=NAV.findIndex(x=>x[0]==='presup');NAV.splice(j>=0?j+1:NAV.length,0,g);}}
 if(VBN_MED&&!UX_GROUPS.mdplan){UX_GROUPS.mdplan={t:()=>'Planes y presupuestos',icon:'list',items:[['mdplan','Planes de tratamiento'],['presup','Presupuestos']]};UX_GROUPS.mdliq={t:()=>'Profesionales y liquidación',icon:'users',items:[['mdliq','Liquidación'],['bcbarb','Médicos y agenda']]};}
 if(!UX_GROUPS.equipo)UX_GROUPS.equipo={t:()=>'Personal y RR. HH.',icon:'users',items:[['personal','Personal y fichaje'],['rrhh','Recursos Humanos'],['portal','Mi portal'],['tareas','Tareas y organigrama']]};}catch(e){}}
vbnSecs();
{const _h=window.uxSecHook;window.uxSecHook=k=>{let pac=false;try{pac=!!(typeof RP==='function'&&RP().pac);}catch(e){}
 if(k==='Clientes')return pac||VBN_MED?'Pacientes':'Clientes y fidelidad';if(k==='Menú y web')return 'Turnero y web';if(k==='Agenda y turnos')return 'Agenda y turnos';
 return (_h&&_h(k))||'';};}
function vbnSide(){const sd=document.getElementById('side');if(!sd)return;
 sd.querySelectorAll('a[data-ux]').forEach(a=>{const e=vbnEmo(a.dataset.ux)||vbnEmo(a.dataset.id);if(!e)return;const old=a.querySelector('.qs-e');if(old){if(old.textContent!==e)old.textContent=e;return;}
  const ic=a.querySelector('svg');const s=document.createElement('span');s.className='qs-e';s.setAttribute('aria-hidden','true');s.textContent=e;if(ic)ic.replaceWith(s);else a.insertBefore(s,a.firstChild);});}
function vbnQA(){const s=typeof openSess==='function'?openSess():null;const V=k=>{try{return uxVis(k);}catch(e){return false;}};const L=[];let pac=VBN_MED;try{pac=pac||!!RP().pac;}catch(e){}
 if(V('vender'))L.push(['vender','🛒','Vender',pac?'Cobrar consulta o copago':'Cobrar servicio o producto','pri']);
 if(V('bcagenda'))L.push(['_turno','➕','Nuevo turno','Con el horario libre']);
 if(V('mdsala'))L.push(['mdsala','🪑','Sala de espera','En vivo, con llamado']);else if(V('bchoy'))L.push(['bchoy','📍','Hoy en el local','Quién viene y quién está']);
 if(V('bcagenda'))L.push(['bcagenda','📅','Agenda','Turnos por profesional']);
 if(V('caja'))L.push(s?['caja','💵','Caja abierta','Ingresos, egresos y ventas']:['caja','💵','Abrir caja','Con el efectivo inicial','warn']);
 if(V('mdhce'))L.push(['mdhce','🩺','Historias clínicas','Evoluciones y recetas']);else if(V('bcficha'))L.push(['bcficha','🗂️','Fichas',pac?'Pacientes y consentimientos':'Clientes y consentimientos']);
 if(V('clientes'))L.push(['clientes','⭐',pac?'Pacientes':'Club de clientes',pac?'Datos y cobertura':'Sellos, gift cards y cupones']);
 if(V('finanzas'))L.push(['finanzas','💰','Finanzas','Cuánto entra y cuánto sale']);
 return L;}
function vbnPaint(){if(curScreen!=='inicio')return;const v=$('#view');if(!v||$('#qa-box',v))return;const L=vbnQA();if(!L.length)return;
 const b=document.createElement('section');b.id='qa-box';b.setAttribute('aria-label','Accesos rápidos');
 b.innerHTML=`<h2>¿Qué querés hacer?</h2><div id="qa-grid">${L.map(([id,ic,t,d,c])=>`<button type="button" data-qa="${id}" class="${c||''}"><span class="qi" aria-hidden="true">${ic}</span><span>${esc(t)}<small>${esc(d||'')}</small></span></button>`).join('')}</div>`;
 const h=v.querySelector('h1');const at=h&&h.parentNode===v?h.nextSibling:(h&&h.closest('#view>*')?h.closest('#view>*').nextSibling:v.firstChild);v.insertBefore(b,at);
 b.addEventListener('click',e=>{const x=e.target.closest('[data-qa]');if(!x)return;const id=x.dataset.qa;
  if(id==='_turno'){go('bcagenda');setTimeout(()=>{try{A.bcNuevo();}catch(er){}},150);return;}go(id);});}
/* si hoy el local está cerrado (domingo) la agenda abre en el próximo día hábil */
function vbnDay(){try{if(typeof BCU!=='object'||BCU.agDay||BCU._vbn)return;BCU._vbn=1;const td=dkey(now());if(new Date(td+'T12:00:00').getDay()===0)BCU.agDay=addDays(td,1);}catch(e){}}
/* Finanzas con datos de ejemplo del local de turnos */
function vbnFinSeed(){try{if(IS_CLIENT||typeof finCfg!=='function'||!S||!S.cfg||S.cfg.vbnFin)return;const c=finCfg();finInit();const D=864e5,t=Date.now();
 if(!c.bancos.length)c.bancos=[{id:'vb-b1',name:'Banco Macro · cuenta corriente',saldo:485000000,fecha:dkey(t-D)},{id:'vb-b2',name:'Mercado Pago',saldo:64000000,fecha:dkey(t)}];
 Object.assign(c,{est:true,umbral:c.umbral||50000000,plazos:Object.assign({debito:1,credito:10,qr:0,modo:1,transferencia:0},c.plazos||{})});
 if(!S.finCmp.length)S.finCmp=[{id:'vb-c1',name:'Alquiler de los locales',amount:120000000,freq:'mensual',next:dkey(t+9*D),budget:120000000,ex:true},
  {id:'vb-c2',name:VBN_MED?'Honorarios y sueldos del equipo':'Sueldos y comisiones del equipo',amount:260000000,freq:'mensual',next:dkey(t+12*D),budget:260000000,ex:true},
  {id:'vb-c3',name:VBN_MED?'Insumos médicos y descartables':'Insumos y productos de cabina',amount:45000000,freq:'mensual',next:dkey(t+12*D),budget:50000000,ex:true},
  {id:'vb-c4',name:'Luz, gas e internet',amount:18000000,freq:'mensual',next:dkey(t+4*D),budget:16000000,ex:true},
  {id:'vb-c5',name:'Honorarios del contador',amount:12000000,freq:'mensual',next:dkey(t+14*D),ex:true}];
 if(!Array.isArray(S.finMov))S.finMov=[];if(!S.finMov.length)S.finMov=[
  {id:'vb-m1',ts:t-2*D,tipo:'egreso',medio:'banco',cat:'gastos',monto:4250000,concepto:'Luz del local Centro',by:'Administrador'},
  {id:'vb-m2',ts:t-D,tipo:'ingreso',medio:'billetera',cat:'ventas',monto:1890000,concepto:'Señas de turnos por Mercado Pago',by:'Administrador'},
  {id:'vb-m3',ts:t-3*D,tipo:'egreso',medio:'banco',cat:'comision',monto:185000,concepto:'Mantenimiento de cuenta',by:'Administrador'}];
 /* costo de insumos de cada servicio (para una rentabilidad real); la propina es del profesional */
 S.sales.forEach(s=>(s.items||[]).forEach(i=>{if(i.cost||i.rubro!=='bc-svc')return;i.cost=/propina/i.test(String(i.pid)+i.name)?i.price:Math.round(i.price*0.22);}));
 S.cfg.vbnFin=1;save();}catch(e){console.warn('vbn fin',e);}}
function vbnClosed(){try{if(curScreen!=='mdsala'&&curScreen!=='bcdia')return;const v=$('#view');if(!v||$('#vbn-cl',v))return;const td=dkey(now());if(new Date(td+'T12:00:00').getDay()!==0)return;
 const d=document.createElement('div');d.id='vbn-cl';d.className='warnbox';d.style.margin='0 0 .8rem';d.innerHTML='Hoy es <b>domingo</b> y el local está cerrado. Los turnos de mañana ya están en la <a href="#" data-act="nav" data-id="bcagenda">Agenda de turnos</a>.';
 const h=v.querySelector('h1');const at=h&&h.closest('#view>*');v.insertBefore(d,at?at.nextSibling:v.firstChild);}catch(e){}}
{const _sp=showPanel;showPanel=function(){vbnSecs();vbnDay();const r=_sp.apply(this,arguments);try{vbnSide();vbnPaint();vbnClosed();}catch(e){}return r;};}
{let n=0;const t=setInterval(()=>{n++;if(typeof S==='object'&&S&&S.cfg&&Array.isArray(S.sales)){vbnFinSeed();clearInterval(t);}else if(n>40)clearInterval(t);},250);}
/* Demo VB · cierres de caja de ejemplo: un turno por día con su corte Z sellado (sólo si la demo no tiene cierres). */
(function(){
 function seed(){
  if(typeof S!=='object'||!S||!Array.isArray(S.closures)||!Array.isArray(S.sales)||typeof sha256!=='function')return false;
  if(S.closures.length||(S.cfg&&S.cfg.vbCierresSeed))return true;
  const hoy=dkey(Date.now());const byDay={};
  S.sales.forEach(s=>{if(!/^hist/.test(String(s.sessId||''))||s.status==='anulada')return;const d=dkey(s.ts);if(d>=hoy)return;(byDay[d]=byDay[d]||[]).push(s);});
  {const b0=new Date(hoy+'T00:00:00').getTime(),ini=b0+9*3600000,fin=Date.now()-10*60000;
   const T=S.sales.filter(s=>dkey(s.ts)===hoy&&s.demo).sort((a,b)=>a.ts-b.ts);
   if(T.length&&fin>ini&&T.some(s=>s.ts<b0+8*3600000))T.forEach((s,k)=>{s.ts=ini+Math.round((k+0.5)/T.length*(fin-ini));});}
  /* historial de 5 semanas: se completan los días anteriores copiando la forma de días reales (para gráficos y comparativos completos) */
  {const src=Object.keys(byDay).sort();if(src.length&&src.length<35){const first=new Date(src[0]+'T00:00:00').getTime();let seq=0;
    for(let j=1;j<=35-src.length;j++){const base=first-j*864e5;const d=dkey(base+12*3600000);if(byDay[d])continue;const dow=new Date(base+12*3600000).getDay();if(dow===0&&j%2)continue;
     const tpl=byDay[src[(j*3)%src.length]];const f=dow===6?1.15:dow===1?0.85:1;const n=Math.max(2,Math.round(tpl.length*f*(0.55+((j*37)%30)/100)*(1-j/35*0.3)));
     const L=[];for(let k=0;k<n;k++){const o=JSON.parse(JSON.stringify(tpl[k%tpl.length]));o.id='hx'+(seq++)+'_'+d.replace(/-/g,'');o.ts=base+9*3600000+Math.round((k+0.5)/n*11*3600000);o.sessId='hist-demo';o.demo=true;delete o.arca;delete o.cae;L.push(o);}
     S.sales.push(...L);byDay[d]=L;}
    const cnt={};S.sales.filter(s=>s.demo&&/^\d+-\d+$/.test(s.n||'')).sort((a,b)=>a.ts-b.ts).forEach(s=>{const c=String(s.caja||1);cnt[c]=(cnt[c]||0)+1;s.n=c+'-'+cnt[c];});}}
  const dias=Object.keys(byDay).sort();if(!dias.length)return true;
  const NOM={efectivo:'Efectivo',debito:'Débito',credito:'Crédito',qr:'QR / Mercado Pago',transferencia:'Transferencia',cc:'Cuenta corriente',fiado:'Cuenta corriente'};
  const DIF=[0,0,-35000,0,20000,0,0,-12000,0,0,0,0,5000,0,-8000,0];const MAN=['ADMIN','Mostrador (ejemplo)'];
  const $m=c=>(c<0?'− ':'')+'$ '+Math.round(Math.abs(c)/100).toLocaleString('es-AR');
  let zc={};
  dias.forEach((d,i)=>{const base=new Date(d+'T00:00:00').getTime();const all=byDay[d].sort((a,b)=>a.ts-b.ts);
   /* horario comercial real: si las ventas de ejemplo quedaron de madrugada, se reparten entre las 9 y las 20 */
   if(all.some(s=>new Date(s.ts).getHours()<8))all.forEach((s,k)=>{s.ts=base+9*3600000+Math.round((k+0.5)/all.length*11*3600000)+((k*7919)%600)*1000;});
   const G={};all.forEach(s=>{const c=+s.caja||1;(G[c]=G[c]||[]).push(s);});
   Object.keys(G).sort().forEach((ck,gi)=>{const L=G[ck],caja=+ck,j=i*3+gi;const reg=(S.registers||[])[caja-1]||{};const regId=reg.id||('r'+caja),regName=reg.name||('Caja '+caja),branchId=reg.branchId||'';
   const t0=Math.min(base+8.5*3600000,L[0].ts-30*60000),t1=Math.max(base+20.5*3600000,L[L.length-1].ts+30*60000);
   const fq={};L.forEach(s=>{if(s.user)fq[s.user]=(fq[s.user]||0)+1;});const user=Object.keys(fq).sort((a,b)=>fq[b]-fq[a])[0]||MAN[j%2];
   const sid='hd-'+caja+'-'+d.replace(/-/g,'');const opening=caja===1?15000000:10000000;
   S.sessions.push({id:sid,caja,regId,regName,branchId,openedBy:user,openedAt:t0,opening,closedAt:t1,demo:true});
   L.forEach(s=>s.sessId=sid);
   const by={};let total=0;L.forEach(s=>{total+=s.total||0;(s.pays&&s.pays.length?s.pays:[{m:s.method,a:s.total}]).forEach(p=>{by[p.m]=(by[p.m]||0)+(p.a||0);});});
   const movs=[];if(j%3===0)movs.push({ts:base+11*3600000+600000,type:'Egreso',rubro:'Proveedores',concept:'Pago a proveedor (contado)',amount:-4500000});if(j%2===1)movs.push({ts:base+18*3600000+1200000,type:'Retiro',rubro:'Tesorería',concept:'Retiro a caja fuerte',amount:-8000000});if(j%4===2)movs.push({ts:base+15*3600000+300000,type:'Egreso',rubro:'Gastos',concept:'Artículos de limpieza',amount:-650000});
   const cash=by.efectivo||0;const expectedCash=opening+cash+movs.reduce((x,m)=>x+m.amount,0);const diff=DIF[j%DIF.length];const declared=expectedCash+diff;zc[caja]=(zc[caja]||0)+1;const zn=zc[caja];const ts=t1;
   const lines=Object.keys(by).sort((a,b)=>by[b]-by[a]).map(m=>'  '+(NOM[m]||m)+': '+$m(by[m]));
   const text='CORTE Z N.º Z-'+caja+'-'+zn+'\n'+regName+' · '+d.split('-').reverse().join('/')+'\nVentas: '+L.length+' · Total '+$m(total)+'\nPor medio de pago:\n'+lines.join('\n')+(movs.length?'\nMovimientos de caja: '+movs.map(m=>m.concept+' '+$m(m.amount)).join(' · '):'')+'\nFondo inicial '+$m(opening)+'\nEfectivo esperado '+$m(expectedCash)+' · contado '+$m(declared)+'\nDiferencia '+$m(diff)+(diff?(diff<0?' (faltante)':' (sobrante)'):' (cuadra)');
   const data={total,n:L.length,cash,expectedCash,declared,diff,byPay:by,movs};
   const cl={id:'hcl-'+caja+'-'+d.replace(/-/g,''),ts,zn,sessId:sid,caja,regId,regName,branchId,user,day:d,opening,data,text,notes:[],obs:diff<0?'Faltante chico: se revisó con el cajero.':'',demo:true};
   cl.hash=sha256(JSON.stringify({data,text,ts,user,sess:sid}));S.closures.push(cl);});});
  S.closures.sort((a,b)=>a.ts-b.ts);
  S.sessions.filter(x=>/^hist/.test(String(x.id))).forEach(h=>{h.closedAt=h.closedAt||Date.now();});
  S.cfg=S.cfg||{};S.cfg.vbCierresSeed=1;try{save();}catch(e){}return true;}
 let n=0;const t=setInterval(()=>{n++;let ok=false;try{ok=seed();}catch(e){console.warn('seed cierres',e);ok=true;}if(ok||n>40)clearInterval(t);},250);
})();
