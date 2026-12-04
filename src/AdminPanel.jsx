import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Link2,
  MessageCircle,
  Plus,
  RotateCcw,
  Search,
  Send,
  Trash2,
  UsersRound,
  XCircle,
} from "lucide-react";
import { invitation } from "./invitation.js";
import { SAMPLE_ALBUM_POSTS } from "./AlbumSection.jsx";
import { downloadAlbumZip } from "./zipDownload.js";

const STORAGE_KEY = "boda-alejandro-valeria-invitados-v2";
const couple = (invitation.displayNames || invitation.names).join(" & ");

const DEMO_GUESTS = [
  {
    id: "demo-1",
    name: "Familia Mendoza Castillo",
    places: 4,
    phone: "5512340001",
    status: "confirmed",
    notes: "¡Ahí estaremos con toda la alegría!",
    createdAt: "01 jun",
  },
  {
    id: "demo-2",
    name: "Familia Navarro Morales",
    places: 4,
    phone: "5512340002",
    status: "confirmed",
    notes: "Muchas bendiciones para los dos.",
    createdAt: "01 jun",
  },
  {
    id: "demo-3",
    name: "Carlos y Sofía Ramírez",
    places: 2,
    phone: "5512340003",
    status: "confirmed",
    notes: "Nos encanta celebrar con ustedes.",
    createdAt: "02 jun",
  },
  {
    id: "demo-4",
    name: "Eduardo y Mariana Salazar",
    places: 2,
    phone: "5512340007",
    status: "confirmed",
    notes: "Un honor acompañarlos como padrinos.",
    createdAt: "02 jun",
  },
  {
    id: "demo-5",
    name: "Familia Herrera Soto",
    places: 5,
    phone: "5512340008",
    status: "confirmed",
    notes: "¡Ya listos para el gran día!",
    createdAt: "03 jun",
  },
  {
    id: "demo-6",
    name: "Diego y Daniela Torres",
    places: 2,
    phone: "5512340009",
    status: "confirmed",
    notes: "Felicidades pareja hermosa.",
    createdAt: "03 jun",
  },
  {
    id: "demo-7",
    name: "Familia Ríos Domínguez",
    places: 3,
    phone: "5512340010",
    status: "confirmed",
    notes: "Con mucho gusto confirmamos.",
    createdAt: "04 jun",
  },
  {
    id: "demo-8",
    name: "Familia López Herrera",
    places: 4,
    phone: "5512340004",
    status: "pending",
    notes: "",
    createdAt: "04 jun",
  },
  {
    id: "demo-9",
    name: "Andrea Vega y acompañante",
    places: 2,
    phone: "5512340005",
    status: "pending",
    notes: "",
    createdAt: "05 jun",
  },
  {
    id: "demo-10",
    name: "Familia Castro Aguilar",
    places: 3,
    phone: "5512340011",
    status: "pending",
    notes: "",
    createdAt: "05 jun",
  },
  {
    id: "demo-11",
    name: "Lic. Javier Ortiz",
    places: 1,
    phone: "5512340006",
    status: "declined",
    notes: "Viaje de trabajo, les mando un fuerte abrazo.",
    createdAt: "06 jun",
  },
  {
    id: "demo-12",
    name: "Familia Guzmán Paredes",
    places: 2,
    phone: "5512340012",
    status: "declined",
    notes: "No podremos viajar, pero les deseamos lo mejor.",
    createdAt: "06 jun",
  },
];

const STATUS_META = {
  confirmed: { label: "Confirmado", icon: CheckCircle2 },
  pending: { label: "Pendiente", icon: Clock },
  declined: { label: "No asiste", icon: XCircle },
};

function formatGuestPhone(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.length === 10) return `52${digits}`;
  return digits;
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildInvitationLink(guestName, places) {
  const url = new URL(window.location.href);
  url.hash = "";
  url.search = "";
  const trimmed = guestName.trim();
  if (trimmed) {
    url.searchParams.set("invitado", trimmed);
    url.searchParams.set("lugares", String(places));
  }
  return url.toString();
}

function buildDefaultInviteMessage(guestName, places, link) {
  const displayGuest = guestName.trim() || "Familia / Invitado";
  const placesLabel =
    places === 1
      ? "Reservamos *1 lugar* especial para ti."
      : `Reservamos *${places} lugares* especiales para ustedes.`;

  return [
    "💍 *¡Te invitamos a nuestra boda!*",
    "",
    `Hola *${displayGuest}*, con mucha alegría te invitamos a celebrar nuestra boda el *${invitation.dateLabel.toLowerCase()}*. 🥂✨`,
    "",
    placesLabel,
    "",
    "Aquí puedes abrir tu invitación digital y confirmar tu asistencia:",
    link,
    "",
    "Con mucho cariño,",
    `*${couple}* 🤍`,
  ].join("\n");
}

function loadSavedGuests() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEMO_GUESTS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEMO_GUESTS;
    return parsed.map((item) => ({
      status: "pending",
      notes: "",
      ...item,
    }));
  } catch {
    return DEMO_GUESTS;
  }
}

export function AdminPanel({ onBack }) {
  const [guestName, setGuestName] = useState("Familia López");
  const [places, setPlaces] = useState(2);
  const [guestPhone, setGuestPhone] = useState("");
  const [customMessage, setCustomMessage] = useState("");
  const [copiedType, setCopiedType] = useState("");
  const [savedGuests, setSavedGuests] = useState(loadSavedGuests);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [syncMode, setSyncMode] = useState("checking"); // "cloud" | "local" | "checking"
  const [albumPosts, setAlbumPosts] = useState(SAMPLE_ALBUM_POSTS);

  useEffect(() => {
    let active = true;
    fetch("/api/guests")
      .then(async (res) => {
        if (!res.ok) throw new Error("unavailable");
        return res.json();
      })
      .then((data) => {
        if (!active) return;
        setSyncMode("cloud");
        if (Array.isArray(data?.guests) && data.guests.length > 0) {
          setSavedGuests(data.guests);
        }
      })
      .catch(() => {
        if (active) setSyncMode("local");
      });

    fetch("/api/album")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.posts) && data.posts.length > 0) {
          setAlbumPosts([...data.posts, ...SAMPLE_ALBUM_POSTS]);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedGuests));
    } catch {
      // Ignore storage quota errors in private browsing.
    }
  }, [savedGuests]);

  const metrics = useMemo(() => {
    const totalFamilies = savedGuests.length;
    const totalPlaces = savedGuests.reduce(
      (sum, item) => sum + (Number(item.places) || 0),
      0,
    );
    const confirmedList = savedGuests.filter((g) => g.status === "confirmed");
    const pendingList = savedGuests.filter((g) => g.status === "pending");
    const declinedList = savedGuests.filter((g) => g.status === "declined");

    const confirmedPlaces = confirmedList.reduce(
      (sum, item) => sum + (Number(item.places) || 0),
      0,
    );
    const pendingPlaces = pendingList.reduce(
      (sum, item) => sum + (Number(item.places) || 0),
      0,
    );
    const declinedPlaces = declinedList.reduce(
      (sum, item) => sum + (Number(item.places) || 0),
      0,
    );
    const confirmationRate = totalPlaces
      ? Math.round((confirmedPlaces / totalPlaces) * 100)
      : 0;

    return {
      totalFamilies,
      totalPlaces,
      confirmedFamilies: confirmedList.length,
      confirmedPlaces,
      pendingFamilies: pendingList.length,
      pendingPlaces,
      declinedFamilies: declinedList.length,
      declinedPlaces,
      confirmationRate,
    };
  }, [savedGuests]);

  const filteredGuests = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return savedGuests.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (!query) return true;
      return (
        item.name.toLowerCase().includes(query) ||
        String(item.phone || "").includes(query) ||
        String(item.notes || "")
          .toLowerCase()
          .includes(query)
      );
    });
  }, [savedGuests, statusFilter, searchQuery]);

  const inviteLink = useMemo(
    () => buildInvitationLink(guestName, places),
    [guestName, places],
  );

  const defaultMessage = useMemo(
    () => buildDefaultInviteMessage(guestName, places, inviteLink),
    [guestName, places, inviteLink],
  );

  const finalMessage = customMessage.trim() ? customMessage : defaultMessage;
  const formattedPhone = formatGuestPhone(guestPhone);
  const whatsappUrl = formattedPhone
    ? `https://wa.me/${formattedPhone}?text=${encodeURIComponent(finalMessage)}`
    : `https://wa.me/?text=${encodeURIComponent(finalMessage)}`;

  const copyText = async (text, type) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      window.setTimeout(() => setCopiedType(""), 2200);
    } catch {
      setCopiedType("");
    }
  };

  const saveCurrentGuest = () => {
    const trimmed = guestName.trim();
    if (!trimmed) return;
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: trimmed,
      places,
      phone: guestPhone.trim(),
      status: "pending",
      notes: "",
      createdAt: new Date().toLocaleDateString("es-MX", {
        day: "2-digit",
        month: "short",
      }),
    };
    setSavedGuests((current) => [entry, ...current]);
    if (syncMode === "cloud") {
      fetch("/api/guests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(entry),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (Array.isArray(data?.guests)) setSavedGuests(data.guests);
        })
        .catch(() => {});
    }
  };

  const updateGuestStatus = (id, nextStatus) => {
    setSavedGuests((current) =>
      current.map((item) =>
        item.id === id ? { ...item, status: nextStatus } : item,
      ),
    );
    if (syncMode === "cloud") {
      fetch("/api/guests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: nextStatus }),
      }).catch(() => {});
    }
  };

  const removeGuest = (id) => {
    setSavedGuests((current) => current.filter((item) => item.id !== id));
    if (syncMode === "cloud") {
      fetch(`/api/guests?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      }).catch(() => {});
    }
  };

  const handleSendWhatsApp = () => {
    const trimmed = guestName.trim();
    if (
      trimmed &&
      !savedGuests.some(
        (item) => item.name.toLowerCase() === trimmed.toLowerCase(),
      )
    ) {
      saveCurrentGuest();
    }
  };

  const exportExcel = () => {
    const rows = savedGuests
      .map((item, index) => {
        const statusLabel =
          STATUS_META[item.status]?.label || STATUS_META.pending.label;
        return `<tr>
          <td>${index + 1}</td>
          <td>${escapeHtml(item.name)}</td>
          <td style="text-align:center;">${Number(item.places) || 0}</td>
          <td>${escapeHtml(statusLabel)}</td>
          <td>${escapeHtml(item.phone || "-")}</td>
          <td>${escapeHtml(item.notes || "")}</td>
          <td>${escapeHtml(item.createdAt || "")}</td>
        </tr>`;
      })
      .join("");

    const workbookHtml = `\uFEFF<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="UTF-8" />
        <style>
          table { border-collapse: collapse; font-family: Arial, sans-serif; font-size: 12px; }
          th { background: #28382B; color: #F2ECE0; padding: 8px 10px; border: 1px solid #C9A134; text-align: left; }
          td { padding: 7px 10px; border: 1px solid #D9CEB8; }
          .title { font-size: 16px; font-weight: bold; color: #B24A2D; border: 0; padding: 8px 0; }
          .summary { background: #F2ECE0; font-weight: bold; }
        </style>
      </head>
      <body>
        <table>
          <tr><td colspan="7" class="title">Lista de invitados — Boda de ${escapeHtml(couple)} (${escapeHtml(invitation.dateLabel)})</td></tr>
          <tr>
            <th>#</th>
            <th>Nombre / Familia</th>
            <th>Lugares</th>
            <th>Estado</th>
            <th>WhatsApp</th>
            <th>Notas / Deseos</th>
            <th>Fecha</th>
          </tr>
          ${rows}
          <tr class="summary">
            <td colspan="2">Total (${metrics.totalFamilies} familias)</td>
            <td style="text-align:center;">${metrics.totalPlaces}</td>
            <td colspan="4">Confirmados: ${metrics.confirmedPlaces} · Pendientes: ${metrics.pendingPlaces} · No asisten: ${metrics.declinedPlaces}</td>
          </tr>
        </table>
      </body>
    </html>`;

    const blob = new Blob([workbookHtml], {
      type: "application/vnd.ms-excel;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `lista-invitados-${couple.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.xls`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const exportPdf = () => {
    const printWin = window.open("", "_blank", "width=900,height=720");
    if (!printWin) return;

    const rows = savedGuests
      .map((item, index) => {
        const statusLabel =
          STATUS_META[item.status]?.label || STATUS_META.pending.label;
        const badgeColor =
          item.status === "confirmed"
            ? "#2d6a3e"
            : item.status === "declined"
              ? "#9e3c27"
              : "#8c6b1f";
        return `<tr>
          <td>${index + 1}</td>
          <td><strong>${escapeHtml(item.name)}</strong></td>
          <td style="text-align:center;">${Number(item.places) || 0}</td>
          <td><span style="color:${badgeColor};font-weight:600;">${escapeHtml(statusLabel)}</span></td>
          <td>${escapeHtml(item.phone || "—")}</td>
          <td>${escapeHtml(item.notes || "—")}</td>
        </tr>`;
      })
      .join("");

    printWin.document.write(`<!doctype html>
      <html lang="es">
      <head>
        <meta charset="UTF-8" />
        <title>Lista de invitados · ${escapeHtml(couple)}</title>
        <style>
          body { font-family: Georgia, serif; color: #28382B; background: #fff; margin: 32px; }
          .head { text-align: center; border-bottom: 2px solid #C9A134; padding-bottom: 16px; margin-bottom: 22px; }
          .kicker { font-family: Arial, sans-serif; font-size: 10px; letter-spacing: 0.22em; color: #B24A2D; margin: 0 0 6px; }
          h1 { margin: 0; font-size: 30px; color: #28382B; }
          .date { font-family: Arial, sans-serif; font-size: 12px; color: #6d6153; margin-top: 6px; }
          .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 22px; }
          .kpi { border: 1px solid #d4c4ad; background: #FAF6EC; padding: 12px; text-align: center; }
          .kpi strong { display: block; font-size: 22px; color: #B24A2D; }
          .kpi span { font-family: Arial, sans-serif; font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase; color: #6d6153; }
          table { width: 100%; border-collapse: collapse; font-family: Arial, sans-serif; font-size: 12px; }
          th { background: #28382B; color: #F2ECE0; padding: 9px 10px; text-align: left; font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase; }
          td { padding: 8px 10px; border-bottom: 1px solid #e4d8c3; vertical-align: top; }
          tr:nth-child(even) td { background: #FDFBF6; }
          .foot { margin-top: 20px; font-family: Arial, sans-serif; font-size: 11px; color: #7c6f60; text-align: right; }
          @media print { body { margin: 14mm; } }
        </style>
      </head>
      <body>
        <div class="head">
          <p class="kicker">LISTA OFICIAL DE INVITADOS</p>
          <h1>${escapeHtml(couple)}</h1>
          <div class="date">${escapeHtml(invitation.dateLabel)}</div>
        </div>
        <div class="kpis">
          <div class="kpi"><strong>${metrics.totalFamilies}</strong><span>Familias</span></div>
          <div class="kpi"><strong>${metrics.totalPlaces}</strong><span>Lugares totales</span></div>
          <div class="kpi"><strong>${metrics.confirmedPlaces}</strong><span>Confirmados (${metrics.confirmationRate}%)</span></div>
          <div class="kpi"><strong>${metrics.pendingPlaces}</strong><span>Pendientes</span></div>
        </div>
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Nombre / Familia</th>
              <th style="text-align:center;">Lugares</th>
              <th>Estado</th>
              <th>Teléfono</th>
              <th>Notas / Deseos</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
        <div class="foot">Generado el ${new Date().toLocaleDateString("es-MX", { day: "2-digit", month: "long", year: "numeric" })}</div>
      </body>
      </html>`);
    printWin.document.close();
    printWin.focus();
    window.setTimeout(() => {
      printWin.print();
    }, 300);
  };

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <button type="button" className="admin-back" onClick={onBack}>
          <ArrowLeft size={15} aria-hidden="true" /> Ver invitación
        </button>
        <p className="eyebrow">PANEL DE ADMINISTRACIÓN</p>
        <h1>{couple}</h1>
        <p className="admin-subtitle">
          Control de invitados, métricas en tiempo real, envío personalizado por
          WhatsApp y exportación a Excel y PDF.
        </p>
      </header>

      {/* Metrics Dashboard */}
      <section className="admin-card" aria-labelledby="admin-metrics-title">
        <div className="admin-list-head">
          <div>
            <h2 id="admin-metrics-title">Métricas de la boda</h2>
            <p className="admin-help">
              Resumen de invitaciones enviadas y lugares confirmados.
            </p>
          </div>
          <span className="admin-rate-pill">{metrics.confirmationRate}% conf.</span>
        </div>

        <div className="admin-metrics-grid">
          <div className="admin-metric-box">
            <strong>{metrics.totalFamilies}</strong>
            <span>Familias</span>
          </div>
          <div className="admin-metric-box">
            <strong>{metrics.totalPlaces}</strong>
            <span>Lugares totales</span>
          </div>
          <div className="admin-metric-box admin-metric-box--confirmed">
            <strong>{metrics.confirmedPlaces}</strong>
            <span>Confirmados ({metrics.confirmedFamilies})</span>
          </div>
          <div className="admin-metric-box admin-metric-box--pending">
            <strong>{metrics.pendingPlaces}</strong>
            <span>Pendientes ({metrics.pendingFamilies})</span>
          </div>
        </div>

        <div className="admin-progress-wrap" aria-label="Avance de confirmación">
          <div className="admin-progress-bar">
            <span style={{ width: `${metrics.confirmationRate}%` }} />
          </div>
          <div className="admin-progress-meta">
            <span>{metrics.confirmedPlaces} confirmados</span>
            <span>{metrics.declinedPlaces} no asisten</span>
          </div>
        </div>

        {/* Visual Donut & Bar Chart */}
        {(() => {
          const total = Math.max(1, metrics.totalPlaces);
          const r = 46;
          const C = 2 * Math.PI * r;
          const confLen = (metrics.confirmedPlaces / total) * C;
          const pendLen = (metrics.pendingPlaces / total) * C;
          const declLen = (metrics.declinedPlaces / total) * C;
          const albumPhotos = albumPosts.filter(
            (p) => p.mediaType !== "video",
          ).length;
          const albumVideos = albumPosts.filter(
            (p) => p.mediaType === "video",
          ).length;
          const albumLikes = albumPosts.reduce(
            (s, p) => s + (Number(p.likes) || 0),
            0,
          );
          return (
            <div className="admin-chart-panel">
              <div className="admin-donut-wrap">
                <svg
                  className="admin-donut"
                  viewBox="0 0 120 120"
                  role="img"
                  aria-label={`Confirmados ${metrics.confirmationRate}%`}
                >
                  <circle
                    cx="60"
                    cy="60"
                    r={r}
                    fill="none"
                    stroke="#eae2d0"
                    strokeWidth="14"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r={r}
                    fill="none"
                    stroke="#2d6a3e"
                    strokeWidth="14"
                    strokeDasharray={`${confLen} ${C}`}
                    strokeDashoffset="0"
                    transform="rotate(-90 60 60)"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r={r}
                    fill="none"
                    stroke="#c9a134"
                    strokeWidth="14"
                    strokeDasharray={`${pendLen} ${C}`}
                    strokeDashoffset={-confLen}
                    transform="rotate(-90 60 60)"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r={r}
                    fill="none"
                    stroke="#b24a2d"
                    strokeWidth="14"
                    strokeDasharray={`${declLen} ${C}`}
                    strokeDashoffset={-(confLen + pendLen)}
                    transform="rotate(-90 60 60)"
                  />
                </svg>
                <div className="admin-donut-center">
                  <strong>{metrics.confirmationRate}%</strong>
                  <span>confirmado</span>
                </div>
              </div>

              <div className="admin-chart-legend">
                <div className="admin-legend-row">
                  <span className="admin-dot admin-dot--confirmed" />
                  <span>Confirmados</span>
                  <strong>{metrics.confirmedPlaces} lug.</strong>
                </div>
                <div className="admin-legend-row">
                  <span className="admin-dot admin-dot--pending" />
                  <span>Pendientes</span>
                  <strong>{metrics.pendingPlaces} lug.</strong>
                </div>
                <div className="admin-legend-row">
                  <span className="admin-dot admin-dot--declined" />
                  <span>No asisten</span>
                  <strong>{metrics.declinedPlaces} lug.</strong>
                </div>
                <div className="admin-album-mini">
                  <span>
                    📸 Álbum: <strong>{albumPhotos}</strong> fotos ·{" "}
                    <strong>{albumVideos}</strong> video(s) ·{" "}
                    <strong>{albumLikes}</strong> ❤️
                  </span>
                </div>
              </div>
            </div>
          );
        })()}

        <div className="admin-export-row">
          <button
            type="button"
            className="admin-btn admin-btn--excel"
            onClick={exportExcel}
            disabled={savedGuests.length === 0}
          >
            <FileSpreadsheet size={15} aria-hidden="true" /> DESCARGAR EXCEL
          </button>
          <button
            type="button"
            className="admin-btn admin-btn--pdf"
            onClick={exportPdf}
            disabled={savedGuests.length === 0}
          >
            <FileText size={15} aria-hidden="true" /> DESCARGAR PDF
          </button>
          <button
            type="button"
            className="admin-btn admin-btn--secondary"
            onClick={() =>
              downloadAlbumZip(
                albumPosts,
                `album-boda-${couple.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.zip`,
              )
            }
            disabled={albumPosts.length === 0}
          >
            <Download size={15} aria-hidden="true" /> DESCARGAR ÁLBUM (.ZIP)
          </button>
          <a
            className="admin-btn admin-btn--ghost"
            href={`${window.location.origin}${window.location.pathname}?album=1`}
            target="_blank"
            rel="noreferrer"
          >
            <ExternalLink size={14} aria-hidden="true" /> ABRIR ÁLBUM DIGITAL
          </a>
        </div>
      </section>

      {/* Create & Send Personalized Invitation */}
      <section className="admin-card" aria-labelledby="admin-form-title">
        <h2 id="admin-form-title">Enviar invitación personalizada</h2>

        <div className="admin-field">
          <label htmlFor="admin-guest-name">Nombre o familia</label>
          <input
            id="admin-guest-name"
            type="text"
            value={guestName}
            onChange={(event) => {
              setGuestName(event.target.value);
              if (customMessage) setCustomMessage("");
            }}
            placeholder="Ej. Familia Rodríguez o Juan y María"
          />
        </div>

        <div className="admin-row">
          <div className="admin-field">
            <label htmlFor="admin-places">Lugares reservados</label>
            <select
              id="admin-places"
              value={places}
              onChange={(event) => {
                setPlaces(Number(event.target.value));
                if (customMessage) setCustomMessage("");
              }}
            >
              {Array.from({ length: 15 }, (_, index) => (
                <option key={index + 1} value={index + 1}>
                  {index + 1} {index === 0 ? "lugar" : "lugares"}
                </option>
              ))}
            </select>
          </div>

          <div className="admin-field">
            <label htmlFor="admin-phone">WhatsApp (opcional)</label>
            <input
              id="admin-phone"
              type="tel"
              inputMode="numeric"
              value={guestPhone}
              onChange={(event) => setGuestPhone(event.target.value)}
              placeholder="Ej. 5512345678"
            />
          </div>
        </div>

        <div className="admin-field">
          <div className="admin-label-row">
            <label htmlFor="admin-message">Mensaje de WhatsApp</label>
            {customMessage && (
              <button
                type="button"
                className="admin-reset-btn"
                onClick={() => setCustomMessage("")}
              >
                <RotateCcw size={12} aria-hidden="true" /> Restaurar texto
              </button>
            )}
          </div>
          <textarea
            id="admin-message"
            rows={7}
            value={finalMessage}
            onChange={(event) => setCustomMessage(event.target.value)}
          />
        </div>

        <div className="admin-link-box">
          <span className="admin-link-label">
            <Link2 size={13} aria-hidden="true" /> Enlace personalizado
          </span>
          <code>{inviteLink}</code>
        </div>

        <div className="admin-actions">
          <a
            className="admin-btn admin-btn--primary"
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            onClick={handleSendWhatsApp}
          >
            <Send size={15} aria-hidden="true" /> ENVIAR POR WHATSAPP
          </a>
          <button
            type="button"
            className="admin-btn admin-btn--secondary"
            onClick={() => copyText(finalMessage, "message")}
          >
            {copiedType === "message" ? (
              <>
                <Check size={15} aria-hidden="true" /> MENSAJE COPIADO
              </>
            ) : (
              <>
                <Copy size={15} aria-hidden="true" /> COPIAR MENSAJE
              </>
            )}
          </button>
          <button
            type="button"
            className="admin-btn admin-btn--ghost"
            onClick={() => copyText(inviteLink, "link")}
          >
            {copiedType === "link" ? (
              <>
                <Check size={14} aria-hidden="true" /> ENLACE COPIADO
              </>
            ) : (
              <>
                <Link2 size={14} aria-hidden="true" /> COPIAR ENLACE
              </>
            )}
          </button>
          <a
            className="admin-btn admin-btn--ghost"
            href={inviteLink}
            target="_blank"
            rel="noreferrer"
          >
            <ExternalLink size={14} aria-hidden="true" /> VER EJEMPLO
          </a>
        </div>
      </section>

      {/* Full Guest List with Search, Status Filter & Quick Status Toggle */}
      <section className="admin-card" aria-labelledby="admin-list-title">
        <div className="admin-list-head">
          <div>
            <h2 id="admin-list-title">Lista de invitados</h2>
            <p className="admin-help">
              Cambia el estado de cada familia y descarga Excel o PDF en
              cualquier momento.
            </p>
          </div>
          <button
            type="button"
            className="admin-add-btn"
            onClick={saveCurrentGuest}
          >
            <Plus size={14} aria-hidden="true" /> Agregar
          </button>
        </div>

        <div className="admin-search-box">
          <Search size={14} aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Buscar invitado o familia…"
            aria-label="Buscar invitado o familia"
          />
        </div>

        <div className="admin-filter-tabs" role="tablist">
          {[
            ["all", `Todos (${metrics.totalFamilies})`],
            ["confirmed", `Confirmados (${metrics.confirmedFamilies})`],
            ["pending", `Pendientes (${metrics.pendingFamilies})`],
            ["declined", `No asisten (${metrics.declinedFamilies})`],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={statusFilter === key}
              className={`admin-filter-tab ${statusFilter === key ? "is-active" : ""}`}
              onClick={() => setStatusFilter(key)}
            >
              {label}
            </button>
          ))}
        </div>

        {filteredGuests.length === 0 ? (
          <p className="admin-empty">
            No hay invitados en esta vista. Agrega una familia arriba o cambia
            el filtro.
          </p>
        ) : (
          <ul className="admin-guest-list">
            {filteredGuests.map((item) => {
              const itemLink = buildInvitationLink(item.name, item.places);
              const itemMsg = buildDefaultInviteMessage(
                item.name,
                item.places,
                itemLink,
              );
              const itemPhone = formatGuestPhone(item.phone || "");
              const itemWa = itemPhone
                ? `https://wa.me/${itemPhone}?text=${encodeURIComponent(itemMsg)}`
                : `https://wa.me/?text=${encodeURIComponent(itemMsg)}`;
              return (
                <li key={item.id} className="admin-guest-item">
                  <div className="admin-guest-info">
                    <strong>{item.name}</strong>
                    <span>
                      <UsersRound size={12} aria-hidden="true" /> {item.places}{" "}
                      {item.places === 1 ? "lugar" : "lugares"}
                      {item.phone ? ` · ${item.phone}` : ""}
                    </span>
                    {item.notes && (
                      <em className="admin-guest-note">“{item.notes}”</em>
                    )}
                    <select
                      className={`admin-status-select admin-status-select--${item.status}`}
                      value={item.status}
                      onChange={(event) =>
                        updateGuestStatus(item.id, event.target.value)
                      }
                      aria-label={`Estado de ${item.name}`}
                    >
                      <option value="confirmed">✓ Confirmado</option>
                      <option value="pending">◷ Pendiente</option>
                      <option value="declined">✕ No asiste</option>
                    </select>
                  </div>
                  <div className="admin-guest-actions">
                    <a
                      href={itemWa}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Enviar invitación a ${item.name} por WhatsApp`}
                      title="Enviar por WhatsApp"
                    >
                      <MessageCircle size={15} aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() => copyText(itemLink, `guest-${item.id}`)}
                      aria-label={`Copiar enlace de ${item.name}`}
                      title="Copiar enlace"
                    >
                      {copiedType === `guest-${item.id}` ? (
                        <Check size={15} aria-hidden="true" />
                      ) : (
                        <Copy size={15} aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      className="admin-delete-btn"
                      onClick={() => removeGuest(item.id)}
                      aria-label={`Eliminar a ${item.name}`}
                      title="Eliminar"
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
