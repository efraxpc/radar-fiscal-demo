// Radar Fiscal da Reforma — protótipo estático (dados 100% fictícios)
const $ = s => document.querySelector(s);
const brl = v => v.toLocaleString('pt-BR', {style:'currency', currency:'BRL', maximumFractionDigits:0});
const FOOT = '<footer><span class="rule"></span>Sem acesso ao ERP · previsto: processamento no Brasil, sem treinar modelos com os dados, exclusão em 30 dias · Valores fictícios · Retentiva Consultoria</footer>';

const FL = (a) => { const n=['IA','Regras','Contador(a) auditor(a)','Parecer','Cliente'];
  return '<div class="flow">'+n.map((x,i)=>`<span class="${a[i]==1?'ok':a[i]==2?'wait':''}">${x} ${a[i]==1?'✓':a[i]==2?'⏳':''}</span>`).join('→')+'</div>'; };

const ACHADOS = [
 {id:0,t:'Crédito de CBS não aproveitado em insumos',ref:'Fornecedor no regime regular · não cumulatividade · evidência: XML × SPED',n:27,v:31050,c:'g',tag:['t-g','Pronto p/ aprovar'],fl:[1,1,1,1,2],
  fund:'A LC 214/2025 estabelece a não cumulatividade da CBS e do IBS: em regra, o imposto incidente nas aquisições de bens e serviços pode ser apropriado como crédito, observadas as condições e exceções previstas na lei (ex.: uso e consumo pessoal). A interpretação aplicada a este caso consta do parecer da advogada parceira.',
  cl:['01 — tributação integral','01 — tributação integral']},
 {id:1,t:'NF-e autorizada sem grupo IBS/CBS',ref:'Grupo IBS/CBS exigido desde 03/08/2026 · rejeição ainda não aplicada pela Sefaz: “nota autorizada não é nota correta”',n:18,v:11800,c:'r',tag:['t-r','Corrigir emissão'],fl:[1,1,2,0,0],
  fund:'Desde 03/08/2026 a NF-e do regime regular deve trazer o grupo IBS/CBS, conforme a regulamentação da LC 214/2025. A ausência do grupo não impede hoje a autorização, mas a nota continua fora da norma (a confirmar no Portal NF-e antes de citar por escrito).',
  cl:['(ausente)','01 — tributação integral']},
 {id:2,t:'Classificação (cClassTrib) divergente do ERP',ref:'ERP aplica alíquota padrão; produto elegível a redução de 60%',n:9,v:7500,c:'o',tag:['t-o','Aguarda parecer'],fl:[1,1,1,2,0],
  fund:'A LC 214/2025 prevê regimes com redução de alíquota para determinados bens e serviços. O código de classificação tributária deve refletir o regime aplicável; o enquadramento do produto será objeto de parecer.',
  cl:['01 — tributação integral','20 — alíquota reduzida 60%']},
 {id:3,t:'Crédito de IBS em frete não registrado',ref:'CT-e de transportadora do regime regular',n:14,v:17670,c:'g',tag:['t-b','Em revisão'],fl:[1,1,2,0,0],
  fund:'O frete contratado para a operação da empresa, quando tributado por fornecedor do regime regular, em regra gera crédito, nos termos da não cumulatividade prevista na LC 214/2025.',
  cl:['(sem crédito)','01 — tributação integral']}
];
const FORN = ['Fornecedor A','Fornecedor B','Fornecedor C','Fornecedor A','Fornecedor D','Fornecedor B','Fornecedor E'];
function notas(a){ const cf=a.id==3?['2353','2353','1353']:['1101','2101','1101','2102'];
  return FORN.map((f,i)=>{const val=[18400,9250,31200,6780,14900,22350,11600][i]*(1+a.id*0.07);
   const cr=a.id==1||a.id==2? -(val*0.105*(a.id==2?0.6:0.3)) : val*0.105;
   return {num:`NF-e ${(10421+i*37+a.id*400).toString().padStart(6,'0')}`,f, cfop:cf[i%cf.length], erp:a.cl[0], esp:a.cl[1], val, cr};}); }

const STEPS = { 1:['Concluído','ok'], 2:['Pendente','wait'], 0:['Aguardando','']};
function openAchado(i){ const a=ACHADOS[i]; const ns=notas(a);
  const desc=['IA lê o XML e classifica','Cálculo determinístico (regras)','Revisão humana operacional','Advogada interpreta e assina','Aprovação do time do cliente'];
  $('#drawer').innerHTML=`<button class="x" onclick="closeDrawer()" aria-label="Fechar">×</button>
  <span class="tag ${a.tag[0]}">${a.tag[1]}</span><h2>${a.t}</h2><div class="ref">${a.ref}</div>
  <div class="kpis" style="grid-template-columns:repeat(2,1fr);margin-top:12px"><div class="kpi"><div class="l">Notas afetadas</div><div class="v">${a.n}</div></div><div class="kpi"><div class="l">Valor estimado</div><div class="v ${a.c}">${brl(a.v)}</div></div></div>
  <h3>Evidência nota a nota <small style="font-weight:400;color:#5b6b82">(amostra de ${ns.length} de ${a.n})</small></h3>
  <div class="tw"><table><tr><th>Número</th><th>Fornecedor</th><th>CFOP</th><th>cClassTrib ERP</th><th>Esperado</th><th>Valor</th><th>${a.id==1||a.id==2?'Ajuste':'Crédito'}</th></tr>
  ${ns.map(n=>`<tr><td>${n.num}</td><td>${n.f}</td><td>${n.cfop}</td><td class="r">${n.erp}</td><td class="g">${n.esp}</td><td>${brl(n.val)}</td><td class="${n.cr<0?'r':'g'}"><b>${brl(n.cr)}</b></td></tr>`).join('')}</table></div>
  <h3>Fundamento</h3><p>${a.fund}</p>
  <h3>Fluxo de validação</h3><div class="steps">${['IA','Regras','Contador(a) auditor(a)','Parecer','Cliente'].map((s,k)=>`<div class="step"><b>${s}</b>${desc[k]}<div style="margin-top:6px"><span class="tag ${a.fl[k]==1?'t-g':a.fl[k]==2?'t-o':'t-n'}">${STEPS[a.fl[k]][0]}</span></div></div>`).join('')}</div>
  <p class="ref" style="margin-top:12px">Nenhum ajuste fiscal é feito sem aprovação do time do cliente. Notas e fornecedores fictícios.</p>
  <a class="btn" href="#pareceres" onclick="closeDrawer()">Ver pareceres</a><button class="btn l" onclick="closeDrawer()">Fechar</button>`;
  document.body.classList.add('dopen'); $('#drawer').setAttribute('aria-hidden','false'); }
function closeDrawer(){ document.body.classList.remove('dopen'); $('#drawer').setAttribute('aria-hidden','true'); }
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeDrawer();});

// ---------- Páginas ----------
function pVisao(){ return `<header class="pg"><h1>Simulação — jan/2027 (CBS em vigor)</h1><p>Auditoria independente das notas: IA + regras da LC 214/2025 + contador(a) auditor(a) + parecer da advogada tributarista</p></header>
 <section class="kpis">
  <div class="kpi"><div class="l">Notas com divergência</div><div class="v o">62</div><div class="s">2,1% das 3.000 NF-e · sem grupo IBS/CBS: 18</div></div>
  <div class="kpi"><div class="l">Créditos IBS/CBS a recuperar</div><div class="v g">R$ 48.720</div><div class="s">com evidência nota a nota · 41 notas</div></div>
  <div class="kpi"><div class="l">Risco de autuação estimado</div><div class="v r">R$ 19.300</div><div class="s">classificação/alíquota incorreta</div></div>
  <div class="kpi"><div class="l">Impacto no caixa (split)</div><div class="v b">−R$ 31.400/mês</div><div class="s">simulação · crédito volta em ~45 dias</div></div>
 </section>
 <div class="card"><h2>Achados prioritários <small>Toque em um achado para ver a evidência nota a nota · revisão humana antes de qualquer ajuste</small></h2>
 <div class="tw"><table><tr><th>Achado</th><th>Notas</th><th>Valor</th><th>Status</th></tr>
 ${ACHADOS.map(a=>`<tr class="click achado" onclick="openAchado(${a.id})"><td><b>${a.t}</b><div class="ref">${a.ref}</div>${FL(a.fl)}</td><td>${a.n}</td><td class="${a.c}"><b>${brl(a.v)}</b></td><td><span class="tag ${a.tag[0]}">${a.tag[1]}</span></td></tr>`).join('')}
 </table></div></div>${FOOT}`; }

const TIPOS=['Sem grupo IBS/CBS','cClassTrib divergente','Alíquota'];
const DIV = Array.from({length:20},(_,i)=>{const t=TIPOS[[0,1,2,0,1,0,2,1,0,2,1,0,1,2,0,1,2,0,1,2][i]];
 const v=[8420,15300,4210,22900,6750,11240,3980,18760,9100,7430,26100,5320,12870,9990,14450,7210,16340,4870,21300,6020][i];
 return {n:`NF-e ${(20113+i*53).toString().padStart(6,'0')}`,d:`${String(2+i%27).padStart(2,'0')}/01/2027`,f:'Fornecedor '+'ABCDEF'[i%6],t,
 erp:t==='Sem grupo IBS/CBS'?'—':t==='Alíquota'?'CBS 10,5%':'01 — integral',
 xml:t==='Sem grupo IBS/CBS'?'grupo ausente':t==='Alíquota'?'CBS 4,2% (red. 60%)':'20 — red. 60%',v,
 st:['Em revisão','Aguarda parecer','Pronto p/ aprovar','Corrigir emissão'][i%4]};});
let fTipo='Todos';
function pDiv(){ const rows=DIV.filter(r=>fTipo==='Todos'||r.t===fTipo);
 const tg={'Em revisão':'t-b','Aguarda parecer':'t-o','Pronto p/ aprovar':'t-g','Corrigir emissão':'t-r'};
 return `<header class="pg"><h1>Divergências ERP × XML</h1><p>O que o ERP registrou × o que está no XML autorizado · jan/2027 (simulação)</p></header>
 <div class="chips">${['Todos',...TIPOS].map(t=>`<button class="chip ${t===fTipo?'on':''}" onclick="fTipo='${t}';render()">${t} (${t==='Todos'?DIV.length:DIV.filter(r=>r.t===t).length})</button>`).join('')}</div>
 <div class="card"><h2>${rows.length} divergências <small>Total: ${brl(rows.reduce((s,r)=>s+r.v,0))} em valor de notas</small></h2><div class="tw"><table id="divtable">
 <tr><th>Nota</th><th>Data</th><th>Fornecedor</th><th>Tipo</th><th>ERP</th><th>XML / esperado</th><th>Valor</th><th>Status</th></tr>
 ${rows.map(r=>`<tr><td>${r.n}</td><td>${r.d}</td><td>${r.f}</td><td><span class="tag t-n">${r.t}</span></td><td>${r.erp}</td><td>${r.xml}</td><td>${brl(r.v)}</td><td><span class="tag ${tg[r.st]}">${r.st}</span></td></tr>`).join('')}
 </table></div></div>${FOOT}`; }

const CRED=[['Insumos de produção',31050,27],['Frete (CT-e)',17670,14],['Energia elétrica',6240,3],['Serviços de manutenção',4380,9],['Bens do ativo imobilizado',3910,2],['Aluguel e locação',2160,2]];
function pCred(){ const max=Math.max(...CRED.map(c=>c[1])), W=520, bh=34;
 const svg=`<svg viewBox="0 0 ${W} ${CRED.length*(bh+12)}" width="100%" role="img" aria-label="Créditos por categoria">${CRED.map((c,i)=>{const w=(c[1]/max)*(W-220);const y=i*(bh+12);
  return `<text x="0" y="${y+21}" font-size="12" fill="#1F2933">${c[0]}</text><rect x="160" y="${y}" width="${w}" height="${bh}" rx="1" fill="#0B2A5B"/><text x="${165+w}" y="${y+21}" font-size="12" fill="#1F2933" font-weight="600">${brl(c[1])}</text>`;}).join('')}</svg>`;
 const tot=CRED.reduce((s,c)=>s+c[1],0);
 return `<header class="pg"><h1>Créditos IBS/CBS não aproveitados</h1><p>Créditos identificados com evidência por nota · sujeitos a revisão do contador e parecer</p></header>
 <section class="kpis"><div class="kpi"><div class="l">Total identificado</div><div class="v g">${brl(tot)}</div><div class="s">soma das categorias (simulação)</div></div>
 <div class="kpi"><div class="l">Já com parecer</div><div class="v">R$ 31.050</div><div class="s">insumos de produção</div></div>
 <div class="kpi"><div class="l">Em revisão</div><div class="v o">${brl(tot-31050)}</div><div class="s">contador(a) auditor(a)</div></div>
 <div class="kpi"><div class="l">Notas com evidência</div><div class="v">${CRED.reduce((s,c)=>s+c[2],0)}</div><div class="s">XML × SPED</div></div></section>
 <div class="grid2"><div class="card"><h2>Créditos por categoria</h2>${svg}</div>
 <div class="card"><h2>Lista</h2><table><tr><th>Categoria</th><th>Notas</th><th>Crédito</th></tr>${CRED.map(c=>`<tr><td>${c[0]}</td><td>${c[2]}</td><td class="g"><b>${brl(c[1])}</b></td></tr>`).join('')}</table>
 <button class="btn" onclick="openAchado(0)">Ver evidência (insumos)</button><button class="btn l" onclick="openAchado(3)">Ver evidência (frete)</button></div></div>${FOOT}`; }

let SIM={fat:1500000,pct:60,prazo:45,cbs:10.5,ibs:0.1};
function pSim(){ return `<header class="pg"><h1>Simulador de split payment</h1><p>Débito retido na liquidação × crédito devolvido · impacto no capital de giro</p></header>
 <div class="note">Split payment ainda sem data obrigatória; simulação ilustrativa. Em 2027 o início previsto é opcional e gradual (B2B).</div>
 <div class="card"><h2>Premissas</h2><div class="form">
  <label>Faturamento mensal (R$)<input id="s_fat" type="number" min="0" step="10000" value="${SIM.fat}"></label>
  <label>% compras com crédito (sobre o faturamento)<input id="s_pct" type="number" min="0" max="100" step="1" value="${SIM.pct}"></label>
  <label>Prazo de devolução do crédito (dias)<input id="s_prazo" type="number" min="0" max="365" step="5" value="${SIM.prazo}"></label>
  <label>Alíquota CBS (%)<input id="s_cbs" type="number" min="0" step="0.1" value="${SIM.cbs}"></label>
  <label>Alíquota IBS (%)<input id="s_ibs" type="number" min="0" step="0.1" value="${SIM.ibs}"></label>
 </div></div>
 <section class="out" id="simout"></section>
 <div class="card"><h2>Mês a mês <small>Débito retido na hora × crédito das compras devolvido após o prazo</small></h2><div id="simchart"></div>
 <div class="legend"><span><i style="background:#B4B9C2"></i>Débito retido</span><span><i style="background:#5B7BB0"></i>Crédito devolvido</span><span><i style="background:#0B2A5B"></i>Saldo preso acumulado</span></div></div>${FOOT}`; }
function calcSim(){ ['fat','pct','prazo','cbs','ibs'].forEach(k=>{const v=parseFloat($('#s_'+k).value);SIM[k]=isNaN(v)?0:v;});
 const al=(SIM.cbs+SIM.ibs)/100, deb=SIM.fat*al, cred=SIM.fat*SIM.pct/100*al, lag=SIM.prazo/30;
 const M=['Jan','Fev','Mar','Abr','Mai','Jun'], data=M.map((m,i)=>{
  // crédito gerado no mês j é devolvido após "lag" meses (com fração proporcional)
  let dev=0; for(let j=0;j<=i;j++){const age=i-j+1; dev+=cred*Math.max(0,Math.min(1,age-lag));} 
  let devPrev=0; for(let j=0;j<i;j++){const age=i-j; devPrev+=cred*Math.max(0,Math.min(1,age-lag));}
  return {m,deb,dev:dev-devPrev};});
 let acc=0; data.forEach(d=>{acc+=cred-d.dev; d.preso=acc;});
 const preso=cred*lag;
 $('#simout').innerHTML=`<div class="kpi"><div class="l">Débito retido / mês</div><div class="v r">${brl(deb)}</div><div class="s">${(al*100).toLocaleString('pt-BR',{maximumFractionDigits:2})}% sobre ${brl(SIM.fat)}</div></div>
 <div class="kpi"><div class="l">Crédito gerado / mês</div><div class="v g">${brl(cred)}</div><div class="s">devolvido após ${SIM.prazo} dias</div></div>
 <div class="kpi" id="preso"><div class="l">Capital de giro preso</div><div class="v b">${brl(preso)}</div><div class="s">crédito em trânsito (regime estável)</div></div>`;
 const W=600,H=240,P=40,mx=Math.max(deb,...data.map(d=>Math.max(d.dev,d.preso)),1),bw=(W-P)/6;
 const y=v=>H-25-(v/mx)*(H-45);
 $('#simchart').innerHTML=`<svg viewBox="0 0 ${W} ${H}" width="100%">
 <line x1="${P}" y1="${H-25}" x2="${W}" y2="${H-25}" stroke="#d9d3c4"/>
 ${data.map((d,i)=>{const x=P+i*bw+8;return `<rect x="${x}" y="${y(d.deb)}" width="${bw/2-10}" height="${H-25-y(d.deb)}" fill="#B4B9C2" rx="1"/>
  <rect x="${x+bw/2-8}" y="${y(d.dev)}" width="${bw/2-10}" height="${H-25-y(d.dev)}" fill="#5B7BB0" rx="1"/>
  <text x="${x+bw/2-10}" y="${H-8}" font-size="12" text-anchor="middle" fill="#5b6b82">${d.m}</text>`;}).join('')}
 <polyline fill="none" stroke="#0B2A5B" stroke-width="2" points="${data.map((d,i)=>`${P+i*bw+bw/2-2},${y(d.preso)}`).join(' ')}"/>
 ${data.map((d,i)=>`<circle cx="${P+i*bw+bw/2-2}" cy="${y(d.preso)}" r="3.5" fill="#0B2A5B"/>`).join('')}
 <text x="${P-4}" y="${y(mx)+4}" font-size="10" text-anchor="end" fill="#5b6b82">${Math.round(mx/1000)}k</text>
 <text x="${P-4}" y="${H-22}" font-size="10" text-anchor="end" fill="#5b6b82">0</text></svg>`; }

const PARS=[['Aproveitamento de crédito de CBS em insumos','Emitido','t-g'],['Enquadramento de produto em alíquota reduzida','Em análise','t-o'],['Crédito de IBS sobre frete contratado','Solicitado','t-b'],['Notas autorizadas sem grupo IBS/CBS — risco e correção','Solicitado','t-b']];
let ciente=false;
function pPar(){ return `<header class="pg"><h1>Pareceres jurídicos</h1><p>Interpretação dos achados assinada pela advogada parceira · contrato e honorários próprios, direto com o cliente</p></header>
 <div class="grid2" style="grid-template-columns:1fr 1.7fr"><div class="card"><h2>Solicitações</h2><div class="pl">
 ${PARS.map((p,i)=>`<div class="pi ${i==0?'on':''}"><span>${p[0]}</span><span class="tag ${p[2]}">${p[1]}</span></div>`).join('')}</div>
 <p class="ref" style="margin-top:10px">Exemplo aberto: o parecer emitido.</p></div>
 <div class="card paper-wrap"><article id="parecer"><div class="letterhead"><div class="lh-mark">[Escritório de Advocacia Tributária]</div><div class="lh-sub">Consultoria e contencioso tributário · São Paulo</div></div><div class="head"><span class="tag t-g">Emitido</span> <span class="ref">Parecer nº 001/2027 (exemplo fictício)</span>
 <h2 style="font-size:20px;margin-top:6px">Aproveitamento de crédito de CBS em insumos de produção</h2><div class="ref">Cliente: Indústria Exemplo Ltda (fictícia) · Achado: 27 NF-e · R$ 31.050</div></div>
 <h3>Pergunta</h3><p>As aquisições de insumos de produção listadas no achado, feitas de fornecedores do regime regular em jan/2027, geram direito a crédito de CBS não apropriado pela empresa?</p>
 <h3>Fatos e evidências</h3><p>O Radar identificou 27 NF-e de insumos com CBS destacada no XML e sem o crédito correspondente na escrituração (XML × SPED). O cálculo foi feito por regras determinísticas e revisado pelo contador(a) auditor(a), com amostra de controle.</p>
 <h3>Fundamento</h3><p>Lei Complementar nº 214/2025<sup class="fn">1</sup>, dispositivos sobre a não cumulatividade da CBS e as hipóteses de vedação ao crédito; regulamentação aplicável à NF-e com o grupo IBS/CBS<sup class="fn">2</sup>.</p>
 <h3>Análise e conclusão</h3><p>Os insumos são empregados na atividade produtiva e não se enquadram nas hipóteses de vedação. Conclui-se, salvo melhor juízo, pela possibilidade de apropriação do crédito, condicionada à regularidade documental de cada nota.</p>
 <h3>Recomendação</h3><p>Ajustar a parametrização do ERP para apropriação do crédito nas próximas entradas e avaliar a apropriação das notas do período, após aprovação do time fiscal da empresa.</p>
 <h3>Ressalvas</h3><p>Parecer restrito aos fatos e documentos apresentados. A regulamentação da Reforma está em evolução; alterações normativas posteriores podem alterar a conclusão.</p>
 <h3>Vigência</h3><p>Válido para o período analisado (jan/2027), sujeito a revisão em caso de nova regulamentação.</p>
 <p class="place">São Paulo, fevereiro de 2027.</p><div class="sig"><span class="sigline"></span>Dra. [Advogada parceira]<br><span class="oab">OAB/SP</span><br><small>Parecer emitido e faturado diretamente pela advogada.</small></div><ol class="footnotes"><li>Lei Complementar nº 214, de 16 de janeiro de 2025 — institui o IBS e a CBS; regras de não cumulatividade e vedações ao crédito.</li><li>Leiaute da NF-e com o grupo IBS/CBS, conforme regulamentação vigente (a confirmar no Portal NF-e).</li></ol></article>
 <button id="btnCiente" class="btn ${ciente?'done':'gold'}" onclick="ciente=!ciente;render()">${ciente?'✓ Ciente — ajuste aprovado':'Ciente / aprovar ajuste'}</button>
 <button class="btn l" onclick="window.print()">Baixar PDF</button>
 ${ciente?'<p class="ref" style="margin-top:8px">Registrado na trilha de auditoria (simulação): aprovado pelo time fiscal do cliente.</p>':''}</div></div>${FOOT}`; }

function pComo(){ return `<header class="pg"><h1>Como funciona / Parceria</h1><p>Três papéis independentes, contratos separados · decisão final sempre do cliente</p></header>
 <div class="roles">
 <div class="card"><h2>Retentiva — tecnologia</h2><ul class="ck"><li>Lê XML, SPED e relatórios do ERP</li><li>Cálculo determinístico pelas regras da LC 214/2025</li><li>IA classifica e explica cada achado citando a norma</li><li>Cobra só a tecnologia</li></ul></div>
 <div class="card"><h2>Contador(a) auditor(a) tributário(a)</h2><ul class="ck"><li>Independente</li><li>Revisa os achados e a amostra de controle</li><li>Validação operacional antes do parecer</li></ul></div>
 <div class="card"><h2>Advogada tributarista</h2><ul class="ck"><li>Somente o parecer jurídico, assinado por ela</li><li>Honorários direto ao cliente, contrato próprio</li><li>Sem comissão nem divisão de honorários (regras da OAB)</li></ul></div></div>
 <div class="card"><h2>Fluxo de cada achado</h2><div class="steps">${['IA lê e classifica','Regras calculam','Contador(a) auditor(a) revisa','Advogada emite parecer','Cliente aprova'].map((s,i)=>`<div class="step"><b>${s.split(' ')[0]}</b>${s}</div>`).join('')}</div></div>
 <div class="card"><h2>Segurança e dados</h2><ul class="ck">
 <li>Pasta do Google Drive do próprio cliente, com acesso só leitura</li><li>Dados pessoais mascarados antes da análise</li><li>Sem acesso ao ERP e sem instalar nada</li><li>Nenhum ajuste fiscal sem aprovação do cliente · trilha de auditoria</li>
 <li><i>Previsto:</i> processamento no Brasil, sem treinar modelos com os dados, exclusão em 30 dias, DPA/LGPD</li></ul></div>${FOOT}`; }


// ---------- Assistente (chat simulado, 100% offline) ----------
const QA=[
 {k:['4512','sinaliz','nota'],q:'Por que a nota 4512 foi sinalizada?',a:'A <b>NF-e 004512</b> (Fornecedor B, CFOP 1101) foi autorizada <b>sem o grupo IBS/CBS</b>, exigido desde 03/08/2026 conforme a regulamentação da LC 214/2025. A Sefaz ainda não rejeita esse caso — “nota autorizada não é nota correta”. Está com o contador(a) auditor(a) para revisão.',l:['#documentos','Ver XML da nota 4512']},
 {k:['crédito','credito','recuperar','cbs'],q:'Quanto de crédito de CBS posso recuperar em jan/2027?',a:'Na simulação de jan/2027 foram identificados <b>R$ 48.720</b> em créditos IBS/CBS (41 notas). O maior bloco é <b>insumos de produção: R$ 31.050</b> em 27 NF-e, já com parecer emitido. A apropriação depende da aprovação do seu time fiscal (não cumulatividade, LC 214/2025).',a2:0,l:['achado:0','Abrir achado de insumos']},
 {k:['split','caixa','giro'],q:'Qual o impacto do split payment no meu caixa?',a:'Com faturamento de R$ 1,5 mi/mês, 60% de compras com crédito e crédito devolvido em ~45 dias, o débito é retido na liquidação e o crédito volta depois: na simulação ficam cerca de <b>R$ 143 mil presos em capital de giro</b>. Lembrete: o split payment ainda não tem data obrigatória; simulação ilustrativa.',l:['#simulador','Abrir simulador']},
 {k:['advogada','parecer','jurídic','juridic','analisar'],q:'O que a advogada precisa analisar?',a:'Há <b>3 pareceres pendentes</b>: enquadramento de produto em alíquota reduzida (9 notas, cClassTrib divergente), crédito de IBS sobre frete (14 CT-e) e risco das notas sem grupo IBS/CBS. Ela recebe os achados com evidência nota a nota e emite o parecer, faturado diretamente ao cliente.',l:['#pareceres','Ver pareceres']}
];
let CHAT=[{me:0,h:'Olá! Sou o assistente do Radar (simulado, sem IA real neste protótipo). Pergunte sobre os achados de jan/2027.'}];
function pChat(){ return `<header class="pg"><h1>Assistente</h1><p>Chat simulado com respostas pré-definidas · funciona offline · dados fictícios</p></header>
 <div class="chips">${QA.map((x,i)=>`<button class="chip" onclick="ask(QA[${i}].q)">${x.q}</button>`).join('')}</div>
 <div class="card"><div id="chatlog" class="chatlog">${CHAT.map(m=>`<div class="msg ${m.me?'me':'bot'}">${m.h}</div>`).join('')}</div>
 <form class="chatin" onsubmit="event.preventDefault();ask($('#cq').value);"><input id="cq" placeholder="Escreva sua pergunta…" autocomplete="off"><button class="btn">Enviar</button></form></div>${FOOT}`; }
function linkFor(l){ return l[0].startsWith('achado:')?`<a href="javascript:openAchado(${l[0].split(':')[1]})">${l[1]} →</a>`:`<a href="${l[0]}">${l[1]} →</a>`; }
function ask(q){ q=(q||'').trim(); if(!q) return; const lo=q.toLowerCase();
 CHAT.push({me:1,h:q.replace(/</g,'&lt;')}); render();
 const log=$('#chatlog'); log.insertAdjacentHTML('beforeend','<div class="msg bot typing" id="typing"><span>●</span><span>●</span><span>●</span></div>'); log.scrollTop=1e9;
 setTimeout(()=>{ let best=null,sc=0; QA.forEach(x=>{const s=x.k.filter(k=>lo.includes(k)).length;if(s>sc){sc=s;best=x;}});
  if(lo.includes('4512')) best=QA[0];
  CHAT.push({me:0,h:best?best.a+'<div class="ref" style="margin-top:6px">'+linkFor(best.l)+'</div>':'No protótipo, experimente uma das perguntas sugeridas.'});
  if(location.hash==='#assistente'){render();const l=$('#chatlog');l.scrollTop=1e9;} },1000); }

// ---------- Documentos ----------
const DOCS=[
 {n:'NFe_35270100000000000001550010000045121.xml',t:'XML NF-e',s:'128 KB',x:0},
 {n:'NFe_35270100000000000001550010000045307.xml',t:'XML NF-e',s:'131 KB',x:1},
 {n:'SPED_EFD_ICMS_IPI_jan2027.txt',t:'SPED EFD',s:'18,4 MB'},
 {n:'relatorio_ERP_entradas_jan2027.csv',t:'Relatório ERP .csv',s:'2,1 MB'},
 {n:'lote_NFe_jan2027.zip (3.000 XML)',t:'XML NF-e (lote)',s:'214 MB'}];
let docSel=0;
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
function xmlOf(i){ const head=`<det nItem="1">
  <prod>
    <cProd>INS-0042</cProd>
    <xProd>INSUMO DE PRODUCAO (FICTICIO)</xProd>
    <CFOP>1101</CFOP>
    <vProd>18400.00</vProd>
  </prod>
  <imposto>
    <ICMS>...</ICMS>`;
 const ibs=`    <IBSCBS>
      <CST>000</CST>
      <cClassTrib>000001</cClassTrib>
      <gIBSCBS>
        <vBC>18400.00</vBC>
        <gIBSUF><pIBSUF>0.10</pIBSUF><vIBSUF>18.40</vIBSUF></gIBSUF>
        <gCBS><pCBS>10.40</pCBS><vCBS>1913.60</vCBS></gCBS>
      </gIBSCBS>
    </IBSCBS>`;
 const tail=`  </imposto>
</det>`;
 return i===0? esc(head)+'\n<mark class="miss">    &lt;!-- grupo &lt;IBSCBS&gt; AUSENTE --&gt;</mark>\n'+esc(tail)
             : esc(head)+'\n<mark class="ok">'+esc(ibs)+'</mark>\n'+esc(tail); }
function pDocs(){ const d=DOCS[docSel];
 return `<header class="pg"><h1>Documentos</h1><p>Arquivos lidos da pasta do Drive do cliente (só leitura) · nomes e conteúdo fictícios</p></header>
 <div class="grid2"><div class="card"><h2>Arquivos enviados</h2><div class="pl">
 ${DOCS.map((f,i)=>`<div class="pi ${i==docSel?'on':''}" onclick="docSel=${i};render()"><span><b style="font-size:12.5px;word-break:break-all">${f.n}</b><div class="ref">${f.t} · ${f.s}</div></span><span><span class="tag t-g">mascarado ✓</span> <span class="tag t-g">processado ✓</span></span></div>`).join('')}</div></div>
 <div class="card exhibit"><h2>${d.x===undefined?'Visualizador':(d.x===0?'Anexo I — NF-e 4512':'Anexo II — NF-e 4530')} <small>${d.n}</small></h2>
 ${d.x===undefined?'<p class="ref">Pré-visualização disponível para XML de NF-e. Selecione uma das notas 4512 ou 4530.</p>':
 `${d.x===0?'<div class="note bad">NF-e 004512 autorizada <b>sem o grupo IBS/CBS</b> — sinalizada (achado “NF-e autorizada sem grupo IBS/CBS”).</div>':'<div class="note good">NF-e 004530 com o grupo IBS/CBS preenchido — conforme.</div>'}
 <pre class="xml">${xmlOf(d.x)}</pre>${d.x===0?'<button class="btn" onclick="openAchado(1)">Abrir achado relacionado</button>':''}`}
 </div></div>${FOOT}`; }


// ---------- Planos ----------
const PLANOS=[['Essencial','1 CNPJ · até 2.000 NF-e/mês','Ponto de partida: auditoria das notas e relatório de divergências, créditos e riscos'],['Profissional','Até 3 CNPJs','Tudo do Essencial + simulador de split payment'],['Governança','Até 10 CNPJs','Tudo do Profissional + atualização normativa contínua']];
function pPlanos(){
 return `<header class="pg"><h1>Planos</h1><p>Três etapas, cada uma com decisão do cliente antes de seguir para a próxima</p><span class="draft">valores sob proposta</span></header>
 <section class="etapas">
 <div class="etapa"><div class="n">Etapa I</div><h2>Diagnóstico</h2><div class="dur">10 dias úteis · pagamento único</div><p class="quote">A fotografia da situação.</p><p>Auditoria de um período fechado. Entregamos um relatório com as divergências encontradas, os créditos que podem ser recuperados e os riscos de autuação.</p></div>
 <div class="etapa"><div class="n">Etapa II</div><h2>Piloto</h2><div class="dur">6 semanas · com notas reais</div><p>O Radar roda com as notas reais da empresa. O cliente <b>não troca de ERP e não precisa de TI</b>: exporta XML, SPED e relatórios para uma pasta do Drive com acesso só leitura.</p><p>O contador(a) auditor(a) revisa os achados, a advogada emite os pareceres e o cliente recebe relatórios semanais. Ao final, decide se continua.</p></div>
 <div class="etapa"><div class="n">Etapa III</div><h2>Mensal</h2><div class="dur">auditoria contínua</div><p>Auditoria das notas de cada mês, alertas quando aparece uma divergência e relatório mensal com créditos, riscos e pendências.</p></div>
 </section>
 <div class="card"><h2>Planos por porte do cliente <small>Valores sob proposta, conforme o porte e o escopo de cada cliente. Parecer jurídico da advogada parceira: honorários à parte, direto ao cliente.</small></h2>
 <div class="tw"><table class="price"><thead><tr><th>Plano</th><th>Porte</th><th>Inclui</th></tr></thead><tbody>
 ${PLANOS.map((x,i)=>`<tr class="${i==1?'mid':''}"><td><b>${x[0]}</b></td><td data-l="Porte">${x[1]}</td><td data-l="Inclui">${x[2]}</td></tr>`).join('')}
 </tbody></table></div><p style="margin:12px 0 0"><b>Valores sob proposta.</b></p></div>
 <div class="box"><h2>Adicional opcional: integração direta com o ERP (só leitura)</h2>
 <p>Conexão via API com ERPs como Omie, Bling e Sankhya, ou com ERPs corporativos como TOTVS, SAP e Senior. Escopo definido caso a caso; não é necessário para começar.</p></div>
 <div class="card"><h2>Condições</h2><div class="conds">
 <div><b>Mini-demo grátis</b>1 mês, 1 CNPJ, até 5 achados entregues em 48 h.</div>
 <div><b>Diagnóstico descontado</b>Abatido integralmente se o piloto for contratado em até 30 dias.</div>
 <div><b>Saída livre</b>Sem fidelidade após 3 meses de plano mensal.</div>
 <div><b>Vagas de piloto</b>5 vagas no 1º trimestre de 2027.</div>
 </div></div>${FOOT}`; }

const PAGES={experimente:pExp,planos:pPlanos,assistente:pChat,documentos:pDocs,visao:pVisao,divergencias:pDiv,creditos:pCred,simulador:pSim,pareceres:pPar,como:pComo};
function render(){ const k=(location.hash||'#visao').slice(1); const p=PAGES[k]?k:'visao';
 const ks=[...document.querySelectorAll('#nav a')].map(a=>[a.getAttribute('href').slice(1),a.querySelector('span').textContent]);const ix=ks.findIndex(x=>x[0]===p);
 $('#main').innerHTML='<div class="stepno">Passo '+(ix+1)+' de '+ks.length+'</div>'+PAGES[p]()+'<nav class="pager">'+(ix>0?'<a class="prev" href="#'+ks[ix-1][0]+'">← '+ks[ix-1][1]+'</a>':'<span></span>')+(ix<ks.length-1?'<a class="next" href="#'+ks[ix+1][0]+'">Próximo: '+ks[ix+1][1]+' →</a>':'')+'</nav>'; document.querySelectorAll('#nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+p));
 const on=document.querySelector('#nav a.on'); if(on&&on.scrollIntoView) on.parentNode.scrollLeft=on.offsetLeft-40;
 if(p==='experimente') afterExp();
 if(p==='simulador'){ document.querySelectorAll('.form input').forEach(i=>i.addEventListener('input',calcSim)); calcSim(); } }
window.addEventListener('hashchange',()=>{closeDrawer();render();window.scrollTo(0,0);});
render();
