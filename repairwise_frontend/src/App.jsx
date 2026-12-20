import React, { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowRight, ArrowUpRight, BadgeCheck, Battery, BookOpen,
  CheckCircle2, ChevronRight, Clock3, Cpu, ExternalLink, FileSearch,
  History, Home, ImagePlus, Leaf, MapPin, Menu, PackageSearch, RefreshCw,
  Search, ShieldCheck, ShoppingBag, Smartphone, Sparkles, Wrench, X,
  AlertCircle, LoaderCircle, PlugZap
} from "lucide-react";

const API = (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
const PREFIX = "/api/v1";

const navItems = [
  ["Overview", "overview", Home],
  ["Assess a product", "assess", FileSearch],
  ["Parts marketplace", "parts", ShoppingBag],
  ["Repair shops", "shops", MapPin],
  ["Assessment history", "history", History],
  ["About RepairWise", "about", BookOpen],
];

function readHistory() {
  try { return JSON.parse(localStorage.getItem("repairwise-history") || "[]"); }
  catch { return []; }
}
function saveHistory(items) {
  localStorage.setItem("repairwise-history", JSON.stringify(items.slice(0, 30)));
}
function pretty(value) {
  if (value === null || value === undefined || value === "") return "Not provided";
  if (typeof value === "object") return JSON.stringify(value, null, 2);
  return String(value);
}
function findScore(obj) {
  if (!obj || typeof obj !== "object") return null;
  for (const key of ["repairability_index", "repairability_score", "score", "index"]) {
    const n = Number(obj[key]);
    if (Number.isFinite(n) && n >= 0 && n <= 100) return n;
  }
  for (const value of Object.values(obj)) {
    if (value && typeof value === "object") {
      const found = findScore(value);
      if (found !== null) return found;
    }
  }
  return null;
}
function flattenDetections(cv) {
  if (!cv) return [];
  const candidates = cv.detections || cv.results || cv.predictions || [];
  if (Array.isArray(candidates)) return candidates;
  if (Array.isArray(candidates.predictions)) return candidates.predictions;
  return [];
}
function App() {
  const [page, setPage] = useState("overview");
  const [mobileNav, setMobileNav] = useState(false);
  const [connection, setConnection] = useState("checking");
  const [history, setHistory] = useState(readHistory);
  const [latest, setLatest] = useState(null);
  const [notice, setNotice] = useState("");

  async function checkConnection() {
    setConnection("checking");
    try {
      const res = await fetch(`${API}/health`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setConnection("connected");
    } catch {
      setConnection("offline");
    }
  }
  useEffect(() => { checkConnection(); }, []);

  function addHistory(item) {
    const next = [item, ...readHistory().filter(x => x.assessment_id !== item.assessment_id)];
    setHistory(next);
    saveHistory(next);
  }
  function navigate(target) {
    setPage(target);
    setMobileNav(false);
    setNotice("");
  }

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
      <div className="brand">
        <div className="brand-mark"><Wrench size={22}/></div>
        <div><div className="brand-name">RepairWise</div><div className="brand-tag">REPAIR SMARTER</div></div>
        <button className="icon-button close-nav" onClick={() => setMobileNav(false)}><X/></button>
      </div>
      <div className="workspace-label">WORKSPACE</div>
      <nav>{navItems.map(([label, id, Icon]) =>
        <button key={id} className={`nav-item ${page === id ? "active" : ""}`} onClick={() => navigate(id)}>
          <Icon size={18}/><span>{label}</span>{id === "assess" && <span className="nav-dot"/>}
        </button>
      )}</nav>
      <div className="sidebar-bottom">
        <div className="impact-card"><div className="impact-icon"><Leaf size={17}/></div>
          <strong>Repair more. Waste less.</strong>
          <p>Keeping products in use is a practical step toward a more sustainable future.</p>
        </div>
        <div className="user-chip"><div className="avatar">R</div><div><strong>RepairWise</strong><small>Personal workspace</small></div></div>
      </div>
    </aside>

    {mobileNav && <button className="scrim" onClick={() => setMobileNav(false)} aria-label="Close menu"/>}
    <main className="main-area">
      <header className="topbar">
        <button className="icon-button menu-button" onClick={() => setMobileNav(true)}><Menu/></button>
        <div className="breadcrumb">Workspace <ChevronRight size={14}/> <strong>{navItems.find(x => x[1] === page)?.[0]}</strong></div>
        <div className={`connection-pill ${connection}`}><span className="status-dot"/>{connection === "connected" ? "API connected" : connection === "checking" ? "Checking API" : "API offline"}</div>
      </header>
      <div className="content">
        {notice && <div className="notice"><AlertCircle size={17}/>{notice}<button onClick={() => setNotice("")}><X size={16}/></button></div>}
        {page === "overview" && <Overview onNavigate={navigate} connection={connection} onCheck={checkConnection} history={history}/>}
        {page === "assess" && <Assess onComplete={(item, detail) => { addHistory(item); setLatest(detail); setPage("results"); }} setNotice={setNotice}/>}
        {page === "results" && <Results detail={latest} onNew={() => navigate("assess")} />}
        {page === "parts" && <Parts setNotice={setNotice}/>}
        {page === "shops" && <Shops setNotice={setNotice}/>}
        {page === "history" && <HistoryPage items={history} onOpen={async item => {
          try { const r = await fetch(`${API}${PREFIX}/assessments/${item.assessment_id}`); if (!r.ok) throw new Error(`HTTP ${r.status}`); setLatest(await r.json()); setPage("results"); }
          catch(e) { setNotice(`Could not load this assessment: ${e.message}`); }
        }}/>}
        {page === "about" && <About/>}
      </div>
      <footer className="footer"><span>REPAIRWISE © 2026</span><span>Make the repair-first choice.</span></footer>
    </main>
  </div>;
}

function PageHeading({eyebrow, title, description, action}) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{action}</div>;
}
function Overview({onNavigate, connection, onCheck, history}) {
  return <>
    <section className="hero">
      <div className="hero-copy"><div className="hero-kicker"><Sparkles size={15}/> THE REPAIR-FIRST COMPANION</div>
        <h1>Give your products<br/><em>a second life.</em></h1>
        <p>Understand what's wrong, discover whether it's worth repairing, and find the parts and people to help.</p>
        <div className="hero-actions"><button className="button button-light" onClick={() => onNavigate("assess")}>Assess my product <ArrowRight size={17}/></button><button className="button button-ghost" onClick={() => onNavigate("about")}>How it works</button></div>
        <div className="hero-proof"><span><ShieldCheck size={15}/> Practical repair guidance</span><span><Leaf size={15}/> Less unnecessary waste</span></div>
      </div>
      <div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="device-card"><div className="device-top"><span/><span/><span/></div><div className="device-screen"><div className="screen-glow"/><Smartphone size={76} strokeWidth={1.1}/><div className="screen-caption">REPAIRABLE BY DESIGN</div></div><div className="device-base"/></div><div className="floating-tag tag-score"><span className="tag-icon"><Activity size={16}/></span><div><small>REPAIRABILITY</small><strong>Make an informed choice</strong></div></div><div className="floating-tag tag-leaf"><Leaf size={18}/><span>Repair. Reuse. Repeat.</span></div></div>
    </section>
    <div className="section-row"><div><div className="eyebrow">YOUR REPAIR JOURNEY</div><h2>Everything you need to repair with confidence</h2></div><span className="muted">One simple place to start</span></div>
    <div className="feature-grid">
      <Feature icon={FileSearch} number="01" title="Understand the damage" text="Upload a product photo and describe the issue to get an assessment." onClick={() => onNavigate("assess")}/>
      <Feature icon={Activity} number="02" title="Know its repairability" text="Get an index, an explanation and practical next steps when analysis is available." onClick={() => onNavigate("assess")}/>
      <Feature icon={PackageSearch} number="03" title="Find what you need" text="Search for replacement parts and explore nearby repair services." onClick={() => onNavigate("parts")}/>
    </div>
    <div className="lower-grid">
      <div className="panel start-panel"><div className="panel-icon"><Cpu/></div><div><h3>Ready to diagnose a product?</h3><p>Start with a photo and a few details. RepairWise will guide you from there.</p><button className="text-button" onClick={() => onNavigate("assess")}>Start an assessment <ArrowUpRight size={16}/></button></div></div>
      <div className="panel status-panel"><div className="panel-head"><div><h3>System connection</h3><p>Local RepairWise API</p></div><PlugZap size={19}/></div><div className="status-line"><span className={`status-dot ${connection}`}/><strong>{connection === "connected" ? "Backend reachable" : connection === "checking" ? "Checking connection…" : "Backend not reachable"}</strong></div><button className="button button-outline full" onClick={onCheck}><RefreshCw size={15}/> Test connection</button><small className="muted">API: {API}</small></div>
    </div>
    <div className="section-row compact"><div><div className="eyebrow">RECENT ACTIVITY</div><h2>Your assessments</h2></div><button className="text-button" onClick={() => onNavigate("history")}>View history <ArrowRight size={15}/></button></div>
    {history.length ? <div className="history-strip">{history.slice(0,3).map(x => <div className="history-mini" key={x.assessment_id}><Smartphone size={19}/><div><strong>{x.product_name || "Product assessment"}</strong><small>{new Date(x.created_at).toLocaleString()}</small></div><span className="mini-status">{x.status || "saved"}</span></div>)}</div> : <div className="empty-inline">No assessments yet. Your completed assessments will appear here.</div>}
  </>;
}
function Feature({icon:Icon, number, title, text, onClick}) {
  return <button className="feature-card" onClick={onClick}><div className="feature-top"><span className="feature-icon"><Icon size={20}/></span><span>{number}</span></div><h3>{title}</h3><p>{text}</p><div className="feature-link">Explore <ArrowUpRight size={15}/></div></button>;
}
function Assess({onComplete, setNotice}) {
  const [form, setForm] = useState({product_name:"", category:"Smartphone", brand:"", model:"", symptoms:""});
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState("");
  function update(k,v) { setForm(old => ({...old,[k]:v})); }
  function chooseFile(f) { if (!f) return; setFile(f); setPreview(URL.createObjectURL(f)); }
  async function submit(e) {
    e.preventDefault(); setNotice("");
    if (!file) { setNotice("Please upload a product image before starting the assessment."); return; }
    if (!form.product_name.trim()) { setNotice("Please enter the product name."); return; }
    const body = new FormData();
    body.append("image", file);
    Object.entries(form).forEach(([k,v]) => body.append(k,v));
    setBusy(true); setStage("Uploading product details…");
    try {
      const response = await fetch(`${API}${PREFIX}/assessments`, {method:"POST", body});
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.detail || data.message || `Request failed (${response.status})`);
      setStage("Loading your assessment report…");
      let detail = data;
      if (data.assessment_id) {
        const result = await fetch(`${API}${PREFIX}/assessments/${data.assessment_id}`);
        if (result.ok) detail = await result.json();
      }
      const item = {assessment_id:data.assessment_id, product_name:form.product_name, created_at:new Date().toISOString(), status:data.status};
      onComplete(item, detail);
    } catch(err) {
      setNotice(`Assessment could not be completed: ${err.message}`);
    } finally { setBusy(false); setStage(""); }
  }
  return <>
    <PageHeading eyebrow="PRODUCT DIAGNOSTICS" title="Assess your product" description="Share a photo and tell us what's happening. We'll gather the information needed for a repairability assessment."/>
    <div className="form-layout">
      <form className="panel assessment-form" onSubmit={submit}>
        <div className="form-section-title"><span>01</span><div><h3>Product information</h3><p>Tell us what needs attention.</p></div></div>
        <label>Product name <b>*</b><input value={form.product_name} onChange={e=>update("product_name",e.target.value)} placeholder="e.g. iPhone 13" required/></label>
        <div className="two-col"><label>Category<select value={form.category} onChange={e=>update("category",e.target.value)}>{["Smartphone","Laptop","Tablet","Home appliance","Audio device","Wearable","Other"].map(x=><option key={x}>{x}</option>)}</select></label><label>Brand<input value={form.brand} onChange={e=>update("brand",e.target.value)} placeholder="e.g. Apple"/></label></div>
        <label>Model<input value={form.model} onChange={e=>update("model",e.target.value)} placeholder="Model or product number"/></label>
        <div className="form-section-title section-spaced"><span>02</span><div><h3>Describe the issue</h3><p>Include symptoms you've noticed.</p></div></div>
        <label>What happened? <textarea rows="4" value={form.symptoms} onChange={e=>update("symptoms",e.target.value)} placeholder="Describe the damage, symptoms, or when the problem started…"/></label>
        <div className="form-section-title section-spaced"><span>03</span><div><h3>Product photograph</h3><p>Upload a clear JPG, PNG or WEBP image (max 12 MB).</p></div></div>
        <label className="upload-box">{preview ? <img className="upload-preview" src={preview}/> : <><ImagePlus size={28}/><strong>Choose a product photo</strong><small>Click to browse your device</small></>}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>chooseFile(e.target.files?.[0])} hidden/></label>
        {file && <div className="file-row"><span>{file.name}</span><button type="button" className="text-button" onClick={()=>{setFile(null);setPreview("");}}>Remove</button></div>}
        <button className="button button-primary full submit-button" disabled={busy}>{busy ? <><LoaderCircle className="spin" size={17}/>{stage || "Processing…"}</> : <>Analyse my product <ArrowRight size={17}/></>}</button>
        <small className="form-footnote"><ShieldCheck size={14}/> Your image is sent to the configured RepairWise backend for analysis.</small>
      </form>
      <aside className="side-notes"><div className="panel note-panel"><div className="note-icon"><Sparkles/></div><h3>What happens next?</h3><ol><li><span>1</span>Product details and photo are submitted.</li><li><span>2</span>Available visual analysis is collected.</li><li><span>3</span>AI generates repairability guidance.</li><li><span>4</span>Your report is saved for later.</li></ol></div><div className="tip-card"><Leaf size={19}/><strong>Repair before replacing</strong><p>A good repair decision starts with understanding the problem and the available options.</p></div></aside>
    </div>
  </>;
}
function Results({detail, onNew}) {
  if (!detail) return <div className="empty-state"><FileSearch size={34}/><h2>No report selected</h2><p>Start a product assessment to see its results here.</p><button className="button button-primary" onClick={onNew}>Assess a product</button></div>;
  const result = detail.result || detail;
  const cv = result.cv_analysis || result.cv || {};
  const ai = result.repairability || result.ai_analysis || {};
  const detections = flattenDetections(cv);
  const score = findScore(ai);
  const product = result.product || detail;
  return <>
    <PageHeading eyebrow="ASSESSMENT REPORT" title="Your repairability report" description={`Assessment ${detail.id || detail.assessment_id || ""} · ${detail.status || "Report retrieved"}`} action={<button className="button button-primary" onClick={onNew}>New assessment <ArrowRight size={16}/></button>}/>
    <div className="result-summary">
      <div className="score-card"><div className="eyebrow">REPAIRABILITY INDEX</div><div className="score-number">{score === null ? "—" : score}<small>{score === null ? "Awaiting score" : "/100"}</small></div><p>{score === null ? "A numeric score was not returned by the analysis response." : "Higher scores indicate a product that may be easier to repair."}</p></div>
      <div className="result-product"><div className="product-icon"><Smartphone size={27}/></div><div><div className="eyebrow">ASSESSED PRODUCT</div><h2>{product.product_name || "Product assessment"}</h2><p>{[product.brand, product.model, product.category].filter(Boolean).join(" · ") || "Product details"}</p><span className="status-tag">{detail.status || "Saved"}</span></div></div>
    </div>
    <div className="results-grid">
      <section className="panel result-panel"><div className="panel-head"><div><div className="eyebrow">VISUAL INSPECTION</div><h3>Damage detection</h3></div><Activity/></div>
        <div className="detection-state">{cv.available === false || cv.status === "integration_error" || cv.status === "not_configured" ? <><AlertCircle/><strong>Visual analysis unavailable</strong><p>{cv.message || "The visual analysis service did not return a usable result."}</p></> : detections.length ? <><CheckCircle2/><strong>{detections.length} detection(s) returned</strong><ul>{detections.map((d,i)=><li key={i}>{d.class || d.label || d.name || `Detection ${i+1}`} {d.confidence != null ? `· ${Math.round(Number(d.confidence)*100)}% confidence` : ""}</li>)}</ul></> : <><AlertCircle/><strong>No detections returned</strong><p>The service completed without returning detected damage. This does not prove the product is undamaged.</p></>}</div>
        <details className="raw-details"><summary>View visual analysis response</summary><pre>{pretty(cv)}</pre></details>
      </section>
      <section className="panel result-panel"><div className="panel-head"><div><div className="eyebrow">AI GUIDANCE</div><h3>Repair recommendations</h3></div><Sparkles/></div>
        <div className="ai-content">{ai && Object.keys(ai).length ? <pre>{pretty(ai)}</pre> : <p>No repairability analysis was returned. Check the backend response and AI configuration.</p>}</div>
        <details className="raw-details"><summary>View complete report data</summary><pre>{pretty(detail)}</pre></details>
      </section>
    </div>
  </>;
}
function Parts({setNotice}) {
  const [query,setQuery]=useState(""); const [loading,setLoading]=useState(false); const [data,setData]=useState(null);
  async function search(e) { e.preventDefault(); if(query.trim().length<2) return; setLoading(true);setData(null);setNotice(""); try { const r=await fetch(`${API}${PREFIX}/shopping/search?q=${encodeURIComponent(query)}&limit=10`); const d=await r.json().catch(()=>({})); if(!r.ok) throw new Error(d.detail || `HTTP ${r.status}`); setData(d); } catch(err){setNotice(`Shopping search failed: ${err.message}`);} finally{setLoading(false);} }
  const items = Array.isArray(data) ? data : data?.results || data?.items || [];
  return <><PageHeading eyebrow="REPLACEMENT COMPONENTS" title="Parts marketplace" description="Search for replacement components related to your product repair."/>
    <form className="search-panel" onSubmit={search}><div className="search-input"><Search/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Try “iPhone 13 battery” or “laptop screen”"/></div><button className="button button-primary" disabled={loading}>{loading?<LoaderCircle className="spin"/>:<Search size={17}/>}Search parts</button></form>
    {loading && <Loading text="Searching available parts…"/>}
    {data && <div className="panel data-panel"><div className="panel-head"><h3>Search response</h3><span className="status-tag">{items.length ? `${items.length} results` : "Provider response"}</span></div>{items.length ? items.map((x,i)=><div className="data-row" key={i}><PackageSearch/><div><strong>{x.title || x.name || x.product_name || "Part result"}</strong><p>{x.price || ""} {x.source || x.store || ""}</p></div>{(x.link || x.url) && <a href={x.link || x.url} target="_blank" rel="noreferrer" className="text-button">View <ExternalLink size={14}/></a>}</div>) : <pre>{pretty(data)}</pre>}</div>}
    {!data && !loading && <div className="empty-state"><ShoppingBag size={34}/><h2>Find a part to get started</h2><p>Search by product, component or model number.</p></div>}
  </>;
}
function Shops({setNotice}) {
  const [lat,setLat]=useState(""); const [lng,setLng]=useState(""); const [radius,setRadius]=useState("5000"); const [loading,setLoading]=useState(false); const [data,setData]=useState(null);
  async function locate() { if(!navigator.geolocation){setNotice("Geolocation is not available in this browser.");return;} navigator.geolocation.getCurrentPosition(p=>{setLat(String(p.coords.latitude));setLng(String(p.coords.longitude));},e=>setNotice(`Location unavailable: ${e.message}`),{enableHighAccuracy:true,timeout:10000}); }
  async function search(e) { e.preventDefault(); if(!lat||!lng){setNotice("Enter coordinates or use your current location.");return;} setLoading(true);setNotice("");setData(null);try{const r=await fetch(`${API}${PREFIX}/repair-shops?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lng)}&radius=${radius}&max_results=10`);const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.detail||`HTTP ${r.status}`);setData(d);}catch(err){setNotice(`Repair-shop search failed: ${err.message}`);}finally{setLoading(false);}}
  const shops=Array.isArray(data)?data:data?.results||data?.places||[];
  return <><PageHeading eyebrow="LOCAL REPAIR NETWORK" title="Find repair shops" description="Look for repair services near a location you choose."/>
    <form className="panel location-form" onSubmit={search}><div className="two-col"><label>Latitude<input value={lat} onChange={e=>setLat(e.target.value)} placeholder="12.9716"/></label><label>Longitude<input value={lng} onChange={e=>setLng(e.target.value)} placeholder="77.5946"/></label></div><label>Search radius<select value={radius} onChange={e=>setRadius(e.target.value)}><option value="2000">2 km</option><option value="5000">5 km</option><option value="10000">10 km</option><option value="20000">20 km</option></select></label><div className="form-actions"><button type="button" className="button button-outline" onClick={locate}><MapPin size={16}/> Use my location</button><button className="button button-primary" disabled={loading}>{loading?<LoaderCircle className="spin"/>:<Search size={16}/>}Find shops</button></div></form>
    {loading&&<Loading text="Looking for nearby repair shops…"/>}
    {data&&<div className="panel data-panel"><div className="panel-head"><h3>Nearby repair shops</h3><span className="status-tag">{shops.length} results</span></div>{shops.length?shops.map((s,i)=><div className="data-row" key={i}><MapPin/><div><strong>{s.displayName?.text||s.name||s.title||"Repair shop"}</strong><p>{s.formattedAddress||s.address||""}</p></div>{s.googleMapsUri&&<a className="text-button" href={s.googleMapsUri} target="_blank" rel="noreferrer">Map <ExternalLink size={14}/></a>}</div>):<pre>{pretty(data)}</pre>}</div>}
    {!data&&!loading&&<div className="empty-state"><MapPin size={34}/><h2>Discover local repair services</h2><p>Use your location or enter coordinates to search.</p></div>}
  </>;
}
function HistoryPage({items,onOpen}) {
  return <><PageHeading eyebrow="SAVED REPORTS" title="Assessment history" description="Return to previous product assessments from this browser." action={<span className="status-tag">{items.length} saved</span>}/>
    {items.length?<div className="panel history-table">{items.map(x=><div className="history-row" key={x.assessment_id}><div className="history-product"><div className="product-icon small"><Smartphone/></div><div><strong>{x.product_name||"Product assessment"}</strong><small>{new Date(x.created_at).toLocaleString()}</small></div></div><span className="status-tag">{x.status||"saved"}</span><button className="button button-outline small-button" onClick={()=>onOpen(x)}>Open report <ArrowRight size={14}/></button></div>)}</div>:<div className="empty-state"><History size={34}/><h2>No saved assessments yet</h2><p>When you assess a product, it will appear here on this browser.</p></div>}
  </>;
}
function About() {
  return <><PageHeading eyebrow="ABOUT THE PROJECT" title="Repair is a smarter first choice." description="RepairWise helps people make more informed decisions about the products they already own."/>
    <div className="about-hero"><div className="about-symbol"><Leaf size={36}/></div><h2>Extend product life.<br/><em>Reduce unnecessary waste.</em></h2><p>RepairWise brings product assessment, repair guidance, parts discovery and local repair services into one experience.</p></div>
    <div className="feature-grid about-grid"><Feature icon={FileSearch} number="01" title="Assess" text="Describe the product and the problem, with a supporting photo."/><Feature icon={Activity} number="02" title="Understand" text="Review available analysis and repairability guidance."/><Feature icon={Wrench} number="03" title="Take action" text="Explore parts and repair services to plan the next step."/></div>
  </>;
}
function Loading({text}) { return <div className="loading-state"><LoaderCircle className="spin"/>{text}</div>; }

export default App;
