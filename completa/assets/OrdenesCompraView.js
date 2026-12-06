import{m as e,p as t,t as n}from"./MainLayout.js";import{$ as r,A as ee,At as i,Br as a,Fr as te,It as o,Kr as s,Lt as c,Nr as l,Nt as ne,S as u,Vr as re,Wr as ie,Zt as ae,_r as d,br as f,dr as p,ei as m,gr as h,hr as g,jr as _,kr as oe,lr as se,mr as v,ni as ce,or as le,pr as y,ri as b,rt as ue,sr as de,ur as fe,wr as x,yr as S}from"./index.js";import{t as pe}from"./PageHeader.js";import{t as me}from"./VSnackbar.js";import{t as he}from"./VTooltip.js";var ge={class:`oc-container`},_e={key:0,class:`lista-chip-wrap`},ve={class:`lista-chip`},ye={class:`kpi-grid mb-5`},be={class:`oc-table-card`},xe={class:`oc-filter-bar`},Se={class:`oc-estado-chips`},Ce=[`onClick`],we={key:1,class:`oc-empty`},Te={key:2,class:`oc-table`},Ee={class:`cod-badge`},De={class:`dim-text`},Oe={class:`dim-text`},ke={class:`ta-c`},Ae={class:`precio-badge`},je={class:`ta-c dim-text`},Me={class:`ta-r font-mono`},Ne={class:`ta-c`},Pe={class:`ta-c`},Fe={class:`d-flex gap-1 justify-center`},Ie={class:`nueva-filters`},Le={class:`nueva-search`},Re=[`value`],ze={key:1,class:`items-badge`},Be={style:{flex:`1`,"overflow-y":`auto`,"min-height":`0`}},Ve={key:0,class:`prod-grid-empty`},He={class:`prod-grupo-header`},Ue={class:`prod-grupo-count`},We=[`onFocusin`],Ge={class:`col-prod-nombre`},Ke={class:`prod-nombre`},qe={class:`col-prod-desc dim-text`},Je={class:`col-prod-und ta-c dim-text`},Ye={class:`col-prod-precio ta-r font-mono text-success`},Xe={class:`col-prod-cant ta-c`},Ze=[`value`,`data-codigo`,`onInput`,`onKeydown`],Qe={class:`pa-4`,style:{flex:`1`,"overflow-y":`auto`}},$e={key:1},et={class:`det-grupo-header`},tt={class:`det-table`},nt={class:`font-weight-medium`,style:{width:`50%`}},rt={class:`ta-r`,style:{width:`12%`}},it={class:`ta-r font-mono`,style:{width:`19%`}},at={class:`ta-r font-mono text-success`,style:{width:`19%`}},ot={class:`det-total-section`},st={class:`det-total-row`},ct={class:`det-total-value`},lt={key:2,class:`det-obs mt-4`},ut={class:`pa-4`},dt={key:1,class:`det-obs text-center py-6`},ft={key:2,class:`soporte-grid`},pt={class:`soporte-img-wrap`},mt=[`src`,`onClick`],ht={key:1,class:`soporte-file`},gt={class:`soporte-name`},_t={class:`soporte-fecha`},vt=[`src`],yt={class:`nueva-filters`},bt={class:`nueva-search`},xt=[`value`],St={key:0,class:`items-badge`},Ct={style:{flex:`1`,"overflow-y":`auto`,"min-height":`0`}},wt={class:`prod-grupo-header`},Tt={class:`prod-grupo-count`},Et=[`onFocusin`],Dt={class:`col-prod-nombre`},Ot={class:`prod-nombre`},kt={class:`col-prod-desc dim-text`},At={class:`col-prod-und ta-c dim-text`},jt={class:`col-prod-precio ta-r font-mono text-success`},Mt={class:`col-prod-cant ta-c`},Nt=[`value`,`data-codigo`,`onInput`,`onKeydown`],Pt={class:`pa-5`},Ft={style:{"font-size":`13px`,color:`rgba(var(--v-theme-on-surface),.6)`}},It={class:`pa-5`},Lt={style:{"font-size":`13px`,color:`rgba(var(--v-theme-on-surface),.6)`}},Rt=ne({__name:`OrdenesCompraView`,setup(ne){let Rt=o(),zt=ae(),Bt=y(()=>zt.current.value.dark?`rgba(251,191,36,.2)`:`#fee2e2`),C=s(null),Vt=()=>Rt.empresaCodigo||Rt.empresa||localStorage.getItem(`empresaActual`),Ht=s([]),w=s([]),T=s(null),E=s(null),Ut=s(!1),Wt=s(!1),D=s(!1),O=ie({}),Gt=s(``),k=s(``),Kt=s(``),A=s(``),qt=s(!1),j=s(null),M=s([]),N=s(!1),Jt=s(!1),Yt=s(null),Xt=s([]),Zt=s(!1),Qt=s(!1),$t=s(``),P=s(!1),en=s(null),F=ie({}),tn=s(``),I=s(``),nn=s(``),L=s(``),rn=s(!1),R=s({show:!1,msg:``,color:`success`}),z=s({}),B=s({}),V=s({});async function an(){if(T.value?.codigo)try{let e=await i.get(`/almacen/stock-bodega-maestra`,{params:{empresa:T.value.codigo}});e.data?.success&&(V.value=e.data.data||{})}catch(e){console.error(`Error cargando stock:`,e)}}function on(e){let t=parseFloat(O[e])||0;return t<=0||V.value[e]===void 0?!1:t>V.value[e]}function sn(e){let t=parseFloat(F[e])||0;return t<=0||V.value[e]===void 0?!1:t>V.value[e]}let cn=y(()=>Object.keys(O).filter(e=>on(e)&&parseFloat(O[e])>0)),ln=y(()=>Object.keys(F).filter(e=>sn(e)&&parseFloat(F[e])>0)),un=[{val:`PENDIENTE`,label:`Pendiente`},{val:`EN REPARTO`,label:`En Reparto`},{val:`ENTREGADA`,label:`Entregada`},{val:`FACTURADA`,label:`Facturada`},{val:`ANULADA`,label:`Anulada`}],H=s([`PENDIENTE`,`EN REPARTO`,`ENTREGADA`]);function dn(e){let t=H.value.indexOf(e);t>=0?H.value.splice(t,1):H.value.push(e)}let fn=y(()=>H.value.length===0?Ht.value:Ht.value.filter(e=>H.value.includes(e.estado)));y(()=>Ht.value.filter(e=>e.estado===`PENDIENTE`).reduce((e,t)=>e+parseFloat(t.total||0),0));let pn=y(()=>parseInt(E.value?.nivel)||1);function U(e){let t=pn.value;return parseFloat(t===1?e.precio_venta1:t===2?e.precio_venta2:e.precio_venta3)||0}let mn=y(()=>[...new Set(w.value.map(e=>e.grupo_nombre||e.grupo||`SIN GRUPO`))].sort()),hn=y(()=>{let e=Gt.value.toLowerCase();return w.value.filter(t=>{let n=!k.value||(t.grupo_nombre||t.grupo)===k.value,r=!e||t.codigo.toLowerCase().includes(e)||t.nombre.toLowerCase().includes(e);return n&&r})}),gn=y(()=>{let e={};return hn.value.forEach(t=>{let n=t.grupo_nombre||t.grupo||`SIN GRUPO`;e[n]||(e[n]=[]),e[n].push(t)}),Object.entries(e).sort(([e],[t])=>e.localeCompare(t,`es`))}),W=y(()=>Object.values(O).filter(e=>parseFloat(e)>0).length);y(()=>!Kt.value&&W.value>0);let _n=y(()=>{let e=tn.value.toLowerCase();return w.value.filter(t=>{let n=!I.value||(t.grupo_nombre||t.grupo)===I.value,r=!e||t.codigo.toLowerCase().includes(e)||t.nombre.toLowerCase().includes(e);return n&&r})}),vn=y(()=>{let e={};return _n.value.forEach(t=>{let n=t.grupo_nombre||t.grupo||`SIN GRUPO`;e[n]||(e[n]=[]),e[n].push(t)}),Object.entries(e).sort(([e],[t])=>e.localeCompare(t,`es`))}),G=y(()=>Object.values(F).filter(e=>parseFloat(e)>0).length),yn=y(()=>w.value.reduce((e,t)=>{let n=parseFloat(F[t.codigo])||0;return e+(n>0?n*U(t):0)},0)),bn=y(()=>w.value.reduce((e,t)=>{let n=parseFloat(O[t.codigo])||0;return e+(n>0?n*U(t):0)},0)),xn=y(()=>{let e={};return M.value.forEach(t=>{let n=t.grupo_nombre||`SIN GRUPO`;e[n]||(e[n]=[]),e[n].push(t)}),Object.fromEntries(Object.entries(e).sort(([e],[t])=>e.localeCompare(t,`es`)))});function K(e){return`$`+(parseFloat(e)||0).toLocaleString(`en-US`,{minimumFractionDigits:2,maximumFractionDigits:2})}function q(e){if(!e)return`—`;let t=new Date(e+(e.includes(`T`)?``:`T00:00:00`));return`${String(t.getMonth()+1).padStart(2,`0`)}/${String(t.getDate()).padStart(2,`0`)}/${t.getFullYear()}`}function Sn(e){R.value={show:!0,msg:e,color:`success`}}function J(e){R.value={show:!0,msg:e,color:`error`}}function Cn(e,t){let n=parseFloat(t);isNaN(n)||n<=0?delete O[e]:O[e]=n}function wn(){Object.keys(O).forEach(e=>delete O[e])}async function Y(){Ut.value=!0;let e=Vt();try{let[t,n]=await Promise.all([fetch(`${c}/empresas/proveedor`).then(e=>e.json()),fetch(`${c}/ordenes-compra/mis-ordenes?cliente=${e}`).then(e=>e.json())]);t.success&&(T.value=t.data),n.success&&(Ht.value=n.data||[]);let r=await fetch(`${c}/empresas/clientes`).then(e=>e.json());if(r.success){let t=(r.data||[]).find(t=>String(t.codigo)===String(e));if(t?.lista_precio_id){let e=((await fetch(`https://inventario-app-production-e8c8.up.railway.app/api/produccion/lista-precios`).then(e=>e.json())).data||[]).find(e=>e.id===t.lista_precio_id);e&&(E.value=e)}}}catch{J(`Error al cargar datos`)}finally{Ut.value=!1}}async function Tn(){try{if(Rt.empresaTipo!==`CLIENTE`){J(`Solo empresas CLIENTE pueden hacer órdenes de compra`);return}w.value=((await i.get(`/almacen/productos`)).data?.data||[]).filter(e=>e.para_venta===`SI`)}catch(e){console.error(`Error cargando productos:`,e),J(`Error cargando productos`)}}let X=s(!1),Z=s(!1),Q=s(null),$=s(!1);function En(e){return(e||``).toLowerCase().replace(/\s+/g,`-`)}function Dn(e){e.estado===`PENDIENTE`&&(Q.value=e,X.value=!0)}async function On(){if(Q.value){$.value=!0;try{let e=await i.delete(`/ordenes-compra/${Q.value.codigo}`);if(!e.data?.success)throw Error(e.data?.error||`Error al eliminar`);Sn(`Orden eliminada correctamente`),X.value=!1,await Y()}catch(e){J(e?.response?.data?.error||e.message)}finally{$.value=!1}}}function kn(e){e.estado===`EN REPARTO`&&(Q.value=e,Z.value=!0)}async function An(){if(Q.value){$.value=!0;try{let e=await i.put(`/ordenes-compra/${Q.value.codigo}/marcar-entregada`,{});if(!e.data?.success)throw Error(e.data?.error||`Error al marcar entregada`);Sn(`Orden marcada como entregada`),Z.value=!1,await Y()}catch(e){J(e?.response?.data?.error||e.message)}finally{$.value=!1}}}async function jn(){if(!T.value){J(`No se encontró empresa proveedor`);return}if(!E.value){J(`No tienes una lista de precios asignada. Contacta al proveedor.`);return}wn(),Gt.value=``,k.value=``,Kt.value=``,A.value=``,w.value.length||await Tn(),an(),D.value=!0}async function Mn(e){Yt.value=e,Xt.value=[],Zt.value=!0,Jt.value=!0;try{Xt.value=((await fetch(`https://inventario-app-production-e8c8.up.railway.app/api/soportes-entrega/${e.codigo}`).then(e=>e.json())).data||[]).map(e=>{let t=e.archivo_data||null,n=e.tipo_archivo||(t?t.split(`;`)[0].replace(`data:`,``):`image/jpeg`);return{...e,url:t,tipo_mime:n}})}catch{J(`Error al cargar soportes`)}finally{Zt.value=!1}}function Nn(e){$t.value=e,Qt.value=!0}function Pn(e){let t=document.createElement(`a`);t.href=e.url,t.download=e.nombre_archivo||`soporte-${e.id}`,t.click()}async function Fn(e){if(e.estado===`PENDIENTE`){en.value=e,tn.value=``,I.value=``,nn.value=e.fecha_entrega?e.fecha_entrega.substring(0,10):``,L.value=e.observaciones||``,Object.keys(F).forEach(e=>delete F[e]),w.value.length||await Tn(),an(),N.value=!0;try{let t=await fetch(`${c}/ordenes-compra/${e.codigo}/detalles`).then(e=>e.json());(t.detalles||t.data||[]).forEach(e=>{parseFloat(e.cantidad)>0&&(F[e.producto_venta]=parseFloat(e.cantidad))})}catch(e){console.error(e)}finally{N.value=!1}P.value=!0}}function In(e,t){let n=parseFloat(t);isNaN(n)||n<=0?delete F[e]:F[e]=n}function Ln(e,t){let n=[...document.querySelectorAll(`[data-codigo^="edit-"]`)],r=n.findIndex(e=>e.dataset.codigo===`edit-${t}`);r>=0&&r<n.length-1&&(e.preventDefault(),n[r+1].focus(),n[r+1].select())}async function Rn(){if(G.value!==0){if(!nn.value){J(`La fecha de entrega es obligatoria`);return}if(ln.value.length>0){let e=`Es posible que no se puedan suministrar la cantidad solicitada`;L.value.includes(e)||(L.value=L.value?`${L.value} | ${e}`:e)}rn.value=!0;try{let e=w.value.filter(e=>(parseFloat(F[e.codigo])||0)>0).map(e=>({producto_venta:e.codigo,cantidad:parseFloat(F[e.codigo]),precio_unitario:U(e),subtotal:parseFloat(F[e.codigo])*U(e)})),t=await i.put(`/ordenes-compra/${en.value.codigo}`,{fecha_entrega:nn.value,observaciones:L.value,detalles:e,total:yn.value});if(!t.data?.success)throw Error(t.data?.details||t.data?.error||`Error al actualizar`);Sn(`Orden actualizada correctamente`),P.value=!1,await Y()}catch(e){J(e?.response?.data?.details||e?.response?.data?.error||e.message)}finally{rn.value=!1}}}function zn(e,t){let n=[...document.querySelectorAll(`.cant-input`)],r=n.findIndex(e=>e.dataset.codigo===t);r>=0&&r<n.length-1&&(e.preventDefault(),n[r+1].focus(),n[r+1].select())}async function Bn(){if(W.value!==0){if(!Kt.value){J(`La fecha de entrega es obligatoria`);return}if(cn.value.length>0){let e=`Es posible que no se puedan suministrar la cantidad solicitada`;A.value.includes(e)||(A.value=A.value?`${A.value} | ${e}`:e)}Wt.value=!0;try{let e=Vt(),t=`precio_venta${pn.value}`,n=w.value.filter(e=>(parseFloat(O[e.codigo])||0)>0).map(e=>({producto_venta:e.codigo,cantidad:parseFloat(O[e.codigo]),precio_unitario:U(e),subtotal:parseFloat(O[e.codigo])*U(e)})),r=await(await fetch(`${c}/ordenes-compra/crear`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({empresa:T.value.codigo,cliente:e,tipo_precio:t,fecha_entrega:Kt.value||null,dias_credito:E.value?.dias_credito||0,observaciones:A.value,total:bn.value,detalles:n})})).json();if(!r.success)throw Error(r.error||r.details);Sn(`✅ Orden ${r.codigo} enviada correctamente`),D.value=!1,await Y()}catch(e){J(e.message)}finally{Wt.value=!1}}}async function Vn(e){j.value=e,M.value=[],qt.value=!0,N.value=!0;try{let t=await fetch(`${c}/ordenes-compra/${e.codigo}/detalles`).then(e=>e.json());M.value=t.detalles||t.data||[],z.value=t.proveedor||{},B.value=t.cliente||{}}catch(e){console.error(e)}finally{N.value=!1}}function Hn(){let e=M.value,t=parseFloat(j.value.total)||0,n=`<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${j.value.codigo}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
    * { margin:0; padding:0; box-sizing:border-box; }
    body { font-family: 'Inter', Arial, sans-serif; font-size:13px; color:#1a1a2e; background:#fff; }
    .page { width:8.5in; min-height:11in; margin:0 auto; padding:30px 35px; display:flex; flex-direction:column; }

    /* ── TOP BANNER ── */
    .top-banner { display:flex; align-items:stretch; margin-bottom:18px; border-radius:4px; overflow:hidden; border:1px solid #e2e8f0; }
    .banner-left { background:#1a1a2e; color:#fff; padding:14px 20px; min-width:240px; display:flex; flex-direction:column; justify-content:center; }
    .banner-doc-label { font-size:11px; font-weight:600; letter-spacing:2px; text-transform:uppercase; color:#94a3b8; margin-bottom:4px; }
    .banner-doc-title { font-size:22px; font-weight:700; letter-spacing:1px; color:#fff; }
    .banner-doc-num { font-size:14px; font-weight:500; color:#38bdf8; margin-top:3px; }
    .banner-right { flex:1; padding:12px 20px; display:grid; grid-template-columns:1fr 1fr; gap:10px; align-items:center; background:#f8fafc; }
    .banner-field { display:flex; flex-direction:column; gap:2px; }
    .banner-field-label { font-size:10px; font-weight:700; letter-spacing:1.5px; text-transform:uppercase; color:#94a3b8; }
    .banner-field-val { font-size:13px; font-weight:600; color:#1a1a2e; }
    .banner-field-val.accent { color:#0ea5e9; }

    /* ── PARTIES ── */
    .parties { display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:14px; }
    .party-card { border:1px solid #e2e8f0; border-radius:4px; overflow:hidden; }
    .party-header { background:#1a1a2e; color:#fff; padding:4px 10px; font-size:10px; font-weight:700; letter-spacing:1.5px; text-transform:uppercase; }
    .party-body { padding:8px 10px; background:#fafafa; }
    .party-name { font-size:13px; font-weight:700; color:#1a1a2e; margin-bottom:2px; }
    .party-detail { font-size:11px; color:#64748b; line-height:1.5; }

    /* ── OBSERVACIONES ── */
    .obs-bar { border:1px solid #e2e8f0; border-radius:4px; padding:6px 10px; margin-bottom:14px; display:flex; gap:8px; align-items:flex-start; background:#fafafa; }
    .obs-label { font-size:10px; font-weight:700; letter-spacing:1.5px; text-transform:uppercase; color:#94a3b8; white-space:nowrap; margin-top:1px; }
    .obs-val { font-size:12px; color:#374151; flex:1; }

    /* ── TABLA ── */
    .tabla-wrap { }
    .tabla { width:100%; border-collapse:collapse; }
    .tabla thead tr { background:#fff; }
    .tabla thead th { padding:6px 8px; font-size:11px; font-weight:700; letter-spacing:1px; text-transform:uppercase; color:#1a1a2e; text-align:left; border-top:2px solid #1a1a2e; border-bottom:2px solid #1a1a2e; }
    .tabla thead th.ta-c { text-align:center; }
    .tabla thead th.ta-r { text-align:right; }
    .tabla tbody tr { border-bottom:none; }
    .tabla tbody tr.empty-row { background:#fff !important; }
    .tabla tbody tr.empty-row td { color:transparent; }
    .tabla tbody tr.last-row td { border-bottom:2px solid #1a1a2e; }
    .tabla td { padding:4px 8px; font-size:12px; color:#374151; }
    .tabla td.ta-c { text-align:center; }
    .tabla td.ta-r { text-align:right; font-variant-numeric:tabular-nums; }
    .tabla td.cod { font-weight:600; color:#0ea5e9; font-family:monospace; font-size:12px; }
    .tabla td.prod-name { font-weight:500; color:#1a1a2e; }
    .tabla td.det { color:#94a3b8; font-size:11px; font-style:italic; }
    .tabla td.qty { font-weight:600; color:#374151; }
    .tabla td.price { color:#374151; }
    .tabla td.total-cell { font-weight:600; color:#1a1a2e; }

    /* ── FOOTER ── */
    .footer { margin-top:8px; }
    .footer-top { display:flex; justify-content:flex-end; margin-bottom:20px; }
    .totals-box { width:300px; border:1px solid #e2e8f0; border-radius:4px; overflow:hidden; }
    .totals-row { display:flex; justify-content:space-between; padding:6px 14px; font-size:12px; border-bottom:1px solid #f1f5f9; }
    .totals-row .lbl { color:#64748b; font-weight:500; }
    .totals-row .val { font-weight:500; color:#374151; }
    .totals-row.grand { background:#1a1a2e; border-bottom:none; }
    .totals-row.grand .lbl { color:#94a3b8; font-weight:700; font-size:12px; letter-spacing:.5px; text-transform:uppercase; }
    .totals-row.grand .val { color:#38bdf8; font-weight:700; font-size:14px; }

    /* ── FIRMAS ── */
    .firmas { display:grid; grid-template-columns:repeat(4,1fr); gap:14px; margin-top:6px; }
    .firma { display:flex; flex-direction:column; }
    .firma-space { height:50px; border-bottom:1px solid #94a3b8; margin-bottom:4px; }
    .firma-label { font-size:10px; font-weight:700; letter-spacing:1px; text-transform:uppercase; color:#64748b; text-align:center; }

    /* ── WATERMARK número ── */
    .doc-number-side { position:fixed; right:10px; top:50%; transform:rotate(90deg) translateX(-50%); font-size:11px; color:#e2e8f0; letter-spacing:2px; font-weight:700; }
  </style>
</head>
<body>
<div class="page">

  <!-- TOP BANNER -->
  <div class="top-banner">
    <div class="banner-left">
      <div class="banner-doc-label">Documento</div>
      <div class="banner-doc-title">ORDEN DE<br>COMPRA</div>
      <div class="banner-doc-num">${j.value.codigo}</div>
    </div>
    <div class="banner-right">
      <div class="banner-field">
        <span class="banner-field-label">Fecha de Orden</span>
        <span class="banner-field-val">${q(j.value.fecha)}</span>
      </div>
      <div class="banner-field">
        <span class="banner-field-label">Fecha de Entrega</span>
        <span class="banner-field-val accent">${q(j.value.fecha_entrega)||`—`}</span>
      </div>
      <div class="banner-field">
        <span class="banner-field-label">Tipo de Precio</span>
        <span class="banner-field-val">${j.value.tipo_precio||`—`}</span>
      </div>
      <div class="banner-field">
        <span class="banner-field-label">Estado</span>
        <span class="banner-field-val">${j.value.estado||`—`}</span>
      </div>
    </div>
  </div>

  <!-- PARTIES -->
  <div class="parties">
    <div class="party-card">
      <div class="party-header">Vendedor / Proveedor</div>
      <div class="party-body">
        <div class="party-name">${z.value?.nombre||`N/A`}</div>
        <div class="party-detail">
          ${z.value?.direccion||``}${z.value?.direccion?`<br>`:``}
          ${z.value?.telefono?`Tel: `+z.value.telefono:``}
        </div>
      </div>
    </div>
    <div class="party-card">
      <div class="party-header">Enviar A / Cliente</div>
      <div class="party-body">
        <div class="party-name">${B.value?.nombre||`N/A`}</div>
        <div class="party-detail">
          ${B.value?.direccion||``}${B.value?.direccion?`<br>`:``}
          ${B.value?.telefono?`Tel: `+B.value.telefono:``}
        </div>
      </div>
    </div>
  </div>

  <!-- OBSERVACIONES -->
  <div class="obs-bar">
    <span class="obs-label">Observaciones</span>
    <span class="obs-val">${j.value.observaciones||`—`}</span>
  </div>

  <!-- TABLA PRODUCTOS -->
  <div class="tabla-wrap">
    <table class="tabla">
      <thead>
        <tr>
          <th style="width:7%">Código</th>
          <th style="width:38%">Producto</th>
          <th style="width:18%">Detalles</th>
          <th style="width:7%" class="ta-c">Cant.</th>
          <th style="width:13%" class="ta-r">Vr. Unitario</th>
          <th style="width:13%" class="ta-r">Total</th>
        </tr>
      </thead>
      <tbody>
        ${e.map((t,n)=>`
        <tr${n===e.length-1?` class="last-row"`:``}>
          <td class="cod ta-c">${t.producto_venta}</td>
          <td class="prod-name">${t.producto_nombre||t.nombre_producto||``}</td>
          <td class="det">${t.producto_descripcion||t.descripcion||``}</td>
          <td class="qty ta-c">${t.cantidad}</td>
          <td class="price ta-r">$${parseFloat(t.precio_unitario).toLocaleString(`en-US`,{minimumFractionDigits:2,maximumFractionDigits:2})}</td>
          <td class="total-cell ta-r">$${parseFloat(t.subtotal).toLocaleString(`en-US`,{minimumFractionDigits:2,maximumFractionDigits:2})}</td>
        </tr>`).join(``)}
      </tbody>
    </table>
  </div>

  <!-- FOOTER -->
  <div class="footer">
    <div class="footer-top">
      <div class="totals-box">
        <div class="totals-row">
          <span class="lbl">Subtotal</span>
          <span class="val">$${t.toLocaleString(`en-US`,{minimumFractionDigits:2,maximumFractionDigits:2})}</span>
        </div>
        <div class="totals-row">
          <span class="lbl">Impuestos</span>
          <span class="val">—</span>
        </div>
        <div class="totals-row grand">
          <span class="lbl">Total</span>
          <span class="val">$${t.toLocaleString(`en-US`,{minimumFractionDigits:2,maximumFractionDigits:2})}</span>
        </div>
      </div>
    </div>

    <div class="firmas">
      <div class="firma">
        <div class="firma-space"></div>
        <div class="firma-label">Entregado Por</div>
      </div>
      <div class="firma">
        <div class="firma-space"></div>
        <div class="firma-label">Recibido Por</div>
      </div>
      <div class="firma">
        <div class="firma-space"></div>
        <div class="firma-label">Fecha</div>
      </div>
      <div class="firma">
        <div class="firma-space"></div>
        <div class="firma-label">Observaciones</div>
      </div>
    </div>
  </div>

</div>
</body>
</html>`,r=window.open(``,`_blank`);r.document.write(n),r.document.close()}return oe(Y),(i,o)=>{let s=te(`KpiCard`);return _(),g(n,null,{default:a(()=>[v(`div`,ge,[f(pe,{title:`Órdenes de Compra`,description:i.headerDescription,crumbs:[`Almacén`,`Procesos`,`Órdenes de Compra`]},{actions:a(()=>[f(u,{color:`primary`,variant:`flat`,rounded:`lg`,onClick:jn},{default:a(()=>[f(r,{start:``},{default:a(()=>[...o[23]||=[S(`mdi-plus`,-1)]]),_:1}),o[24]||=S(`Nueva Orden `,-1)]),_:1})]),_:1},8,[`description`]),E.value?(_(),d(`div`,_e,[v(`span`,ve,b(E.value.lista),1)])):h(``,!0),v(`div`,ye,[(_(!0),d(p,null,l(i.kpis,(e,t)=>(_(),g(s,{key:e.label,index:t,label:e.label,value:e.value,icon:e.icon,color:e.color,"value-color":e.color},null,8,[`index`,`label`,`value`,`icon`,`color`,`value-color`]))),128))]),v(`div`,be,[v(`div`,xe,[o[25]||=v(`span`,{class:`oc-filter-label`},`Filtrar por estado:`,-1),v(`div`,Se,[(_(),d(p,null,l(un,e=>v(`button`,{key:e.val,class:m([`estado-chip`,`estado-chip--${En(e.val)}`,{active:H.value.includes(e.val)}]),onClick:t=>dn(e.val)},b(e.label),11,Ce)),64))])]),Ut.value?(_(),g(ee,{key:0,indeterminate:``,color:`primary`,height:`3`})):h(``,!0),!Ut.value&&fn.value.length===0?(_(),d(`div`,we,[f(r,{size:`48`,color:`rgba(var(--v-theme-on-surface),.12)`,class:`mb-2`},{default:a(()=>[...o[26]||=[S(`mdi-clipboard-text-off-outline`,-1)]]),_:1}),o[27]||=v(`div`,null,`No hay órdenes con los filtros seleccionados`,-1)])):(_(),d(`table`,Te,[o[28]||=v(`thead`,null,[v(`tr`,null,[v(`th`,null,`CÓDIGO`),v(`th`,null,`FECHA`),v(`th`,null,`FECHA ENTREGA`),v(`th`,{class:`ta-c`},`TIPO PRECIO`),v(`th`,{class:`ta-c`},`DÍAS CRÉDITO`),v(`th`,{class:`ta-r`},`TOTAL`),v(`th`,{class:`ta-c`},`ESTADO`),v(`th`,{class:`ta-c`},`ACCIONES`)])],-1),v(`tbody`,null,[(_(!0),d(p,null,l(fn.value,e=>(_(),d(`tr`,{key:e.codigo,class:`oc-row`},[v(`td`,null,[v(`span`,Ee,b(e.codigo),1)]),v(`td`,De,b(q(e.fecha)),1),v(`td`,Oe,b(e.fecha_entrega?q(e.fecha_entrega):`—`),1),v(`td`,ke,[v(`span`,Ae,b(e.tipo_precio),1)]),v(`td`,je,b(e.dias_credito??0)+`d`,1),v(`td`,Me,b(K(e.total)),1),v(`td`,Ne,[v(`span`,{class:m(`estado-badge estado-${En(e.estado||``)}`)},b(e.estado),3)]),v(`td`,Pe,[v(`div`,Fe,[f(he,{text:`Ver detalle`},{activator:a(({props:t})=>[f(u,x({ref_for:!0},t,{icon:`mdi-eye-outline`,size:`x-small`,variant:`tonal`,color:`primary`,onClick:t=>Vn(e)}),null,16,[`onClick`])]),_:2},1024),f(he,{text:`Soportes de entrega`},{activator:a(({props:t})=>[f(u,x({ref_for:!0},t,{icon:`mdi-file-image-outline`,size:`x-small`,variant:`tonal`,color:`#C88A00`,onClick:t=>Mn(e)}),null,16,[`onClick`])]),_:2},1024),e.estado===`PENDIENTE`?(_(),g(he,{key:0,text:`Editar orden`},{activator:a(({props:t})=>[f(u,x({ref_for:!0},t,{icon:`mdi-pencil-outline`,size:`x-small`,variant:`tonal`,color:`#f59e0b`,onClick:t=>Fn(e)}),null,16,[`onClick`])]),_:2},1024)):h(``,!0),e.estado===`EN REPARTO`?(_(),g(he,{key:1,text:`Confirmar recepción / marcar entregada`},{activator:a(({props:t})=>[f(u,x({ref_for:!0},t,{icon:`mdi-package-variant-closed-check`,size:`x-small`,variant:`tonal`,color:`#3b82f6`,onClick:t=>kn(e)}),null,16,[`onClick`])]),_:2},1024)):h(``,!0),f(he,{text:e.estado===`PENDIENTE`?`Eliminar orden`:`Solo se pueden eliminar órdenes pendientes`},{activator:a(({props:t})=>[v(`span`,x({ref_for:!0},t),[f(u,{icon:`mdi-trash-can-outline`,size:`x-small`,variant:`tonal`,color:e.estado===`PENDIENTE`?`error`:`rgba(var(--v-theme-on-surface),.25)`,disabled:e.estado!==`PENDIENTE`,onClick:t=>Dn(e)},null,8,[`color`,`disabled`,`onClick`])],16)]),_:2},1032,[`text`])])])]))),128))])]))])]),f(t,{open:D.value,titulo:`NUEVA ORDEN DE COMPRA`,subtitulo:`Proveedor: `+T.value?.nombre+` · Lista: `+(E.value?.lista||`Sin lista asignada`),paso:`Datos`,lateral:!1,"max-width":`1100`,"onUpdate:open":o[4]||=e=>D.value=e,onCerrar:o[5]||=e=>D.value=!1},{acciones:a(()=>[f(u,{color:`primary`,variant:`flat`,rounded:`lg`,disabled:W.value===0,loading:Wt.value,onClick:Bn},{default:a(()=>[f(r,{start:``,size:`16`},{default:a(()=>[...o[37]||=[S(`mdi-send-outline`,-1)]]),_:1}),o[38]||=S(`Enviar Orden `,-1)]),_:1},8,[`disabled`,`loading`])]),default:a(()=>[v(`div`,Ie,[v(`div`,Le,[f(r,{size:`16`,color:`rgba(var(--v-theme-on-surface),.4)`},{default:a(()=>[...o[29]||=[S(`mdi-magnify`,-1)]]),_:1}),re(v(`input`,{"onUpdate:modelValue":o[0]||=e=>Gt.value=e,type:`text`,placeholder:`Buscar producto...`,class:`nueva-search-input`},null,512),[[de,Gt.value]])]),re(v(`select`,{"onUpdate:modelValue":o[1]||=e=>k.value=e,class:`nueva-select`},[o[30]||=v(`option`,{value:``},`Todos los grupos`,-1),(_(!0),d(p,null,l(mn.value,e=>(_(),d(`option`,{key:e,value:e},b(e),9,Re))),128))],512),[[le,k.value]]),W.value>0?(_(),g(u,{key:0,size:`small`,variant:`tonal`,color:`error`,onClick:wn},{default:a(()=>[f(r,{start:``,size:`14`},{default:a(()=>[...o[31]||=[S(`mdi-broom`,-1)]]),_:1}),o[32]||=S(`Limpiar `,-1)]),_:1})):h(``,!0),W.value>0?(_(),d(`span`,ze,b(W.value)+` producto`+b(W.value===1?``:`s`)+` en pedido `,1)):h(``,!0)]),v(`div`,Be,[o[36]||=v(`div`,{class:`prod-grid-head`},[v(`span`,{class:`col-prod-nombre`},`PRODUCTO`),v(`span`,{class:`col-prod-desc`},`DESCRIPCIÓN`),v(`span`,{class:`col-prod-und ta-c`},`UND`),v(`span`,{class:`col-prod-precio ta-r`},`PRECIO`),v(`span`,{class:`col-prod-cant ta-c`},`CANTIDAD`),v(`span`,{class:`col-prod-sub ta-r`},`SUBTOTAL`)],-1),hn.value.length===0?(_(),d(`div`,Ve,[f(r,{size:`36`,color:`rgba(var(--v-theme-on-surface),.2)`},{default:a(()=>[...o[33]||=[S(`mdi-package-variant-closed`,-1)]]),_:1}),o[34]||=v(`div`,{class:`mt-2`},`Sin productos que mostrar`,-1)])):h(``,!0),(_(!0),d(p,null,l(gn.value,([e,t])=>(_(),d(p,{key:e},[v(`div`,He,[f(r,{size:`13`,color:`primary`,class:`mr-1`},{default:a(()=>[...o[35]||=[S(`mdi-folder-outline`,-1)]]),_:1}),S(` `+b(e)+` `,1),v(`span`,Ue,b(t.length)+` ítem`+b(t.length===1?``:`s`),1)]),(_(!0),d(p,null,l(t,e=>(_(),d(`div`,{key:e.codigo,class:m([`prod-row`,{"prod-row--selected":(O[e.codigo]||0)>0}]),style:ce(C.value===e.codigo?{background:Bt.value}:{}),onFocusin:t=>C.value=e.codigo,onFocusout:o[3]||=e=>C.value=null},[v(`div`,Ge,[v(`div`,Ke,b(e.nombre),1)]),v(`div`,qe,b(e.descripcion||`—`),1),v(`div`,Je,b(e.und||`—`),1),v(`div`,Ye,b(K(U(e))),1),v(`div`,Xe,[v(`input`,{value:O[e.codigo]||``,type:`number`,min:`0`,step:`1`,class:m([`cant-input`,{"cant-input--active":(O[e.codigo]||0)>0,"cant-input--warn":on(e.codigo)}]),"data-codigo":e.codigo,onInput:t=>Cn(e.codigo,t.target.value),onFocus:o[2]||=e=>e.target.select(),onKeydown:se(t=>zn(t,e.codigo),[`enter`]),placeholder:`0`},null,42,Ze)]),v(`div`,{class:m([`col-prod-sub ta-r font-mono`,(O[e.codigo]||0)>0?`text-success`:`dim-text`])},b((O[e.codigo]||0)>0?K(U(e)*(O[e.codigo]||0)):`—`),3)],46,We))),128))],64))),128))])]),_:1},8,[`open`,`subtitulo`]),f(t,{open:qt.value,titulo:(j.value?.codigo).toUpperCase(),subtitulo:q(j.value?.fecha)+` · `+T.value?.nombre+` · `+j.value?.tipo_precio,paso:`Datos`,lateral:!1,"cancelar-texto":`Cerrar`,"max-width":`900`,"onUpdate:open":o[6]||=e=>qt.value=e,onCerrar:o[7]||=e=>qt.value=!1},{acciones:a(()=>[f(u,{icon:`mdi-printer-outline`,size:`small`,variant:`text`,color:`white`,onClick:Hn,title:`Imprimir`})]),default:a(()=>[v(`div`,Qe,[N.value?(_(),g(ee,{key:0,indeterminate:``,color:`primary`,height:`3`,class:`mb-3`})):h(``,!0),M.value.length?(_(),d(`div`,$e,[(_(!0),d(p,null,l(xn.value,(e,t)=>(_(),d(p,{key:t},[v(`div`,et,[f(r,{size:`13`,color:`primary`,class:`mr-1`},{default:a(()=>[...o[39]||=[S(`mdi-folder-outline`,-1)]]),_:1}),S(` `+b(t),1)]),v(`table`,tt,[v(`tbody`,null,[(_(!0),d(p,null,l(e,e=>(_(),d(`tr`,{key:e.id},[v(`td`,nt,b(e.producto_nombre||e.nombre_producto||e.producto_venta),1),v(`td`,rt,b(e.cantidad),1),v(`td`,it,b(K(e.precio_unitario)),1),v(`td`,at,b(K(e.subtotal)),1)]))),128))])])],64))),128)),v(`div`,ot,[v(`div`,st,[o[40]||=v(`span`,{class:`det-total-label`},`TOTAL`,-1),v(`span`,ct,b(K(j.value?.total)),1)])])])):h(``,!0),j.value?.observaciones?(_(),d(`div`,lt,[f(r,{size:`14`,class:`mr-1`},{default:a(()=>[...o[41]||=[S(`mdi-note-outline`,-1)]]),_:1}),o[42]||=v(`strong`,null,`Observaciones:`,-1),S(` `+b(j.value.observaciones),1)])):h(``,!0)])]),_:1},8,[`open`,`titulo`,`subtitulo`]),f(t,{open:Jt.value,titulo:`SOPORTES DE ENTREGA`,subtitulo:Yt.value?.codigo,paso:`Datos`,lateral:!1,"cancelar-texto":`Cerrar`,"max-width":`640`,"onUpdate:open":o[8]||=e=>Jt.value=e,onCerrar:o[9]||=e=>Jt.value=!1},{default:a(()=>[v(`div`,ut,[Zt.value?(_(),g(ee,{key:0,indeterminate:``,color:`#C88A00`,height:`3`,class:`mb-3`})):h(``,!0),!Zt.value&&Xt.value.length===0?(_(),d(`div`,dt,[f(r,{size:`40`,color:`rgba(var(--v-theme-on-surface),.15)`,class:`mb-2 d-block`},{default:a(()=>[...o[43]||=[S(`mdi-file-image-off-outline`,-1)]]),_:1}),o[44]||=S(` No hay soportes de entrega para esta orden `,-1)])):(_(),d(`div`,ft,[(_(!0),d(p,null,l(Xt.value,e=>(_(),d(`div`,{key:e.id,class:`soporte-item`},[v(`div`,pt,[e.tipo_mime?.startsWith(`image`)?(_(),d(`img`,{key:0,src:e.url,class:`soporte-img`,onClick:t=>Nn(e.url)},null,8,mt)):(_(),d(`div`,ht,[f(r,{size:`28`,color:`#C88A00`},{default:a(()=>[...o[45]||=[S(`mdi-file-pdf-box`,-1)]]),_:1}),v(`div`,gt,b(e.nombre_archivo),1)])),f(u,{icon:`mdi-download`,size:`x-small`,variant:`flat`,color:`#C88A00`,class:`soporte-download-btn`,onClick:fe(t=>Pn(e),[`stop`])},null,8,[`onClick`])]),v(`div`,_t,b(q(e.fecha_subida)),1)]))),128))]))])]),_:1},8,[`open`,`subtitulo`]),f(ue,{transition:`rm-dialog`,modelValue:Qt.value,"onUpdate:modelValue":o[11]||=e=>Qt.value=e,"max-width":`800`},{default:a(()=>[f(e,{rounded:`xl`,style:{overflow:`hidden`,background:`#000`}},{default:a(()=>[v(`img`,{src:$t.value,style:{width:`100%`,"max-height":`80vh`,"object-fit":`contain`}},null,8,vt),f(u,{icon:`mdi-close`,size:`small`,variant:`flat`,color:`white`,style:{position:`absolute`,top:`8px`,right:`8px`},onClick:o[10]||=e=>Qt.value=!1})]),_:1})]),_:1},8,[`modelValue`]),f(t,{open:P.value,titulo:(`EDITAR ORDEN — `+en.value?.codigo).toUpperCase(),subtitulo:`Solo se pueden editar órdenes en estado PENDIENTE`,paso:`Datos`,lateral:!1,"max-width":`1100`,"onUpdate:open":o[16]||=e=>P.value=e,onCerrar:o[17]||=e=>P.value=!1},{acciones:a(()=>[f(u,{color:`#f59e0b`,variant:`flat`,rounded:`lg`,disabled:G.value===0,loading:rn.value,onClick:Rn},{default:a(()=>[f(r,{start:``,size:`16`},{default:a(()=>[...o[50]||=[S(`mdi-content-save-outline`,-1)]]),_:1}),o[51]||=S(`Guardar Cambios `,-1)]),_:1},8,[`disabled`,`loading`])]),default:a(()=>[v(`div`,yt,[v(`div`,bt,[f(r,{size:`16`,color:`rgba(var(--v-theme-on-surface),.4)`},{default:a(()=>[...o[46]||=[S(`mdi-magnify`,-1)]]),_:1}),re(v(`input`,{"onUpdate:modelValue":o[12]||=e=>tn.value=e,type:`text`,placeholder:`Buscar producto...`,class:`nueva-search-input`},null,512),[[de,tn.value]])]),re(v(`select`,{"onUpdate:modelValue":o[13]||=e=>I.value=e,class:`nueva-select`},[o[47]||=v(`option`,{value:``},`Todos los grupos`,-1),(_(!0),d(p,null,l(mn.value,e=>(_(),d(`option`,{key:e,value:e},b(e),9,xt))),128))],512),[[le,I.value]]),G.value>0?(_(),d(`span`,St,b(G.value)+` producto`+b(G.value===1?``:`s`)+` en pedido `,1)):h(``,!0)]),v(`div`,Ct,[o[49]||=v(`div`,{class:`prod-grid-head`},[v(`span`,{class:`col-prod-nombre`},`PRODUCTO`),v(`span`,{class:`col-prod-desc`},`DESCRIPCIÓN`),v(`span`,{class:`col-prod-und ta-c`},`UND`),v(`span`,{class:`col-prod-precio ta-r`},`PRECIO`),v(`span`,{class:`col-prod-cant ta-c`},`CANTIDAD`),v(`span`,{class:`col-prod-sub ta-r`},`SUBTOTAL`)],-1),(_(!0),d(p,null,l(vn.value,([e,t])=>(_(),d(p,{key:e},[v(`div`,wt,[f(r,{size:`13`,color:`primary`,class:`mr-1`},{default:a(()=>[...o[48]||=[S(`mdi-folder-outline`,-1)]]),_:1}),S(` `+b(e)+` `,1),v(`span`,Tt,b(t.length)+` ítem`+b(t.length===1?``:`s`),1)]),(_(!0),d(p,null,l(t,e=>(_(),d(`div`,{key:e.codigo,class:m([`prod-row`,{"prod-row--selected":(F[e.codigo]||0)>0}]),style:ce(C.value===e.codigo?{background:Bt.value}:{}),onFocusin:t=>C.value=e.codigo,onFocusout:o[15]||=e=>C.value=null},[v(`div`,Dt,[v(`div`,Ot,b(e.nombre),1)]),v(`div`,kt,b(e.descripcion||`—`),1),v(`div`,At,b(e.und||`—`),1),v(`div`,jt,b(K(U(e))),1),v(`div`,Mt,[v(`input`,{value:F[e.codigo]||``,type:`number`,min:`0`,class:m([`cant-input`,{"cant-input--active":(F[e.codigo]||0)>0,"cant-input--warn":sn(e.codigo)}]),"data-codigo":`edit-${e.codigo}`,onInput:t=>In(e.codigo,t.target.value),onFocus:o[14]||=e=>e.target.select(),onKeydown:se(t=>Ln(t,e.codigo),[`enter`]),placeholder:`0`},null,42,Nt)]),v(`div`,{class:m([`col-prod-sub ta-r font-mono`,(F[e.codigo]||0)>0?`text-success`:`dim-text`])},b((F[e.codigo]||0)>0?K(U(e)*(F[e.codigo]||0)):`—`),3)],46,Et))),128))],64))),128))])]),_:1},8,[`open`,`titulo`]),f(t,{open:X.value,titulo:`ELIMINAR ORDEN`,paso:`Confirmación`,lateral:!1,"max-width":`420`,"onUpdate:open":o[18]||=e=>X.value=e,onCerrar:o[19]||=e=>X.value=!1},{acciones:a(()=>[f(u,{color:`error`,variant:`flat`,loading:$.value,onClick:On},{default:a(()=>[...o[54]||=[S(`Eliminar`,-1)]]),_:1},8,[`loading`])]),default:a(()=>[v(`div`,Pt,[v(`div`,Ft,[o[52]||=S(` Se eliminará la orden `,-1),v(`strong`,null,b(Q.value?.codigo),1),o[53]||=S(` y su despacho de bodega asociado. Esta acción no se puede deshacer. `,-1)])])]),_:1},8,[`open`]),f(t,{open:Z.value,titulo:`CONFIRMAR RECEPCIÓN`,paso:`Confirmación`,lateral:!1,"max-width":`440`,"onUpdate:open":o[20]||=e=>Z.value=e,onCerrar:o[21]||=e=>Z.value=!1},{acciones:a(()=>[f(u,{color:`#3b82f6`,variant:`flat`,loading:$.value,onClick:An},{default:a(()=>[...o[59]||=[S(`Confirmar Entrega`,-1)]]),_:1},8,[`loading`])]),default:a(()=>[v(`div`,It,[v(`div`,Lt,[o[55]||=S(` Confirmas que recibiste la orden `,-1),v(`strong`,null,b(Q.value?.codigo),1),o[56]||=S(`. Pasará a `,-1),o[57]||=v(`span`,{class:`estado-badge estado-entregada`},`ENTREGADA`,-1),o[58]||=S(` y el proveedor podrá facturarte. `,-1)])])]),_:1},8,[`open`]),f(me,{modelValue:R.value.show,"onUpdate:modelValue":o[22]||=e=>R.value.show=e,color:R.value.color,timeout:`4000`,location:`bottom right`},{default:a(()=>[S(b(R.value.msg),1)]),_:1},8,[`modelValue`,`color`])]),_:1})}}},[[`__scopeId`,`data-v-68d728e7`]]);export{Rt as default};