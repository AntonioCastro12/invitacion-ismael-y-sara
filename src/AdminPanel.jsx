import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Link2,
  MessageCircle,
  Plus,
  RotateCcw,
  Send,
  Trash2,
  UsersRound,
} from "lucide-react";
import { invitation } from "./invitation.js";

const STORAGE_KEY = "boda-sara-ismael-invitados-v1";

const couple = (invitation.displayNames || invitation.names).join(" & ");

function formatGuestPhone(raw) {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.length === 10) return `52${digits}`;
  return digits;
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
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function AdminPanel({ onBack }) {
  const [guestName, setGuestName] = useState("Familia López");
  const [places, setPlaces] = useState(2);
  const [guestPhone, setGuestPhone] = useState("");
  const [customMessage, setCustomMessage] = useState("");
  const [copiedType, setCopiedType] = useState("");
  const [savedGuests, setSavedGuests] = useState(loadSavedGuests);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedGuests));
    } catch {
      // Ignore storage quota errors in private browsing.
    }
  }, [savedGuests]);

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
      createdAt: new Date().toLocaleDateString("es-MX", {
        day: "2-digit",
        month: "short",
      }),
    };
    setSavedGuests((current) => [entry, ...current]);
  };

  const removeGuest = (id) => {
    setSavedGuests((current) => current.filter((item) => item.id !== id));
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

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <button type="button" className="admin-back" onClick={onBack}>
          <ArrowLeft size={15} aria-hidden="true" /> Ver invitación
        </button>
        <p className="eyebrow">PANEL DE NOVIOS</p>
        <h1>Enviar invitaciones</h1>
        <p className="admin-subtitle">
          Crea el enlace personalizado por nombre o familia y envíalo directo
          por WhatsApp con su mensaje de invitación.
        </p>
      </header>

      <section className="admin-card" aria-labelledby="admin-form-title">
        <h2 id="admin-form-title">Datos del invitado o familia</h2>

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
              placeholder="Ej. 4621234567"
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
            rows={8}
            value={finalMessage}
            onChange={(event) => setCustomMessage(event.target.value)}
          />
          <small className="admin-help">
            Si dejas el teléfono vacío, WhatsApp te permitirá elegir el contacto
            o grupo al enviarlo.
          </small>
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

      <section className="admin-card" aria-labelledby="admin-list-title">
        <div className="admin-list-head">
          <div>
            <h2 id="admin-list-title">Invitados guardados</h2>
            <p className="admin-help">
              Se guardan en este dispositivo para reenviar o copiar rápido.
            </p>
          </div>
          <button
            type="button"
            className="admin-add-btn"
            onClick={saveCurrentGuest}
          >
            <Plus size={14} aria-hidden="true" /> Guardar
          </button>
        </div>

        {savedGuests.length === 0 ? (
          <p className="admin-empty">
            Aún no has guardado invitados. Al pulsar «Enviar por WhatsApp» o
            «Guardar» aparecerán aquí.
          </p>
        ) : (
          <ul className="admin-guest-list">
            {savedGuests.map((item) => {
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
