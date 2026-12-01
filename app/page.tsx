"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import {
  ArrowRight, BadgeCheck, BriefcaseBusiness, Check, CircleAlert, Clock3, Download,
  FolderKanban, LayoutDashboard, LoaderCircle, Plus, Search, ShieldCheck,
  Sparkles, Trash2, TrendingUp, X,
} from "lucide-react";
import { createSupabaseBrowserClient } from "@/src/lib/supabase";
import { Deal, Priority, Stage, dealsToCsv, euro, filterDeals, metrics, stageLabel, stages, validateDeal } from "@/src/lib/deals";

const samples: { title: string; client: string; budget: number; stage: Stage; priority: Priority }[] = [
  { title: "Portal de reservas", client: "Restaurante La Mesa", budget: 4200, stage: "en_progreso", priority: "alta" },
  { title: "Automatización de facturas", client: "Norte Distribución", budget: 2800, stage: "nuevo", priority: "media" },
  { title: "Panel de inventario", client: "Atelier Estudio", budget: 1950, stage: "completado", priority: "baja" },
];

export default function Home() {
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [owner, setOwner] = useState<string | null>(null);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [stage, setStage] = useState<Stage | "todos">("todos");
  const [modal, setModal] = useState(false);
  const [title, setTitle] = useState("");
  const [client, setClient] = useState("");
  const [budget, setBudget] = useState("1500");
  const [priority, setPriority] = useState<Priority>("media");
  const [formError, setFormError] = useState("");

  const fetchDeals = useCallback(async () => {
    if (!supabase) return;
    const { data, error: loadError } = await supabase.from("deals").select("*").order("created_at", { ascending: false });
    if (loadError) throw loadError;
    setDeals((data ?? []) as Deal[]);
    return (data ?? []) as Deal[];
  }, [supabase]);

  useEffect(() => {
    let alive = true;
    async function initialize() {
      if (!supabase) { if (alive) setLoading(false); return; }
      try {
        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) throw sessionError;
        let user = sessionData.session?.user;
        if (!user) {
          const { data, error: loginError } = await supabase.auth.signInAnonymously();
          if (loginError) throw loginError;
          user = data.user ?? undefined;
        }
        if (!user) throw new Error("No se pudo crear una sesión de demostración.");
        if (!alive) return;
        setOwner(user.id);
        const { data, error: fetchError } = await supabase.from("deals").select("*").order("created_at", { ascending: false });
        if (fetchError) throw fetchError;
        if (!alive) return;
        let items = (data ?? []) as Deal[];
        // Idempotent seed per browser account. The insert is additionally protected by RLS.
        if (items.length === 0 && localStorage.getItem(`clientflow:seeded:${user.id}`) !== "1") {
          const { data: inserted, error: seedError } = await supabase.from("deals")
            .insert(samples.map((sample) => ({ ...sample, owner_id: user!.id }))).select();
          if (seedError) throw seedError;
          items = (inserted ?? []) as Deal[];
          localStorage.setItem(`clientflow:seeded:${user.id}`, "1");
        }
        if (alive) setDeals(items);
      } catch (e) {
        if (alive) setError(e instanceof Error ? e.message : "Error iniciando la demo.");
      } finally {
        if (alive) setLoading(false);
      }
    }
    void initialize();
    return () => { alive = false; };
  }, [supabase]);

  const visible = filterDeals(deals, query, stage);
  const stats = metrics(deals);

  function exportVisibleDeals() {
    if (visible.length === 0) {
      setNotice("No hay proyectos visibles para exportar. Ajusta la búsqueda o los filtros.");
      return;
    }
    const blob = new Blob(["\uFEFF", dealsToCsv(visible)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "clientflow-proyectos.csv";
    link.click();
    URL.revokeObjectURL(url);
    setNotice(`${visible.length} proyecto${visible.length === 1 ? "" : "s"} exportado${visible.length === 1 ? "" : "s"}.`);
  }

  async function addDeal(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const amount = Number(budget);
    const validation = validateDeal({ title, client, budget: amount });
    if (validation) { setFormError(validation); return; }
    if (!supabase || !owner || busy) return;
    setFormError(""); setError(""); setBusy(true);
    try {
      const { error: insertError } = await supabase.from("deals").insert({
        title: title.trim(), client: client.trim(), budget: amount,
        priority, stage: "nuevo", owner_id: owner,
      });
      if (insertError) throw insertError;
      await fetchDeals();
      setModal(false); setTitle(""); setClient(""); setBudget("1500"); setPriority("media");
      setNotice("Proyecto creado correctamente.");
    } catch (e) { setFormError(e instanceof Error ? e.message : "No se pudo guardar el proyecto."); }
    finally { setBusy(false); }
  }

  async function changeStage(d: Deal) {
    if (!supabase || busy) return;
    const next: Stage = d.stage === "nuevo" ? "en_progreso" : d.stage === "en_progreso" ? "completado" : "nuevo";
    setBusy(true); setError("");
    try {
      const { error: updateError } = await supabase.from("deals").update({ stage: next }).eq("id", d.id).eq("owner_id", owner);
      if (updateError) throw updateError;
      await fetchDeals();
      setNotice(`Proyecto actualizado: ${stageLabel(next)}.`);
    } catch (e) { setError(e instanceof Error ? e.message : "No se pudo actualizar."); }
    finally { setBusy(false); }
  }

  async function removeDeal(d: Deal) {
    if (!supabase || busy || !window.confirm(`¿Eliminar el proyecto «${d.title}»?`)) return;
    setBusy(true); setError("");
    try {
      const { error: deleteError } = await supabase.from("deals").delete().eq("id", d.id).eq("owner_id", owner);
      if (deleteError) throw deleteError;
      await fetchDeals();
      setNotice("Proyecto eliminado.");
    } catch (e) { setError(e instanceof Error ? e.message : "No se pudo eliminar."); }
    finally { setBusy(false); }
  }

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="logo"><div className="logoMark"><FolderKanban size={23} strokeWidth={2.4}/></div><span>clientflow<span className="logoDot">.</span></span></div>
        <div className="navCaption">ESPACIO DE TRABAJO</div>
        <div className="navItem active"><LayoutDashboard size={18}/> Resumen general</div>
        <div className="navItem"><BriefcaseBusiness size={18}/> Proyectos <span className="navCount">{deals.length}</span></div>
        <div className="sideBottom">
          <div className="sideInfo"><Sparkles size={20}/><strong>Tu espacio, a tu manera</strong><span>Una demo personal que guarda tus cambios.</span></div>
          <div className="sideSecurity"><ShieldCheck size={16}/> Datos aislados por usuario</div>
        </div>
      </aside>
      <main className="main">
        <header className="topbar"><div className="crumb">Workspace <span>/</span> Dashboard</div><div className="topRight"><span className="liveDot"/> {owner ? "Demo conectada" : "Configuración pendiente"} <span className="avatar">CF</span></div></header>
        <div className="mainContent">
          <div className="intro"><div><div className="eyebrow"><span className="eyebrowLine"/> TU CENTRO DE CONTROL</div><h1>Todo tu trabajo, <em>en orden.</em></h1><p>Gestiona clientes, sigue tus proyectos y convierte ideas en entregas.</p></div><button className="primaryBtn" onClick={() => {setModal(true); setFormError("");}} disabled={!owner || loading}><Plus size={18}/> Nuevo proyecto</button></div>
          {!supabase && <div className="alert"><CircleAlert size={19}/><span><b>Configuración pendiente:</b> crea <code>.env.local</code> con los datos de Supabase y ejecuta el SQL de <code>supabase/schema.sql</code>. Consulta README.md.</span></div>}
          {error && <div className="alert" role="alert"><CircleAlert size={19}/><span>{error}</span><button onClick={() => setError("")} aria-label="Cerrar error"><X size={17}/></button></div>}
          {notice && <div className="success" role="status"><BadgeCheck size={18}/><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Cerrar aviso"><X size={17}/></button></div>}
          <section className="statsGrid" aria-label="Métricas">
            <Stat icon={<BriefcaseBusiness size={21}/>} label="Proyectos totales" value={String(stats.total)} sub="Visión completa de tu trabajo" tone="violet"/>
            <Stat icon={<Clock3 size={21}/>} label="En desarrollo" value={String(stats.active)} sub="Proyectos en marcha" tone="blue"/>
            <Stat icon={<Check size={21}/>} label="Entregados" value={String(stats.completed)} sub="Cerrados con éxito" tone="green"/>
            <Stat icon={<TrendingUp size={21}/>} label="Valor pendiente" value={euro(stats.pipeline)} sub="Presupuesto en cartera" tone="orange"/>
          </section>
          <section className="projectsSection">
            <div className="sectionHeading"><div><span className="sectionOverline">TU ACTIVIDAD</span><h2>Proyectos <span className="headingCount">{deals.length}</span></h2></div><div className="sectionActions"><div className="searchBox"><Search size={17}/><input aria-label="Buscar proyectos" placeholder="Buscar proyecto o cliente..." value={query} onChange={(e) => setQuery(e.target.value)}/></div><button className="secondaryBtn exportBtn" type="button" onClick={exportVisibleDeals} disabled={loading} aria-label="Exportar proyectos visibles a CSV"><Download size={16}/> Exportar CSV</button></div></div>
            <div className="filters" role="group" aria-label="Filtrar por estado">
              {([{ key: "todos", label: "Todos" }, ...stages.map(s => ({key:s.key, label:s.label}))] as {key: Stage | "todos"; label: string}[]).map((s) => <button key={s.key} className={`filterBtn ${stage===s.key ? "selected" : ""}`} onClick={() => setStage(s.key)}>{s.label}</button>)}
            </div>
            {loading ? <div className="empty"><LoaderCircle className="spin" size={25}/><strong>Preparando tu espacio...</strong><span>Conectando con la base de datos</span></div> : visible.length === 0 ? <div className="empty"><FolderKanban size={32}/><strong>No hay proyectos que mostrar</strong><span>Prueba otro filtro o crea tu primer proyecto.</span></div> : <div className="cardsGrid">{visible.map((d) => <article className="projectCard" key={d.id}>
              <div className="cardTop"><span className={`priority priority-${d.priority}`}><span className="priorityDot"/> Prioridad {d.priority}</span><button className="iconBtn" aria-label={`Eliminar ${d.title}`} title="Eliminar proyecto" disabled={busy} onClick={() => void removeDeal(d)}><Trash2 size={16}/></button></div>
              <div className="cardIcon"><BriefcaseBusiness size={23}/></div>
              <h3>{d.title}</h3><p className="clientName">{d.client}</p>
              <div className="cardMeta"><span>Presupuesto estimado</span><strong>{euro(Number(d.budget))}</strong></div>
              <div className="cardFooter"><span className={`stageBadge stage-${d.stage}`}><span className="badgeDot"/>{stageLabel(d.stage)}</span><button className="nextBtn" aria-label={`Cambiar estado de ${d.title}`} title="Avanzar estado (o reiniciar tras completar)" disabled={busy} onClick={() => void changeStage(d)}><ArrowRight size={17}/></button></div>
            </article>)}</div>}
          </section>
          <footer className="footer">ClientFlow · Demo técnica · Next.js + Supabase <span>Hecho para simplificar el trabajo.</span></footer>
        </div>
      </main>
      {modal && <div className="modalBackdrop" onMouseDown={(e) => {if(e.target === e.currentTarget) setModal(false);}}><div className="dialog" role="dialog" aria-modal="true" aria-labelledby="dialogTitle"><div className="dialogTop"><div><span className="sectionOverline">EMPEZAR ALGO NUEVO</span><h2 id="dialogTitle">Nuevo proyecto</h2></div><button className="iconBtn" onClick={() => setModal(false)} aria-label="Cerrar"><X size={21}/></button></div><form onSubmit={(e) => void addDeal(e)}><label>Nombre del proyecto<input autoFocus maxLength={100} required value={title} onChange={e => setTitle(e.target.value)} placeholder="Ej. Web de reservas"/></label><label>Cliente<input maxLength={80} required value={client} onChange={e => setClient(e.target.value)} placeholder="Ej. Restaurante Central"/></label><div className="formRow"><label>Presupuesto (€)<input type="number" min="0" max="10000000" step="1" required value={budget} onChange={e => setBudget(e.target.value)}/></label><label>Prioridad<select value={priority} onChange={e => setPriority(e.target.value as Priority)}><option value="baja">Baja</option><option value="media">Media</option><option value="alta">Alta</option></select></label></div>{formError && <p className="formError" role="alert">{formError}</p>}<div className="formBottom"><button type="button" className="secondaryBtn" onClick={()=>setModal(false)}>Cancelar</button><button className="primaryBtn" type="submit" disabled={busy}>{busy ? "Guardando..." : "Crear proyecto"}<ArrowRight size={17}/></button></div></form></div></div>}
    </div>
  );
}

function Stat({icon,label,value,sub,tone}: {icon: ReactNode;label:string;value:string;sub:string;tone:string}) {
  return <div className="stat"><div className={`statIcon ${tone}`}>{icon}</div><span className="statLabel">{label}</span><strong className="statValue">{value}</strong><span className="statSub">{sub}</span></div>;
}
