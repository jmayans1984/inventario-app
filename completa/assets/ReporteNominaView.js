import{$ as e,A as t,Br as n,Fr as r,It as i,Kr as a,Lt as o,Nr as s,Nt as c,S as l,_r as u,br as d,ei as f,fr as p,gr as m,hr as h,jr as g,kr as _,mr as v,ni as y,ri as b,vr as x,x as S,yr as C}from"./index.js";import{t as w}from"./MainLayout.js";import{t as T}from"./PageHeader.js";import{t as E}from"./KpiCard.js";var ee={class:`rn-container`},te={class:`rn-filters-card`},ne={class:`rn-filters-row`},re={class:`filter-group`},ie={class:`filter-group`},ae={key:1,class:`kpi-grid`},oe={key:2,class:`rn-tabs-card`},se={class:`rn-tabs-header`},ce=[`onClick`],le={key:0,class:`rn-empty`},ue={key:1,class:`rn-table-wrap`},de={class:`rn-table`},fe={class:`periodo-label`},pe={class:`periodo-sub`},me={class:`ta-r`},he={class:`ta-r font-mono`},ge={class:`ta-r font-mono text-error`},_e={class:`ta-r font-mono text-warning`},ve={class:`ta-r font-mono text-success`},ye={class:`ta-r font-mono text-purple`},be={class:`ta-c`},xe={class:`rn-tfoot`},D={class:`ta-r`},O={class:`ta-r font-mono`},k={class:`ta-r font-mono text-error`},A={class:`ta-r font-mono text-warning`},j={class:`ta-r font-mono text-success`},M={class:`ta-r font-mono text-purple`},Se={key:2,class:`rn-table-wrap`},Ce={class:`rn-nota`},we={class:`rn-table`},Te={class:`rn-mes-head`},Ee={class:`mes-sub`},De={class:`ta-r font-mono`},Oe={class:`ta-r font-mono`},ke={class:`ta-r font-mono`},Ae={class:`ta-r font-mono text-error`},je={class:`ta-r font-mono text-warning`},Me={class:`ta-r font-mono text-success`},Ne={class:`ta-r font-mono text-purple`},Pe={class:`periodo-label`},Fe={key:0,class:`badge-partido`,title:`Esta nómina cruza dos meses: solo se muestra la parte que corresponde a este mes`},Ie={class:`periodo-sub`},Le={class:`ta-r font-mono`},Re={class:`ta-r font-mono`},ze={class:`ta-r font-mono`},Be={class:`ta-r font-mono`},Ve={class:`ta-r font-mono text-error`},He={class:`ta-r font-mono text-warning`},Ue={class:`ta-r font-mono text-success`},We={class:`ta-r font-mono text-purple`},Ge={class:`rn-tfoot`},Ke={class:`ta-r font-mono`},qe={class:`ta-r font-mono text-error`},Je={class:`ta-r font-mono text-warning`},Ye={class:`ta-r font-mono text-success`},Xe={class:`ta-r font-mono text-purple`},Ze={key:3,class:`rn-table-wrap`},Qe={class:`rn-table`},$e={class:`font-weight-medium`},et={class:`ta-c`},tt={class:`ta-r`},nt={class:`ta-r font-mono`},rt={class:`ta-r font-mono`},it={class:`ta-r font-mono`},at={class:`ta-r font-mono text-error`},ot={class:`ta-r font-mono text-warning`},st={class:`ta-r font-mono text-success`},ct={class:`ta-r font-mono text-purple`},lt={class:`rn-tfoot`},ut={class:`ta-r font-mono`},dt={class:`ta-r font-mono text-error`},ft={class:`ta-r font-mono text-warning`},pt={class:`ta-r font-mono text-success`},mt={class:`ta-r font-mono text-purple`},ht={key:4,class:`rn-table-wrap`},gt={class:`rn-table`},_t={class:`font-weight-medium`},vt={class:`ta-c text-caption font-mono`,style:{color:`rgba(var(--v-theme-on-surface),.5)`}},yt={class:`ta-r`},bt={class:`ta-r font-mono`},N={class:`ta-r font-mono`},xt={class:`ta-r font-mono text-purple`},St={class:`ta-r`},Ct={class:`pct-bar-wrap`},wt={class:`pct-label`},Tt={class:`rn-tfoot`},Et={class:`ta-r font-mono`},Dt={class:`ta-r font-mono text-purple`},Ot={key:5,class:`rn-table-wrap`},kt={class:`rn-table`},At={class:`periodo-label`},jt={class:`periodo-sub`},Mt={class:`ta-r font-mono`},Nt={class:`ta-r font-mono`},Pt={class:`ta-r font-mono`},Ft={class:`ta-r font-mono`},It={class:`ta-r font-mono`},Lt={class:`ta-r font-mono`},Rt={class:`ta-r font-mono`},zt={class:`ta-r font-mono`},Bt={class:`ta-r font-mono text-error font-weight-bold`},Vt={class:`rn-tfoot`},Ht={class:`ta-r font-mono`},Ut={class:`ta-r font-mono`},Wt={class:`ta-r font-mono`},Gt={class:`ta-r font-mono`},Kt={class:`ta-r font-mono`},qt={class:`ta-r font-mono`},Jt={class:`ta-r font-mono`},Yt={class:`ta-r font-mono`},Xt={class:`ta-r font-mono text-error font-weight-bold`},P=c({__name:`ReporteNominaView`,setup(c){let P=i(),F=()=>P.empresaCodigo||P.empresa||localStorage.getItem(`empresaActual`),I=a(!1),L=a(!1),R=a(null),z=a(null);async function Zt(e){if(e){z.value=e.id;try{let t=String(e.semana_inicio).split(`T`)[0],n=String(e.semana_fin).split(`T`)[0],r={empresa:F(),fechaInicio:t,fechaFin:n},[i,a]=await Promise.all([fetch(`${o}/nomina/reporte?${new URLSearchParams({...r,vista:`horas`})}`).then(e=>e.json()),fetch(`${o}/nomina/reporte?${new URLSearchParams({...r,vista:`horas_ccosto`})}`).then(e=>e.json())]),s=i?.data||[],c=a?.data||[],l=s.reduce((e,t)=>({reg:e.reg+(parseFloat(t.horas_regulares)||0),ot:e.ot+(parseFloat(t.horas_overtime)||0),dias:e.dias+(parseFloat(t.dias_trabajados)||0),bruto:e.bruto+(parseFloat(t.total_bruto)||0)}),{reg:0,ot:0,dias:0,bruto:0}),u=s.map(e=>`
      <tr>
        <td>${e.nombre}</td>
        <td class="c"><span class="badge ${e.tipo_empleado===`W2`?`w2`:`c1099`}">${e.tipo_empleado}</span></td>
        <td class="c"><span class="badge tipo">${e.tipo_salario}</span></td>
        <td>${X(e.salario_base)}</td>
        <td>${+e.horas_regulares?Z(e.horas_regulares):`—`}</td>
        <td class="text-amber">${+e.horas_overtime?Z(e.horas_overtime):`—`}</td>
        <td>${+e.dias_trabajados||`—`}</td>
        <td class="b">${X(e.total_bruto)}</td>
      </tr>`).join(``),d={};for(let e of c){let t=e.ccosto_nombre||e.ccosto;d[t]=(d[t]||0)+(parseFloat(e.horas)||0)}let f=Object.keys(d).sort((e,t)=>d[t]-d[e]),p=new Map;for(let e of c){p.has(e.empleado_id)||p.set(e.empleado_id,{nombre:e.nombre,horas:{},total:0});let t=p.get(e.empleado_id),n=e.ccosto_nombre||e.ccosto,r=parseFloat(e.horas)||0;t.horas[n]=(t.horas[n]||0)+r,t.total+=r}let m=[...p.values()].sort((e,t)=>t.total-e.total),h=m.reduce((e,t)=>e+t.total,0),g=m.map(e=>`
      <tr>
        <td>${e.nombre}</td>
        ${f.map(t=>`<td class="${e.horas[t]?``:`cero`}">${e.horas[t]?Z(e.horas[t]):`—`}</td>`).join(``)}
        <td class="b">${Z(e.total)}</td>
      </tr>`).join(``),_=`<!DOCTYPE html><html><head><meta charset="UTF-8">
      <title>Horas Trabajadas ${Q(t)} - ${Q(n)}</title>
      <style>
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body { font-family: Arial, sans-serif; font-size: 11px; color: #111; padding: 24px; background: white; }
      h1 { font-size: 18px; font-weight: 900; color: #be185d; margin-bottom: 4px; }
      .sub { font-size: 11px; color: #888; margin-bottom: 22px; }
      .section { margin-bottom: 30px; }
      .section-title { font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: .8px; color: #be185d; border-bottom: 2px solid #ec4899; padding-bottom: 4px; margin-bottom: 10px; }
      table { width: 100%; border-collapse: collapse; font-size: 10px; }
      th { background: #fdf2f8; padding: 5px 9px; text-align: right; font-size: 9px; font-weight: 700; letter-spacing: .5px; text-transform: uppercase; color: #9ca3af; border-bottom: 1px solid #e5e7eb; white-space: nowrap; }
      th:first-child { text-align: left; }
      td { padding: 4px 9px; text-align: right; border-bottom: 1px solid #f3f4f6; }
      td:first-child { text-align: left; font-weight: 500; }
      td.c { text-align: center; }
      td.b { font-weight: 700; }
      td.cero { color: #d1d5db; }
      tr:nth-child(even) { background: #fafafa; }
      .tfoot td { background: #fdf2f8; font-weight: 700; font-size: 10.5px; border-top: 2px solid #f9a8d4; padding: 5px 9px; }
      .badge { font-size: 8.5px; font-weight: 700; padding: 1px 6px; border-radius: 3px; white-space: nowrap; }
      .w2    { background: #dcfce7; color: #15803d; }
      .c1099 { background: #FFF4D6; color: #C88A00; }
      .tipo  { background: #f3f4f6; color: #4b5563; }
      .text-amber { color: #b45309; }
      @media print { body { padding: 12px; } .section { page-break-inside: avoid; } }
    </style></head>
      <body>
        <h1>HORAS TRABAJADAS</h1>
        <div class="sub">Semana del ${Q(t)} al ${Q(n)}</div>

        <div class="section">
          <div class="section-title">Por Trabajador</div>
          <table>
            <thead><tr>
              <th>TRABAJADOR</th><th style="text-align:center">TIPO</th>
              <th style="text-align:center">SALARIO BASE</th><th>VALOR</th>
              <th>H. REG.</th><th>H. EXTRA</th><th>DÍAS</th><th>BRUTO</th>
            </tr></thead>
            <tbody>${u||`<tr><td colspan="8">Sin datos</td></tr>`}</tbody>
            <tfoot><tr class="tfoot">
              <td colspan="4">TOTAL ${s.length} TRABAJADORES</td>
              <td>${Z(l.reg)}</td>
              <td class="text-amber">${Z(l.ot)}</td>
              <td>${l.dias||`—`}</td>
              <td>${X(l.bruto)}</td>
            </tr></tfoot>
          </table>
        </div>

        <div class="section">
          <div class="section-title">Horas por Centro de Costo</div>
          <table>
            <thead><tr>
              <th>TRABAJADOR</th>${f.map(e=>`<th>${e}</th>`).join(``)}<th>TOTAL</th>
            </tr></thead>
            <tbody>${g||`<tr><td colspan="${f.length+2}">Sin datos</td></tr>`}</tbody>
            <tfoot><tr class="tfoot">
              <td>TOTAL</td>
              ${f.map(e=>`<td>${Z(d[e])}</td>`).join(``)}
              <td>${Z(h)}</td>
            </tr></tfoot>
          </table>
        </div>
      </body></html>`,v=window.open(``,`_blank`);if(!v){alert(`Activa los pop-ups para generar el informe`);return}v.document.write(_),v.document.close(),v.focus()}catch(e){console.error(`Error generando el informe de horas:`,e),alert(`No se pudo generar el informe. Revisa la consola para el detalle.`)}finally{z.value=null}}}function Qt(e,t){if(!e||!t)return 0;let[n,r,i]=String(e).split(`T`)[0].split(`-`).map(Number),[a,o,s]=String(t).split(`T`)[0].split(`-`).map(Number);return Math.round((Date.UTC(a,o-1,s)-Date.UTC(n,r-1,i))/864e5)+1}let B=a(null),V=a([]),H=a(`periodo`);a({periodo:[],empleado:[],ccosto:[],impuestos:[]});let U=new Date().getFullYear(),W=a({fechaInicio:`${U}-01-01`,fechaFin:`${U}-12-31`}),$t=[{val:`periodo`,label:`Por Período`,icon:`mdi-calendar-range-outline`},{val:`meses`,label:`Por Mes`,icon:`mdi-calendar-month-outline`},{val:`empleado`,label:`Por Empleado`,icon:`mdi-account-group-outline`},{val:`ccosto`,label:`Por Centro de Costo`,icon:`mdi-sitemap-outline`},{val:`impuestos`,label:`Impuestos y Taxes`,icon:`mdi-receipt-text-outline`}],en=[`Enero`,`Febrero`,`Marzo`,`Abril`,`Mayo`,`Junio`,`Julio`,`Agosto`,`Septiembre`,`Octubre`,`Noviembre`,`Diciembre`];function tn(e){if(!e)return`—`;let[t,n]=String(e).split(`-`);return`${en[parseInt(n,10)-1]||n} ${t}`}let G=[`total_bruto`,`total_deducciones`,`total_aportes_er`,`total_neto`,`costo_empresa`];function K(e){let t=new Map;for(let n of e){t.has(n.mes)||t.set(n.mes,{mes:n.mes,nombre:tn(n.mes),filas:[],totales:Object.fromEntries(G.map(e=>[e,0])),dias:0,horas:0});let e=t.get(n.mes);e.filas.push(n);for(let t of G)e.totales[t]+=parseFloat(n[t]||0);e.dias+=parseFloat(n.dias_en_mes||0),e.horas+=parseFloat(n.horas_en_mes||0)}return[...t.values()]}let nn=v(()=>K(V.value)),rn=v(()=>V.value.reduce((e,t)=>e+parseFloat(t.costo_bruto||0),0)),q=v(()=>V.value.reduce((e,t)=>e+parseFloat(t.costo_total||0),0));function J(e){let t=q.value;return t>0?parseFloat(e)/t*100:0}async function Y(){I.value=!0;try{let e=F(),t=new URLSearchParams({empresa:e,fechaInicio:W.value.fechaInicio,fechaFin:W.value.fechaFin,vista:H.value}),n=await(await fetch(`${o}/nomina/reporte?${t}`)).json();if(!n.success)throw Error(n.error);B.value=n.kpis,V.value=n.data||[]}catch(e){console.error(e)}finally{I.value=!1}}async function an(e){H.value=e,await Y()}function X(e){return`$`+(parseFloat(e)||0).toLocaleString(`en-US`,{minimumFractionDigits:2,maximumFractionDigits:2})}function Z(e){return(parseFloat(e)||0).toLocaleString(`en-US`,{minimumFractionDigits:2,maximumFractionDigits:2})}function Q(e){if(!e)return`—`;let[t,n,r]=String(e).split(`T`)[0].split(`-`);return`${n}/${r}/${t}`}async function on(){if(B.value){L.value=!0;try{await $(W.value.fechaInicio,W.value.fechaFin)}finally{L.value=!1}}}async function sn(e){if(e){R.value=e.id;try{await $(String(e.semana_inicio).split(`T`)[0],String(e.semana_fin).split(`T`)[0])}finally{R.value=null}}}async function $(e,t){try{let n={empresa:F(),fechaInicio:e,fechaFin:t},r=Qt(e,t)<=7,[i,a,s,c,l]=await Promise.all([fetch(`${o}/nomina/reporte?${new URLSearchParams({...n,vista:`periodo`})}`).then(e=>e.json()),fetch(`${o}/nomina/reporte?${new URLSearchParams({...n,vista:`meses`})}`).then(e=>e.json()),fetch(`${o}/nomina/reporte?${new URLSearchParams({...n,vista:`empleado`})}`).then(e=>e.json()),fetch(`${o}/nomina/reporte?${new URLSearchParams({...n,vista:`ccosto`})}`).then(e=>e.json()),fetch(`${o}/nomina/reporte?${new URLSearchParams({...n,vista:`impuestos`})}`).then(e=>e.json())]),u=i.kpis||B.value,d=i.data||[],f=K(a.data||[]),p=s.data||[],m=c.data||[],h=l.data||[],g=m.reduce((e,t)=>e+parseFloat(t.costo_bruto||0),0),_=m.reduce((e,t)=>e+parseFloat(t.costo_total||0),0);h.reduce((e,t)=>e+parseFloat(t.total_impuestos||0),0);let v=`
      <div class="section">
        <div class="section-title">Por Período</div>
        <table>
          <thead><tr>
            <th>PERÍODO</th><th>EMPL.</th><th>BRUTO</th><th>DEDUCCIONES</th><th>APORTES ER</th><th>NETO</th><th>COSTO EMPRESA</th>
          </tr></thead>
          <tbody>
            ${d.map(e=>`<tr>
              <td>${Q(e.semana_inicio)} — ${Q(e.semana_fin)}</td>
              <td>${e.empleados}</td>
              <td>${X(e.total_bruto)}</td>
              <td class="text-red">${X(e.total_deducciones)}</td>
              <td class="text-amber">${X(e.total_aportes_er)}</td>
              <td class="text-green">${X(e.total_neto)}</td>
              <td class="text-purple">${X(e.costo_empresa)}</td>
            </tr>`).join(``)}
          </tbody>
          <tfoot><tr class="tfoot">
            <td>TOTAL</td><td>${u.total_empleados}</td>
            <td>${X(u.total_bruto)}</td>
            <td class="text-red">${X(u.total_deducciones)}</td>
            <td class="text-amber">${X(u.total_aportes_er)}</td>
            <td class="text-green">${X(u.total_neto)}</td>
            <td class="text-purple">${X(u.costo_total_empresa)}</td>
          </tr></tfoot>
        </table>
      </div>`,y=`
      <div class="section">
        <div class="section-title">Reparto por Mes</div>
        <div class="nota">Las nóminas que cruzan dos meses se reparten según las horas trabajadas en cada mes; si no hay horario cargado, por días calendario.</div>
        <table>
          <thead><tr>
            <th>MES / NÓMINA</th><th>DÍAS</th><th>HORAS</th><th>% NÓM.</th><th>BRUTO</th><th>DEDUCCIONES</th><th>APORTES ER</th><th>NETO</th><th>COSTO EMPRESA</th>
          </tr></thead>
          <tbody>
            ${f.map(e=>`
              <tr class="mes-head">
                <td>${e.nombre} <span style="font-weight:400;color:#9ca3af">(${e.filas.length} nómina${e.filas.length===1?``:`s`})</span></td>
                <td>${e.dias}</td>
                <td>${Z(e.horas)}</td>
                <td>—</td>
                <td>${X(e.totales.total_bruto)}</td>
                <td class="text-red">${X(e.totales.total_deducciones)}</td>
                <td class="text-amber">${X(e.totales.total_aportes_er)}</td>
                <td class="text-green">${X(e.totales.total_neto)}</td>
                <td class="text-purple">${X(e.totales.costo_empresa)}</td>
              </tr>
              ${e.filas.map(e=>`<tr>
                <td style="padding-left:24px">
                  ${Q(e.semana_inicio)} — ${Q(e.semana_fin)}
                  ${e.periodo_partido?`<span class="badge parcial">PARCIAL</span>`:``}
                </td>
                <td>${e.dias_en_mes}</td>
                <td>${Z(e.horas_en_mes)}</td>
                <td>${Z(e.porcentaje)}%</td>
                <td>${X(e.total_bruto)}</td>
                <td class="text-red">${X(e.total_deducciones)}</td>
                <td class="text-amber">${X(e.total_aportes_er)}</td>
                <td class="text-green">${X(e.total_neto)}</td>
                <td class="text-purple">${X(e.costo_empresa)}</td>
              </tr>`).join(``)}
            `).join(``)}
          </tbody>
          <tfoot><tr class="tfoot">
            <td colspan="4">TOTAL</td>
            <td>${X(u.total_bruto)}</td>
            <td class="text-red">${X(u.total_deducciones)}</td>
            <td class="text-amber">${X(u.total_aportes_er)}</td>
            <td class="text-green">${X(u.total_neto)}</td>
            <td class="text-purple">${X(u.costo_total_empresa)}</td>
          </tr></tfoot>
        </table>
      </div>`,b=`
      <div class="section">
        <div class="section-title">Por Empleado</div>
        <table>
          <thead><tr>
            <th>EMPLEADO</th><th>TIPO</th><th>NÓM.</th><th>HRS REG</th><th>HRS OT</th><th>BRUTO</th><th>DEDUCCIONES</th><th>APORTES ER</th><th>NETO</th><th>COSTO EMP.</th>
          </tr></thead>
          <tbody>
            ${p.map(e=>`<tr>
              <td>${e.nombre||`—`}</td>
              <td><span class="badge ${e.tipo_empleado===`W2`?`w2`:`c1099`}">${e.tipo_empleado||`—`}</span></td>
              <td>${e.total_nominas}</td>
              <td>${Z(e.horas_regulares)}</td>
              <td>${Z(e.horas_overtime)}</td>
              <td>${X(e.total_bruto)}</td>
              <td class="text-red">${X(e.total_deducciones)}</td>
              <td class="text-amber">${X(e.total_aportes_er)}</td>
              <td class="text-green">${X(e.total_neto)}</td>
              <td class="text-purple">${X(e.costo_empresa)}</td>
            </tr>`).join(``)}
          </tbody>
          <tfoot><tr class="tfoot">
            <td colspan="5">TOTAL</td>
            <td>${X(u.total_bruto)}</td>
            <td class="text-red">${X(u.total_deducciones)}</td>
            <td class="text-amber">${X(u.total_aportes_er)}</td>
            <td class="text-green">${X(u.total_neto)}</td>
            <td class="text-purple">${X(u.costo_total_empresa)}</td>
          </tr></tfoot>
        </table>
      </div>`,x=`
      <div class="section">
        <div class="section-title">Por Centro de Costo</div>
        <table>
          <thead><tr>
            <th>CENTRO DE COSTO</th><th>CÓD.</th><th>EMPL.</th><th>HORAS</th><th>COSTO BRUTO</th><th>COSTO TOTAL</th><th>% DEL TOTAL</th>
          </tr></thead>
          <tbody>
            ${m.map(e=>{let t=_>0?(parseFloat(e.costo_total)/_*100).toFixed(1):`0.0`,n=Math.max(2,Math.round(parseFloat(t)));return`<tr>
                <td>${e.ccosto_nombre}</td>
                <td>${e.ccosto}</td>
                <td>${e.empleados}</td>
                <td>${Z(e.horas)}</td>
                <td>${X(e.costo_bruto)}</td>
                <td class="text-purple">${X(e.costo_total)}</td>
                <td><span class="pct-bar" style="width:${n}px"></span> ${t}%</td>
              </tr>`}).join(``)}
          </tbody>
          <tfoot><tr class="tfoot">
            <td colspan="4">TOTAL</td>
            <td>${X(g)}</td>
            <td class="text-purple">${X(_)}</td>
            <td>100%</td>
          </tr></tfoot>
        </table>
      </div>`,S=`
      <div class="section">
        <div class="section-title">Impuestos y Taxes</div>
        <table>
          <thead><tr>
            <th>PERÍODO</th><th>FED.INC.TAX</th><th>SS EMP.</th><th>SS ER</th><th>MED.EMP.</th><th>MED.ER</th><th>FUTA</th><th>SUTA</th><th>W.COMP</th><th class="text-red">TOTAL IMP.</th>
          </tr></thead>
          <tbody>
            ${h.map(e=>`<tr>
              <td>${Q(e.semana_inicio)} — ${Q(e.semana_fin)}</td>
              <td>${X(e.federal_income_tax)}</td>
              <td>${X(e.ss_emp)}</td>
              <td>${X(e.ss_er)}</td>
              <td>${X(e.medicare_emp)}</td>
              <td>${X(e.medicare_er)}</td>
              <td>${X(e.futa)}</td>
              <td>${X(e.suta)}</td>
              <td>${X(e.workers_comp)}</td>
              <td class="text-red" style="font-weight:700">${X(e.total_impuestos)}</td>
            </tr>`).join(``)}
          </tbody>
          <tfoot><tr class="tfoot">
            <td>TOTAL</td>
            <td>${X(u.federal_income_tax)}</td>
            <td>${X(u.social_security_emp)}</td>
            <td>${X(u.social_security_er)}</td>
            <td>${X(u.medicare_emp)}</td>
            <td>${X(u.medicare_er)}</td>
            <td>${X(u.futa)}</td>
            <td>${X(u.suta)}</td>
            <td>${X(u.workers_comp)}</td>
            <td class="text-red">${X(+u.federal_income_tax+ +u.social_security_emp+ +u.social_security_er+ +u.medicare_emp+ +u.medicare_er+ +u.futa+ +u.suta+ +u.workers_comp)}</td>
          </tr></tfoot>
        </table>
      </div>`,C=`
      <div class="kpi-row">
        <div class="kpi"><div class="kpi-lbl">BRUTO PAGADO</div><div class="kpi-val">${X(u.total_bruto)}</div></div>
        <div class="kpi"><div class="kpi-lbl">DEDUCCIONES EMP.</div><div class="kpi-val text-red">${X(u.total_deducciones)}</div></div>
        <div class="kpi"><div class="kpi-lbl">NETO PAGADO</div><div class="kpi-val text-green">${X(u.total_neto)}</div></div>
        <div class="kpi"><div class="kpi-lbl">APORTES EMPLEADOR</div><div class="kpi-val text-amber">${X(u.total_aportes_er)}</div></div>
        <div class="kpi"><div class="kpi-lbl">COSTO TOTAL EMPRESA</div><div class="kpi-val text-purple">${X(u.costo_total_empresa)}</div></div>
        <div class="kpi"><div class="kpi-lbl">NÓMINAS / EMPLEADOS</div><div class="kpi-val">${u.total_nominas} / ${u.total_empleados}</div></div>
      </div>`,w=`<!DOCTYPE html><html><head><meta charset="UTF-8">
      <title>Reporte de Nómina</title>
      <style>
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body { font-family: Arial, sans-serif; font-size: 11px; color: #111; padding: 24px; background: white; }
      h1 { font-size: 18px; font-weight: 900; color: #be185d; margin-bottom: 4px; }
      .sub { font-size: 11px; color: #888; margin-bottom: 20px; }
      .kpi-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 28px; }
      .kpi { border: 1px solid #e5e7eb; border-radius: 8px; padding: 10px 14px; border-left: 3px solid #ec4899; }
      .kpi-lbl { font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: .6px; color: #9ca3af; margin-bottom: 3px; }
      .kpi-val { font-size: 15px; font-weight: 800; font-family: monospace; }
      .section { margin-bottom: 36px; }
      .section-title { font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: .8px; color: #be185d; border-bottom: 2px solid #ec4899; padding-bottom: 4px; margin-bottom: 10px; }
      table { width: 100%; border-collapse: collapse; font-size: 10px; }
      th { background: #fdf2f8; padding: 4px 10px; text-align: right; font-size: 9px; font-weight: 700; letter-spacing: .5px; text-transform: uppercase; color: #9ca3af; border-bottom: 1px solid #e5e7eb; }
      th:first-child { text-align: left; }
      td { padding: 4px 10px; text-align: right; border-bottom: 1px solid #f3f4f6; }
      td:first-child { text-align: left; font-weight: 500; }
      tr:nth-child(even) { background: #fafafa; }
      .tfoot td { background: #fdf2f8; font-weight: 700; font-size: 11px; border-top: 2px solid #f9a8d4; padding: 5px 10px; }
      .text-red  { color: #ef4444; }
      .text-green{ color: #22c55e; }
      .text-amber{ color: #f59e0b; }
      .text-purple{color: #C88A00; }
      .badge { font-size: 9px; font-weight: 700; padding: 1px 5px; border-radius: 3px; }
      .w2    { background: #FFF4D6; color: #C88A00; }
      .c1099 { background: #fef3c7; color: #b45309; }
      .parcial { background: #fef3c7; color: #b45309; margin-left: 6px; }
      .nota { font-size: 9.5px; color: #6b7280; background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 5px; padding: 5px 8px; margin-bottom: 8px; }
      tr.mes-head td { background: #FFF4D6; font-weight: 700; border-top: 1.5px solid #FFF4D6; }
      tr.mes-head td:first-child { color: #C88A00; }
      .pct-bar { height: 5px; border-radius: 3px; background: linear-gradient(90deg,#ec4899,#C88A00); display: inline-block; min-width: 2px; }
      @media print { body { padding: 12px; } }
    </style></head>
      <body>
        <h1>${r?`NÓMINA`:`REPORTE DE NÓMINA`}</h1>
        <div class="sub">${r?`Semana del ${Q(e)} al ${Q(t)}`:`Período: ${Q(e)} — ${Q(t)}`}</div>
        ${C}
        ${v}
        ${y}
        ${b}
        ${x}
        ${S}
      </body></html>`,T=window.open(``,`_blank`);if(!T){alert(`Activa los pop-ups para generar el PDF`);return}T.document.write(w),T.document.close(),T.focus()}catch(e){console.error(`Error generando el PDF de nómina:`,e),alert(`No se pudo generar el PDF. Revisa la consola para el detalle.`)}}return _(Y),(i,a)=>{let o=r(`CampoFecha`);return g(),m(w,null,{default:n(()=>[h(`div`,ee,[d(T,{title:`Reporte de Nómina`,description:`Análisis de costos por período, empleado, centro de costo e impuestos`,crumbs:[`Nómina`,`Reportes`,`Reporte de Nómina`]}),h(`div`,te,[h(`div`,ne,[h(`div`,re,[a[2]||=h(`div`,{class:`filter-label`},`FECHA INICIO`,-1),d(o,{modelValue:W.value.fechaInicio,"onUpdate:modelValue":a[0]||=e=>W.value.fechaInicio=e,variant:`outlined`,density:`compact`,"hide-details":``,style:{"min-width":`160px`}},null,8,[`modelValue`])]),h(`div`,ie,[a[3]||=h(`div`,{class:`filter-label`},`FECHA FIN`,-1),d(o,{modelValue:W.value.fechaFin,"onUpdate:modelValue":a[1]||=e=>W.value.fechaFin=e,variant:`outlined`,density:`compact`,"hide-details":``,style:{"min-width":`160px`}},null,8,[`modelValue`])]),d(l,{color:`secondary`,variant:`flat`,rounded:`lg`,loading:I.value,onClick:Y,height:`40`},{default:n(()=>[d(e,{start:``},{default:n(()=>[...a[4]||=[C(`mdi-magnify`,-1)]]),_:1}),a[5]||=C(`Generar Reporte `,-1)]),_:1},8,[`loading`]),d(S),B.value?(g(),m(l,{key:0,variant:`flat`,color:`secondary`,rounded:`lg`,height:`40`,loading:L.value,disabled:R.value!==null,onClick:on,title:`Informe consolidado de todo el período filtrado`},{default:n(()=>[d(e,{start:``},{default:n(()=>[...a[6]||=[C(`mdi-file-pdf-box`,-1)]]),_:1}),a[7]||=C(`Exportar todo el período `,-1)]),_:1},8,[`loading`,`disabled`])):u(``,!0)])]),I.value?(g(),m(t,{key:0,indeterminate:``,color:`secondary`,height:`3`,class:`mb-4`})):u(``,!0),B.value?(g(),x(`div`,ae,[d(E,{index:0,label:`Bruto Pagado`,value:X(B.value.total_bruto),icon:`mdi-cash-multiple`,color:`var(--indigo)`},null,8,[`value`]),d(E,{index:1,label:`Deducciones Emp.`,value:X(B.value.total_deducciones),icon:`mdi-minus-circle-outline`,color:`var(--error)`,"value-color":`var(--error)`},null,8,[`value`]),d(E,{index:2,label:`Neto Pagado`,value:X(B.value.total_neto),icon:`mdi-bank-transfer-out`,color:`var(--success)`,"value-color":`var(--success)`},null,8,[`value`]),d(E,{index:3,label:`Aportes Empleador`,value:X(B.value.total_aportes_er),icon:`mdi-office-building-outline`,color:`var(--gold)`,"value-color":`var(--gold)`},null,8,[`value`]),d(E,{index:4,label:`Costo Total Empresa`,value:X(B.value.costo_total_empresa),icon:`mdi-domain`,color:`var(--indigo)`,"value-color":`var(--indigo)`},null,8,[`value`]),d(E,{index:5,label:`Nóminas / Empleados`,value:`${B.value.total_nominas} / ${B.value.total_empleados}`,icon:`mdi-account-group-outline`,color:`var(--indigo)`,"value-color":`var(--indigo)`},null,8,[`value`])])):u(``,!0),B.value||V.value.length?(g(),x(`div`,oe,[h(`div`,se,[(g(),x(p,null,s($t,t=>h(`button`,{key:t.val,class:f([`rn-tab`,{"rn-tab--active":H.value===t.val}]),onClick:e=>an(t.val)},[d(e,{size:`15`,class:`mr-1`},{default:n(()=>[C(b(t.icon),1)]),_:2},1024),C(b(t.label),1)],10,ce)),64))]),!I.value&&V.value.length===0?(g(),x(`div`,le,[d(e,{size:`40`,color:`rgba(var(--v-theme-on-surface),.15)`,class:`mb-2`},{default:n(()=>[...a[8]||=[C(`mdi-file-search-outline`,-1)]]),_:1}),a[9]||=h(`div`,null,`No hay nóminas aprobadas en el período seleccionado`,-1)])):H.value===`periodo`&&V.value.length?(g(),x(`div`,ue,[h(`table`,de,[a[14]||=h(`thead`,null,[h(`tr`,null,[h(`th`,null,`PERÍODO`),h(`th`,{class:`ta-r`},`EMPLEADOS`),h(`th`,{class:`ta-r`},`BRUTO`),h(`th`,{class:`ta-r`},`DEDUCCIONES`),h(`th`,{class:`ta-r`},`APORTES ER`),h(`th`,{class:`ta-r`},`NETO`),h(`th`,{class:`ta-r`},`COSTO EMPRESA`),h(`th`,{class:`ta-c`},`PDF`)])],-1),h(`tbody`,null,[(g(!0),x(p,null,s(V.value,t=>(g(),x(`tr`,{key:t.id},[h(`td`,null,[h(`div`,fe,b(Q(t.semana_inicio)),1),h(`div`,pe,`al `+b(Q(t.semana_fin)),1)]),h(`td`,me,b(t.empleados),1),h(`td`,he,b(X(t.total_bruto)),1),h(`td`,ge,b(X(t.total_deducciones)),1),h(`td`,_e,b(X(t.total_aportes_er)),1),h(`td`,ve,b(X(t.total_neto)),1),h(`td`,ye,b(X(t.costo_empresa)),1),h(`td`,be,[d(l,{icon:``,variant:`text`,size:`x-small`,color:`secondary`,loading:R.value===t.id,disabled:L.value||R.value!==null&&R.value!==t.id,title:`PDF de la nómina del ${Q(t.semana_inicio)} al ${Q(t.semana_fin)}`,onClick:e=>sn(t)},{default:n(()=>[d(e,{size:`19`},{default:n(()=>[...a[10]||=[C(`mdi-file-pdf-box`,-1)]]),_:1})]),_:1},8,[`loading`,`disabled`,`title`,`onClick`]),d(l,{icon:``,variant:`text`,size:`x-small`,color:`primary`,loading:z.value===t.id,disabled:z.value!==null&&z.value!==t.id,title:`Horas trabajadas del ${Q(t.semana_inicio)} al ${Q(t.semana_fin)}`,onClick:e=>Zt(t)},{default:n(()=>[d(e,{size:`19`},{default:n(()=>[...a[11]||=[C(`mdi-clock-outline`,-1)]]),_:1})]),_:1},8,[`loading`,`disabled`,`title`,`onClick`])])]))),128))]),h(`tfoot`,null,[h(`tr`,xe,[a[12]||=h(`td`,null,[h(`strong`,null,`TOTAL`)],-1),h(`td`,D,b(B.value.total_empleados),1),h(`td`,O,b(X(B.value.total_bruto)),1),h(`td`,k,b(X(B.value.total_deducciones)),1),h(`td`,A,b(X(B.value.total_aportes_er)),1),h(`td`,j,b(X(B.value.total_neto)),1),h(`td`,M,b(X(B.value.costo_total_empresa)),1),a[13]||=h(`td`,null,null,-1)])])])])):H.value===`meses`&&V.value.length?(g(),x(`div`,Se,[h(`div`,Ce,[d(e,{size:`15`,color:`var(--indigo)`},{default:n(()=>[...a[15]||=[C(`mdi-information-outline`,-1)]]),_:1}),a[16]||=h(`span`,null,[C(` Las nóminas que cruzan dos meses se reparten entre ellos según las `),h(`strong`,null,`horas trabajadas en cada mes`),C(`. Cuando la nómina no tiene horario cargado, el reparto se hace por días calendario. `)],-1)]),h(`table`,we,[a[22]||=h(`thead`,null,[h(`tr`,null,[h(`th`,null,`MES / NÓMINA`),h(`th`,{class:`ta-r`},`DÍAS`),h(`th`,{class:`ta-r`},`HORAS`),h(`th`,{class:`ta-r`},`% NÓMINA`),h(`th`,{class:`ta-r`},`BRUTO`),h(`th`,{class:`ta-r`},`DEDUCCIONES`),h(`th`,{class:`ta-r`},`APORTES ER`),h(`th`,{class:`ta-r`},`NETO`),h(`th`,{class:`ta-r`},`COSTO EMPRESA`)])],-1),h(`tbody`,null,[(g(!0),x(p,null,s(nn.value,t=>(g(),x(p,{key:t.mes},[h(`tr`,Te,[h(`td`,null,[d(e,{size:`15`,class:`mr-1`},{default:n(()=>[...a[17]||=[C(`mdi-calendar-month-outline`,-1)]]),_:1}),h(`strong`,null,b(t.nombre),1),h(`span`,Ee,b(t.filas.length)+` nómina`+b(t.filas.length===1?``:`s`),1)]),h(`td`,De,b(t.dias),1),h(`td`,Oe,b(Z(t.horas)),1),a[18]||=h(`td`,{class:`ta-r`},`—`,-1),h(`td`,ke,b(X(t.totales.total_bruto)),1),h(`td`,Ae,b(X(t.totales.total_deducciones)),1),h(`td`,je,b(X(t.totales.total_aportes_er)),1),h(`td`,Me,b(X(t.totales.total_neto)),1),h(`td`,Ne,b(X(t.totales.costo_empresa)),1)]),(g(!0),x(p,null,s(t.filas,r=>(g(),x(`tr`,{key:t.mes+`_`+r.liquidacion_id,class:`rn-mes-detalle`},[h(`td`,null,[h(`div`,Pe,[C(b(Q(r.semana_inicio))+` — `+b(Q(r.semana_fin))+` `,1),r.periodo_partido?(g(),x(`span`,Fe,[d(e,{size:`10`},{default:n(()=>[...a[19]||=[C(`mdi-call-split`,-1)]]),_:1}),a[20]||=C(`PARCIAL `,-1)])):u(``,!0)]),h(`div`,Ie,b(r.prorrateo_por_horas?`Repartido por horas trabajadas`:`Repartido por días calendario`),1)]),h(`td`,Le,b(r.dias_en_mes),1),h(`td`,Re,b(Z(r.horas_en_mes)),1),h(`td`,ze,b(Z(r.porcentaje))+`%`,1),h(`td`,Be,b(X(r.total_bruto)),1),h(`td`,Ve,b(X(r.total_deducciones)),1),h(`td`,He,b(X(r.total_aportes_er)),1),h(`td`,Ue,b(X(r.total_neto)),1),h(`td`,We,b(X(r.costo_empresa)),1)]))),128))],64))),128))]),h(`tfoot`,null,[h(`tr`,Ge,[a[21]||=h(`td`,{colspan:`4`},[h(`strong`,null,`TOTAL`)],-1),h(`td`,Ke,b(X(B.value.total_bruto)),1),h(`td`,qe,b(X(B.value.total_deducciones)),1),h(`td`,Je,b(X(B.value.total_aportes_er)),1),h(`td`,Ye,b(X(B.value.total_neto)),1),h(`td`,Xe,b(X(B.value.costo_total_empresa)),1)])])])])):H.value===`empleado`&&V.value.length?(g(),x(`div`,Ze,[h(`table`,Qe,[a[24]||=h(`thead`,null,[h(`tr`,null,[h(`th`,null,`EMPLEADO`),h(`th`,{class:`ta-c`},`TIPO`),h(`th`,{class:`ta-r`},`NÓMINAS`),h(`th`,{class:`ta-r`},`HRS REG`),h(`th`,{class:`ta-r`},`HRS OT`),h(`th`,{class:`ta-r`},`BRUTO`),h(`th`,{class:`ta-r`},`DEDUCCIONES`),h(`th`,{class:`ta-r`},`APORTES ER`),h(`th`,{class:`ta-r`},`NETO`),h(`th`,{class:`ta-r`},`COSTO EMP.`)])],-1),h(`tbody`,null,[(g(!0),x(p,null,s(V.value,e=>(g(),x(`tr`,{key:e.empleado_id},[h(`td`,$e,b(e.nombre),1),h(`td`,et,[h(`span`,{class:f(e.tipo_empleado===`W2`?`badge-w2`:`badge-1099`)},b(e.tipo_empleado),3)]),h(`td`,tt,b(e.total_nominas),1),h(`td`,nt,b(Z(e.horas_regulares)),1),h(`td`,rt,b(Z(e.horas_overtime)),1),h(`td`,it,b(X(e.total_bruto)),1),h(`td`,at,b(X(e.total_deducciones)),1),h(`td`,ot,b(X(e.total_aportes_er)),1),h(`td`,st,b(X(e.total_neto)),1),h(`td`,ct,b(X(e.costo_empresa)),1)]))),128))]),h(`tfoot`,null,[h(`tr`,lt,[a[23]||=h(`td`,{colspan:`5`},[h(`strong`,null,`TOTAL`)],-1),h(`td`,ut,b(X(B.value.total_bruto)),1),h(`td`,dt,b(X(B.value.total_deducciones)),1),h(`td`,ft,b(X(B.value.total_aportes_er)),1),h(`td`,pt,b(X(B.value.total_neto)),1),h(`td`,mt,b(X(B.value.costo_total_empresa)),1)])])])])):H.value===`ccosto`&&V.value.length?(g(),x(`div`,ht,[h(`table`,gt,[a[27]||=h(`thead`,null,[h(`tr`,null,[h(`th`,null,`CENTRO DE COSTO`),h(`th`,{class:`ta-c`},`CÓD.`),h(`th`,{class:`ta-r`},`EMPLEADOS`),h(`th`,{class:`ta-r`},`HORAS`),h(`th`,{class:`ta-r`},`COSTO BRUTO`),h(`th`,{class:`ta-r`},`COSTO TOTAL`),h(`th`,{class:`ta-r`},`% DEL TOTAL`)])],-1),h(`tbody`,null,[(g(!0),x(p,null,s(V.value,e=>(g(),x(`tr`,{key:e.ccosto},[h(`td`,_t,b(e.ccosto_nombre),1),h(`td`,vt,b(e.ccosto),1),h(`td`,yt,b(e.empleados),1),h(`td`,bt,b(Z(e.horas)),1),h(`td`,N,b(X(e.costo_bruto)),1),h(`td`,xt,b(X(e.costo_total)),1),h(`td`,St,[h(`div`,Ct,[h(`div`,{class:`pct-bar`,style:y({width:J(e.costo_total)+`%`})},null,4),h(`span`,wt,b(J(e.costo_total).toFixed(1))+`%`,1)])])]))),128))]),h(`tfoot`,null,[h(`tr`,Tt,[a[25]||=h(`td`,{colspan:`4`},[h(`strong`,null,`TOTAL`)],-1),h(`td`,Et,b(X(rn.value)),1),h(`td`,Dt,b(X(q.value)),1),a[26]||=h(`td`,{class:`ta-r`},`100%`,-1)])])])])):H.value===`impuestos`&&V.value.length?(g(),x(`div`,Ot,[h(`table`,kt,[a[29]||=h(`thead`,null,[h(`tr`,null,[h(`th`,null,`PERÍODO`),h(`th`,{class:`ta-r`},`FED. INC. TAX`),h(`th`,{class:`ta-r`},`SS EMP.`),h(`th`,{class:`ta-r`},`SS ER`),h(`th`,{class:`ta-r`},`MEDICARE EMP.`),h(`th`,{class:`ta-r`},`MEDICARE ER`),h(`th`,{class:`ta-r`},`FUTA`),h(`th`,{class:`ta-r`},`SUTA`),h(`th`,{class:`ta-r`},`W.COMP`),h(`th`,{class:`ta-r text-error`},`TOTAL IMP.`)])],-1),h(`tbody`,null,[(g(!0),x(p,null,s(V.value,e=>(g(),x(`tr`,{key:e.semana_inicio},[h(`td`,null,[h(`div`,At,b(Q(e.semana_inicio)),1),h(`div`,jt,`al `+b(Q(e.semana_fin)),1)]),h(`td`,Mt,b(X(e.federal_income_tax)),1),h(`td`,Nt,b(X(e.ss_emp)),1),h(`td`,Pt,b(X(e.ss_er)),1),h(`td`,Ft,b(X(e.medicare_emp)),1),h(`td`,It,b(X(e.medicare_er)),1),h(`td`,Lt,b(X(e.futa)),1),h(`td`,Rt,b(X(e.suta)),1),h(`td`,zt,b(X(e.workers_comp)),1),h(`td`,Bt,b(X(e.total_impuestos)),1)]))),128))]),h(`tfoot`,null,[h(`tr`,Vt,[a[28]||=h(`td`,null,[h(`strong`,null,`TOTAL`)],-1),h(`td`,Ht,b(X(B.value.federal_income_tax)),1),h(`td`,Ut,b(X(B.value.social_security_emp)),1),h(`td`,Wt,b(X(B.value.social_security_er)),1),h(`td`,Gt,b(X(B.value.medicare_emp)),1),h(`td`,Kt,b(X(B.value.medicare_er)),1),h(`td`,qt,b(X(B.value.futa)),1),h(`td`,Jt,b(X(B.value.suta)),1),h(`td`,Yt,b(X(B.value.workers_comp)),1),h(`td`,Xt,b(X(+B.value.federal_income_tax+ +B.value.social_security_emp+ +B.value.social_security_er+ +B.value.medicare_emp+ +B.value.medicare_er+ +B.value.futa+ +B.value.suta+ +B.value.workers_comp)),1)])])])])):u(``,!0)])):u(``,!0)])]),_:1})}}},[[`__scopeId`,`data-v-3b86d505`]]);export{P as default};