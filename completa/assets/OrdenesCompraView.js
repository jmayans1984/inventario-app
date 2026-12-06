import{d as e,t}from"./MainLayout.js";import{$ as n,A as r,At as i,Br as a,Fr as ee,It as o,Kr as s,Lt as c,Nr as l,Nt as te,S as u,Vr as ne,Wr as re,Zt as ie,_r as d,br as f,dr as p,ei as m,gr as h,hr as g,jr as _,kr as ae,lr as oe,mr as v,ni as se,or as ce,pr as y,ri as b,rt as le,sr as ue,ur as de,wr as x,yr as S}from"./index.js";import{t as fe}from"./PageHeader.js";import{t as pe}from"./VSnackbar.js";import{t as C}from"./VentanaForm.js";import{t as me}from"./VTooltip.js";var he={class:`oc-container`},ge={key:0,class:`lista-chip-wrap`},_e={class:`lista-chip`},ve={class:`kpi-grid mb-5`},ye={class:`oc-table-card`},be={class:`oc-filter-bar`},xe={class:`oc-estado-chips`},Se=[`onClick`],Ce={key:1,class:`oc-empty`},we={key:2,class:`oc-table`},Te={class:`cod-badge`},Ee={class:`dim-text`},De={class:`dim-text`},Oe={class:`ta-c`},ke={class:`precio-badge`},Ae={class:`ta-c dim-text`},je={class:`ta-r font-mono`},Me={class:`ta-c`},Ne={class:`ta-c`},Pe={class:`d-flex gap-1 justify-center`},Fe={class:`nueva-filters`},Ie={class:`nueva-search`},Le=[`value`],Re={key:1,class:`items-badge`},ze={style:{flex:`1`,"overflow-y":`auto`,"min-height":`0`}},Be={key:0,class:`prod-grid-empty`},Ve={class:`prod-grupo-header`},He={class:`prod-grupo-count`},Ue=[`onFocusin`],We={class:`col-prod-nombre`},Ge={class:`prod-nombre`},Ke={class:`col-prod-desc dim-text`},qe={class:`col-prod-und ta-c dim-text`},Je={class:`col-prod-precio ta-r font-mono text-success`},Ye={class:`col-prod-cant ta-c`},Xe=[`value`,`data-codigo`,`onInput`,`onKeydown`],Ze={class:`pa-4`,style:{flex:`1`,"overflow-y":`auto`}},Qe={key:1},$e={class:`det-grupo-header`},et={class:`det-table`},tt={class:`font-weight-medium`,style:{width:`50%`}},nt={class:`ta-r`,style:{width:`12%`}},rt={class:`ta-r font-mono`,style:{width:`19%`}},it={class:`ta-r font-mono text-success`,style:{width:`19%`}},at={class:`det-total-section`},ot={class:`det-total-row`},st={class:`det-total-value`},ct={key:2,class:`det-obs mt-4`},lt={class:`pa-4`},ut={key:1,class:`det-obs text-center py-6`},dt={key:2,class:`soporte-grid`},ft={class:`soporte-img-wrap`},pt=[`src`,`onClick`],mt={key:1,class:`soporte-file`},ht={class:`soporte-name`},gt={class:`soporte-fecha`},_t=[`src`],vt={class:`nueva-filters`},yt={class:`nueva-search`},bt=[`value`],xt={key:0,class:`items-badge`},St={style:{flex:`1`,"overflow-y":`auto`,"min-height":`0`}},Ct={class:`prod-grupo-header`},wt={class:`prod-grupo-count`},Tt=[`onFocusin`],Et={class:`col-prod-nombre`},Dt={class:`prod-nombre`},Ot={class:`col-prod-desc dim-text`},kt={class:`col-prod-und ta-c dim-text`},At={class:`col-prod-precio ta-r font-mono text-success`},jt={class:`col-prod-cant ta-c`},Mt=[`value`,`data-codigo`,`onInput`,`onKeydown`],Nt={class:`pa-5`},Pt={style:{"font-size":`13px`,color:`rgba(var(--v-theme-on-surface),.6)`}},Ft={class:`pa-5`},It={style:{"font-size":`13px`,color:`rgba(var(--v-theme-on-surface),.6)`}},Lt=te({__name:`OrdenesCompraView`,setup(te){let Lt=o(),Rt=ie(),zt=y(()=>Rt.current.value.dark?`rgba(251,191,36,.2)`:`#fee2e2`),w=s(null),Bt=()=>Lt.empresaCodigo||Lt.empresa||localStorage.getItem(`empresaActual`),Vt=s([]),T=s([]),E=s(null),D=s(null),Ht=s(!1),Ut=s(!1),O=s(!1),k=re({}),Wt=s(``),A=s(``),Gt=s(``),j=s(``),Kt=s(!1),M=s(null),N=s([]),qt=s(!1),Jt=s(!1),Yt=s(null),Xt=s([]),Zt=s(!1),Qt=s(!1),$t=s(``),P=s(!1),en=s(null),F=re({}),tn=s(``),I=s(``),nn=s(``),L=s(``),rn=s(!1),R=s({show:!1,msg:``,color:`success`}),z=s({}),B=s({}),V=s({});async function an(){if(E.value?.codigo)try{let e=await i.get(`/almacen/stock-bodega-maestra`,{params:{empresa:E.value.codigo}});e.data?.success&&(V.value=e.data.data||{})}catch(e){console.error(`Error cargando stock:`,e)}}function on(e){let t=parseFloat(k[e])||0;return t<=0||V.value[e]===void 0?!1:t>V.value[e]}function sn(e){let t=parseFloat(F[e])||0;return t<=0||V.value[e]===void 0?!1:t>V.value[e]}let cn=y(()=>Object.keys(k).filter(e=>on(e)&&parseFloat(k[e])>0)),ln=y(()=>Object.keys(F).filter(e=>sn(e)&&parseFloat(F[e])>0)),un=[{val:`PENDIENTE`,label:`Pendiente`},{val:`EN REPARTO`,label:`En Reparto`},{val:`ENTREGADA`,label:`Entregada`},{val:`FACTURADA`,label:`Facturada`},{val:`ANULADA`,label:`Anulada`}],H=s([`PENDIENTE`,`EN REPARTO`,`ENTREGADA`]);function dn(e){let t=H.value.indexOf(e);t>=0?H.value.splice(t,1):H.value.push(e)}let fn=y(()=>H.value.length===0?Vt.value:Vt.value.filter(e=>H.value.includes(e.estado)));y(()=>Vt.value.filter(e=>e.estado===`PENDIENTE`).reduce((e,t)=>e+parseFloat(t.total||0),0));let pn=y(()=>parseInt(D.value?.nivel)||1);function U(e){let t=pn.value;return parseFloat(t===1?e.precio_venta1:t===2?e.precio_venta2:e.precio_venta3)||0}let mn=y(()=>[...new Set(T.value.map(e=>e.grupo_nombre||e.grupo||`SIN GRUPO`))].sort()),hn=y(()=>{let e=Wt.value.toLowerCase();return T.value.filter(t=>{let n=!A.value||(t.grupo_nombre||t.grupo)===A.value,r=!e||t.codigo.toLowerCase().includes(e)||t.nombre.toLowerCase().includes(e);return n&&r})}),gn=y(()=>{let e={};return hn.value.forEach(t=>{let n=t.grupo_nombre||t.grupo||`SIN GRUPO`;e[n]||(e[n]=[]),e[n].push(t)}),Object.entries(e).sort(([e],[t])=>e.localeCompare(t,`es`))}),W=y(()=>Object.values(k).filter(e=>parseFloat(e)>0).length);y(()=>!Gt.value&&W.value>0);let _n=y(()=>{let e=tn.value.toLowerCase();return T.value.filter(t=>{let n=!I.value||(t.grupo_nombre||t.grupo)===I.value,r=!e||t.codigo.toLowerCase().includes(e)||t.nombre.toLowerCase().includes(e);return n&&r})}),vn=y(()=>{let e={};return _n.value.forEach(t=>{let n=t.grupo_nombre||t.grupo||`SIN GRUPO`;e[n]||(e[n]=[]),e[n].push(t)}),Object.entries(e).sort(([e],[t])=>e.localeCompare(t,`es`))}),G=y(()=>Object.values(F).filter(e=>parseFloat(e)>0).length),yn=y(()=>T.value.reduce((e,t)=>{let n=parseFloat(F[t.codigo])||0;return e+(n>0?n*U(t):0)},0)),bn=y(()=>T.value.reduce((e,t)=>{let n=parseFloat(k[t.codigo])||0;return e+(n>0?n*U(t):0)},0)),xn=y(()=>{let e={};return N.value.forEach(t=>{let n=t.grupo_nombre||`SIN GRUPO`;e[n]||(e[n]=[]),e[n].push(t)}),Object.fromEntries(Object.entries(e).sort(([e],[t])=>e.localeCompare(t,`es`)))});function K(e){return`$`+(parseFloat(e)||0).toLocaleString(`en-US`,{minimumFractionDigits:2,maximumFractionDigits:2})}function q(e){if(!e)return`—`;let t=new Date(e+(e.includes(`T`)?``:`T00:00:00`));return`${String(t.getMonth()+1).padStart(2,`0`)}/${String(t.getDate()).padStart(2,`0`)}/${t.getFullYear()}`}function Sn(e){R.value={show:!0,msg:e,color:`success`}}function J(e){R.value={show:!0,msg:e,color:`error`}}function Cn(e,t){let n=parseFloat(t);isNaN(n)||n<=0?delete k[e]:k[e]=n}function wn(){Object.keys(k).forEach(e=>delete k[e])}async function Y(){Ht.value=!0;let e=Bt();try{let[t,n]=await Promise.all([fetch(`${c}/empresas/proveedor`).then(e=>e.json()),fetch(`${c}/ordenes-compra/mis-ordenes?cliente=${e}`).then(e=>e.json())]);t.success&&(E.value=t.data),n.success&&(Vt.value=n.data||[]);let r=await fetch(`${c}/empresas/clientes`).then(e=>e.json());if(r.success){let t=(r.data||[]).find(t=>String(t.codigo)===String(e));if(t?.lista_precio_id){let e=((await fetch(`https://inventario-app-production-e8c8.up.railway.app/api/produccion/lista-precios`).then(e=>e.json())).data||[]).find(e=>e.id===t.lista_precio_id);e&&(D.value=e)}}}catch{J(`Error al cargar datos`)}finally{Ht.value=!1}}async function Tn(){try{if(Lt.empresaTipo!==`CLIENTE`){J(`Solo empresas CLIENTE pueden hacer órdenes de compra`);return}T.value=((await i.get(`/almacen/productos`)).data?.data||[]).filter(e=>e.para_venta===`SI`)}catch(e){console.error(`Error cargando productos:`,e),J(`Error cargando productos`)}}let X=s(!1),Z=s(!1),Q=s(null),$=s(!1);function En(e){return(e||``).toLowerCase().replace(/\s+/g,`-`)}function Dn(e){e.estado===`PENDIENTE`&&(Q.value=e,X.value=!0)}async function On(){if(Q.value){$.value=!0;try{let e=await i.delete(`/ordenes-compra/${Q.value.codigo}`);if(!e.data?.success)throw Error(e.data?.error||`Error al eliminar`);Sn(`Orden eliminada correctamente`),X.value=!1,await Y()}catch(e){J(e?.response?.data?.error||e.message)}finally{$.value=!1}}}function kn(e){e.estado===`EN REPARTO`&&(Q.value=e,Z.value=!0)}async function An(){if(Q.value){$.value=!0;try{let e=await i.put(`/ordenes-compra/${Q.value.codigo}/marcar-entregada`,{});if(!e.data?.success)throw Error(e.data?.error||`Error al marcar entregada`);Sn(`Orden marcada como entregada`),Z.value=!1,await Y()}catch(e){J(e?.response?.data?.error||e.message)}finally{$.value=!1}}}async function jn(){if(!E.value){J(`No se encontró empresa proveedor`);return}if(!D.value){J(`No tienes una lista de precios asignada. Contacta al proveedor.`);return}wn(),Wt.value=``,A.value=``,Gt.value=``,j.value=``,T.value.length||await Tn(),an(),O.value=!0}async function Mn(e){Yt.value=e,Xt.value=[],Zt.value=!0,Jt.value=!0;try{Xt.value=((await fetch(`https://inventario-app-production-e8c8.up.railway.app/api/soportes-entrega/${e.codigo}`).then(e=>e.json())).data||[]).map(e=>{let t=e.archivo_data||null,n=e.tipo_archivo||(t?t.split(`;`)[0].replace(`data:`,``):`image/jpeg`);return{...e,url:t,tipo_mime:n}})}catch{J(`Error al cargar soportes`)}finally{Zt.value=!1}}function Nn(e){$t.value=e,Qt.value=!0}function Pn(e){let t=document.createElement(`a`);t.href=e.url,t.download=e.nombre_archivo||`soporte-${e.id}`,t.click()}async function Fn(e){if(e.estado===`PENDIENTE`){en.value=e,tn.value=``,I.value=``,nn.value=e.fecha_entrega?e.fecha_entrega.substring(0,10):``,L.value=e.observaciones||``,Object.keys(F).forEach(e=>delete F[e]),T.value.length||await Tn(),an(),qt.value=!0;try{let t=await fetch(`${c}/ordenes-compra/${e.codigo}/detalles`).then(e=>e.json());(t.detalles||t.data||[]).forEach(e=>{parseFloat(e.cantidad)>0&&(F[e.producto_venta]=parseFloat(e.cantidad))})}catch(e){console.error(e)}finally{qt.value=!1}P.value=!0}}function In(e,t){let n=parseFloat(t);isNaN(n)||n<=0?delete F[e]:F[e]=n}function Ln(e,t){let n=[...document.querySelectorAll(`[data-codigo^="edit-"]`)],r=n.findIndex(e=>e.dataset.codigo===`edit-${t}`);r>=0&&r<n.length-1&&(e.preventDefault(),n[r+1].focus(),n[r+1].select())}async function Rn(){if(G.value!==0){if(!nn.value){J(`La fecha de entrega es obligatoria`);return}if(ln.value.length>0){let e=`Es posible que no se puedan suministrar la cantidad solicitada`;L.value.includes(e)||(L.value=L.value?`${L.value} | ${e}`:e)}rn.value=!0;try{let e=T.value.filter(e=>(parseFloat(F[e.codigo])||0)>0).map(e=>({producto_venta:e.codigo,cantidad:parseFloat(F[e.codigo]),precio_unitario:U(e),subtotal:parseFloat(F[e.codigo])*U(e)})),t=await i.put(`/ordenes-compra/${en.value.codigo}`,{fecha_entrega:nn.value,observaciones:L.value,detalles:e,total:yn.value});if(!t.data?.success)throw Error(t.data?.details||t.data?.error||`Error al actualizar`);Sn(`Orden actualizada correctamente`),P.value=!1,await Y()}catch(e){J(e?.response?.data?.details||e?.response?.data?.error||e.message)}finally{rn.value=!1}}}function zn(e,t){let n=[...document.querySelectorAll(`.cant-input`)],r=n.findIndex(e=>e.dataset.codigo===t);r>=0&&r<n.length-1&&(e.preventDefault(),n[r+1].focus(),n[r+1].select())}async function Bn(){if(W.value!==0){if(!Gt.value){J(`La fecha de entrega es obligatoria`);return}if(cn.value.length>0){let e=`Es posible que no se puedan suministrar la cantidad solicitada`;j.value.includes(e)||(j.value=j.value?`${j.value} | ${e}`:e)}Ut.value=!0;try{let e=Bt(),t=`precio_venta${pn.value}`,n=T.value.filter(e=>(parseFloat(k[e.codigo])||0)>0).map(e=>({producto_venta:e.codigo,cantidad:parseFloat(k[e.codigo]),precio_unitario:U(e),subtotal:parseFloat(k[e.codigo])*U(e)})),r=await(await fetch(`${c}/ordenes-compra/crear`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({empresa:E.value.codigo,cliente:e,tipo_precio:t,fecha_entrega:Gt.value||null,dias_credito:D.value?.dias_credito||0,observaciones:j.value,total:bn.value,detalles:n})})).json();if(!r.success)throw Error(r.error||r.details);Sn(`✅ Orden ${r.codigo} enviada correctamente`),O.value=!1,await Y()}catch(e){J(e.message)}finally{Ut.value=!1}}}async function Vn(e){M.value=e,N.value=[],Kt.value=!0,qt.value=!0;try{let t=await fetch(`${c}/ordenes-compra/${e.codigo}/detalles`).then(e=>e.json());N.value=t.detalles||t.data||[],z.value=t.proveedor||{},B.value=t.cliente||{}}catch(e){console.error(e)}finally{qt.value=!1}}function Hn(){let e=N.value,t=parseFloat(M.value.total)||0,n=`<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${M.value.codigo}</title>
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
      <div class="banner-doc-num">${M.value.codigo}</div>
    </div>
    <div class="banner-right">
      <div class="banner-field">
        <span class="banner-field-label">Fecha de Orden</span>
        <span class="banner-field-val">${q(M.value.fecha)}</span>
      </div>
      <div class="banner-field">
        <span class="banner-field-label">Fecha de Entrega</span>
        <span class="banner-field-val accent">${q(M.value.fecha_entrega)||`—`}</span>
      </div>
      <div class="banner-field">
        <span class="banner-field-label">Tipo de Precio</span>
        <span class="banner-field-val">${M.value.tipo_precio||`—`}</span>
      </div>
      <div class="banner-field">
        <span class="banner-field-label">Estado</span>
        <span class="banner-field-val">${M.value.estado||`—`}</span>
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
    <span class="obs-val">${M.value.observaciones||`—`}</span>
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
</html>`,r=window.open(``,`_blank`);r.document.write(n),r.document.close()}return ae(Y),(i,o)=>{let s=ee(`KpiCard`);return _(),g(t,null,{default:a(()=>[v(`div`,he,[f(fe,{title:`Órdenes de Compra`,description:i.headerDescription,crumbs:[`Almacén`,`Procesos`,`Órdenes de Compra`]},{actions:a(()=>[f(u,{color:`primary`,variant:`flat`,rounded:`lg`,onClick:jn},{default:a(()=>[f(n,{start:``},{default:a(()=>[...o[23]||=[S(`mdi-plus`,-1)]]),_:1}),o[24]||=S(`Nueva Orden `,-1)]),_:1})]),_:1},8,[`description`]),D.value?(_(),d(`div`,ge,[v(`span`,_e,b(D.value.lista),1)])):h(``,!0),v(`div`,ve,[(_(!0),d(p,null,l(i.kpis,(e,t)=>(_(),g(s,{key:e.label,index:t,label:e.label,value:e.value,icon:e.icon,color:e.color,"value-color":e.color},null,8,[`index`,`label`,`value`,`icon`,`color`,`value-color`]))),128))]),v(`div`,ye,[v(`div`,be,[o[25]||=v(`span`,{class:`oc-filter-label`},`Filtrar por estado:`,-1),v(`div`,xe,[(_(),d(p,null,l(un,e=>v(`button`,{key:e.val,class:m([`estado-chip`,`estado-chip--${En(e.val)}`,{active:H.value.includes(e.val)}]),onClick:t=>dn(e.val)},b(e.label),11,Se)),64))])]),Ht.value?(_(),g(r,{key:0,indeterminate:``,color:`primary`,height:`3`})):h(``,!0),!Ht.value&&fn.value.length===0?(_(),d(`div`,Ce,[f(n,{size:`48`,color:`rgba(var(--v-theme-on-surface),.12)`,class:`mb-2`},{default:a(()=>[...o[26]||=[S(`mdi-clipboard-text-off-outline`,-1)]]),_:1}),o[27]||=v(`div`,null,`No hay órdenes con los filtros seleccionados`,-1)])):(_(),d(`table`,we,[o[28]||=v(`thead`,null,[v(`tr`,null,[v(`th`,null,`CÓDIGO`),v(`th`,null,`FECHA`),v(`th`,null,`FECHA ENTREGA`),v(`th`,{class:`ta-c`},`TIPO PRECIO`),v(`th`,{class:`ta-c`},`DÍAS CRÉDITO`),v(`th`,{class:`ta-r`},`TOTAL`),v(`th`,{class:`ta-c`},`ESTADO`),v(`th`,{class:`ta-c`},`ACCIONES`)])],-1),v(`tbody`,null,[(_(!0),d(p,null,l(fn.value,e=>(_(),d(`tr`,{key:e.codigo,class:`oc-row`},[v(`td`,null,[v(`span`,Te,b(e.codigo),1)]),v(`td`,Ee,b(q(e.fecha)),1),v(`td`,De,b(e.fecha_entrega?q(e.fecha_entrega):`—`),1),v(`td`,Oe,[v(`span`,ke,b(e.tipo_precio),1)]),v(`td`,Ae,b(e.dias_credito??0)+`d`,1),v(`td`,je,b(K(e.total)),1),v(`td`,Me,[v(`span`,{class:m(`estado-badge estado-${En(e.estado||``)}`)},b(e.estado),3)]),v(`td`,Ne,[v(`div`,Pe,[f(me,{text:`Ver detalle`},{activator:a(({props:t})=>[f(u,x({ref_for:!0},t,{icon:`mdi-eye-outline`,size:`x-small`,variant:`tonal`,color:`primary`,onClick:t=>Vn(e)}),null,16,[`onClick`])]),_:2},1024),f(me,{text:`Soportes de entrega`},{activator:a(({props:t})=>[f(u,x({ref_for:!0},t,{icon:`mdi-file-image-outline`,size:`x-small`,variant:`tonal`,color:`#C88A00`,onClick:t=>Mn(e)}),null,16,[`onClick`])]),_:2},1024),e.estado===`PENDIENTE`?(_(),g(me,{key:0,text:`Editar orden`},{activator:a(({props:t})=>[f(u,x({ref_for:!0},t,{icon:`mdi-pencil-outline`,size:`x-small`,variant:`tonal`,color:`#f59e0b`,onClick:t=>Fn(e)}),null,16,[`onClick`])]),_:2},1024)):h(``,!0),e.estado===`EN REPARTO`?(_(),g(me,{key:1,text:`Confirmar recepción / marcar entregada`},{activator:a(({props:t})=>[f(u,x({ref_for:!0},t,{icon:`mdi-package-variant-closed-check`,size:`x-small`,variant:`tonal`,color:`#3b82f6`,onClick:t=>kn(e)}),null,16,[`onClick`])]),_:2},1024)):h(``,!0),f(me,{text:e.estado===`PENDIENTE`?`Eliminar orden`:`Solo se pueden eliminar órdenes pendientes`},{activator:a(({props:t})=>[v(`span`,x({ref_for:!0},t),[f(u,{icon:`mdi-trash-can-outline`,size:`x-small`,variant:`tonal`,color:e.estado===`PENDIENTE`?`error`:`rgba(var(--v-theme-on-surface),.25)`,disabled:e.estado!==`PENDIENTE`,onClick:t=>Dn(e)},null,8,[`color`,`disabled`,`onClick`])],16)]),_:2},1032,[`text`])])])]))),128))])]))])]),f(C,{open:O.value,titulo:`NUEVA ORDEN DE COMPRA`,subtitulo:`Proveedor: `+E.value?.nombre+` · Lista: `+(D.value?.lista||`Sin lista asignada`),paso:`Datos`,lateral:!1,"max-width":`1100`,"onUpdate:open":o[4]||=e=>O.value=e,onCerrar:o[5]||=e=>O.value=!1},{acciones:a(()=>[f(u,{color:`primary`,variant:`flat`,rounded:`lg`,disabled:W.value===0,loading:Ut.value,onClick:Bn},{default:a(()=>[f(n,{start:``,size:`16`},{default:a(()=>[...o[37]||=[S(`mdi-send-outline`,-1)]]),_:1}),o[38]||=S(`Enviar Orden `,-1)]),_:1},8,[`disabled`,`loading`])]),default:a(()=>[v(`div`,Fe,[v(`div`,Ie,[f(n,{size:`16`,color:`rgba(var(--v-theme-on-surface),.4)`},{default:a(()=>[...o[29]||=[S(`mdi-magnify`,-1)]]),_:1}),ne(v(`input`,{"onUpdate:modelValue":o[0]||=e=>Wt.value=e,type:`text`,placeholder:`Buscar producto...`,class:`nueva-search-input`},null,512),[[ue,Wt.value]])]),ne(v(`select`,{"onUpdate:modelValue":o[1]||=e=>A.value=e,class:`nueva-select`},[o[30]||=v(`option`,{value:``},`Todos los grupos`,-1),(_(!0),d(p,null,l(mn.value,e=>(_(),d(`option`,{key:e,value:e},b(e),9,Le))),128))],512),[[ce,A.value]]),W.value>0?(_(),g(u,{key:0,size:`small`,variant:`tonal`,color:`error`,onClick:wn},{default:a(()=>[f(n,{start:``,size:`14`},{default:a(()=>[...o[31]||=[S(`mdi-broom`,-1)]]),_:1}),o[32]||=S(`Limpiar `,-1)]),_:1})):h(``,!0),W.value>0?(_(),d(`span`,Re,b(W.value)+` producto`+b(W.value===1?``:`s`)+` en pedido `,1)):h(``,!0)]),v(`div`,ze,[o[36]||=v(`div`,{class:`prod-grid-head`},[v(`span`,{class:`col-prod-nombre`},`PRODUCTO`),v(`span`,{class:`col-prod-desc`},`DESCRIPCIÓN`),v(`span`,{class:`col-prod-und ta-c`},`UND`),v(`span`,{class:`col-prod-precio ta-r`},`PRECIO`),v(`span`,{class:`col-prod-cant ta-c`},`CANTIDAD`),v(`span`,{class:`col-prod-sub ta-r`},`SUBTOTAL`)],-1),hn.value.length===0?(_(),d(`div`,Be,[f(n,{size:`36`,color:`rgba(var(--v-theme-on-surface),.2)`},{default:a(()=>[...o[33]||=[S(`mdi-package-variant-closed`,-1)]]),_:1}),o[34]||=v(`div`,{class:`mt-2`},`Sin productos que mostrar`,-1)])):h(``,!0),(_(!0),d(p,null,l(gn.value,([e,t])=>(_(),d(p,{key:e},[v(`div`,Ve,[f(n,{size:`13`,color:`primary`,class:`mr-1`},{default:a(()=>[...o[35]||=[S(`mdi-folder-outline`,-1)]]),_:1}),S(` `+b(e)+` `,1),v(`span`,He,b(t.length)+` ítem`+b(t.length===1?``:`s`),1)]),(_(!0),d(p,null,l(t,e=>(_(),d(`div`,{key:e.codigo,class:m([`prod-row`,{"prod-row--selected":(k[e.codigo]||0)>0}]),style:se(w.value===e.codigo?{background:zt.value}:{}),onFocusin:t=>w.value=e.codigo,onFocusout:o[3]||=e=>w.value=null},[v(`div`,We,[v(`div`,Ge,b(e.nombre),1)]),v(`div`,Ke,b(e.descripcion||`—`),1),v(`div`,qe,b(e.und||`—`),1),v(`div`,Je,b(K(U(e))),1),v(`div`,Ye,[v(`input`,{value:k[e.codigo]||``,type:`number`,min:`0`,step:`1`,class:m([`cant-input`,{"cant-input--active":(k[e.codigo]||0)>0,"cant-input--warn":on(e.codigo)}]),"data-codigo":e.codigo,onInput:t=>Cn(e.codigo,t.target.value),onFocus:o[2]||=e=>e.target.select(),onKeydown:oe(t=>zn(t,e.codigo),[`enter`]),placeholder:`0`},null,42,Xe)]),v(`div`,{class:m([`col-prod-sub ta-r font-mono`,(k[e.codigo]||0)>0?`text-success`:`dim-text`])},b((k[e.codigo]||0)>0?K(U(e)*(k[e.codigo]||0)):`—`),3)],46,Ue))),128))],64))),128))])]),_:1},8,[`open`,`subtitulo`]),f(C,{open:Kt.value,titulo:(M.value?.codigo).toUpperCase(),subtitulo:q(M.value?.fecha)+` · `+E.value?.nombre+` · `+M.value?.tipo_precio,paso:`Datos`,lateral:!1,"cancelar-texto":`Cerrar`,"max-width":`900`,"onUpdate:open":o[6]||=e=>Kt.value=e,onCerrar:o[7]||=e=>Kt.value=!1},{acciones:a(()=>[f(u,{icon:`mdi-printer-outline`,size:`small`,variant:`text`,color:`white`,onClick:Hn,title:`Imprimir`})]),default:a(()=>[v(`div`,Ze,[qt.value?(_(),g(r,{key:0,indeterminate:``,color:`primary`,height:`3`,class:`mb-3`})):h(``,!0),N.value.length?(_(),d(`div`,Qe,[(_(!0),d(p,null,l(xn.value,(e,t)=>(_(),d(p,{key:t},[v(`div`,$e,[f(n,{size:`13`,color:`primary`,class:`mr-1`},{default:a(()=>[...o[39]||=[S(`mdi-folder-outline`,-1)]]),_:1}),S(` `+b(t),1)]),v(`table`,et,[v(`tbody`,null,[(_(!0),d(p,null,l(e,e=>(_(),d(`tr`,{key:e.id},[v(`td`,tt,b(e.producto_nombre||e.nombre_producto||e.producto_venta),1),v(`td`,nt,b(e.cantidad),1),v(`td`,rt,b(K(e.precio_unitario)),1),v(`td`,it,b(K(e.subtotal)),1)]))),128))])])],64))),128)),v(`div`,at,[v(`div`,ot,[o[40]||=v(`span`,{class:`det-total-label`},`TOTAL`,-1),v(`span`,st,b(K(M.value?.total)),1)])])])):h(``,!0),M.value?.observaciones?(_(),d(`div`,ct,[f(n,{size:`14`,class:`mr-1`},{default:a(()=>[...o[41]||=[S(`mdi-note-outline`,-1)]]),_:1}),o[42]||=v(`strong`,null,`Observaciones:`,-1),S(` `+b(M.value.observaciones),1)])):h(``,!0)])]),_:1},8,[`open`,`titulo`,`subtitulo`]),f(C,{open:Jt.value,titulo:`SOPORTES DE ENTREGA`,subtitulo:Yt.value?.codigo,paso:`Datos`,lateral:!1,"cancelar-texto":`Cerrar`,"max-width":`640`,"onUpdate:open":o[8]||=e=>Jt.value=e,onCerrar:o[9]||=e=>Jt.value=!1},{default:a(()=>[v(`div`,lt,[Zt.value?(_(),g(r,{key:0,indeterminate:``,color:`#C88A00`,height:`3`,class:`mb-3`})):h(``,!0),!Zt.value&&Xt.value.length===0?(_(),d(`div`,ut,[f(n,{size:`40`,color:`rgba(var(--v-theme-on-surface),.15)`,class:`mb-2 d-block`},{default:a(()=>[...o[43]||=[S(`mdi-file-image-off-outline`,-1)]]),_:1}),o[44]||=S(` No hay soportes de entrega para esta orden `,-1)])):(_(),d(`div`,dt,[(_(!0),d(p,null,l(Xt.value,e=>(_(),d(`div`,{key:e.id,class:`soporte-item`},[v(`div`,ft,[e.tipo_mime?.startsWith(`image`)?(_(),d(`img`,{key:0,src:e.url,class:`soporte-img`,onClick:t=>Nn(e.url)},null,8,pt)):(_(),d(`div`,mt,[f(n,{size:`28`,color:`#C88A00`},{default:a(()=>[...o[45]||=[S(`mdi-file-pdf-box`,-1)]]),_:1}),v(`div`,ht,b(e.nombre_archivo),1)])),f(u,{icon:`mdi-download`,size:`x-small`,variant:`flat`,color:`#C88A00`,class:`soporte-download-btn`,onClick:de(t=>Pn(e),[`stop`])},null,8,[`onClick`])]),v(`div`,gt,b(q(e.fecha_subida)),1)]))),128))]))])]),_:1},8,[`open`,`subtitulo`]),f(le,{transition:`rm-dialog`,modelValue:Qt.value,"onUpdate:modelValue":o[11]||=e=>Qt.value=e,"max-width":`800`},{default:a(()=>[f(e,{rounded:`xl`,style:{overflow:`hidden`,background:`#000`}},{default:a(()=>[v(`img`,{src:$t.value,style:{width:`100%`,"max-height":`80vh`,"object-fit":`contain`}},null,8,_t),f(u,{icon:`mdi-close`,size:`small`,variant:`flat`,color:`white`,style:{position:`absolute`,top:`8px`,right:`8px`},onClick:o[10]||=e=>Qt.value=!1})]),_:1})]),_:1},8,[`modelValue`]),f(C,{open:P.value,titulo:(`EDITAR ORDEN — `+en.value?.codigo).toUpperCase(),subtitulo:`Solo se pueden editar órdenes en estado PENDIENTE`,paso:`Datos`,lateral:!1,"max-width":`1100`,"onUpdate:open":o[16]||=e=>P.value=e,onCerrar:o[17]||=e=>P.value=!1},{acciones:a(()=>[f(u,{color:`#f59e0b`,variant:`flat`,rounded:`lg`,disabled:G.value===0,loading:rn.value,onClick:Rn},{default:a(()=>[f(n,{start:``,size:`16`},{default:a(()=>[...o[50]||=[S(`mdi-content-save-outline`,-1)]]),_:1}),o[51]||=S(`Guardar Cambios `,-1)]),_:1},8,[`disabled`,`loading`])]),default:a(()=>[v(`div`,vt,[v(`div`,yt,[f(n,{size:`16`,color:`rgba(var(--v-theme-on-surface),.4)`},{default:a(()=>[...o[46]||=[S(`mdi-magnify`,-1)]]),_:1}),ne(v(`input`,{"onUpdate:modelValue":o[12]||=e=>tn.value=e,type:`text`,placeholder:`Buscar producto...`,class:`nueva-search-input`},null,512),[[ue,tn.value]])]),ne(v(`select`,{"onUpdate:modelValue":o[13]||=e=>I.value=e,class:`nueva-select`},[o[47]||=v(`option`,{value:``},`Todos los grupos`,-1),(_(!0),d(p,null,l(mn.value,e=>(_(),d(`option`,{key:e,value:e},b(e),9,bt))),128))],512),[[ce,I.value]]),G.value>0?(_(),d(`span`,xt,b(G.value)+` producto`+b(G.value===1?``:`s`)+` en pedido `,1)):h(``,!0)]),v(`div`,St,[o[49]||=v(`div`,{class:`prod-grid-head`},[v(`span`,{class:`col-prod-nombre`},`PRODUCTO`),v(`span`,{class:`col-prod-desc`},`DESCRIPCIÓN`),v(`span`,{class:`col-prod-und ta-c`},`UND`),v(`span`,{class:`col-prod-precio ta-r`},`PRECIO`),v(`span`,{class:`col-prod-cant ta-c`},`CANTIDAD`),v(`span`,{class:`col-prod-sub ta-r`},`SUBTOTAL`)],-1),(_(!0),d(p,null,l(vn.value,([e,t])=>(_(),d(p,{key:e},[v(`div`,Ct,[f(n,{size:`13`,color:`primary`,class:`mr-1`},{default:a(()=>[...o[48]||=[S(`mdi-folder-outline`,-1)]]),_:1}),S(` `+b(e)+` `,1),v(`span`,wt,b(t.length)+` ítem`+b(t.length===1?``:`s`),1)]),(_(!0),d(p,null,l(t,e=>(_(),d(`div`,{key:e.codigo,class:m([`prod-row`,{"prod-row--selected":(F[e.codigo]||0)>0}]),style:se(w.value===e.codigo?{background:zt.value}:{}),onFocusin:t=>w.value=e.codigo,onFocusout:o[15]||=e=>w.value=null},[v(`div`,Et,[v(`div`,Dt,b(e.nombre),1)]),v(`div`,Ot,b(e.descripcion||`—`),1),v(`div`,kt,b(e.und||`—`),1),v(`div`,At,b(K(U(e))),1),v(`div`,jt,[v(`input`,{value:F[e.codigo]||``,type:`number`,min:`0`,class:m([`cant-input`,{"cant-input--active":(F[e.codigo]||0)>0,"cant-input--warn":sn(e.codigo)}]),"data-codigo":`edit-${e.codigo}`,onInput:t=>In(e.codigo,t.target.value),onFocus:o[14]||=e=>e.target.select(),onKeydown:oe(t=>Ln(t,e.codigo),[`enter`]),placeholder:`0`},null,42,Mt)]),v(`div`,{class:m([`col-prod-sub ta-r font-mono`,(F[e.codigo]||0)>0?`text-success`:`dim-text`])},b((F[e.codigo]||0)>0?K(U(e)*(F[e.codigo]||0)):`—`),3)],46,Tt))),128))],64))),128))])]),_:1},8,[`open`,`titulo`]),f(C,{open:X.value,titulo:`ELIMINAR ORDEN`,paso:`Confirmación`,lateral:!1,"max-width":`420`,"onUpdate:open":o[18]||=e=>X.value=e,onCerrar:o[19]||=e=>X.value=!1},{acciones:a(()=>[f(u,{color:`error`,variant:`flat`,loading:$.value,onClick:On},{default:a(()=>[...o[54]||=[S(`Eliminar`,-1)]]),_:1},8,[`loading`])]),default:a(()=>[v(`div`,Nt,[v(`div`,Pt,[o[52]||=S(` Se eliminará la orden `,-1),v(`strong`,null,b(Q.value?.codigo),1),o[53]||=S(` y su despacho de bodega asociado. Esta acción no se puede deshacer. `,-1)])])]),_:1},8,[`open`]),f(C,{open:Z.value,titulo:`CONFIRMAR RECEPCIÓN`,paso:`Confirmación`,lateral:!1,"max-width":`440`,"onUpdate:open":o[20]||=e=>Z.value=e,onCerrar:o[21]||=e=>Z.value=!1},{acciones:a(()=>[f(u,{color:`#3b82f6`,variant:`flat`,loading:$.value,onClick:An},{default:a(()=>[...o[59]||=[S(`Confirmar Entrega`,-1)]]),_:1},8,[`loading`])]),default:a(()=>[v(`div`,Ft,[v(`div`,It,[o[55]||=S(` Confirmas que recibiste la orden `,-1),v(`strong`,null,b(Q.value?.codigo),1),o[56]||=S(`. Pasará a `,-1),o[57]||=v(`span`,{class:`estado-badge estado-entregada`},`ENTREGADA`,-1),o[58]||=S(` y el proveedor podrá facturarte. `,-1)])])]),_:1},8,[`open`]),f(pe,{modelValue:R.value.show,"onUpdate:modelValue":o[22]||=e=>R.value.show=e,color:R.value.color,timeout:`4000`,location:`bottom right`},{default:a(()=>[S(b(R.value.msg),1)]),_:1},8,[`modelValue`,`color`])]),_:1})}}},[[`__scopeId`,`data-v-68d728e7`]]);export{Lt as default};