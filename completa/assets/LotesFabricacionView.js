import{t as e}from"./MainLayout.js";import{$ as t,Br as n,Fr as r,It as i,Kr as a,Lt as o,Nr as s,Nt as c,Q as l,Rr as ee,S as u,Vr as d,_r as f,br as p,dr as m,ei as h,gr as g,hr as te,jr as _,kr as ne,mr as v,or as y,pr as b,ri as x,sr as S,yr as C}from"./index.js";import{t as re}from"./PageHeader.js";import{t as ie}from"./VentanaForm.js";var ae={class:`pg-container lista-std pgp-std`},oe={class:`toolbar`},se={class:`search-wrap`},ce={class:`count-badge`},le={class:`tabla-card`},ue={key:0,class:`loading-wrap`},de={key:1,class:`crud-table`},fe={key:0},pe={colspan:`6`,class:`empty-row`},me={class:`cod-badge`},he={class:`fw500`},ge={class:`col-center`},_e={class:`col-center`},ve={class:`col-acc`},ye={class:`modal-body`},be={class:`field-group`},xe={class:`cod-wrap`},Se=[`disabled`],Ce={class:`cod-hint`},we={key:0,class:`error-txt`},Te={class:`field-group`},w=[`value`],T={key:0,class:`error-txt`},E={class:`form-row-2`},D={class:`field-group`},O={key:0,class:`error-txt`},Ee={class:`field-group`},k={key:0,class:`hint-txt`},De={class:`field-group`},Oe=[`value`],ke={class:`field-group`},Ae={key:0,class:`api-error`},A=c({__name:`LotesFabricacionView`,setup(c){let A=i(),j=b(()=>A.empresaCodigo),M=a([]),N=a([]),P=a([]),F=a(``),I=a(`6x4`),L=a(!1),R=a(!1),z=a(null),B=a(!1),V=a(!1),H=a(``),U=a({}),W=()=>({codigo:``,etiqueta:``,fecha_fab:new Date().toISOString().split(`T`)[0],fecha_vence:``,responsable:``,observaciones:``}),G=a(W()),K=new Date,q=b(()=>`${String(K.getMonth()+1).padStart(2,`0`)}${String(K.getDate()).padStart(2,`0`)}${String(K.getFullYear()).slice(-2)}001`),J=b(()=>!G.value.etiqueta||!G.value.fecha_fab?null:N.value.find(e=>e.codigo===G.value.etiqueta)?.dias_vencimiento||null),Y=b(()=>{if(!J.value||!G.value.fecha_fab)return``;let e=new Date(G.value.fecha_fab+`T12:00:00`);return e.setDate(e.getDate()+J.value),e.toISOString().split(`T`)[0]});ee([()=>G.value.etiqueta,()=>G.value.fecha_fab],()=>{Y.value&&(G.value.fecha_vence=Y.value)});let X=b(()=>{let e=F.value.toLowerCase();return M.value.filter(t=>t.codigo.toLowerCase().includes(e)||(t.etiqueta_nombre||``).toLowerCase().includes(e)||(t.etiqueta||``).toLowerCase().includes(e)||(t.responsable||``).toLowerCase().includes(e))});function Z(e){if(!e)return`—`;let t=new Date(String(e).substring(0,10)+`T12:00:00`);return`${String(t.getMonth()+1).padStart(2,`0`)}/${String(t.getDate()).padStart(2,`0`)}/${t.getFullYear()}`}function Q(e){if(!e)return!1;let t=(new Date(String(e).substring(0,10)+`T12:00:00`)-new Date)/(1e3*60*60*24);return t>=0&&t<=7}async function je(){L.value=!0;try{let[e,t,n,r]=await Promise.all([fetch(`${o}/almacen/lotes-fabricacion?empresa=${j.value}`).then(e=>e.json()),fetch(`${o}/almacen/etiquetas-producto?empresa=${j.value}`).then(e=>e.json()),fetch(`${o}/nomina/empleados-basico?empresa=${j.value}`).then(e=>e.json()),fetch(`${o}/empresas/formato-etiqueta-produccion?empresa=${j.value}`).then(e=>e.json())]);M.value=e.data||[],N.value=t.data||[],P.value=n.data||[],I.value=r.data?.formato_etiqueta_produccion||`6x4`}catch(e){console.error(e)}finally{L.value=!1}}async function Me(){try{return(await(await fetch(`https://inventario-app-production-e8c8.up.railway.app/api/almacen/lotes-fabricacion/proximo-codigo`)).json()).codigo||q.value}catch{return q.value}}async function $(e=null){if(U.value={},H.value=``,V.value=!!e,e)G.value={codigo:e.codigo,etiqueta:e.etiqueta,fecha_fab:String(e.fecha_fab).substring(0,10),fecha_vence:e.fecha_vence?String(e.fecha_vence).substring(0,10):``,responsable:e.responsable||``,observaciones:e.observaciones||``};else{let e=await Me();G.value={...W(),codigo:e}}B.value=!0}function Ne(){let e={};return G.value.codigo.trim()||(e.codigo=`Requerido`),G.value.etiqueta||(e.etiqueta=`Requerido`),G.value.fecha_fab||(e.fecha_fab=`Requerido`),U.value=e,Object.keys(e).length===0}async function Pe(){if(Ne()){R.value=!0,H.value=``;try{let e=V.value?`${o}/almacen/lotes-fabricacion/${G.value.codigo}`:`${o}/almacen/lotes-fabricacion`,t=await(await fetch(e,{method:V.value?`PUT`:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify(G.value)})).json();if(!t.success)throw Error(t.error);if(V.value){let e=M.value.findIndex(e=>e.codigo===G.value.codigo);e>=0&&(M.value[e]=t.data)}else M.value.unshift(t.data);B.value=!1}catch(e){H.value=e.message}finally{R.value=!1}}}async function Fe(e){z.value=e.codigo;try{let t=await(await fetch(`${o}/almacen/lotes-fabricacion/${e.codigo}`,{method:`DELETE`})).json();if(!t.success)throw Error(t.error);M.value=M.value.filter(t=>t.codigo!==e.codigo)}catch(e){alert(e.message)}finally{z.value=null}}function Ie(e){let t=A.empresaNombre||``,n=e=>{if(!e)return`—`;let t=new Date(String(e).substring(0,10)+`T12:00:00`);return`${String(t.getMonth()+1).padStart(2,`0`)}/${String(t.getDate()).padStart(2,`0`)}/${t.getFullYear()}`},r=e.barcode||e.codigo,i=I.value===`3x4`,a=i?32:45,o=i?1.3:1.8,s=i?`
  @page { size: 4in 3in; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; font-family: Arial, Helvetica, sans-serif; }
  body { width: 4in; min-height: 3in; background: #fff; color: #000; }

  .lbl { display: flex; flex-direction: column; min-height: 3in; border: 1.5px solid #000; }

  /* Top strip: icon box + badge type "FRAGILE" */
  .lbl-top { display: flex; align-items: stretch; border-bottom: 1.5px solid #000; }
  .top-icon-box { width: 22%; border-right: 1.5px solid #000; padding: 3px 4px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; }
  .top-icon { width: 18px; height: 18px; border: 1.5px solid #000; border-radius: 3px; display: flex; align-items: center; justify-content: center; font-size: 9pt; font-weight: 900; }
  .top-icon-cap { font-size: 5.5pt; text-align: center; line-height: 1.2; color: #333; text-transform: uppercase; }
  .top-badge { flex: 1; padding: 3px 6px; display: flex; flex-direction: column; align-items: flex-end; justify-content: center; text-align: right; }
  .badge-title { font-size: 7.5pt; font-weight: 900; text-transform: uppercase; line-height: 1.05; }
  .badge-sub   { font-size: 6pt; font-weight: 700; text-transform: uppercase; color: #333; margin-top: 1px; }

  /* Product title bar – centered, no lot reference (shown in footer) */
  .lbl-header-bar { padding: 3px 8px; border-bottom: 1.5px solid #000; text-align: center; }
  .prod-name { font-size: 12pt; font-weight: 900; text-transform: uppercase; line-height: 1.05; }

  /* Net weight / servings boxes */
  .weight-row { display: flex; gap: 4px; padding: 1px 8px; border-bottom: 1px solid #000; }
  .w-box { flex: 1; text-align: center; border: 1px solid #000; padding: 1px 3px; }
  .w-lbl { font-size: 5.5pt; text-transform: uppercase; font-weight: 700; }
  .w-val { font-size: 7.5pt; font-weight: 900; }

  /* From/To style dates section */
  .two-col { display: flex; border-bottom: 1px solid #000; }
  .col { flex: 1; padding: 1px 6px; }
  .col:first-child { border-right: 1px solid #000; }
  .col-title { font-size: 6pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 1px; }
  .col-row { font-size: 6.5pt; line-height: 1.25; }
  .col-lbl { color: #555; }
  .col-val { font-weight: 700; margin-left: 2px; font-size: 8pt; }
  .col-warn { display: inline-block; margin-top: 2px; font-size: 5.5pt; font-weight: 900; text-transform: uppercase; border: 1px solid #000; padding: 1px 4px; border-radius: 3px; }

  /* Additional information */
  .lbl-extra { flex: 1; padding: 2px 8px; display: flex; flex-direction: column; gap: 1px; }
  .section-title { font-size: 6pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #000; padding-bottom: 0px; margin-bottom: 0px; }
  .section-txt   { font-size: 6.5pt; line-height: 1.2; }
  .alerg-txt     { font-size: 6.5pt; font-weight: 700; line-height: 1.2; }

  /* Footer: batch code + barcode */
  .lbl-barcode { padding: 1px 8px 2px; text-align: center; border-top: 1.5px solid #000; }
  .footer-title { font-size: 6.5pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 1px; }
  .lbl-barcode svg { max-width: 100%; }
  .bc-num { font-size: 6.5pt; margin-top: 1px; font-family: monospace; letter-spacing: 0.5px; }
`:`
  @page { size: 4in 6in; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; font-family: Arial, Helvetica, sans-serif; }
  body { width: 4in; min-height: 6in; background: #fff; color: #000; }

  .lbl { display: flex; flex-direction: column; min-height: 6in; border: 1.5px solid #000; }

  /* Header: empresa – solo borde inferior, sin fondo */
  .lbl-header { padding: 7px 12px 5px; text-align: center; border-bottom: 2px solid #000; }
  .emp-name { font-size: 13pt; font-weight: 900; letter-spacing: 0.5px; text-transform: uppercase; }
  .emp-sub  { font-size: 8.5pt; color: #333; margin-top: 1px; }

  /* Producto – centrado, sin fondo */
  .lbl-product { padding: 7px 12px 6px; text-align: center; border-bottom: 1.5px solid #000; }
  .prod-name { font-size: 16pt; font-weight: 900; text-transform: uppercase; line-height: 1.1; }
  .lot-tag   { font-size: 9pt; font-family: monospace; letter-spacing: 1.5px; margin-top: 3px; color: #333; }

  /* Cuerpo */
  .lbl-body { flex: 1; padding: 7px 12px; display: flex; flex-direction: column; gap: 6px; }

  /* Fechas */
  .dates-row { display: flex; gap: 8px; }
  .date-box  { flex: 1; border: 1px solid #000; padding: 4px 7px; }
  .date-lbl  { font-size: 8pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.5px; }
  .date-val  { font-size: 14.5pt; font-weight: 900; }

  /* Pesos */
  .weight-row { display: flex; gap: 6px; }
  .w-box { flex: 1; text-align: center; border: 1px solid #000; padding: 3px 5px; }
  .w-lbl { font-size: 8pt; text-transform: uppercase; font-weight: 700; }
  .w-val { font-size: 11pt; font-weight: 900; }

  /* Secciones */
  .section-title { font-size: 8pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.8px; border-bottom: 1px solid #000; padding-bottom: 1px; margin-bottom: 2px; }
  .section-txt   { font-size: 9pt; line-height: 1.35; }
  .alerg-txt     { font-size: 9pt; font-weight: 700; line-height: 1.3; }

  /* Barcode */
  .lbl-barcode { padding: 6px 12px 8px; text-align: center; border-top: 1.5px solid #000; }
  .lbl-barcode svg { max-width: 100%; }
  .bc-num { font-size: 8.5pt; margin-top: 1px; font-family: monospace; letter-spacing: 1px; }
`,c=`<!DOCTYPE html><html><head><meta charset="UTF-8">
<title>Label – ${e.etiqueta_nombre||e.etiqueta} – ${e.codigo}</title>
<script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.6/dist/JsBarcode.all.min.js"><\/script>
<style>
${s}
  /* Botón imprimir – solo pantalla */
  @media screen {
    .print-btn-wrap { text-align: center; padding: 12px; }
    .print-btn { background: #000; color: #fff; border: none; padding: 8px 24px; font-size: 11pt; font-weight: 700; cursor: pointer; border-radius: 4px; }
    .print-btn:hover { background: #333; }
  }
  @media print {
    .print-btn-wrap { display: none; }
    body { margin: 0; }
  }
</style>
</head><body>
<div class="print-btn-wrap">
  <button class="print-btn" onclick="window.print()">🖨 Print Label</button>
</div>
${i?`
<div class="lbl">
  <div class="lbl-top">
    <div class="top-icon-box">
      <div class="top-icon">${(t||`P`).charAt(0).toUpperCase()}</div>
      <div class="top-icon-cap">${t}</div>
    </div>
    <div class="top-badge">
      <div class="badge-title">PRODUCTION<br>BATCH</div>
      <div class="badge-sub">${e.codigo}</div>
    </div>
  </div>

  <div class="lbl-header-bar">
    <div class="prod-name">${e.etiqueta_nombre||e.etiqueta}</div>
  </div>

  ${e.peso_neto_oz||e.peso_neto_g||e.porciones||e.tamano_porcion?`
  <div class="weight-row">
    ${e.peso_neto_oz?`<div class="w-box"><div class="w-lbl">Net Weight</div><div class="w-val">${e.peso_neto_oz} oz</div></div>`:``}
    ${e.peso_neto_g?`<div class="w-box"><div class="w-lbl">Net Weight</div><div class="w-val">${e.peso_neto_g} g</div></div>`:``}
    ${e.porciones?`<div class="w-box"><div class="w-lbl">Servings</div><div class="w-val">${e.porciones}</div></div>`:``}
    ${e.tamano_porcion?`<div class="w-box"><div class="w-lbl">Serving Size</div><div class="w-val">${e.tamano_porcion}</div></div>`:``}
  </div>`:``}

  <div class="two-col">
    <div class="col">
      <div class="col-title">Manufactured</div>
      <div class="col-row"><span class="col-lbl">Date:</span><span class="col-val">${n(e.fecha_fab)}</span></div>
    </div>
    <div class="col">
      <div class="col-title">Best By / Exp.</div>
      <div class="col-row"><span class="col-lbl">Date:</span><span class="col-val">${n(e.fecha_vence)}</span></div>
      ${Q(e.fecha_vence)?`<div class="col-warn">Expiring Soon</div>`:``}
    </div>
  </div>

  ${e.ingredientes||e.alergenos?`
  <div class="lbl-extra">
    ${e.ingredientes?`
    <div>
      <div class="section-title">Ingredients</div>
      <div class="section-txt">${e.ingredientes}</div>
    </div>`:``}

    ${e.alergenos?`
    <div>
      <div class="section-title">Contains / Allergens</div>
      <div class="alerg-txt">${e.alergenos}</div>
    </div>`:``}

  </div>`:``}

  <div class="lbl-barcode">
    <svg id="bc"></svg>
    <div class="bc-num">${r}</div>
  </div>
</div>`:`
<div class="lbl">
  <div class="lbl-header">
    <div class="emp-name">${t}</div>
  </div>

  <div class="lbl-product">
    <div class="prod-name">${e.etiqueta_nombre||e.etiqueta}</div>
    <div class="lot-tag">LOT: ${e.codigo}</div>
  </div>

  <div class="lbl-body">
    <div class="dates-row">
      <div class="date-box">
        <div class="date-lbl">Manufactured</div>
        <div class="date-val">${n(e.fecha_fab)}</div>
      </div>
      <div class="date-box">
        <div class="date-lbl">Best By / Exp. Date</div>
        <div class="date-val">${n(e.fecha_vence)}</div>
      </div>
    </div>

    ${e.peso_neto_oz||e.peso_neto_g||e.porciones||e.tamano_porcion?`
    <div class="weight-row">
      ${e.peso_neto_oz?`<div class="w-box"><div class="w-lbl">Net Weight</div><div class="w-val">${e.peso_neto_oz} oz</div></div>`:``}
      ${e.peso_neto_g?`<div class="w-box"><div class="w-lbl">Net Weight</div><div class="w-val">${e.peso_neto_g} g</div></div>`:``}
      ${e.porciones?`<div class="w-box"><div class="w-lbl">Servings</div><div class="w-val">${e.porciones}</div></div>`:``}
      ${e.tamano_porcion?`<div class="w-box"><div class="w-lbl">Serving Size</div><div class="w-val">${e.tamano_porcion}</div></div>`:``}
    </div>`:``}

    ${e.ingredientes?`
    <div>
      <div class="section-title">Ingredients</div>
      <div class="section-txt">${e.ingredientes}</div>
    </div>`:``}

    ${e.alergenos?`
    <div>
      <div class="section-title">Contains / Allergens</div>
      <div class="alerg-txt">${e.alergenos}</div>
    </div>`:``}

  </div>

  <div class="lbl-barcode">
    <svg id="bc"></svg>
    <div class="bc-num">${r}</div>
  </div>
</div>`}
<script>
  window.onload = function() {
    try {
      JsBarcode("#bc", "${r}", {
        format: "CODE128", width: ${o}, height: ${a},
        displayValue: false, margin: 0, background: "#ffffff", lineColor: "#000000"
      });
    } catch(e) {}
  };
<\/script>
</body></html>`,l=window.open(``,`_blank`);l.document.write(c),l.document.close()}return ne(je),(i,a)=>{let o=r(`CampoFecha`);return _(),te(e,null,{default:n(()=>[v(`div`,ae,[p(re,{title:`Lotes de Fabricación`,description:`Lotes de fabricación por etiqueta de producto`,crumbs:[`Almacén`,`Procesos`,`Lotes de Fabricación`]},{actions:n(()=>[p(u,{color:`primary`,variant:`flat`,"prepend-icon":`mdi-plus`,onClick:a[0]||=e=>$()},{default:n(()=>[...a[10]||=[C(` Nuevo Lote `,-1)]]),_:1})]),_:1}),v(`div`,oe,[v(`div`,se,[p(t,{size:`17`,color:`rgba(var(--v-theme-on-surface),.4)`},{default:n(()=>[...a[11]||=[C(`mdi-magnify`,-1)]]),_:1}),d(v(`input`,{"onUpdate:modelValue":a[1]||=e=>F.value=e,type:`text`,placeholder:`Buscar por código, etiqueta o responsable...`,class:`search-input`},null,512),[[S,F.value]])]),v(`span`,ce,x(X.value.length)+` lotes`,1)]),v(`div`,le,[L.value?(_(),f(`div`,ue,[p(l,{indeterminate:``,color:`primary`,size:`36`})])):(_(),f(`table`,de,[a[14]||=v(`thead`,null,[v(`tr`,null,[v(`th`,null,`CÓDIGO LOTE`),v(`th`,null,`PRODUCTO`),v(`th`,{class:`col-center`},`FECHA FABRICACIÓN`),v(`th`,{class:`col-center`},`FECHA VENCIMIENTO`),v(`th`,null,`RESPONSABLE`),v(`th`,{class:`col-acc`},`ACCIONES`)])],-1),v(`tbody`,null,[X.value.length===0?(_(),f(`tr`,fe,[v(`td`,pe,[p(t,{size:`40`,color:`rgba(var(--v-theme-on-surface),.15)`},{default:n(()=>[...a[12]||=[C(`mdi-factory`,-1)]]),_:1}),a[13]||=v(`p`,null,`No hay lotes registrados`,-1)])])):g(``,!0),(_(!0),f(m,null,s(X.value,e=>(_(),f(`tr`,{key:e.codigo,class:`data-row`},[v(`td`,null,[v(`span`,me,x(e.codigo),1)]),v(`td`,he,x(e.etiqueta_nombre||`—`),1),v(`td`,ge,x(Z(e.fecha_fab)),1),v(`td`,_e,[v(`span`,{class:h(Q(e.fecha_vence)?`chip-warn`:``)},x(Z(e.fecha_vence)),3)]),v(`td`,null,x(e.responsable||`—`),1),v(`td`,ve,[p(u,{icon:`mdi-printer-outline`,size:`x-small`,variant:`text`,color:`primary`,onClick:t=>Ie(e)},null,8,[`onClick`]),p(u,{icon:`mdi-pencil-outline`,size:`x-small`,variant:`text`,color:`primary`,onClick:t=>$(e)},null,8,[`onClick`]),p(u,{icon:`mdi-delete-outline`,size:`x-small`,variant:`text`,color:`error`,loading:z.value===e.codigo,onClick:t=>Fe(e)},null,8,[`loading`,`onClick`])])]))),128))])]))]),p(ie,{open:B.value,titulo:(V.value?`Editar Lote`:`Nuevo Lote de Fabricación`).toUpperCase(),paso:`Datos`,lateral:!1,"max-width":`560`,"onUpdate:open":a[8]||=e=>B.value=e,onCerrar:a[9]||=e=>B.value=!1},{acciones:n(()=>[p(u,{color:`primary`,variant:`flat`,loading:R.value,onClick:Pe},{default:n(()=>[C(x(V.value?`Guardar Cambios`:`Crear Lote`),1)]),_:1},8,[`loading`])]),default:n(()=>[v(`div`,ye,[v(`div`,be,[a[15]||=v(`label`,{class:`field-label`},`Código de Lote`,-1),v(`div`,xe,[d(v(`input`,{"onUpdate:modelValue":a[2]||=e=>G.value.codigo=e,disabled:V.value,type:`text`,maxlength:`20`,class:h([`field-input cod-input`,{"field-error":U.value.codigo}])},null,10,Se),[[S,G.value.codigo]]),v(`span`,Ce,`Formato: MMDDAAXXX (ej. `+x(q.value)+`)`,1)]),U.value.codigo?(_(),f(`span`,we,x(U.value.codigo),1)):g(``,!0)]),v(`div`,Te,[a[17]||=v(`label`,{class:`field-label`},`Producto *`,-1),d(v(`select`,{"onUpdate:modelValue":a[3]||=e=>G.value.etiqueta=e,class:h([`field-input field-select`,{"field-error":U.value.etiqueta}])},[a[16]||=v(`option`,{value:``},`— Seleccionar —`,-1),(_(!0),f(m,null,s(N.value,e=>(_(),f(`option`,{key:e.codigo,value:e.codigo},x(e.codigo)+` — `+x(e.producto),9,w))),128))],2),[[y,G.value.etiqueta]]),U.value.etiqueta?(_(),f(`span`,T,x(U.value.etiqueta),1)):g(``,!0)]),v(`div`,E,[v(`div`,D,[a[18]||=v(`label`,{class:`field-label`},`Fecha de Fabricación *`,-1),p(o,{modelValue:G.value.fecha_fab,"onUpdate:modelValue":a[4]||=e=>G.value.fecha_fab=e,class:h([`field-input`,{"field-error":U.value.fecha_fab}])},null,8,[`modelValue`,`class`]),U.value.fecha_fab?(_(),f(`span`,O,x(U.value.fecha_fab),1)):g(``,!0)]),v(`div`,Ee,[a[19]||=v(`label`,{class:`field-label`},`Fecha de Vencimiento`,-1),p(o,{modelValue:G.value.fecha_vence,"onUpdate:modelValue":a[5]||=e=>G.value.fecha_vence=e,class:`field-input`},null,8,[`modelValue`]),J.value?(_(),f(`span`,k,` Sugerido: `+x(Z(Y.value))+` (`+x(J.value)+` días) `,1)):g(``,!0)])]),v(`div`,De,[a[21]||=v(`label`,{class:`field-label`},`Responsable`,-1),d(v(`select`,{"onUpdate:modelValue":a[6]||=e=>G.value.responsable=e,class:`field-input field-select`},[a[20]||=v(`option`,{value:``},`— Seleccionar —`,-1),(_(!0),f(m,null,s(P.value,e=>(_(),f(`option`,{key:e.id,value:`${e.nombre} ${e.apellido}`},x(e.nombre)+` `+x(e.apellido),9,Oe))),128))],512),[[y,G.value.responsable]])]),v(`div`,ke,[a[22]||=v(`label`,{class:`field-label`},`Observaciones`,-1),d(v(`textarea`,{"onUpdate:modelValue":a[7]||=e=>G.value.observaciones=e,rows:`2`,class:`field-input field-textarea`},null,512),[[S,G.value.observaciones]])]),H.value?(_(),f(`div`,Ae,x(H.value),1)):g(``,!0)])]),_:1},8,[`open`,`titulo`])])]),_:1})}}},[[`__scopeId`,`data-v-5f96ca5e`]]);export{A as default};