import{t as e}from"./MainLayout.js";import{$ as t,A as n,Br as r,Fr as i,It as a,Kr as o,Lt as s,Nr as c,Nt as l,S as u,_r as d,br as f,dr as p,ei as m,gr as h,hr as g,jr as _,kr as v,mr as y,ni as b,pr as x,ri as S,x as C,yr as w}from"./index.js";import{t as T}from"./PageHeader.js";import{t as E}from"./KpiCard.js";var ee={class:`rn-container lista-std rnm-std`},te={class:`rn-filters-card`},ne={class:`rn-filters-row`},re={class:`filter-group`},ie={class:`filter-group`},ae={key:1,class:`kpi-grid`},oe={key:2,class:`rn-tabs-card`},se={class:`rn-tabs-header`},ce=[`onClick`],le={key:0,class:`rn-empty`},ue={key:1,class:`rn-table-wrap`},de={class:`rn-table`},fe={class:`periodo-linea`},pe={class:`periodo-label`},me={class:`periodo-label`},he={class:`ta-r`},ge={class:`ta-r font-mono`},_e={class:`ta-r font-mono text-error`},ve={class:`ta-r font-mono text-warning`},ye={class:`ta-r font-mono text-success`},be={class:`ta-r font-mono text-purple`},xe={class:`ta-c`},D={class:`rn-tfoot`},O={class:`ta-r`},k={class:`ta-r font-mono`},A={class:`ta-r font-mono text-error`},j={class:`ta-r font-mono text-warning`},M={class:`ta-r font-mono text-success`},Se={class:`ta-r font-mono text-purple`},Ce={key:2,class:`rn-table-wrap`},we={class:`rn-nota`},Te={class:`rn-table`},Ee={class:`rn-mes-head`},De={class:`mes-sub`},Oe={class:`ta-r font-mono`},ke={class:`ta-r font-mono`},Ae={class:`ta-r font-mono`},je={class:`ta-r font-mono text-error`},Me={class:`ta-r font-mono text-warning`},Ne={class:`ta-r font-mono text-success`},Pe={class:`ta-r font-mono text-purple`},Fe={class:`periodo-label`},Ie={key:0,class:`badge-partido`,title:`Esta nómina cruza dos meses: solo se muestra la parte que corresponde a este mes`},Le={class:`periodo-sub`},Re={class:`ta-r font-mono`},ze={class:`ta-r font-mono`},Be={class:`ta-r font-mono`},Ve={class:`ta-r font-mono`},He={class:`ta-r font-mono text-error`},Ue={class:`ta-r font-mono text-warning`},We={class:`ta-r font-mono text-success`},Ge={class:`ta-r font-mono text-purple`},Ke={class:`rn-tfoot`},qe={class:`ta-r font-mono`},Je={class:`ta-r font-mono text-error`},Ye={class:`ta-r font-mono text-warning`},Xe={class:`ta-r font-mono text-success`},Ze={class:`ta-r font-mono text-purple`},Qe={key:3,class:`rn-table-wrap`},$e={class:`rn-table`},et={class:`font-weight-medium`},tt={class:`ta-c`},nt={class:`ta-r`},rt={class:`ta-r font-mono`},it={class:`ta-r font-mono`},at={class:`ta-r font-mono`},ot={class:`ta-r font-mono text-error`},st={class:`ta-r font-mono text-warning`},ct={class:`ta-r font-mono text-success`},lt={class:`ta-r font-mono text-purple`},ut={class:`rn-tfoot`},dt={class:`ta-r font-mono`},ft={class:`ta-r font-mono text-error`},pt={class:`ta-r font-mono text-warning`},mt={class:`ta-r font-mono text-success`},ht={class:`ta-r font-mono text-purple`},gt={key:4,class:`rn-table-wrap`},_t={class:`rn-table`},vt={class:`font-weight-medium`},yt={class:`ta-c text-caption font-mono`,style:{color:`rgba(var(--v-theme-on-surface),.5)`}},bt={class:`ta-r`},xt={class:`ta-r font-mono`},St={class:`ta-r font-mono`},Ct={class:`ta-r font-mono text-purple`},wt={class:`ta-r`},Tt={class:`pct-bar-wrap`},Et={class:`pct-label`},Dt={class:`rn-tfoot`},Ot={class:`ta-r font-mono`},kt={class:`ta-r font-mono text-purple`},At={key:5,class:`rn-table-wrap`},jt={class:`rn-table`},Mt={class:`periodo-linea`},Nt={class:`periodo-label`},Pt={class:`periodo-label`},Ft={class:`ta-r font-mono`},It={class:`ta-r font-mono`},Lt={class:`ta-r font-mono`},Rt={class:`ta-r font-mono`},zt={class:`ta-r font-mono`},Bt={class:`ta-r font-mono`},Vt={class:`ta-r font-mono`},Ht={class:`ta-r font-mono`},Ut={class:`ta-r font-mono text-error font-weight-bold`},Wt={class:`rn-tfoot`},Gt={class:`ta-r font-mono`},Kt={class:`ta-r font-mono`},qt={class:`ta-r font-mono`},Jt={class:`ta-r font-mono`},Yt={class:`ta-r font-mono`},Xt={class:`ta-r font-mono`},Zt={class:`ta-r font-mono`},Qt={class:`ta-r font-mono`},$t={class:`ta-r font-mono text-error font-weight-bold`},N=l({__name:`ReporteNominaView`,setup(l){let N=a(),P=()=>N.empresaCodigo||N.empresa||localStorage.getItem(`empresaActual`),F=o(!1),I=o(!1),L=o(null),R=o(null);async function en(e){if(e){R.value=e.id;try{let t=String(e.semana_inicio).split(`T`)[0],n=String(e.semana_fin).split(`T`)[0],r={empresa:P(),fechaInicio:t,fechaFin:n},[i,a]=await Promise.all([fetch(`${s}/nomina/reporte?${new URLSearchParams({...r,vista:`horas`})}`).then(e=>e.json()),fetch(`${s}/nomina/reporte?${new URLSearchParams({...r,vista:`horas_ccosto`})}`).then(e=>e.json())]),o=i?.data||[],c=a?.data||[],l=o.reduce((e,t)=>({reg:e.reg+(parseFloat(t.horas_regulares)||0),ot:e.ot+(parseFloat(t.horas_overtime)||0),dias:e.dias+(parseFloat(t.dias_trabajados)||0),bruto:e.bruto+(parseFloat(t.total_bruto)||0)}),{reg:0,ot:0,dias:0,bruto:0}),u=o.map(e=>`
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
              <td colspan="4">TOTAL ${o.length} TRABAJADORES</td>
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
      </body></html>`,v=window.open(``,`_blank`);if(!v){alert(`Activa los pop-ups para generar el informe`);return}v.document.write(_),v.document.close(),v.focus()}catch(e){console.error(`Error generando el informe de horas:`,e),alert(`No se pudo generar el informe. Revisa la consola para el detalle.`)}finally{R.value=null}}}function tn(e,t){if(!e||!t)return 0;let[n,r,i]=String(e).split(`T`)[0].split(`-`).map(Number),[a,o,s]=String(t).split(`T`)[0].split(`-`).map(Number);return Math.round((Date.UTC(a,o-1,s)-Date.UTC(n,r-1,i))/864e5)+1}let z=o(null),B=o([]),V=o(`periodo`);o({periodo:[],empleado:[],ccosto:[],impuestos:[]});let H=new Date().getFullYear(),U=o({fechaInicio:`${H}-01-01`,fechaFin:`${H}-12-31`}),nn=[{val:`periodo`,label:`Por Período`,icon:`mdi-calendar-range-outline`},{val:`meses`,label:`Por Mes`,icon:`mdi-calendar-month-outline`},{val:`empleado`,label:`Por Empleado`,icon:`mdi-account-group-outline`},{val:`ccosto`,label:`Por Centro de Costo`,icon:`mdi-sitemap-outline`},{val:`impuestos`,label:`Impuestos y Taxes`,icon:`mdi-receipt-text-outline`}],W=[`Enero`,`Febrero`,`Marzo`,`Abril`,`Mayo`,`Junio`,`Julio`,`Agosto`,`Septiembre`,`Octubre`,`Noviembre`,`Diciembre`];function rn(e){if(!e)return`—`;let[t,n]=String(e).split(`-`);return`${W[parseInt(n,10)-1]||n} ${t}`}let G=[`total_bruto`,`total_deducciones`,`total_aportes_er`,`total_neto`,`costo_empresa`];function K(e){let t=new Map;for(let n of e){t.has(n.mes)||t.set(n.mes,{mes:n.mes,nombre:rn(n.mes),filas:[],totales:Object.fromEntries(G.map(e=>[e,0])),dias:0,horas:0});let e=t.get(n.mes);e.filas.push(n);for(let t of G)e.totales[t]+=parseFloat(n[t]||0);e.dias+=parseFloat(n.dias_en_mes||0),e.horas+=parseFloat(n.horas_en_mes||0)}return[...t.values()]}let an=x(()=>K(B.value)),on=x(()=>B.value.reduce((e,t)=>e+parseFloat(t.costo_bruto||0),0)),q=x(()=>B.value.reduce((e,t)=>e+parseFloat(t.costo_total||0),0));function J(e){let t=q.value;return t>0?parseFloat(e)/t*100:0}async function Y(){F.value=!0;try{let e=P(),t=new URLSearchParams({empresa:e,fechaInicio:U.value.fechaInicio,fechaFin:U.value.fechaFin,vista:V.value}),n=await(await fetch(`${s}/nomina/reporte?${t}`)).json();if(!n.success)throw Error(n.error);z.value=n.kpis,B.value=n.data||[]}catch(e){console.error(e)}finally{F.value=!1}}async function sn(e){V.value=e,await Y()}function X(e){return`$`+(parseFloat(e)||0).toLocaleString(`en-US`,{minimumFractionDigits:2,maximumFractionDigits:2})}function Z(e){return(parseFloat(e)||0).toLocaleString(`en-US`,{minimumFractionDigits:2,maximumFractionDigits:2})}function Q(e){if(!e)return`—`;let[t,n,r]=String(e).split(`T`)[0].split(`-`);return`${n}/${r}/${t}`}async function cn(){if(z.value){I.value=!0;try{await $(U.value.fechaInicio,U.value.fechaFin)}finally{I.value=!1}}}async function ln(e){if(e){L.value=e.id;try{await $(String(e.semana_inicio).split(`T`)[0],String(e.semana_fin).split(`T`)[0])}finally{L.value=null}}}async function $(e,t){try{let n={empresa:P(),fechaInicio:e,fechaFin:t},r=tn(e,t)<=7,[i,a,o,c,l]=await Promise.all([fetch(`${s}/nomina/reporte?${new URLSearchParams({...n,vista:`periodo`})}`).then(e=>e.json()),fetch(`${s}/nomina/reporte?${new URLSearchParams({...n,vista:`meses`})}`).then(e=>e.json()),fetch(`${s}/nomina/reporte?${new URLSearchParams({...n,vista:`empleado`})}`).then(e=>e.json()),fetch(`${s}/nomina/reporte?${new URLSearchParams({...n,vista:`ccosto`})}`).then(e=>e.json()),fetch(`${s}/nomina/reporte?${new URLSearchParams({...n,vista:`impuestos`})}`).then(e=>e.json())]),u=i.kpis||z.value,d=i.data||[],f=K(a.data||[]),p=o.data||[],m=c.data||[],h=l.data||[],g=m.reduce((e,t)=>e+parseFloat(t.costo_bruto||0),0),_=m.reduce((e,t)=>e+parseFloat(t.costo_total||0),0);h.reduce((e,t)=>e+parseFloat(t.total_impuestos||0),0);let v=`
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
      </body></html>`,T=window.open(``,`_blank`);if(!T){alert(`Activa los pop-ups para generar el PDF`);return}T.document.write(w),T.document.close(),T.focus()}catch(e){console.error(`Error generando el PDF de nómina:`,e),alert(`No se pudo generar el PDF. Revisa la consola para el detalle.`)}}return v(Y),(a,o)=>{let s=i(`CampoFecha`);return _(),g(e,null,{default:r(()=>[y(`div`,ee,[f(T,{title:`Reporte de Nómina`,description:`Análisis de costos por período, empleado, centro de costo e impuestos`,crumbs:[`Nómina`,`Reportes`,`Reporte de Nómina`]}),y(`div`,te,[y(`div`,ne,[y(`div`,re,[o[2]||=y(`div`,{class:`filter-label`},`FECHA INICIO`,-1),f(s,{modelValue:U.value.fechaInicio,"onUpdate:modelValue":o[0]||=e=>U.value.fechaInicio=e,variant:`outlined`,density:`compact`,"hide-details":``,style:{"min-width":`160px`}},null,8,[`modelValue`])]),y(`div`,ie,[o[3]||=y(`div`,{class:`filter-label`},`FECHA FIN`,-1),f(s,{modelValue:U.value.fechaFin,"onUpdate:modelValue":o[1]||=e=>U.value.fechaFin=e,variant:`outlined`,density:`compact`,"hide-details":``,style:{"min-width":`160px`}},null,8,[`modelValue`])]),f(u,{color:`primary`,variant:`flat`,rounded:`lg`,loading:F.value,onClick:Y,height:`40`},{default:r(()=>[f(t,{start:``},{default:r(()=>[...o[4]||=[w(`mdi-magnify`,-1)]]),_:1}),o[5]||=w(`Generar Reporte `,-1)]),_:1},8,[`loading`]),f(C),z.value?(_(),g(u,{key:0,variant:`flat`,color:`secondary`,rounded:`lg`,height:`40`,loading:I.value,disabled:L.value!==null,onClick:cn,title:`Informe consolidado de todo el período filtrado`},{default:r(()=>[f(t,{start:``},{default:r(()=>[...o[6]||=[w(`mdi-file-pdf-box`,-1)]]),_:1}),o[7]||=w(`Exportar todo el período `,-1)]),_:1},8,[`loading`,`disabled`])):h(``,!0)])]),F.value?(_(),g(n,{key:0,indeterminate:``,color:`secondary`,height:`3`,class:`mb-4`})):h(``,!0),z.value?(_(),d(`div`,ae,[f(E,{index:0,label:`Bruto Pagado`,value:X(z.value.total_bruto),icon:`mdi-cash-multiple`,color:`var(--indigo)`},null,8,[`value`]),f(E,{index:1,label:`Deducciones Emp.`,value:X(z.value.total_deducciones),icon:`mdi-minus-circle-outline`,color:`var(--error)`,"value-color":`var(--error)`},null,8,[`value`]),f(E,{index:2,label:`Neto Pagado`,value:X(z.value.total_neto),icon:`mdi-bank-transfer-out`,color:`var(--success)`,"value-color":`var(--success)`},null,8,[`value`]),f(E,{index:3,label:`Aportes Empleador`,value:X(z.value.total_aportes_er),icon:`mdi-office-building-outline`,color:`var(--gold)`,"value-color":`var(--gold)`},null,8,[`value`]),f(E,{index:4,label:`Costo Total Empresa`,value:X(z.value.costo_total_empresa),icon:`mdi-domain`,color:`var(--indigo)`,"value-color":`var(--indigo)`},null,8,[`value`]),f(E,{index:5,label:`Nóminas / Empleados`,value:`${z.value.total_nominas} / ${z.value.total_empleados}`,icon:`mdi-account-group-outline`,color:`var(--indigo)`,"value-color":`var(--indigo)`},null,8,[`value`])])):h(``,!0),z.value||B.value.length?(_(),d(`div`,oe,[y(`div`,se,[(_(),d(p,null,c(nn,e=>y(`button`,{key:e.val,class:m([`rn-tab`,{"rn-tab--active":V.value===e.val}]),onClick:t=>sn(e.val)},[f(t,{size:`15`,class:`mr-1`},{default:r(()=>[w(S(e.icon),1)]),_:2},1024),w(S(e.label),1)],10,ce)),64))]),!F.value&&B.value.length===0?(_(),d(`div`,le,[f(t,{size:`40`,color:`rgba(var(--v-theme-on-surface),.15)`,class:`mb-2`},{default:r(()=>[...o[8]||=[w(`mdi-file-search-outline`,-1)]]),_:1}),o[9]||=y(`div`,null,`No hay nóminas aprobadas en el período seleccionado`,-1)])):V.value===`periodo`&&B.value.length?(_(),d(`div`,ue,[y(`table`,de,[o[15]||=y(`thead`,null,[y(`tr`,null,[y(`th`,null,`PERÍODO`),y(`th`,{class:`ta-r`},`EMPLEADOS`),y(`th`,{class:`ta-r`},`BRUTO`),y(`th`,{class:`ta-r`},`DEDUCCIONES`),y(`th`,{class:`ta-r`},`APORTES ER`),y(`th`,{class:`ta-r`},`NETO`),y(`th`,{class:`ta-r`},`COSTO EMPRESA`),y(`th`,{class:`ta-c`},`PDF`)])],-1),y(`tbody`,null,[(_(!0),d(p,null,c(B.value,e=>(_(),d(`tr`,{key:e.id},[y(`td`,null,[y(`span`,fe,[y(`span`,pe,S(Q(e.semana_inicio)),1),o[10]||=y(`span`,{class:`periodo-sep`},`→`,-1),y(`span`,me,S(Q(e.semana_fin)),1)])]),y(`td`,he,S(e.empleados),1),y(`td`,ge,S(X(e.total_bruto)),1),y(`td`,_e,S(X(e.total_deducciones)),1),y(`td`,ve,S(X(e.total_aportes_er)),1),y(`td`,ye,S(X(e.total_neto)),1),y(`td`,be,S(X(e.costo_empresa)),1),y(`td`,xe,[f(u,{icon:``,variant:`text`,size:`x-small`,color:`secondary`,loading:L.value===e.id,disabled:I.value||L.value!==null&&L.value!==e.id,title:`PDF de la nómina del ${Q(e.semana_inicio)} al ${Q(e.semana_fin)}`,onClick:t=>ln(e)},{default:r(()=>[f(t,{size:`19`},{default:r(()=>[...o[11]||=[w(`mdi-file-pdf-box`,-1)]]),_:1})]),_:1},8,[`loading`,`disabled`,`title`,`onClick`]),f(u,{icon:``,variant:`text`,size:`x-small`,color:`primary`,loading:R.value===e.id,disabled:R.value!==null&&R.value!==e.id,title:`Horas trabajadas del ${Q(e.semana_inicio)} al ${Q(e.semana_fin)}`,onClick:t=>en(e)},{default:r(()=>[f(t,{size:`19`},{default:r(()=>[...o[12]||=[w(`mdi-clock-outline`,-1)]]),_:1})]),_:1},8,[`loading`,`disabled`,`title`,`onClick`])])]))),128))]),y(`tfoot`,null,[y(`tr`,D,[o[13]||=y(`td`,null,[y(`strong`,null,`TOTAL`)],-1),y(`td`,O,S(z.value.total_empleados),1),y(`td`,k,S(X(z.value.total_bruto)),1),y(`td`,A,S(X(z.value.total_deducciones)),1),y(`td`,j,S(X(z.value.total_aportes_er)),1),y(`td`,M,S(X(z.value.total_neto)),1),y(`td`,Se,S(X(z.value.costo_total_empresa)),1),o[14]||=y(`td`,null,null,-1)])])])])):V.value===`meses`&&B.value.length?(_(),d(`div`,Ce,[y(`div`,we,[f(t,{size:`15`,color:`var(--indigo)`},{default:r(()=>[...o[16]||=[w(`mdi-information-outline`,-1)]]),_:1}),o[17]||=y(`span`,null,[w(` Las nóminas que cruzan dos meses se reparten entre ellos según las `),y(`strong`,null,`horas trabajadas en cada mes`),w(`. Cuando la nómina no tiene horario cargado, el reparto se hace por días calendario. `)],-1)]),y(`table`,Te,[o[23]||=y(`thead`,null,[y(`tr`,null,[y(`th`,null,`MES / NÓMINA`),y(`th`,{class:`ta-r`},`DÍAS`),y(`th`,{class:`ta-r`},`HORAS`),y(`th`,{class:`ta-r`},`% NÓMINA`),y(`th`,{class:`ta-r`},`BRUTO`),y(`th`,{class:`ta-r`},`DEDUCCIONES`),y(`th`,{class:`ta-r`},`APORTES ER`),y(`th`,{class:`ta-r`},`NETO`),y(`th`,{class:`ta-r`},`COSTO EMPRESA`)])],-1),y(`tbody`,null,[(_(!0),d(p,null,c(an.value,e=>(_(),d(p,{key:e.mes},[y(`tr`,Ee,[y(`td`,null,[f(t,{size:`15`,class:`mr-1`},{default:r(()=>[...o[18]||=[w(`mdi-calendar-month-outline`,-1)]]),_:1}),y(`strong`,null,S(e.nombre),1),y(`span`,De,S(e.filas.length)+` nómina`+S(e.filas.length===1?``:`s`),1)]),y(`td`,Oe,S(e.dias),1),y(`td`,ke,S(Z(e.horas)),1),o[19]||=y(`td`,{class:`ta-r`},`—`,-1),y(`td`,Ae,S(X(e.totales.total_bruto)),1),y(`td`,je,S(X(e.totales.total_deducciones)),1),y(`td`,Me,S(X(e.totales.total_aportes_er)),1),y(`td`,Ne,S(X(e.totales.total_neto)),1),y(`td`,Pe,S(X(e.totales.costo_empresa)),1)]),(_(!0),d(p,null,c(e.filas,n=>(_(),d(`tr`,{key:e.mes+`_`+n.liquidacion_id,class:`rn-mes-detalle`},[y(`td`,null,[y(`div`,Fe,[w(S(Q(n.semana_inicio))+` — `+S(Q(n.semana_fin))+` `,1),n.periodo_partido?(_(),d(`span`,Ie,[f(t,{size:`10`},{default:r(()=>[...o[20]||=[w(`mdi-call-split`,-1)]]),_:1}),o[21]||=w(`PARCIAL `,-1)])):h(``,!0)]),y(`div`,Le,S(n.prorrateo_por_horas?`Repartido por horas trabajadas`:`Repartido por días calendario`),1)]),y(`td`,Re,S(n.dias_en_mes),1),y(`td`,ze,S(Z(n.horas_en_mes)),1),y(`td`,Be,S(Z(n.porcentaje))+`%`,1),y(`td`,Ve,S(X(n.total_bruto)),1),y(`td`,He,S(X(n.total_deducciones)),1),y(`td`,Ue,S(X(n.total_aportes_er)),1),y(`td`,We,S(X(n.total_neto)),1),y(`td`,Ge,S(X(n.costo_empresa)),1)]))),128))],64))),128))]),y(`tfoot`,null,[y(`tr`,Ke,[o[22]||=y(`td`,{colspan:`4`},[y(`strong`,null,`TOTAL`)],-1),y(`td`,qe,S(X(z.value.total_bruto)),1),y(`td`,Je,S(X(z.value.total_deducciones)),1),y(`td`,Ye,S(X(z.value.total_aportes_er)),1),y(`td`,Xe,S(X(z.value.total_neto)),1),y(`td`,Ze,S(X(z.value.costo_total_empresa)),1)])])])])):V.value===`empleado`&&B.value.length?(_(),d(`div`,Qe,[y(`table`,$e,[o[25]||=y(`thead`,null,[y(`tr`,null,[y(`th`,null,`EMPLEADO`),y(`th`,{class:`ta-c`},`TIPO`),y(`th`,{class:`ta-r`},`NÓMINAS`),y(`th`,{class:`ta-r`},`HRS REG`),y(`th`,{class:`ta-r`},`HRS OT`),y(`th`,{class:`ta-r`},`BRUTO`),y(`th`,{class:`ta-r`},`DEDUCCIONES`),y(`th`,{class:`ta-r`},`APORTES ER`),y(`th`,{class:`ta-r`},`NETO`),y(`th`,{class:`ta-r`},`COSTO EMP.`)])],-1),y(`tbody`,null,[(_(!0),d(p,null,c(B.value,e=>(_(),d(`tr`,{key:e.empleado_id},[y(`td`,et,S(e.nombre),1),y(`td`,tt,[y(`span`,{class:m(e.tipo_empleado===`W2`?`badge-w2`:`badge-1099`)},S(e.tipo_empleado),3)]),y(`td`,nt,S(e.total_nominas),1),y(`td`,rt,S(Z(e.horas_regulares)),1),y(`td`,it,S(Z(e.horas_overtime)),1),y(`td`,at,S(X(e.total_bruto)),1),y(`td`,ot,S(X(e.total_deducciones)),1),y(`td`,st,S(X(e.total_aportes_er)),1),y(`td`,ct,S(X(e.total_neto)),1),y(`td`,lt,S(X(e.costo_empresa)),1)]))),128))]),y(`tfoot`,null,[y(`tr`,ut,[o[24]||=y(`td`,{colspan:`5`},[y(`strong`,null,`TOTAL`)],-1),y(`td`,dt,S(X(z.value.total_bruto)),1),y(`td`,ft,S(X(z.value.total_deducciones)),1),y(`td`,pt,S(X(z.value.total_aportes_er)),1),y(`td`,mt,S(X(z.value.total_neto)),1),y(`td`,ht,S(X(z.value.costo_total_empresa)),1)])])])])):V.value===`ccosto`&&B.value.length?(_(),d(`div`,gt,[y(`table`,_t,[o[28]||=y(`thead`,null,[y(`tr`,null,[y(`th`,null,`CENTRO DE COSTO`),y(`th`,{class:`ta-c`},`CÓD.`),y(`th`,{class:`ta-r`},`EMPLEADOS`),y(`th`,{class:`ta-r`},`HORAS`),y(`th`,{class:`ta-r`},`COSTO BRUTO`),y(`th`,{class:`ta-r`},`COSTO TOTAL`),y(`th`,{class:`ta-r`},`% DEL TOTAL`)])],-1),y(`tbody`,null,[(_(!0),d(p,null,c(B.value,e=>(_(),d(`tr`,{key:e.ccosto},[y(`td`,vt,S(e.ccosto_nombre),1),y(`td`,yt,S(e.ccosto),1),y(`td`,bt,S(e.empleados),1),y(`td`,xt,S(Z(e.horas)),1),y(`td`,St,S(X(e.costo_bruto)),1),y(`td`,Ct,S(X(e.costo_total)),1),y(`td`,wt,[y(`div`,Tt,[y(`div`,{class:`pct-bar`,style:b({width:J(e.costo_total)+`%`})},null,4),y(`span`,Et,S(J(e.costo_total).toFixed(1))+`%`,1)])])]))),128))]),y(`tfoot`,null,[y(`tr`,Dt,[o[26]||=y(`td`,{colspan:`4`},[y(`strong`,null,`TOTAL`)],-1),y(`td`,Ot,S(X(on.value)),1),y(`td`,kt,S(X(q.value)),1),o[27]||=y(`td`,{class:`ta-r`},`100%`,-1)])])])])):V.value===`impuestos`&&B.value.length?(_(),d(`div`,At,[y(`table`,jt,[o[31]||=y(`thead`,null,[y(`tr`,null,[y(`th`,null,`PERÍODO`),y(`th`,{class:`ta-r`},`FED. INC. TAX`),y(`th`,{class:`ta-r`},`SS EMP.`),y(`th`,{class:`ta-r`},`SS ER`),y(`th`,{class:`ta-r`},`MEDICARE EMP.`),y(`th`,{class:`ta-r`},`MEDICARE ER`),y(`th`,{class:`ta-r`},`FUTA`),y(`th`,{class:`ta-r`},`SUTA`),y(`th`,{class:`ta-r`},`W.COMP`),y(`th`,{class:`ta-r text-error`},`TOTAL IMP.`)])],-1),y(`tbody`,null,[(_(!0),d(p,null,c(B.value,e=>(_(),d(`tr`,{key:e.semana_inicio},[y(`td`,null,[y(`span`,Mt,[y(`span`,Nt,S(Q(e.semana_inicio)),1),o[29]||=y(`span`,{class:`periodo-sep`},`→`,-1),y(`span`,Pt,S(Q(e.semana_fin)),1)])]),y(`td`,Ft,S(X(e.federal_income_tax)),1),y(`td`,It,S(X(e.ss_emp)),1),y(`td`,Lt,S(X(e.ss_er)),1),y(`td`,Rt,S(X(e.medicare_emp)),1),y(`td`,zt,S(X(e.medicare_er)),1),y(`td`,Bt,S(X(e.futa)),1),y(`td`,Vt,S(X(e.suta)),1),y(`td`,Ht,S(X(e.workers_comp)),1),y(`td`,Ut,S(X(e.total_impuestos)),1)]))),128))]),y(`tfoot`,null,[y(`tr`,Wt,[o[30]||=y(`td`,null,[y(`strong`,null,`TOTAL`)],-1),y(`td`,Gt,S(X(z.value.federal_income_tax)),1),y(`td`,Kt,S(X(z.value.social_security_emp)),1),y(`td`,qt,S(X(z.value.social_security_er)),1),y(`td`,Jt,S(X(z.value.medicare_emp)),1),y(`td`,Yt,S(X(z.value.medicare_er)),1),y(`td`,Xt,S(X(z.value.futa)),1),y(`td`,Zt,S(X(z.value.suta)),1),y(`td`,Qt,S(X(z.value.workers_comp)),1),y(`td`,$t,S(X(+z.value.federal_income_tax+ +z.value.social_security_emp+ +z.value.social_security_er+ +z.value.medicare_emp+ +z.value.medicare_er+ +z.value.futa+ +z.value.suta+ +z.value.workers_comp)),1)])])])])):h(``,!0)])):h(``,!0)])]),_:1})}}},[[`__scopeId`,`data-v-38768fd2`]]);export{N as default};