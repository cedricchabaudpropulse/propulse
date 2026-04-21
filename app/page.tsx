"use client";
import { useState, useRef, useEffect } from "react";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from "recharts";

// ─── DATA ────────────────────────────────────────────────────────────────────

const fluxData = Array.from({ length: 31 }, (_, i) => {
  const d = i + 28;
  const label = d <= 28 ? `${d}/02` : `${d - 28}/03`;
  return {
    date: label,
    crediteur: Math.round(800 + Math.random() * 1200),
    debiteur: Math.round(400 + Math.random() * 800),
    solde: 16000 + i * 1050 + Math.round(Math.random() * 600),
  };
});

const recettesDepenses = [
  { mois: "janv.", recettes: 7800, depenses: 1100 },
  { mois: "févr.", recettes: 6500, depenses: 900 },
  { mois: "mars",  recettes: 9100, depenses: 2900 },
];

const tresorerieData = [
  { date: "10/01", v: 15000 }, { date: "15/01", v: 17500 },
  { date: "28/01", v: 19000 }, { date: "05/02", v: 21000 },
  { date: "12/02", v: 22500 }, { date: "25/02", v: 25000 },
  { date: "05/03", v: 27000 }, { date: "12/03", v: 30000 },
  { date: "28/03", v: 36200 },
];

const contratData = [
  { type: "CDI", v: 2 }, { type: "CDD", v: 1 },
  { type: "FREELANCE", v: 1 }, { type: "STAGE", v: 1 },
];

const serviceColors = ["#1e3a5f", "#10b981", "#f59e0b", "#ef4444"];

const clients = [
  { id: 1, name: "ACME Corp", siret: "987 654 321 00011", email: "contact@acme.fr", tel: "01 23 45 67 89", incidents: 0 },
  { id: 2, name: "Studio Design", siret: "456 789 123 00022", email: "hello@studiodesign.fr", tel: "01 98 76 54 32", incidents: 2 },
  { id: 3, name: "Nexus Technologies", siret: "321 654 987 00033", email: "admin@nexustech.fr", tel: "01 11 22 33 44", incidents: 1 },
  { id: 4, name: "Horizon Digital", siret: "654 321 987 00044", email: "info@horizon.fr", tel: "01 55 66 77 88", incidents: 3 },
  { id: 5, name: "Vertex Solutions", siret: "789 123 456 00055", email: "contact@vertex.fr", tel: "01 99 88 77 66", incidents: 0 },
];

const factures = [
  { num: "FAC-2026-001", client: "ACME Corp", montant: "4 200,00 €", date: "20/03/2026", echeance: "20/04/2026", statut: "Payée" },
  { num: "FAC-2026-002", client: "Studio Design", montant: "1 800,00 €", date: "15/03/2026", echeance: "15/04/2026", statut: "En attente" },
  { num: "FAC-2026-003", client: "Nexus Technologies", montant: "6 500,00 €", date: "10/03/2026", echeance: "10/04/2026", statut: "Payée" },
  { num: "FAC-2026-004", client: "Horizon Digital", montant: "3 200,00 €", date: "01/03/2026", echeance: "01/04/2026", statut: "En retard" },
  { num: "FAC-2026-005", client: "Vertex Solutions", montant: "2 750,00 €", date: "25/02/2026", echeance: "25/03/2026", statut: "En retard" },
];

const alertes = [
  { id: 1, icon: "⚠", color: "red", titre: "Déclaration de TVA", desc: "Votre déclaration de TVA du T1 2026 doit être déposée avant le 31 mars.", date: "31 mars 2026", tag: "Fiscalité", tagColor: "red", traite: true },
  { id: 2, icon: "⚠", color: "red", titre: "Facture impayée — Horizon Digital", desc: "Facture FAC-2026-004 en retard de paiement de 25 jours. Relance automatique envoyée.", date: "Relance n°2", tag: "Impayés", tagColor: "orange", traite: true },
  { id: 3, icon: "🕐", color: "orange", titre: "Cotisations URSSAF", desc: "Paiement trimestriel des cotisations sociales à effectuer.", date: "15 avril 2026", tag: "Social", tagColor: "amber", traite: true },
  { id: 4, icon: "🕐", color: "orange", titre: "Facture impayée — Vertex Solutions", desc: "Facture FAC-2026-005 en retard de paiement de 1 jour.", date: "Relance n°1", tag: "Impayés", tagColor: "orange", traite: true },
];

const veilleLegale = [
  {
    titre: "Facturation électronique obligatoire",
    desc: "À compter du 01/09/2026, toutes les TPE devront émettre et recevoir des factures au format électronique.",
    tag: "Fiscalité", source: "Ministère de l'Économie", date: "15/03/2026",
    impact: "IMPACT FORT", impactDesc: "Vous êtes concerné en tant que SAS",
    impactDetail: "En tant que SAS, vous êtes directement soumis à cette obligation. Vous devez mettre en place un logiciel de facturation compatible avant la date limite.",
  },
  {
    titre: "Nouvelle grille URSSAF 2026",
    desc: "Les taux de cotisations sociales ont été mis à jour pour le 2ème semestre 2026.",
    tag: "Social", source: "URSSAF", date: "10/03/2026",
    impact: "IMPACT FORT", impactDesc: "Impact direct sur vos charges",
    impactDetail: "Vos cotisations sociales trimestrielles seront recalculées selon les nouveaux taux. Prévoyez une variation estimée de +2,8% sur vos charges patronales.",
  },
];

// ─── ICONS ───────────────────────────────────────────────────────────────────

const Icon = ({ name, size = 16, className = "" }) => {
  const icons = {
    grid: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>,
    users: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
    file: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>,
    book: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>,
    human: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="23" y1="11" x2="17" y2="11"/></svg>,
    bell: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>,
    shield: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
    download: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>,
    credit: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>,
    user: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
    logout: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
    euro: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M4 10h12M4 14h12M19.5 8.27A6 6 0 1 0 19.5 15.73"/></svg>,
    trend: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>,
    warn: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
    search: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
    eye: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>,
    send: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>,
    check: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><polyline points="20 6 9 17 4 12"/></svg>,
    plus: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    chevLeft: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><polyline points="15 18 9 12 15 6"/></svg>,
    mail: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>,
    phone: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13 19.79 19.79 0 0 1 1.61 4.39 2 2 0 0 1 3.6 2.18h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>,
    building: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>,
    arrowUp: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>,
  };
  return icons[name] || null;
};

// ─── COMPONENTS ──────────────────────────────────────────────────────────────

const StatusBadge = ({ status }) => {
  const cfg = {
    "Payée": "bg-green-50 text-green-600 border border-green-200",
    "En attente": "bg-orange-50 text-orange-500 border border-orange-200",
    "En retard": "bg-red-50 text-red-500 border border-red-200",
  };
  const icons = {
    "Payée": <Icon name="check" size={12} />,
    "En attente": <span style={{ fontSize: 10 }}>⏱</span>,
    "En retard": <span style={{ fontSize: 10 }}>⚠</span>,
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${cfg[status] || ""}`}>
      {icons[status]} {status}
    </span>
  );
};

const KpiCard = ({ icon, iconBg, iconColor, badge, badgeColor, value, label }) => (
  <div className="bg-white rounded-2xl p-5 flex-1 min-w-0">
    <div className="flex items-start justify-between mb-3">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconBg}`} style={{ color: iconColor }}>
        {icon}
      </div>
      {badge && <span className={`text-xs font-semibold ${badgeColor}`}>{badge}</span>}
    </div>
    <div className="text-2xl font-bold text-gray-900 mb-1">{value}</div>
    <div className="text-sm text-gray-500">{label}</div>
  </div>
);

// ─── PAGE: TABLEAU DE BORD ────────────────────────────────────────────────────

const TableauDeBord = () => {
  const [period, setPeriod] = useState("1 mois");
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Tableau de bord</h1>
        <p className="text-sm text-gray-500 mt-1">Vue d'ensemble de votre activité</p>
      </div>
      <div className="flex gap-4 mb-6">
        <KpiCard icon={<Icon name="euro" size={18} />} iconBg="bg-green-50" iconColor="#10b981" badge="+12.5%" badgeColor="text-green-500" value="47 850 €" label="Chiffre d'affaires" />
        <KpiCard icon={<Icon name="file" size={18} />} iconBg="bg-red-50" iconColor="#ef4444" badge="3 en retard" badgeColor="text-red-500" value="8" label="Factures en attente" />
        <KpiCard icon={<Icon name="warn" size={18} />} iconBg="bg-orange-50" iconColor="#f59e0b" badge="TVA dans 5j" badgeColor="text-orange-400" value="3" label="Alertes actives" />
        <KpiCard icon={<Icon name="trend" size={18} />} iconBg="bg-green-50" iconColor="#10b981" badge="+8.2%" badgeColor="text-green-500" value="23 410 €" label="Trésorerie" />
      </div>
      <div className="bg-white rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-900">Flux créditeurs &amp; débiteurs</h2>
          <div className="flex gap-2">
            {["1 mois", "3 mois", "6 mois"].map(p => (
              <button key={p} onClick={() => setPeriod(p)}
                className={`text-xs px-3 py-1 rounded-lg font-medium transition-colors ${period === p ? "bg-gray-800 text-white" : "text-gray-500 hover:text-gray-700"}`}>
                {p}
              </button>
            ))}
          </div>
        </div>
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={fluxData} margin={{ top: 5, right: 10, bottom: 5, left: 10 }}>
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#9ca3af" }} interval={2} />
            <YAxis tick={{ fontSize: 10, fill: "#9ca3af" }} tickFormatter={v => `${v / 1000}k`} />
            <Tooltip formatter={(v, n) => [`${v.toLocaleString("fr-FR")} €`, n]} />
            <Line type="monotone" dataKey="crediteur" stroke="#10b981" dot={false} strokeWidth={1.5} />
            <Line type="monotone" dataKey="debiteur" stroke="#ef4444" dot={false} strokeWidth={1.5} />
            <Line type="monotone" dataKey="solde" stroke="#3b82f6" dot={false} strokeWidth={2} strokeDasharray="4 2" />
          </LineChart>
        </ResponsiveContainer>
        <div className="flex justify-center gap-6 mt-2">
          {[["Créditeur", "#10b981"], ["Débiteur", "#ef4444"], ["Solde", "#3b82f6"]].map(([l, c]) => (
            <div key={l} className="flex items-center gap-1.5 text-xs text-gray-600">
              <div className="w-3 h-0.5" style={{ backgroundColor: c }} />
              {l}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ─── PAGE: MES CLIENTS ────────────────────────────────────────────────────────

const MesClients = () => {
  const [search, setSearch] = useState("");
  const filtered = clients.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mes clients</h1>
          <p className="text-sm text-gray-500 mt-1">{clients.length} clients enregistrés</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-xl text-sm font-medium hover:bg-gray-800">
          <Icon name="plus" size={14} /> Nouveau client
        </button>
      </div>
      <div className="relative mb-6">
        <Icon name="search" size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Rechercher un client..."
          className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-100" />
      </div>
      <div className="grid grid-cols-3 gap-4">
        {filtered.map(c => (
          <div key={c.id} className="bg-white rounded-2xl p-5 hover:shadow-md transition-shadow cursor-pointer">
            <div className="flex items-start gap-3 mb-3">
              <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center text-gray-500">
                <Icon name="building" size={18} />
              </div>
              <div>
                <div className="font-semibold text-gray-900 text-sm">{c.name}</div>
                <div className="text-xs text-gray-400">{c.siret}</div>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-500 mb-1.5">
              <Icon name="mail" size={12} className="text-gray-400" /> {c.email}
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-500 mb-1.5">
              <Icon name="phone" size={12} className="text-gray-400" /> {c.tel}
            </div>
            {c.incidents > 0 && (
              <div className="flex items-center gap-1.5 text-xs text-red-500 mt-2">
                <span>⚠</span> {c.incidents} incident{c.incidents > 1 ? "s" : ""} de paiement
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── PAGE: FACTURES & DEVIS ───────────────────────────────────────────────────

const FacturesDevis = () => {
  const [tab, setTab] = useState("factures");
  const [relance, setRelance] = useState(false);
  const [search, setSearch] = useState("");
  const filtered = factures.filter(f => f.client.toLowerCase().includes(search.toLowerCase()) || f.num.toLowerCase().includes(search.toLowerCase()));
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Factures &amp; Devis</h1>
          <p className="text-sm text-gray-500 mt-1">1 en attente · 2 en retard</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-xl text-sm font-medium">
          <Icon name="plus" size={14} /> Nouveau document
        </button>
      </div>
      <div className="flex gap-2 mb-5">
        {["factures", "devis"].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${tab === t ? "bg-gray-900 text-white" : "text-gray-500 border border-gray-200 hover:border-gray-300"}`}>
            <Icon name="file" size={13} /> {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>
      <div className="bg-white rounded-2xl mb-4 px-5 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Icon name="bell" size={16} className="text-gray-400" />
          <div>
            <div className="text-sm font-medium text-gray-800">Relance automatique</div>
            <div className="text-xs text-gray-400">Envoie un rappel automatique aux factures en retard et en attente</div>
          </div>
        </div>
        <button onClick={() => setRelance(!relance)}
          className={`relative w-10 h-5 rounded-full transition-colors ${relance ? "bg-blue-600" : "bg-gray-300"}`}>
          <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${relance ? "left-5" : "left-0.5"}`} />
        </button>
      </div>
      <div className="bg-white rounded-2xl overflow-hidden">
        <div className="px-5 pt-4 pb-3 border-b border-gray-100">
          <div className="relative">
            <Icon name="search" size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Rechercher une facture..."
              className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none" />
          </div>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              {["N°", "CLIENT", "MONTANT", "DATE", "ÉCHÉANCE", "STATUT", "ACTIONS"].map(h => (
                <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-400 tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((f, i) => (
              <tr key={i} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                <td className="px-5 py-4 text-sm text-gray-500">{f.num}</td>
                <td className="px-5 py-4 text-sm font-medium text-gray-800">{f.client}</td>
                <td className="px-5 py-4 text-sm font-bold text-gray-900">{f.montant}</td>
                <td className="px-5 py-4 text-sm text-gray-500">{f.date}</td>
                <td className="px-5 py-4 text-sm text-gray-500">{f.echeance}</td>
                <td className="px-5 py-4"><StatusBadge status={f.statut} /></td>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3 text-gray-400">
                    <Icon name="eye" size={15} className="cursor-pointer hover:text-gray-700" />
                    {f.statut !== "Payée" && <Icon name="send" size={14} className="cursor-pointer hover:text-gray-700" />}
                    <Icon name="download" size={15} className="cursor-pointer hover:text-gray-700" />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ─── PAGE: COMPTA SIMPLIFIÉE ──────────────────────────────────────────────────

const CompteSimplifiee = () => {
  const [subPage, setSubPage] = useState("Tableau de bord");
  const subNav = ["Tableau de bord", "Catégorisation", "Journal comptable", "Documents fiscaux", "Gestion TVA", "Simulateur", "Analyse comparative", "Assistant IA"];
  return (
    <div className="flex h-full">
      <div className="w-56 flex-shrink-0 bg-white rounded-2xl mr-5 p-4">
        <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 px-2">COMPTABILITÉ SIMPLIFIÉE</div>
        <div className="text-xs text-gray-400 mb-4 px-2">Gestion autonome &amp; automatisée</div>
        {subNav.map(s => (
          <button key={s} onClick={() => setSubPage(s)}
            className={`w-full text-left px-3 py-2 rounded-xl text-sm mb-0.5 flex items-center gap-2 transition-colors ${subPage === s ? "bg-red-50 text-red-600 font-medium" : "text-gray-600 hover:bg-gray-50"}`}>
            {subPage === s && <Icon name="grid" size={14} />}
            {s}
          </button>
        ))}
      </div>
      <div className="flex-1">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Tableau de bord comptable</h1>
            <p className="text-sm text-gray-500 mt-1">Vue synthétique de votre activité — Mars 2026</p>
          </div>
          <div className="flex gap-3">
            <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50">
              <Icon name="plus" size={14} /> Écriture
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-xl text-sm font-medium">
              <Icon name="file" size={14} /> Documents
            </button>
          </div>
        </div>
        <div className="grid grid-cols-6 gap-3 mb-5">
          {[
            { icon: "trend", iconColor: "#10b981", label: "CA du mois", value: "8 800,00 €", valueColor: "text-green-500" },
            { icon: "arrowUp", iconColor: "#ef4444", label: "Dépenses du mois", value: "2 644,99 €", valueColor: "text-red-500" },
            { icon: "euro", iconColor: "#10b981", label: "Résultat net", value: "6 155,01 €", valueColor: "text-green-500" },
            { icon: "warn", iconColor: "#f59e0b", label: "Factures impayées", value: "1 — 960,00 €", valueColor: "text-orange-500" },
            { icon: "file", iconColor: "#8b5cf6", label: "TVA à déclarer", value: "3 877,53 €", valueColor: "text-purple-600" },
            { icon: "credit", iconColor: "#3b82f6", label: "Trésorerie", value: "36 200,00 €", valueColor: "text-blue-600" },
          ].map((k, i) => (
            <div key={i} className="bg-white rounded-2xl p-4">
              <div className="mb-2" style={{ color: k.iconColor }}><Icon name={k.icon} size={16} /></div>
              <div className="text-xs text-gray-500 mb-1">{k.label}</div>
              <div className={`text-sm font-bold ${k.valueColor}`}>{k.value}</div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl p-5">
            <h3 className="font-semibold text-gray-900 mb-4 text-sm">Recettes vs Dépenses (2026)</h3>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={recettesDepenses}>
                <XAxis dataKey="mois" tick={{ fontSize: 11, fill: "#9ca3af" }} />
                <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} tickFormatter={v => `${v / 1000}k`} />
                <Tooltip formatter={v => `${v.toLocaleString("fr-FR")} €`} />
                <Bar dataKey="recettes" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="depenses" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-white rounded-2xl p-5">
            <h3 className="font-semibold text-gray-900 mb-4 text-sm">Évolution de la trésorerie</h3>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={tresorerieData}>
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#9ca3af" }} />
                <YAxis tick={{ fontSize: 10, fill: "#9ca3af" }} tickFormatter={v => `${v / 1000}k`} />
                <Tooltip formatter={v => `${v.toLocaleString("fr-FR")} €`} />
                <Line type="monotone" dataKey="v" stroke="#3b82f6" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── PAGE: RESSOURCES HUMAINES ────────────────────────────────────────────────

const RessourcesHumaines = () => {
  const [subPage, setSubPage] = useState("Tableau de bord");
  const subNav = ["Tableau de bord", "Collaborateurs", "Paie", "Planning", "Congés & Absences", "Suivi d'activité", "Documents RH", "Indicateurs RH", "Assistant RH"];
  const serviceData = [
    { name: "Technique (2)", value: 2 }, { name: "Ventes (1)", value: 1 },
    { name: "Administration (1)", value: 1 }, { name: "Marketing (1)", value: 1 },
  ];
  return (
    <div className="flex">
      <div className="w-56 flex-shrink-0 bg-white rounded-2xl mr-5 p-4">
        <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 px-2">RESSOURCES HUMAINES</div>
        <div className="text-xs text-gray-400 mb-4 px-2">Gestion de vos équipes</div>
        {subNav.map(s => (
          <button key={s} onClick={() => setSubPage(s)}
            className={`w-full text-left px-3 py-2 rounded-xl text-sm mb-0.5 flex items-center gap-2 transition-colors ${subPage === s ? "bg-red-50 text-red-600 font-medium" : "text-gray-600 hover:bg-gray-50"}`}>
            {subPage === s && <Icon name="grid" size={14} />}
            {s}
          </button>
        ))}
      </div>
      <div className="flex-1">
        <div className="mb-5">
          <h1 className="text-2xl font-bold text-gray-900">Tableau de bord RH</h1>
          <p className="text-sm text-gray-500 mt-1">Vue synthétique de vos ressources humaines</p>
        </div>
        <div className="grid grid-cols-6 gap-3 mb-5">
          {[
            { icon: "users", iconColor: "#3b82f6", label: "Collaborateurs actifs", value: "5" },
            { icon: "credit", iconColor: "#10b981", label: "Masse salariale brute", value: "14 700,00 €" },
            { icon: "trend", iconColor: "#8b5cf6", label: "Coût total employeur", value: "20 874,00 €" },
            { icon: "bell", iconColor: "#f59e0b", label: "Congés en attente", value: "2" },
            { icon: "user", iconColor: "#10b981", label: "Entrées en 2026", value: "1" },
            { icon: "logout", iconColor: "#ef4444", label: "Sorties en 2026", value: "0" },
          ].map((k, i) => (
            <div key={i} className="bg-white rounded-2xl p-4">
              <div className="mb-2" style={{ color: k.iconColor }}><Icon name={k.icon} size={15} /></div>
              <div className="text-xs text-gray-500 mb-1">{k.label}</div>
              <div className="text-sm font-bold text-gray-900">{k.value}</div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl p-5">
            <h3 className="font-semibold text-gray-900 mb-4 text-sm">Répartition par service</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={serviceData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" label={({ name }) => name} labelLine>
                  {serviceData.map((_, i) => <Cell key={i} fill={serviceColors[i]} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-white rounded-2xl p-5">
            <h3 className="font-semibold text-gray-900 mb-4 text-sm">Par type de contrat</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={contratData}>
                <XAxis dataKey="type" tick={{ fontSize: 10, fill: "#9ca3af" }} />
                <YAxis tick={{ fontSize: 10, fill: "#9ca3af" }} />
                <Bar dataKey="v" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── PAGE: ALERTES ────────────────────────────────────────────────────────────

const Alertes = () => {
  const [tab, setTab] = useState("Urgentes");
  const tabs = [{ label: "Urgentes", count: 2, color: "red" }, { label: "À surveiller", count: 2, color: "orange" }, { label: "Traitées", count: 0, color: "gray" }];
  const tagColors = { red: "bg-red-100 text-red-600", orange: "bg-orange-100 text-orange-600", amber: "bg-amber-100 text-amber-600" };
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Alertes &amp; Relances</h1>
          <p className="text-sm text-gray-500 mt-1">Restez informé de vos échéances et impayés</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500">Trier par :</span>
          <button className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-900 text-white rounded-xl text-sm font-medium">
            <Icon name="warn" size={13} /> Priorité
          </button>
          <button className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 rounded-xl text-sm text-gray-600">
            📅 Date
          </button>
        </div>
      </div>
      <div className="flex gap-3 mb-5">
        {tabs.map(t => (
          <button key={t.label} onClick={() => setTab(t.label)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-colors ${tab === t.label
              ? t.color === "red" ? "border-red-200 bg-red-50 text-red-600"
              : t.color === "orange" ? "border-orange-200 bg-orange-50 text-orange-600"
              : "border-gray-200 bg-gray-50 text-gray-600"
              : "border-gray-200 text-gray-500"}`}>
            {t.label} <span className={`text-xs font-bold`}>{t.count}</span>
          </button>
        ))}
      </div>
      <div className="space-y-3">
        {alertes.map(a => (
          <div key={a.id} className="bg-white rounded-2xl p-5">
            <div className="flex items-start gap-4">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${a.color === "red" ? "bg-red-50" : "bg-orange-50"}`}>
                <span className={a.color === "red" ? "text-red-500" : "text-orange-500"}>{a.icon}</span>
              </div>
              <div className="flex-1">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-semibold text-gray-900 text-sm mb-1">{a.titre}</div>
                    <div className="text-sm text-gray-500 mb-2">{a.desc}</div>
                    <div className="flex items-center gap-1.5 text-xs text-gray-400">
                      <span>📅</span> {a.date}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-4 flex-shrink-0">
                    <span className={`text-xs px-2.5 py-1 rounded-lg font-medium ${tagColors[a.tagColor] || "bg-gray-100 text-gray-600"}`}>{a.tag}</span>
                    <button className="flex items-center gap-1 text-xs text-gray-500 border border-gray-200 rounded-lg px-2 py-1 hover:bg-gray-50">
                      <Icon name="check" size={11} /> Traité
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── PAGE: VEILLE LÉGALE ──────────────────────────────────────────────────────

const VeilleLegale = () => {
  const [filter, setFilter] = useState("Tous");
  const filters = ["Tous", "Fiscalité", "Social", "Statut juridique", "Données personnelles"];
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Veille légale</h1>
        <p className="text-sm text-gray-500 mt-1">Réglementation filtrée selon votre statut juridique (SAS)</p>
      </div>
      <div className="bg-white rounded-2xl p-5 mb-5 flex items-center gap-4">
        <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center">
          <Icon name="shield" size={18} className="text-green-500" />
        </div>
        <div>
          <div className="font-semibold text-gray-900 text-sm">Votre profil réglementaire</div>
          <div className="text-sm text-gray-500">Les articles ci-dessous sont filtrés pour votre statut : <strong>SAS — Régime réel simplifié</strong>. Mettez à jour votre profil pour affiner la veille.</div>
        </div>
      </div>
      <div className="flex gap-2 mb-5">
        {filters.map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${filter === f ? "bg-gray-900 text-white" : "text-gray-500 border border-gray-200 hover:bg-gray-50"}`}>
            {f}
          </button>
        ))}
      </div>
      <div className="space-y-4">
        {veilleLegale.map((v, i) => (
          <div key={i} className="bg-white rounded-2xl p-5">
            <div className="flex items-start gap-4 mb-3">
              <div className="w-9 h-9 bg-gray-100 rounded-xl flex items-center justify-center flex-shrink-0 text-gray-500">
                <Icon name="book" size={16} />
              </div>
              <div className="flex-1">
                <div className="font-semibold text-gray-900 text-sm mb-1">{v.titre}</div>
                <div className="text-sm text-gray-500 mb-2">{v.desc}</div>
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-lg font-medium">{v.tag}</span>
                  <span className="text-xs text-gray-400">{v.source} · {v.date}</span>
                </div>
              </div>
            </div>
            <div className="bg-red-50 border border-red-100 rounded-xl p-3">
              <div className="flex items-center gap-2 text-red-600 text-xs font-semibold mb-1">
                <span>⚠</span> {v.impact} — {v.impactDesc}
              </div>
              <div className="text-xs text-gray-700">{v.impactDetail}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── PAGE: EXPORT COMPTABLE ───────────────────────────────────────────────────

const ExportComptable = () => {
  const formats = [
    { name: "FEC (Fichier des Écritures Comptables)", desc: "Format officiel pour l'administration fiscale" },
    { name: "CSV Comptable", desc: "Compatible avec Excel et Google Sheets" },
    { name: "Export Cegid", desc: "Format natif pour Cegid Comptabilité" },
    { name: "Export Sage", desc: "Compatible Sage 50 / 100" },
  ];
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Export comptable</h1>
          <p className="text-sm text-gray-500 mt-1">Envoyez vos données à votre expert-comptable</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-xl text-sm font-medium">
          <Icon name="send" size={13} /> Envoyer à mon comptable
        </button>
      </div>
      <div className="bg-white rounded-2xl p-6 mb-4 max-w-2xl">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center">
            <Icon name="file" size={18} className="text-green-500" />
          </div>
          <div className="font-semibold text-gray-900">Période d'export</div>
        </div>
        <div className="grid grid-cols-2 gap-4 mb-4">
          {[{ label: "Du", val: "01/01/2026" }, { label: "Au", val: "31/03/2026" }].map(d => (
            <div key={d.label}>
              <div className="text-sm text-gray-500 mb-1.5">{d.label}</div>
              <div className="flex items-center border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-700">
                {d.val} <span className="ml-auto text-gray-400">📅</span>
              </div>
            </div>
          ))}
        </div>
        <div className="text-sm text-gray-700"><strong>157 écritures</strong> <span className="text-gray-400">sur la période sélectionnée</span></div>
      </div>
      <div className="space-y-3 max-w-2xl">
        {formats.map((f, i) => (
          <div key={i} className="bg-white rounded-2xl p-4 flex items-center gap-4">
            <div className="w-9 h-9 bg-gray-100 rounded-xl flex items-center justify-center text-gray-500">
              <Icon name="download" size={16} />
            </div>
            <div className="flex-1">
              <div className="font-medium text-gray-900 text-sm">{f.name}</div>
              <div className="text-xs text-gray-400">{f.desc}</div>
            </div>
            <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-xl text-sm text-gray-700 hover:bg-gray-50 font-medium">
              <Icon name="download" size={13} /> Exporter
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── PAGE: OFFRES & TARIFS ────────────────────────────────────────────────────

const OffresTarifs = () => (
  <div>
    <div className="mb-6">
      <h1 className="text-2xl font-bold text-gray-900">Offres &amp; Tarifs</h1>
      <p className="text-sm text-gray-500 mt-1">Choisissez le plan adapté à votre activité</p>
    </div>
    <div className="grid grid-cols-3 gap-5 max-w-4xl">
      {[
        { name: "Starter", price: "0 €", period: "/mois", desc: "Pour démarrer", features: ["5 clients", "10 factures/mois", "Export CSV", "Support email"], cta: "Plan actuel", active: false },
        { name: "Pro", price: "29 €", period: "/mois", desc: "Pour les indépendants", features: ["Clients illimités", "Factures illimitées", "Relances auto", "Comptabilité avancée", "Export FEC/Cegid", "Support prioritaire"], cta: "Passer au Pro", active: true },
        { name: "Équipe", price: "79 €", period: "/mois", desc: "Pour les équipes", features: ["Tout Pro inclus", "5 utilisateurs", "RH & Paie", "Veille légale avancée", "API & Intégrations", "Gestionnaire dédié"], cta: "Contacter", active: false },
      ].map((p, i) => (
        <div key={i} className={`rounded-2xl p-6 ${p.active ? "bg-gray-900 text-white" : "bg-white"}`}>
          <div className="mb-4">
            <div className={`text-xs font-semibold uppercase tracking-wider mb-2 ${p.active ? "text-gray-400" : "text-gray-500"}`}>{p.name}</div>
            <div className={`text-3xl font-bold ${p.active ? "text-white" : "text-gray-900"}`}>
              {p.price} <span className={`text-base font-normal ${p.active ? "text-gray-400" : "text-gray-400"}`}>{p.period}</span>
            </div>
            <div className={`text-sm mt-1 ${p.active ? "text-gray-400" : "text-gray-500"}`}>{p.desc}</div>
          </div>
          <div className="space-y-2 mb-6">
            {p.features.map((f, j) => (
              <div key={j} className={`flex items-center gap-2 text-sm ${p.active ? "text-gray-300" : "text-gray-600"}`}>
                <Icon name="check" size={13} className={p.active ? "text-green-400" : "text-green-500"} /> {f}
              </div>
            ))}
          </div>
          <button className={`w-full py-2.5 rounded-xl text-sm font-semibold transition-colors ${p.active ? "bg-white text-gray-900 hover:bg-gray-100" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}>
            {p.cta}
          </button>
        </div>
      ))}
    </div>
  </div>
);

// ─── PAGE: MON PROFIL ─────────────────────────────────────────────────────────

const MonProfil = () => (
  <div>
    <div className="mb-6">
      <h1 className="text-2xl font-bold text-gray-900">Mon profil</h1>
      <p className="text-sm text-gray-500 mt-1">Gérez vos informations personnelles et d'entreprise</p>
    </div>
    <div className="max-w-2xl space-y-4">
      <div className="bg-white rounded-2xl p-6">
        <h2 className="font-semibold text-gray-900 mb-4">Informations personnelles</h2>
        <div className="grid grid-cols-2 gap-4">
          {[["Prénom", "Jean"], ["Nom", "Dupont"], ["Email", "jean.dupont@acme.fr"], ["Téléphone", "06 12 34 56 78"]].map(([l, v]) => (
            <div key={l}>
              <label className="text-xs text-gray-500 mb-1 block">{l}</label>
              <input defaultValue={v} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-100" />
            </div>
          ))}
        </div>
      </div>
      <div className="bg-white rounded-2xl p-6">
        <h2 className="font-semibold text-gray-900 mb-4">Informations entreprise</h2>
        <div className="grid grid-cols-2 gap-4">
          {[["Raison sociale", "ACME Corp SAS"], ["SIRET", "987 654 321 00011"], ["Statut juridique", "SAS"], ["Régime TVA", "Régime réel simplifié"]].map(([l, v]) => (
            <div key={l}>
              <label className="text-xs text-gray-500 mb-1 block">{l}</label>
              <input defaultValue={v} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-100" />
            </div>
          ))}
        </div>
      </div>
      <button className="px-6 py-2.5 bg-gray-900 text-white rounded-xl text-sm font-medium hover:bg-gray-800">Sauvegarder</button>
    </div>
  </div>
);

// ─── SIDEBAR ──────────────────────────────────────────────────────────────────

const navItems = [
  { id: "dashboard", label: "Tableau de bord", icon: "grid" },
  { id: "clients", label: "Mes clients", icon: "users" },
  { id: "factures", label: "Factures & Devis", icon: "file" },
  { id: "compta", label: "Compta simplifiée", icon: "book" },
  { id: "rh", label: "Ressources humaines", icon: "human" },
  { id: "alertes", label: "Alertes", icon: "bell" },
  { id: "veille", label: "Veille légale", icon: "shield" },
  { id: "export", label: "Export comptable", icon: "download" },
  { id: "offres", label: "Offres & Tarifs", icon: "credit" },
  { id: "profil", label: "Mon profil", icon: "user" },
];

// ─── APP ──────────────────────────────────────────────────────────────────────

export default function ProPulse() {
  const [page, setPage] = useState("dashboard");
  const [collapsed, setCollapsed] = useState(false);

  const pages = {
    dashboard: <TableauDeBord />,
    clients: <MesClients />,
    factures: <FacturesDevis />,
    compta: <CompteSimplifiee />,
    rh: <RessourcesHumaines />,
    alertes: <Alertes />,
    veille: <VeilleLegale />,
    export: <ExportComptable />,
    offres: <OffresTarifs />,
    profil: <MonProfil />,
  };

  return (
    <div className="flex h-screen bg-gray-50 font-sans overflow-hidden">
      {/* Sidebar */}
      <div className={`flex flex-col bg-gray-900 text-white transition-all duration-300 flex-shrink-0 relative ${collapsed ? "w-16" : "w-64"}`}>
        {/* Logo */}
        <div className={`flex items-center gap-3 p-5 mb-2 ${collapsed ? "justify-center" : ""}`}>
          <div className="w-9 h-9 bg-red-500 rounded-xl flex items-center justify-center flex-shrink-0">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
          </div>
          {!collapsed && (
            <div>
              <div className="font-bold text-sm leading-tight">Pro'Pulse</div>
              <div className="text-xs text-gray-400">Croissance assurée</div>
            </div>
          )}
        </div>

        {/* Collapse button */}
        <button onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-6 w-6 h-6 bg-gray-700 rounded-full flex items-center justify-center shadow-lg hover:bg-gray-600 transition-colors z-10">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
            {collapsed ? <polyline points="9 18 15 12 9 6"/> : <polyline points="15 18 9 12 15 6"/>}
          </svg>
        </button>

        {/* Nav */}
        <nav className="flex-1 px-3 overflow-y-auto">
          {navItems.map(item => (
            <button key={item.id} onClick={() => setPage(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl mb-0.5 text-left transition-colors text-sm ${page === item.id ? "bg-red-600 text-white" : "text-gray-400 hover:bg-gray-800 hover:text-white"} ${collapsed ? "justify-center" : ""}`}
              title={collapsed ? item.label : ""}>
              <Icon name={item.icon} size={16} className="flex-shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </button>
          ))}
        </nav>

        {/* Logout */}
        {!collapsed && (
          <div className="px-3 pb-5">
            <button className="w-full flex items-center gap-3 px-3 py-2.5 text-gray-400 hover:text-white text-sm">
              <Icon name="logout" size={16} /> Déconnexion
            </button>
          </div>
        )}
      </div>

      {/* Main */}
      <main className="flex-1 overflow-y-auto p-6">
        {pages[page]}
      </main>
    </div>
  );
}
