// Modo demonstração — dados fictícios (simulador reforma, radar de inconsistências, relatório)
const EMP = [
 {id:'pao',n:'Padaria Pão Dourado Ltda',cnpj:'00.000.000/0001-01',reg:'Simples Nacional',uf:'SP',setor:'comercio',fat:180000,ins:45,
  sped:'PGDAS-D jan–nov entregues · sem SPED Fiscal (Simples) · 1.240 NFC-e/mês'},
 {id:'alfa',n:'Distribuidora Alfa Ltda',cnpj:'00.000.000/0001-02',reg:'Lucro Presumido',uf:'MG',setor:'comercio',fat:1200000,ins:70,
  sped:'EFD ICMS/IPI e EFD-Contribuições mensais · ECD/ECF 2025 entregues · 3.800 NF-e/mês'},
 {id:'beta',n:'Indústria Beta S.A.',cnpj:'00.000.000/0001-03',reg:'Lucro Real',uf:'PR',setor:'industria',fat:8500000,ins:60,
  sped:'EFD ICMS/IPI, EFD-Contribuições, ECD e ECF 2025 entregues · 9.100 NF-e/mês'}];
const SET = {comercio:['Comércio',1],industria:['Indústria',1],servicos:['Serviços em geral',1],saude:['Saúde/educação (redução 60%)',0.4]};
let D = {emp:1, tab:'sim', fat:null, ins:null, setor:null, scan:0, alerts:[]};
const E = () => EMP[D.emp];
function dInit(){ const e=E(); if(D.fat===null){D.fat=e.fat;D.ins=e.ins;D.setor=e.setor;} }
function pickEmp(i){ D.emp=i; D.fat=null; D.scan=0; D.alerts=[]; render(); }

// ---------- cálculo (alíquotas ILUSTRATIVAS) ----------
const ANOS=[2026,2027,2028,2029,2030,2031,2032,2033];
// fração do ICMS/ISS que permanece e fração do IBS "cheio" em cada ano
const TR={2026:[1,0],2027:[1,0],2028:[1,0],2029:[.9,.1],2030:[.8,.2],2031:[.7,.3],2032:[.6,.4],2033:[0,1]};
const CBS=0.088, IBS=0.177;
function carga(ano){ const e=E(), f=D.fat, ins=f*D.ins/100, red=SET[D.setor][1], serv=(D.setor==='servicos'||D.setor==='saude');
 if(e.reg==='Simples Nacional') return {velho:f*0.08,novo:0,obs:true};
 // tributos atuais
 let pis = e.reg==='Lucro Real' ? Math.max(0,(f-ins)*0.0925) : f*0.0365;
 let icms = serv ? f*0.05 : Math.max(0,(f-ins)*0.18);
 const [fv,fi]=TR[ano];
 let velho=(ano>=2027?0:pis)+icms*fv;
 let cbs = ano>=2027 ? Math.max(0,(f-ins)*CBS*red) : 0;   // 2026: teste 0,9%/0,1% compensável -> custo zero
 let ibs = ano>=2029 ? Math.max(0,(f-ins)*IBS*red*fi) : 0; // 2027-28: IBS 0,1% teste, desconsiderado
 return {velho, novo:cbs+ibs};
}
function cargaAtual(){ const c=carga(2026); return c.velho; }

function chartSVG(){ const vals=ANOS.map(a=>carga(a)); const base=cargaAtual();
 const max=Math.max(base,...vals.map(v=>v.velho+v.novo))*1.15||1; const W=720,H=300,pl=10,bw=56,gap=(W-pl*2-bw*8)/7;
 const y=v=>H-30-(v/max)*(H-50);
 let s=`<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Carga tributária por ano" style="max-width:100%;height:auto">`;
 vals.forEach((v,i)=>{ const x=pl+i*(bw+gap), yo=y(v.velho), yn=y(v.velho+v.novo);
  s+=`<rect x="${x}" y="${yo}" width="${bw}" height="${H-30-yo}" fill="#B4B9C2"/>`;
  s+=`<rect x="${x}" y="${yn}" width="${bw}" height="${yo-yn}" fill="#0B2A5B"/>`;
  s+=`<text x="${x+bw/2}" y="${yn-6}" text-anchor="middle" font-size="13" fill="#1F2933">${((v.velho+v.novo)/D.fat*100).toFixed(1)}%</text>`;
  s+=`<text x="${x+bw/2}" y="${H-10}" text-anchor="middle" font-size="14" fill="#5A6472">${ANOS[i]}</text>`; });
 s+=`<line x1="0" x2="${W}" y1="${y(base)}" y2="${y(base)}" stroke="#A3322B" stroke-dasharray="6 5" stroke-width="2"/>`;
 return s+'</svg>'; }

function simOut(){ const base=cargaAtual(), f=carga(2033), fim=f.velho+f.novo, d=fim-base, e=E();
 const pct=v=>(v/D.fat*100).toFixed(1).replace('.',',')+'%';
 let msg;
 if(e.reg==='Simples Nacional') msg=`No Simples Nacional a carga mensal tende a continuar parecida (≈ ${pct(base)} do faturamento, valor ilustrativo). O ponto de atenção é comercial: clientes empresas no regime regular só aproveitam crédito de IBS/CBS proporcional ao que o Simples recolhe. Se a padaria vende muito para outras empresas, pode valer avaliar a opção de recolher IBS/CBS “por fora”.`;
 else if(d>0) msg=`Neste cenário a carga sobe de ${pct(base)} para ${pct(fim)} do faturamento em 2033 (+${brl(d*12)}/ano). O motivo principal é ter poucos insumos que geram crédito. Aumentar a parcela de compras de fornecedores no regime regular — e garantir o crédito nas notas — reduz esse efeito.`;
 else msg=`Neste cenário a carga cai de ${pct(base)} para ${pct(fim)} do faturamento em 2033 (${brl(d*12)}/ano). Isso acontece porque o crédito amplo de IBS/CBS sobre os insumos compensa a alíquota maior — desde que as notas de entrada estejam corretas (é aí que entra o Radar).`;
 return `<div class="kpis"><div class="kpi"><div class="l">Carga atual (PIS/COFINS + ICMS/ISS)</div><div class="v" id="k_atual">${brl(base)}</div><div class="s">por mês · ${pct(base)}</div></div>
 <div class="kpi"><div class="l">Carga em 2033 (IBS + CBS)</div><div class="v ${d>0?'r':'g'}" id="k_2033">${brl(fim)}</div><div class="s">por mês · ${pct(fim)} · ${d>0?'+':''}${brl(d)}/mês</div></div></div>
 <div class="card"><h2>Transição 2026–2033 <small>carga mensal estimada como % do faturamento</small></h2><div id="chart">${chartSVG()}</div>
 <div class="legend"><span><i style="background:#B4B9C2"></i>PIS/COFINS + ICMS/ISS</span><span><i style="background:#0B2A5B"></i>CBS + IBS</span><span><i style="background:#A3322B;height:3px"></i>Carga atual</span></div></div>
 <div class="note" id="sig"><b>O que isso significa</b><br>${msg}</div>`; }
function simUpd(){ D.fat=+$('#d_fat').value; D.ins=+$('#d_ins').value; D.setor=$('#d_set').value;
 $('#v_fat').textContent=brl(D.fat); $('#v_ins').textContent=D.ins+'%'; $('#simout').innerHTML=simOut(); }

function tabSim(){ return `<h2>Simulador da reforma tributária <small>Carga atual × IBS/CBS ano a ano (2026–2033)</small></h2>
 <div class="box sl">
 <label>Faturamento mensal <b id="v_fat">${brl(D.fat)}</b><input type="range" id="d_fat" min="50000" max="20000000" step="50000" value="${D.fat}"></label>
 <label>% do faturamento em insumos com crédito <b id="v_ins">${D.ins}%</b><input type="range" id="d_ins" min="0" max="90" step="5" value="${D.ins}"></label>
 <label>Setor <select id="d_set">${Object.entries(SET).map(([k,v])=>`<option value="${k}" ${k===D.setor?'selected':''}>${v[0]}</option>`).join('')}</select></label>
 </div><div id="simout">${simOut()}</div>
 <p class="ref">Premissas ilustrativas: CBS 8,8% + IBS 17,7% (referência ≈ 26,5%); ICMS 18% com crédito, ISS 5%, PIS/COFINS 9,25% (Real) ou 3,65% (Presumido); 2026 = fase de teste compensável; 2027 extingue PIS/COFINS; 2029–2032 ICMS/ISS caem 10% ao ano; 2033 regime pleno. <b>Valores ilustrativos, não é parecer tributário.</b></p>`; }

// ---------- radar ----------
const REC = {
 pao:[['NFC-e 000.412','Venda balcão','CFOP 5102 · CSOSN 102'],['NF-e 000.087','Compra farinha','CFOP 1102 · fornecedor regime regular'],['PGDAS-D 10/2026','Apuração','Receita declarada R$ 176.300'],['NFC-e 000.977','Venda balcão','NCM 1905.90.90']],
 alfa:[['NF-e 012.553','Venda MG→SP','CFOP 6102 · CST 00'],['NF-e 012.601','Devolução','CFOP 1202 · ref. 012.410'],['EFD-Contrib. 10/2026','Apuração','Créditos PIS/COFINS lançados'],['ECF 2025','Bloco P','Lucro presumido 8%'],['NF-e 012.712','Venda isenta','CST 40 · NCM 0402']],
 beta:[['NF-e 104.220','Venda PR→RS','CFOP 6101 · CST 00'],['NF-e 104.318','Compra insumo','CFOP 2101 · CST 50 (PIS)'],['EFD ICMS/IPI 10/2026','Bloco E','Saldo credor R$ 412 mil'],['ECD 2025 × ECF 2025','Conciliação','Lucro contábil × LALUR'],['NF-e 104.402','Remessa industrialização','CFOP 5901'],['NF-e 104.455','Uso e consumo','CFOP 1556 · crédito lançado']]};
const ALR = {
 pao:[['Alta','Rejeição 778-like: NCM não pertence à TIPI','NFC-e 000.977 com NCM 1905.90.90 digitado com dígito trocado (código de teste).','Corrigir o cadastro do produto e reemitir; revisar os 38 itens com o mesmo NCM.'],
  ['Média','Receita PGDAS-D × notas emitidas','Notas somam R$ 181.950 e o PGDAS-D declara R$ 176.300 (diferença R$ 5.650).','Retificar o PGDAS-D de 10/2026 antes da próxima apuração.'],
  ['Baixa','Fornecedor no regime regular sem destaque de CBS','NF-e 000.087 (teste 2026) sem grupo IBS/CBS preenchido.','Pedir ao fornecedor a nota com o grupo IBS/CBS; sem impacto financeiro em 2026.']],
 alfa:[['Alta','Rejeição 1115-like: CST incompatível com a operação','NF-e 012.712 com CST 40 (isenta) em produto tributado na UF de destino.','Emitir carta de correção/complementar e corrigir a regra fiscal do ERP para o NCM 0402.'],
  ['Alta','Crédito indevido de PIS/COFINS no Presumido','EFD-Contribuições 10/2026 com créditos lançados (regime cumulativo não dá crédito).','Retificar a EFD-Contribuições e excluir os créditos (R$ 18.400 ilustrativos).'],
  ['Média','Devolução sem nota referenciada válida','NF-e 012.601 referencia a 012.410, que tem outro destinatário.','Corrigir a chave referenciada ou cancelar e reemitir a devolução.'],
  ['Baixa','Margem de presunção a conferir na ECF','Atividade mista revenda/serviço usando 8% para toda a receita.','Separar receitas de serviço (32%) no Bloco P da ECF.']],
 beta:[['Alta','Divergência ECF × ECD','Lucro antes do IR na ECD R$ 2,31 mi × ponto de partida na ECF R$ 2,18 mi.','Conciliar o Bloco M/LALUR com o razão; retificar a ECF se necessário.'],
  ['Alta','Crédito indevido de ICMS em uso e consumo','NF-e 104.455 (CFOP 1556) com crédito de ICMS de R$ 9.870 lançado.','Estornar o crédito no Bloco E e ajustar a regra de entrada.'],
  ['Média','CST PIS/COFINS incompatível com CFOP','NF-e 104.318 de insumo com CST 50, mas CFOP 2101 de item revendido no ERP.','Rever classificação do item; crédito pode ser mantido se for insumo comprovado.'],
  ['Média','Remessa para industrialização sem retorno','NF-e 104.402 (CFOP 5901) há 210 dias sem nota de retorno (5902).','Cobrar retorno do industrializador ou tributar a remessa.'],
  ['Baixa','Saldo credor de ICMS acumulado','R$ 412 mil parado no Bloco E; com a reforma, saldo de ICMS terá regra própria de compensação.','Mapear o saldo e planejar uso/transferência antes de 2033.']]};
const SEV={Alta:'r',Média:'o',Baixa:'n'};
function runScan(){ if(D.scan===1) return; D.scan=1; D.alerts=[]; render(); const recs=REC[E().id]; let k=0;
 const tick=()=>{ k++; const p=Math.min(100,Math.round(k/ (recs.length*3) *100)); const b=$('#pbar'), l=$('#plog');
  if(b){ b.style.width=p+'%'; $('#ppct').textContent=p+'%'; const r=recs[Math.min(recs.length-1,Math.floor((k-1)/3))]; l.textContent='Analisando… '+r[0]+' — '+r[2]; }
  if(p<100) setTimeout(tick,180); else { D.scan=2; D.alerts=ALR[E().id]; render(); } };
 setTimeout(tick,150); }
function tabRadar(){ const recs=REC[E().id];
 let h=`<h2>Radar de inconsistências <small>Varredura fictícia em NF-e e SPED da empresa selecionada</small></h2>
 <div class="tw"><table><thead><tr><th>Documento</th><th>Tipo</th><th>Detalhe</th></tr></thead><tbody>${recs.map(r=>`<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table></div>
 <button class="btn" id="btnScan" onclick="runScan()" ${D.scan===1?'disabled':''}>${D.scan===2?'↻ Rodar de novo':'▶ Rodar varredura'}</button>`;
 if(D.scan===1) h+=`<div class="prog"><div class="pb"><div id="pbar"></div></div><div class="pl2"><span id="plog">Analisando…</span><b id="ppct">0%</b></div></div>`;
 if(D.scan===2){ const c=s=>D.alerts.filter(a=>a[0]===s).length;
  h+=`<div class="note bad" style="margin-top:28px"><b>${D.alerts.length} alertas encontrados</b> · ${c('Alta')} alta · ${c('Média')} média · ${c('Baixa')} baixa</div><div id="alerts">`+
  D.alerts.map(a=>`<div class="alr s-${SEV[a[0]]}"><span class="sev">${a[0]}</span><h3>${a[1]}</h3><p>${a[2]}</p><p><b>Ação sugerida:</b> ${a[3]}</p></div>`).join('')+'</div>'; }
 return h; }

// ---------- relatório ----------
function tabRel(){ const e=E(), base=cargaAtual(), f=carga(2033), fim=f.velho+f.novo; const al=D.scan===2?D.alerts:ALR[e.id];
 return `<h2>Relatório de 1 página <small>Resumo imprimível / PDF da empresa fictícia</small></h2>
 <button class="btn" onclick="document.body.classList.add('prel');window.print();setTimeout(()=>document.body.classList.remove('prel'),500)">🖨 Gerar relatório (imprimir / salvar PDF)</button>
 <div id="rel"><div class="letterhead"><div class="lh-mark">Radar Fiscal da Reforma — Relatório resumido</div><div class="lh-sub">Modo demonstração · dados fictícios · ${new Date().toLocaleDateString('pt-BR')}</div></div>
 <p><b>${e.n}</b> · CNPJ ${e.cnpj} (fictício) · ${e.reg} · ${e.uf}<br><span class="ref">${e.sped}</span></p>
 <h3>Reforma tributária (cenário simulado)</h3><p>Faturamento ${brl(D.fat)}/mês · insumos com crédito ${D.ins}% · ${SET[D.setor][0]}.<br>Carga atual ${brl(base)}/mês → 2033 ${brl(fim)}/mês (${fim>base?'+':''}${brl(fim-base)}/mês).</p>
 <h3>Inconsistências (${al.length})</h3><table><tbody>${al.map(a=>`<tr><td><span class="tag t-${SEV[a[0]]}">${a[0]}</span></td><td><b>${a[1]}</b><br><span class="ref">${a[3]}</span></td></tr>`).join('')}</tbody></table>
 <h3>Próximos passos</h3><ol><li>Contador(a) valida os alertas de severidade alta.</li><li>Advogada tributarista emite parecer onde houver interpretação.</li><li>Cliente aprova ajustes e retificações.</li></ol>
 <p class="ref">Valores ilustrativos, não é parecer tributário. Empresa e CNPJ fictícios. Retentiva Consultoria.</p></div>`; }

function pExp(){ dInit(); const e=E();
 return `<header class="pg"><span class="demo-badge">Modo demonstração — dados fictícios</span><h1>Experimente</h1><p>Escolha uma empresa fictícia e veja o simulador da reforma, o radar de inconsistências e o relatório funcionando.</p></header>
 <div class="emps">${EMP.map((x,i)=>`<button class="emp ${i===D.emp?'on':''}" onclick="pickEmp(${i})"><b>${x.n}</b><span>${x.reg} · CNPJ ${x.cnpj}</span></button>`).join('')}</div>
 <p class="ref">${e.sped} · faturamento fictício ${brl(e.fat)}/mês</p>
 <div class="chips tabs">${[['sim','1. Simulador reforma'],['radar','2. Radar de inconsistências'],['rel','3. Relatório']].map(t=>`<button class="chip ${D.tab===t[0]?'on':''}" onclick="D.tab='${t[0]}';render()">${t[1]}</button>`).join('')}</div>
 <div class="card">${D.tab==='sim'?tabSim():D.tab==='radar'?tabRadar():tabRel()}</div>${FOOT}`; }
function afterExp(){ if(D.tab==='sim') ['d_fat','d_ins','d_set'].forEach(i=>$('#'+i).addEventListener('input',simUpd)); }
