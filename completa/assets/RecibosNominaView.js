import{$ as e,At as t,Br as n,It as r,Kr as i,Nr as a,Nt as o,Q as s,S as c,Vr as l,_r as u,br as d,ei as f,fr as p,gr as m,hr as h,jr as g,kr as ee,mr as _,ri as v,sr as te,vr as y,yr as b}from"./index.js";import{t as ne}from"./MainLayout.js";import{t as re}from"./PageHeader.js";var ie={class:`nom-wrap`},ae=[`value`],oe={key:0,class:`nom-card`,style:{padding:`32px`,"text-align":`center`}},se={key:1,class:`recibos-grid`},ce={class:`rec-header-container`},le={class:`rec-header`},ue={class:`rec-empresa`},de={class:`rec-periodo`},fe={class:`rec-emp-row`},pe={class:`rec-emp-nombre`},x={class:`rec-emp-tipo`},S={class:`rec-neto-big`},C={class:`rec-table`},w={key:0},T={class:`ta-r`},E={class:`ta-r`},D={class:`ta-r`},O={key:1},k={class:`ta-r`},A={class:`ta-r`},j={class:`ta-r`},M={key:2},N={class:`ta-r`},P={class:`rec-total-row`},F={class:`ta-r`},I={class:`rec-table`},L={key:0},R={class:`ta-r`},z={key:1},B={class:`ta-r`},me={key:2},he={class:`ta-r`},ge={key:3},V={class:`ta-r`},_e={key:4},ve={class:`ta-r`},ye={key:5},be={class:`ta-r`},xe={class:`rec-total-row`},Se={class:`ta-r`,style:{color:`var(--error)`}},Ce={class:`rec-table`,style:{opacity:`0.55`,"font-size":`10px`}},we={class:`ta-r`},Te={class:`ta-r`},Ee={key:0},De={class:`ta-r`},Oe={key:1},ke={class:`ta-r`},Ae={class:`rec-net-footer`},je={class:`rec-ytd-val`},Me={class:`rec-net-amount`},Ne={key:2,class:`nom-card estado-vacio`},Pe={key:3,class:`nom-card estado-vacio`},H=o({__name:`RecibosNominaView`,setup(o){let H=r(),Fe=_(()=>H.empresa||H.user?.empresa||localStorage.getItem(`empresaActual`)||``),U=_(()=>H.empresaNombre||H.user?.empresaNombre||`Mi Empresa`),W=i([]),G=i(``),K=i(null),q=i([]),J=i(!1);function Y(e){if(!e)return`—`;try{let t;t=e instanceof Date?`${e.getUTCFullYear()}-${String(e.getUTCMonth()+1).padStart(2,`0`)}-${String(e.getUTCDate()).padStart(2,`0`)}`:String(e).split(`T`)[0];let[n,r,i]=t.split(`-`);return`${r}/${i}/${n}`}catch{return String(e)}}function X(e){return`$`+parseFloat(e||0).toLocaleString(`en-US`,{minimumFractionDigits:2,maximumFractionDigits:2})}function Z(e){return parseFloat(e||0).toFixed(2)}function Q(e){return e.tipo_empleado===`1099`&&e.empresa_contratista?`${e.apellido}, ${e.nombre} — ${e.empresa_contratista}`:`${e.apellido}, ${e.nombre}`}async function Ie(){try{W.value=(await t.get(`/nomina/liquidaciones`,{params:{empresa:Fe.value}})).data?.data||[],W.value.length&&(G.value=W.value[0].id,await $())}catch(e){console.error(`Error cargando liquidaciones:`,e)}}async function $(){if(!G.value){K.value=null,q.value=[];return}J.value=!0;try{let e=await t.get(`/nomina/liquidaciones/${G.value}`);K.value=e.data.liquidacion,q.value=e.data.lineas||[]}catch(e){console.error(`Error cargando líneas:`,e),K.value=null,q.value=[]}finally{J.value=!1}}function Le(e){if(!K.value)return;let t=window.open(``,`_blank`);if(!t){alert(`Activa los pop-ups para imprimir el recibo`);return}let n=`${Y(K.value.semana_inicio)} — ${Y(K.value.semana_fin)}`,r=U.value,i=Q(e),a=e.tipo_empleado===`W2`,o=`<span class="rec-badge ${a?`badge-w2`:`badge-1099`}">${e.tipo_empleado}</span>`,s=a?`Employee`:`Independent Contractor`,c=``;parseFloat(e.horas_regulares)>0&&(c+=`
    <tr><td>Regular Pay</td><td class="ta-r">${Z(e.horas_regulares)}</td>
    <td class="ta-r">${X(e.valor_hora)}</td><td class="ta-r">${X(e.bruto_regular)}</td></tr>`),parseFloat(e.horas_overtime)>0&&(c+=`
    <tr><td>Overtime (1.5×)</td><td class="ta-r">${Z(e.horas_overtime)}</td>
    <td class="ta-r">${X(e.valor_hora_ot)}</td><td class="ta-r">${X(e.bruto_overtime)}</td></tr>`),parseFloat(e.bruto_base)>0&&(c+=`
    <tr><td>${e.es_monto_fijo?`Fixed Weekly`:`Base Salary`}</td><td class="ta-r">—</td>
    <td class="ta-r">—</td><td class="ta-r">${X(e.bruto_base)}</td></tr>`);let l=``;a&&(parseFloat(e.federal_income_tax)>0&&(l+=`<tr><td>Federal Income Tax</td><td class="ta-r">-${X(e.federal_income_tax)}</td></tr>`),parseFloat(e.social_security_emp)>0&&(l+=`<tr><td>Social Security (6.2%)</td><td class="ta-r">-${X(e.social_security_emp)}</td></tr>`),parseFloat(e.medicare_emp)>0&&(l+=`<tr><td>Medicare (1.45%)</td><td class="ta-r">-${X(e.medicare_emp)}</td></tr>`),parseFloat(e.workers_comp)>0&&(l+=`<tr><td>Workers' Comp</td><td class="ta-r">-${X(e.workers_comp)}</td></tr>`));let u=`<!DOCTYPE html><html><head><meta charset="UTF-8">
    <title>Recibo de Pago — ${i}</title>
    <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: Arial, Helvetica, sans-serif; background: white; color: #111; padding: 20px; }
    .recibo { border: 1px solid #ddd; border-radius: 8px; overflow: hidden; }
    .rec-header { background: #1e3a5f; padding: 10px 14px; }
    .rec-empresa { font-size: 9px; font-weight: 700; color: rgba(255,255,255,0.6); text-transform: uppercase; letter-spacing: 0.8px; }
    .rec-titulo  { font-size: 14px; font-weight: 800; color: white; margin: 2px 0; }
    .rec-periodo { font-size: 10px; color: rgba(255,255,255,0.55); }
    .rec-emp-row { display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; border-bottom: 1px solid #eee; }
    .rec-emp-nombre { font-size: 13px; font-weight: 700; }
    .rec-emp-tipo   { font-size: 10px; color: #888; margin-top: 2px; }
    .rec-badge { font-size: 8px; font-weight: 800; padding: 1px 5px; border-radius: 3px; margin-right: 4px; }
    .badge-w2   { background: #FFF4D6; color: #C88A00; }
    .badge-1099 { background: #fef3c7; color: #b45309; }
    .rec-neto-big { text-align: right; font-size: 20px; font-weight: 800; color: #059669; }
    .rec-neto-big .label { font-size: 9px; color: #888; }
    .sec-title { font-size: 8px; font-weight: 800; letter-spacing: 0.8px; color: #999; text-transform: uppercase; padding: 5px 14px 2px; }
    table { width: 100%; border-collapse: collapse; font-size: 10px; }
    th { padding: 3px 8px; text-align: left; font-size: 8px; font-weight: 800; color: #999; text-transform: uppercase; background: #f9f9f9; }
    th.ta-r { text-align: right; }
    td { padding: 3px 8px; border-bottom: 1px solid #f0f0f0; }
    td.ta-r { text-align: right; }
    tr.total td { background: #f5f5f5; font-weight: 700; font-size: 11px; padding: 5px 8px; }
    .rec-footer { display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; background: #f0fdf4; border-top: 1px solid #bbf7d0; }
    .rec-ytd { font-size: 10px; color: #444; }
    .rec-net { font-size: 18px; font-weight: 800; color: #059669; text-align: right; }
    @media print { .recibo { page-break-inside: avoid; } .rec-header { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
  </style></head>
    <body>${`
    <div class="recibo">
      <div class="rec-header">
        <div class="rec-empresa">${r}</div>
        <div class="rec-titulo">RECIBO DE PAGO</div>
        <div class="rec-periodo">${n}</div>
      </div>
      <div class="rec-emp-row">
        <div>
          <div class="rec-emp-nombre">${i}</div>
          <div class="rec-emp-tipo">${o} ${s}</div>
        </div>
        <div class="rec-neto-big">
          <div class="label">NET PAY</div>
          ${X(e.total_neto)}
        </div>
      </div>
      <div class="sec-title">EARNINGS</div>
      <table><thead><tr><th>DESCRIPTION</th><th class="ta-r">HRS</th><th class="ta-r">RATE</th><th class="ta-r">AMOUNT</th></tr></thead>
      <tbody>${c}<tr class="total"><td colspan="3">Gross Pay</td><td class="ta-r">${X(e.total_bruto)}</td></tr></tbody></table>
      ${a&&l?`
      <div class="sec-title">DEDUCTIONS</div>
      <table><tbody>${l}
      <tr class="total"><td>Total Deductions</td><td class="ta-r">-${X(e.total_deducciones)}</td></tr></tbody></table>`:``}
      <div class="rec-footer">
        <div class="rec-ytd"><div style="font-size:8px;color:#888">YTD GROSS</div>${X(e.ytd_bruto)}</div>
        <div class="rec-net"><div style="font-size:8px;color:#888">NET PAY</div>${X(e.total_neto)}</div>
      </div>
    </div>`}</body></html>`;t.document.write(u),t.document.close(),t.focus()}function Re(){if(!q.value.length||!K.value)return;let e=window.open(``,`_blank`);if(!e){alert(`Activa los pop-ups para imprimir los recibos`);return}let t=`${Y(K.value.semana_inicio)} — ${Y(K.value.semana_fin)}`,n=U.value,r=`<!DOCTYPE html><html><head><meta charset="UTF-8">
    <title>Recibos de Pago — ${t}</title>
    <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: Arial, Helvetica, sans-serif; background: white; color: #111; }
    .pagina { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; padding: 12px; }
    @media print { .pagina { grid-template-columns: 1fr !important; gap: 4px !important; padding: 8px; } }
    .recibo { border: 1px solid #ddd; border-radius: 8px; overflow: hidden; break-inside: avoid; page-break-inside: avoid; }
    .rec-header { background: #1e3a5f; padding: 10px 14px; }
    .rec-empresa { font-size: 9px; font-weight: 700; color: rgba(255,255,255,0.6); text-transform: uppercase; letter-spacing: 0.8px; }
    .rec-titulo  { font-size: 14px; font-weight: 800; color: white; margin: 2px 0; }
    .rec-periodo { font-size: 10px; color: rgba(255,255,255,0.55); }
    .rec-emp-row { display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; border-bottom: 1px solid #eee; }
    .rec-emp-nombre { font-size: 13px; font-weight: 700; }
    .rec-emp-tipo   { font-size: 10px; color: #888; margin-top: 2px; }
    .rec-badge { font-size: 8px; font-weight: 800; padding: 1px 5px; border-radius: 3px; margin-right: 4px; }
    .badge-w2   { background: #FFF4D6; color: #C88A00; }
    .badge-1099 { background: #fef3c7; color: #b45309; }
    .rec-neto-big { text-align: right; font-size: 20px; font-weight: 800; color: #059669; }
    .rec-neto-big .label { font-size: 9px; color: #888; }
    .sec-title { font-size: 8px; font-weight: 800; letter-spacing: 0.8px; color: #999; text-transform: uppercase; padding: 5px 14px 2px; }
    table { width: 100%; border-collapse: collapse; font-size: 10px; }
    th { padding: 3px 8px; text-align: left; font-size: 8px; font-weight: 800; color: #999; text-transform: uppercase; background: #f9f9f9; }
    th.ta-r { text-align: right; }
    td { padding: 3px 8px; border-bottom: 1px solid #f0f0f0; }
    td.ta-r { text-align: right; }
    tr.total td { background: #f5f5f5; font-weight: 700; font-size: 11px; padding: 5px 8px; }
    .rec-footer { display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; background: #f0fdf4; border-top: 1px solid #bbf7d0; }
    .rec-ytd { font-size: 10px; color: #444; }
    .rec-net { font-size: 18px; font-weight: 800; color: #059669; text-align: right; }
    @media print {
      .pagina { grid-template-columns: 1fr !important; gap: 4px !important; }
      .recibo { page-break-inside: avoid; page-break-after: always; }
      .rec-header { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .rec-footer  { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
  </style></head>
    <body><div class="pagina">${q.value.map(e=>{let r=Q(e),i=e.tipo_empleado===`W2`,a=`<span class="rec-badge ${i?`badge-w2`:`badge-1099`}">${e.tipo_empleado}</span>`,o=i?`Employee`:`Independent Contractor`,s=``;parseFloat(e.horas_regulares)>0&&(s+=`
      <tr><td>Regular Pay</td><td class="ta-r">${Z(e.horas_regulares)}</td>
      <td class="ta-r">${X(e.valor_hora)}</td><td class="ta-r">${X(e.bruto_regular)}</td></tr>`),parseFloat(e.horas_overtime)>0&&(s+=`
      <tr><td>Overtime (1.5×)</td><td class="ta-r">${Z(e.horas_overtime)}</td>
      <td class="ta-r">${X(e.valor_hora_ot)}</td><td class="ta-r">${X(e.bruto_overtime)}</td></tr>`),parseFloat(e.bruto_base)>0&&(s+=`
      <tr><td>${e.es_monto_fijo?`Fixed Weekly`:`Base Salary`}</td><td class="ta-r">—</td>
      <td class="ta-r">—</td><td class="ta-r">${X(e.bruto_base)}</td></tr>`);let c=``;return i&&(parseFloat(e.federal_income_tax)>0&&(c+=`<tr><td>Federal Income Tax</td><td class="ta-r">-${X(e.federal_income_tax)}</td></tr>`),parseFloat(e.social_security_emp)>0&&(c+=`<tr><td>Social Security (6.2%)</td><td class="ta-r">-${X(e.social_security_emp)}</td></tr>`),parseFloat(e.medicare_emp)>0&&(c+=`<tr><td>Medicare (1.45%)</td><td class="ta-r">-${X(e.medicare_emp)}</td></tr>`),parseFloat(e.workers_comp)>0&&(c+=`<tr><td>Workers' Comp</td><td class="ta-r">-${X(e.workers_comp)}</td></tr>`)),`
    <div class="recibo">
      <div class="rec-header">
        <div class="rec-empresa">${n}</div>
        <div class="rec-titulo">RECIBO DE PAGO</div>
        <div class="rec-periodo">${t}</div>
      </div>
      <div class="rec-emp-row">
        <div>
          <div class="rec-emp-nombre">${r}</div>
          <div class="rec-emp-tipo">${a} ${o}</div>
        </div>
        <div class="rec-neto-big">
          <div class="label">NET PAY</div>
          ${X(e.total_neto)}
        </div>
      </div>
      <div class="sec-title">EARNINGS</div>
      <table><thead><tr><th>DESCRIPTION</th><th class="ta-r">HRS</th><th class="ta-r">RATE</th><th class="ta-r">AMOUNT</th></tr></thead>
      <tbody>${s}<tr class="total"><td colspan="3">Gross Pay</td><td class="ta-r">${X(e.total_bruto)}</td></tr></tbody></table>
      ${i&&c?`
      <div class="sec-title">DEDUCTIONS</div>
      <table><tbody>${c}
      <tr class="total"><td>Total Deductions</td><td class="ta-r">-${X(e.total_deducciones)}</td></tr></tbody></table>`:``}
      <div class="rec-footer">
        <div class="rec-ytd"><div style="font-size:8px;color:#888">YTD GROSS</div>${X(e.ytd_bruto)}</div>
        <div class="rec-net"><div style="font-size:8px;color:#888">NET PAY</div>${X(e.total_neto)}</div>
      </div>
    </div>`}).join(``)}</div></body></html>`;e.document.write(r),e.document.close(),e.focus()}return ee(Ie),(t,r)=>(g(),m(ne,null,{default:n(()=>[h(`div`,ie,[d(re,{title:`Recibos de Pago — Pay Stubs`,description:K.value?`${Y(K.value.semana_inicio)} — ${Y(K.value.semana_fin)}`:``,crumbs:[`Nómina`,`Reportes`,`Recibos de Pago`]},{actions:n(()=>[K.value?(g(),y(`span`,{key:0,class:f([`estado-badge`,`estado-${K.value.estado?.toLowerCase()}`])},v(K.value.estado),3)):u(``,!0),l(h(`select`,{"onUpdate:modelValue":r[0]||=e=>G.value=e,class:`drw-select`,style:{width:`220px`},onChange:$},[r[1]||=h(`option`,{value:``},`— Seleccionar nómina —`,-1),(g(!0),y(p,null,a(W.value,e=>(g(),y(`option`,{key:e.id,value:e.id},v(Y(e.semana_inicio))+` · `+v(e.estado),9,ae))),128))],544),[[te,G.value]]),q.value.length?(g(),m(c,{key:1,size:`small`,color:`secondary`,variant:`flat`,onClick:Re},{default:n(()=>[d(e,{size:`14`,class:`mr-1`},{default:n(()=>[...r[2]||=[b(`mdi-printer`,-1)]]),_:1}),r[3]||=b(` Imprimir Todos `,-1)]),_:1})):u(``,!0)]),_:1},8,[`description`]),J.value?(g(),y(`div`,oe,[d(s,{indeterminate:``,color:`secondary`,size:`28`})])):K.value&&q.value.length?(g(),y(`div`,se,[(g(!0),y(p,null,a(q.value,e=>(g(),y(`div`,{key:e.id,class:`recibo`},[h(`div`,ce,[h(`div`,le,[h(`div`,ue,v(U.value),1),r[4]||=h(`div`,{class:`rec-titulo`},`RECIBO DE PAGO`,-1),h(`div`,de,v(Y(K.value.semana_inicio))+` — `+v(Y(K.value.semana_fin)),1)]),d(c,{size:`x-small`,icon:`mdi-printer`,color:`white`,variant:`text`,onClick:t=>Le(e),class:`rec-print-btn`,title:`Imprimir este recibo`},null,8,[`onClick`])]),h(`div`,fe,[h(`div`,null,[h(`div`,pe,v(Q(e)),1),h(`div`,x,[h(`span`,{class:f([`rec-badge`,e.tipo_empleado===`W2`?`badge-w2`:`badge-1099`])},v(e.tipo_empleado),3),b(` `+v(e.tipo_empleado===`W2`?`Employee`:`Independent Contractor`),1)])]),h(`div`,S,[r[5]||=h(`div`,{style:{"font-size":`10px`,color:`rgba(255,255,255,0.5)`}},`NET PAY`,-1),h(`div`,null,v(X(e.total_neto)),1)])]),r[27]||=h(`div`,{class:`rec-section-title`},`EARNINGS`,-1),h(`table`,C,[r[11]||=h(`thead`,null,[h(`tr`,null,[h(`th`,null,`DESCRIPTION`),h(`th`,{class:`ta-r`},`HOURS`),h(`th`,{class:`ta-r`},`RATE`),h(`th`,{class:`ta-r`},`AMOUNT`)])],-1),h(`tbody`,null,[parseFloat(e.horas_regulares)>0?(g(),y(`tr`,w,[r[6]||=h(`td`,null,`Regular Pay`,-1),h(`td`,T,v(Z(e.horas_regulares)),1),h(`td`,E,v(X(e.valor_hora))+`/h`,1),h(`td`,D,v(X(e.bruto_regular)),1)])):u(``,!0),parseFloat(e.horas_overtime)>0?(g(),y(`tr`,O,[r[7]||=h(`td`,null,`Overtime Pay (1.5×)`,-1),h(`td`,k,v(Z(e.horas_overtime)),1),h(`td`,A,v(X(e.valor_hora_ot))+`/h`,1),h(`td`,j,v(X(e.bruto_overtime)),1)])):u(``,!0),parseFloat(e.bruto_base)>0?(g(),y(`tr`,M,[h(`td`,null,v(e.es_monto_fijo?`Fixed Weekly Amount`:`Base Salary`),1),r[8]||=h(`td`,{class:`ta-r`},`—`,-1),r[9]||=h(`td`,{class:`ta-r`},`—`,-1),h(`td`,N,v(X(e.bruto_base)),1)])):u(``,!0),h(`tr`,P,[r[10]||=h(`td`,{colspan:`3`},[h(`strong`,null,`Gross Pay`)],-1),h(`td`,F,[h(`strong`,null,v(X(e.total_bruto)),1)])])])]),e.tipo_empleado===`W2`?(g(),y(p,{key:0},[r[23]||=h(`div`,{class:`rec-section-title`},`DEDUCTIONS`,-1),h(`table`,I,[h(`tbody`,null,[parseFloat(e.federal_income_tax)>0?(g(),y(`tr`,L,[r[12]||=h(`td`,null,`Federal Income Tax (FIT)`,-1),h(`td`,R,`-`+v(X(e.federal_income_tax)),1)])):u(``,!0),parseFloat(e.social_security_emp)>0?(g(),y(`tr`,z,[r[13]||=h(`td`,null,`Social Security (6.2%)`,-1),h(`td`,B,`-`+v(X(e.social_security_emp)),1)])):u(``,!0),parseFloat(e.medicare_emp)>0?(g(),y(`tr`,me,[r[14]||=h(`td`,null,`Medicare (1.45%)`,-1),h(`td`,he,`-`+v(X(e.medicare_emp)),1)])):u(``,!0),parseFloat(e.medicare_adicional)>0?(g(),y(`tr`,ge,[r[15]||=h(`td`,null,`Additional Medicare (0.9%)`,-1),h(`td`,V,`-`+v(X(e.medicare_adicional)),1)])):u(``,!0),parseFloat(e.workers_comp)>0?(g(),y(`tr`,_e,[r[16]||=h(`td`,null,`Workers' Compensation`,-1),h(`td`,ve,`-`+v(X(e.workers_comp)),1)])):u(``,!0),parseFloat(e.otras_deducciones)>0?(g(),y(`tr`,ye,[r[17]||=h(`td`,null,`Other Deductions`,-1),h(`td`,be,`-`+v(X(e.otras_deducciones)),1)])):u(``,!0),h(`tr`,xe,[r[18]||=h(`td`,null,[h(`strong`,null,`Total Deductions`)],-1),h(`td`,Se,[h(`strong`,null,`-`+v(X(e.total_deducciones)),1)])])])]),r[24]||=h(`div`,{class:`rec-section-title`,style:{opacity:`0.5`}},`EMPLOYER CONTRIBUTIONS (informativo)`,-1),h(`table`,Ce,[h(`tbody`,null,[h(`tr`,null,[r[19]||=h(`td`,null,`Social Security (employer 6.2%)`,-1),h(`td`,we,v(X(e.social_security_er)),1)]),h(`tr`,null,[r[20]||=h(`td`,null,`Medicare (employer 1.45%)`,-1),h(`td`,Te,v(X(e.medicare_er)),1)]),parseFloat(e.futa)>0?(g(),y(`tr`,Ee,[r[21]||=h(`td`,null,`FUTA`,-1),h(`td`,De,v(X(e.futa)),1)])):u(``,!0),parseFloat(e.suta)>0?(g(),y(`tr`,Oe,[r[22]||=h(`td`,null,`FL Reemployment Tax`,-1),h(`td`,ke,v(X(e.suta)),1)])):u(``,!0)])])],64)):u(``,!0),h(`div`,Ae,[h(`div`,null,[r[25]||=h(`div`,{class:`rec-ytd-label`},`YTD Gross`,-1),h(`div`,je,v(X(e.ytd_bruto)),1)]),h(`div`,Me,[r[26]||=h(`div`,{style:{"font-size":`10px`,opacity:`0.7`}},`NET PAY`,-1),h(`div`,null,v(X(e.total_neto)),1)])])]))),128))])):G.value&&!J.value?(g(),y(`div`,Ne,[d(e,{size:`40`,color:`rgba(var(--v-theme-on-surface),0.15)`},{default:n(()=>[...r[28]||=[b(`mdi-file-document-outline`,-1)]]),_:1}),r[29]||=h(`div`,{style:{"margin-top":`10px`,"font-weight":`700`}},`Sin líneas de nómina`,-1),r[30]||=h(`div`,{style:{"font-size":`12px`,color:`rgba(var(--v-theme-on-surface),0.4)`,"margin-top":`4px`}},` Esta nómina no tiene recibos calculados. Calcula la nómina primero. `,-1)])):G.value?u(``,!0):(g(),y(`div`,Pe,[d(e,{size:`40`,color:`rgba(var(--v-theme-on-surface),0.15)`},{default:n(()=>[...r[31]||=[b(`mdi-cash-register`,-1)]]),_:1}),r[32]||=h(`div`,{style:{"margin-top":`10px`,"font-weight":`700`}},`Selecciona una nómina`,-1),r[33]||=h(`div`,{style:{"font-size":`12px`,color:`rgba(var(--v-theme-on-surface),0.4)`,"margin-top":`4px`}},` Elige una nómina aprobada del selector para ver los recibos de pago. `,-1)]))])]),_:1}))}},[[`__scopeId`,`data-v-c4f91db1`]]);export{H as default};