import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CakeSlice,
  Check,
  Church,
  Guitar,
  Gift,
  Heart,
  MapPin,
  Music2,
  Pause,
  Play,
  Sparkles,
  Utensils,
  UsersRound,
  Moon,
} from "lucide-react";
import { invitation } from "./invitation.js";
import { AdminPanel } from "./AdminPanel.jsx";
import { AlbumSection } from "./AlbumSection.jsx";
import "./style.css";

const couple = (invitation.displayNames || invitation.names).join(" & ");
const eventTitle = `Boda de ${couple}`;
const initialParts = (invitation.displayNames || invitation.names).map(
  (name) => name[0],
);
const initials = initialParts.join(" & ");
const fullNames = (invitation.displayNames || invitation.names).map(
  (name) =>
    invitation.names.find((fullName) => fullName.startsWith(name)) || name,
);

function Monogram({ className }) {
  return (
    <span className={className} aria-label={initials}>
      {initialParts[0]}
      <em className="monogram-amp">&amp;</em>
      {initialParts[1]}
    </span>
  );
}

function useCountdown(dateISO) {
  const [remaining, setRemaining] = useState(null);

  useEffect(() => {
    if (!dateISO) return undefined;
    const update = () => {
      const distance = new Date(dateISO).getTime() - Date.now();
      if (!Number.isFinite(distance) || distance <= 0) {
        setRemaining({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }
      setRemaining({
        days: Math.floor(distance / 86_400_000),
        hours: Math.floor((distance / 3_600_000) % 24),
        minutes: Math.floor((distance / 60_000) % 60),
        seconds: Math.floor((distance / 1_000) % 60),
      });
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [dateISO]);

  return remaining;
}

function useReveal(active) {
  useEffect(() => {
    if (!active) return undefined;
    const sections = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      sections.forEach((section) => section.classList.add("is-visible"));
      return undefined;
    }
    document.getElementById("cuenta")?.classList.add("is-visible");
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }),
      { threshold: 0.12 },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [active]);
}

function Envelope({ step, onOpen, onContinue, onEnter, onStartMusic }) {
  const [playing, setPlaying] = useState(false);
  const videoRef = useRef(null);
  const openedRef = useRef(false);

  if (step >= 3) return null;

  const finishOpening = () => {
    if (openedRef.current) return;
    openedRef.current = true;
    onOpen();
  };

  const handleDoveClick = () => {
    if (onStartMusic) onStartMusic();
    if (playing) {
      finishOpening();
      return;
    }
    setPlaying(true);
    const video = videoRef.current;
    if (!video) {
      finishOpening();
      return;
    }
    video.currentTime = 0;
    video.playbackRate = 1.15;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        window.setTimeout(finishOpening, 600);
      });
    }
  };

  return (
    <div
      className={`opening-sequence opening-sequence--${step}`}
      aria-hidden={step > 2}
    >
      <section
        className={`envelope-screen dove-opening ${playing ? "dove-opening--playing" : ""}`}
        aria-label="Portada de invitación"
        onClick={handleDoveClick}
      >
        <div className="dove-stage">
          <div className="dove-video-backdrop" aria-hidden="true">
            <video
              ref={videoRef}
              className="dove-video"
              src="/video/paloma-apertura.mp4"
              poster="/images/paloma-poster.jpg"
              muted
              playsInline
              preload="auto"
              onEnded={finishOpening}
            />
            <span className="dove-video-sheen" aria-hidden="true" />
          </div>

          <div className="dove-gold-sparkles" aria-hidden="true">
            {Array.from({ length: 14 }, (_, index) => (
              <span key={index} />
            ))}
          </div>

          <div className="dove-frame-border" aria-hidden="true" />

          <header className="dove-top-copy">
            <p className="dove-kicker">NUESTRA BODA</p>
            <h1 className="dove-couple-title">{couple}</h1>
          </header>

          <footer className="dove-bottom-copy">
            <button
              type="button"
              className="dove-hint-btn"
              onClick={(event) => {
                event.stopPropagation();
                handleDoveClick();
              }}
            >
              {playing ? "CONTINUAR →" : "TOCA LA PALOMA PARA ABRIR"}
            </button>
          </footer>
        </div>
      </section>
      <section
        className="welcome-screen welcome-letter"
        aria-label="Mensaje de bienvenida"
      >
        <div className="welcome-card">
          <span className="welcome-couple-title">{couple}</span>
          <h2>Tenemos algo especial que contarte…</h2>
          <span className="welcome-rule" />
          <button
            type="button"
            className="welcome-continue"
            onClick={onContinue}
          >
            TOCA PARA CONTINUAR <ArrowDown size={13} />
          </button>
          <span className="slide-indicator">
            ● <i>●</i> ●
          </span>
        </div>
        <span className="paper-fold paper-fold--left" />
        <span className="paper-fold paper-fold--right" />
      </section>
      <section
        className="welcome-screen welcome-date-screen"
        aria-label="Fecha de la boda"
        onClick={onEnter}
      >
        <div className="welcome-date-card">
          <span className="date-couple-title">{couple}</span>
          <p className="date-invitation">TE ESPERAMOS</p>
          <p className="welcome-date">
            {invitation.shortDate.split("·").map((part, idx, arr) => (
              <React.Fragment key={idx}>
                {part.trim()}
                {idx < arr.length - 1 && (
                  <>
                    {" "}
                    <i>·</i>{" "}
                  </>
                )}
              </React.Fragment>
            ))}
          </p>
          <button
            type="button"
            className="welcome-continue welcome-enter"
            onClick={(event) => {
              event.stopPropagation();
              onEnter();
            }}
          >
            ABRIR INVITACIÓN
          </button>
        </div>
      </section>
    </div>
  );
}

function MusicPlayer() {
  const audio = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);

  if (!invitation.musicUrl) return null;

  const toggleMusic = async () => {
    if (!audio.current) return;
    if (playing) {
      audio.current.pause();
      setPlaying(false);
      return;
    }
    try {
      await audio.current.play();
      setPlaying(true);
      setError(false);
    } catch {
      setError(true);
    }
  };

  return (
    <>
      <audio
        ref={audio}
        src={invitation.musicUrl}
        loop
        preload="none"
        onPause={() => setPlaying(false)}
      />
      <button
        className="music-button"
        onClick={toggleMusic}
        aria-label={playing ? "Pausar música" : "Reproducir música"}
      >
        {playing ? <Pause size={15} /> : <Music2 size={15} />}
        <span>{playing ? "PAUSAR" : "MÚSICA"}</span>
      </button>
      {error && (
        <span className="music-error" role="status">
          No se pudo reproducir el audio.
        </span>
      )}
    </>
  );
}

function WelcomePhoto() {
  return (
    <section className="welcome-photo" aria-labelledby="welcome-photo-title">
      <img
        className="welcome-photo-image"
        src={invitation.coverPhoto.src}
        alt={invitation.coverPhoto.alt}
        fetchPriority="high"
      />
      <div className="welcome-photo-shade" aria-hidden="true" />
      <div className="welcome-photo-copy">
        <div className="welcome-photo-card">
          <p className="welcome-photo-kicker">NOS CASAMOS</p>
          <h1 id="welcome-photo-title">{couple}</h1>
          <div className="welcome-photo-date">
            <span aria-hidden="true" />
            <time dateTime="2027-01-10">{invitation.dateLabel}</time>
            <span aria-hidden="true" />
          </div>
          <p className="welcome-photo-message">
            El mejor capítulo de nuestra historia está por comenzar y queremos
            compartirlo contigo.
          </p>
        </div>
        <a className="welcome-photo-cta" href="#cuenta">
          DESCUBRE NUESTRA HISTORIA <ArrowDown size={16} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

function Countdown() {
  const remaining = useCountdown(invitation.dateISO);
  const units = [
    ["days", "días"],
    ["hours", "horas"],
    ["minutes", "minutos"],
    ["seconds", "segundos"],
  ];
  return (
    <section id="cuenta" className="countdown section-pad reveal">
      <p className="eyebrow">EL GRAN DÍA SE ACERCA</p>
      <h2>{remaining ? "Solo faltan" : "Una fecha para recordar"}</h2>
      {remaining ? (
        <div className="count-grid" aria-label="Cuenta regresiva">
          {units.map(([key, label]) => (
            <div className="count-unit" key={key}>
              <strong>{String(remaining[key]).padStart(2, "0")}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="intro">
          Pronto compartiremos la fecha de nuestra celebración.
        </p>
      )}
    </section>
  );
}

function SaveDate() {
  return (
    <section
      className="save-date section-pad reveal"
      aria-labelledby="save-date-title"
    >
      <span className="save-date-icon">
        <CalendarDays size={20} aria-hidden="true" />
      </span>
      <p className="eyebrow">GUARDA NUESTRO DÍA</p>
      <h2 id="save-date-title">Agrégalo a tu calendario</h2>
      <CalendarActions />
    </section>
  );
}

function formatCalendarDate(date) {
  return new Date(date)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");
}

function calendarData() {
  if (!invitation.dateISO) return null;
  const start = new Date(invitation.dateISO);
  if (!Number.isFinite(start.getTime())) return null;
  const end = new Date(
    start.getTime() + invitation.eventDurationHours * 3_600_000,
  );
  const location = [
    invitation.ceremony.venue,
    invitation.ceremony.address,
    invitation.reception.venue,
    invitation.reception.address,
  ]
    .filter(Boolean)
    .join(", ");
  const description = `Acompáñanos a celebrar con ${couple}. Ceremonia: ${invitation.ceremony.time}, ${invitation.ceremony.venue}. Recepción: ${invitation.reception.time}, ${invitation.reception.venue}.`;
  return { start, end, location, description };
}

function CalendarActions() {
  const data = calendarData();
  if (!data) return null;
  const dates = `${formatCalendarDate(data.start)}/${formatCalendarDate(data.end)}`;
  const googleUrl = new URL("https://calendar.google.com/calendar/render");
  googleUrl.search = new URLSearchParams({
    action: "TEMPLATE",
    text: eventTitle,
    dates,
    details: data.description,
    location: data.location,
  }).toString();

  const downloadCalendar = () => {
    const escape = (text) =>
      text
        .replace(/\\/g, "\\\\")
        .replace(/,/g, "\\,")
        .replace(/;/g, "\\;")
        .replace(/\n/g, "\\n");
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      `PRODID:-//RCM Invitaciones//${couple}//ES`,
      "BEGIN:VEVENT",
      `UID:${Date.now()}@rcm-invitaciones`,
      `DTSTAMP:${formatCalendarDate(new Date())}`,
      `DTSTART:${formatCalendarDate(data.start)}`,
      `DTEND:${formatCalendarDate(data.end)}`,
      `SUMMARY:${escape(eventTitle)}`,
      `DESCRIPTION:${escape(data.description)}`,
      `LOCATION:${escape(data.location)}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const url = URL.createObjectURL(
      new Blob([ics], { type: "text/calendar;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "boda-alejandro-valeria.ics";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="calendar-actions">
      <a href={googleUrl.toString()} target="_blank" rel="noreferrer">
        <CalendarDays size={15} /> AGREGAR A GOOGLE CALENDAR
      </a>
      <button onClick={downloadCalendar}>
        <CalendarDays size={15} /> DESCARGAR .ICS
      </button>
    </div>
  );
}

function Gallery({ active }) {
  const [photoIndex, setPhotoIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(
    () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const photos = invitation.photos;
  const showPhoto = (step) =>
    setPhotoIndex(
      (current) => (current + step + photos.length) % photos.length,
    );
  const photo = photos[photoIndex];

  useEffect(() => {
    if (!active || !autoPlay) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      setPhotoIndex((current) => (current + 1) % photos.length);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [active, autoPlay, photos.length]);

  return (
    <section className="story section-pad reveal" aria-labelledby="story-title">
      <div className="section-heading">
        <p className="eyebrow">CADA INSTANTE NOS TRAJO HASTA AQUÍ</p>
        <h2 id="story-title">
          Nuestra <em>historia</em>
        </h2>
        <p className="intro">
          Recuerdos que atesoramos, una misma promesa y toda una vida por
          escribir.
        </p>
      </div>
      <div className="gallery">
        <div
          className={`gallery-photo ${photo.tone === "bw" ? "gallery-photo--bw" : ""}`}
          key={photoIndex}
        >
          <img
            src={photo.src}
            alt={photo.alt}
            loading="lazy"
            style={
              photo.position ? { objectPosition: photo.position } : undefined
            }
          />
          <span className="photo-counter">
            {String(photoIndex + 1).padStart(2, "0")}{" "}
            <i>/ {String(photos.length).padStart(2, "0")}</i>
          </span>
          <span className="photo-stamp" aria-hidden="true">
            S & I
          </span>
        </div>
        <div className="gallery-controls" aria-label="Galería de fotografías">
          <button
            onClick={() => showPhoto(-1)}
            aria-label="Fotografía anterior"
          >
            <ArrowLeft size={18} aria-hidden="true" />
          </button>
          <button
            className="gallery-autoplay"
            onClick={() => setAutoPlay((playing) => !playing)}
            aria-label={autoPlay ? "Pausar carrusel" : "Reanudar carrusel"}
            aria-pressed={autoPlay}
          >
            {autoPlay ? (
              <Pause size={15} aria-hidden="true" />
            ) : (
              <Play size={15} aria-hidden="true" />
            )}
          </button>
          <div className="gallery-dots">
            {photos.map((item, index) => (
              <button
                key={item.src}
                className={index === photoIndex ? "active" : ""}
                aria-label={`Ver fotografía ${index + 1}`}
                aria-current={index === photoIndex ? "true" : undefined}
                onClick={() => setPhotoIndex(index)}
              />
            ))}
          </div>
          <button
            onClick={() => showPhoto(1)}
            aria-label="Fotografía siguiente"
          >
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
        <p className="gallery-note">
          Fotografías de muestra; se pueden reemplazar por las de ustedes.
        </p>
      </div>
    </section>
  );
}

function mapLinks(details) {
  const query = [details.venue, details.address]
    .filter(Boolean)
    .join(", ");
  return {
    maps:
      details.mapsUrl ||
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`,
    waze:
      details.wazeUrl ||
      `https://www.waze.com/ul?${new URLSearchParams({ q: query, navigate: "yes" })}`,
  };
}

function EventCard({ kind, title, details }) {
  const Icon = kind === "ceremony" ? Heart : Sparkles;
  const photo = details.photo || invitation.photos[kind === "ceremony" ? 1 : 3];
  const links = mapLinks(details);
  return (
    <article className="detail-card">
      <img
        className="detail-photo"
        src={photo.src}
        alt={photo.alt}
        loading="lazy"
        style={photo.position ? { objectPosition: photo.position } : undefined}
      />
      <span className="detail-icon">
        <Icon size={18} aria-hidden="true" />
      </span>
      <p className="eyebrow">
        {kind === "ceremony" ? "CEREMONIA" : "RECEPCIÓN"}
      </p>
      <h3>{title}</h3>
      <p>{details.time}</p>
      <div className="fine-line" />
      <p>
        {details.venue}
        <br />
        {details.address}
      </p>
      <div className="map-links">
        <a href={links.maps} target="_blank" rel="noreferrer">
          <MapPin size={14} aria-hidden="true" /> GOOGLE MAPS
        </a>
      </div>
    </article>
  );
}

function FloralDivider({ className = "" }) {
  return (
    <div className={`floral-divider ${className}`} aria-hidden="true">
      <span>✦</span>
      <i />
      <span>❧</span>
      <i />
      <span>✦</span>
    </div>
  );
}

function Itinerary() {
  const iconFor = (title) => {
    if (title.includes("Misa")) return Church;
    if (title.includes("Recepción")) return UsersRound;
    if (title.includes("Comida")) return Utensils;
    if (title.includes("Sonido")) return Music2;
    if (title.includes("Pastel")) return CakeSlice;
    if (title.includes("Grupo")) return Guitar;
    return Moon;
  };
  return (
    <section
      className="itinerary section-pad reveal"
      aria-labelledby="itinerary-title"
    >
      <p className="eyebrow">UN DÍA PARA CELEBRAR</p>
      <h2 id="itinerary-title">Itinerario</h2>
      <FloralDivider className="floral-divider--top" />
      {invitation.itinerary.length ? (
        <ol className="timeline">
          {invitation.itinerary.map((item) => (
            <li key={`${item.time}-${item.title}`}>
              <span className="timeline-icon" aria-hidden="true">
                {React.createElement(iconFor(item.title), { size: 18 })}
              </span>
              <div className="timeline-main">
                <span className="timeline-time">{item.time}</span>
                <h3>{item.title}</h3>
                {item.description && <p>{item.description}</p>}
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="intro">Pronto compartiremos el programa del día.</p>
      )}
      <FloralDivider className="floral-divider--bottom" />
      <p className="itinerary-signoff">
        ¡Los esperamos para celebrar nuestro amor!
      </p>
    </section>
  );
}

function GiftTable() {
  return (
    <section className="gifts section-pad reveal" aria-labelledby="gifts-title">
      <span className="rsvp-heart">
        <Gift size={18} aria-hidden="true" />
      </span>
      <p className="eyebrow">UN DETALLE CON CARIÑO</p>
      <h2 id="gifts-title">Mesa de regalos</h2>
      <p className="intro">{invitation.giftTable.message}</p>
      {invitation.giftTable.links.length > 0 && (
        <div className="gift-links">
          {invitation.giftTable.links.map((item) => (
            <a key={item.url} href={item.url} target="_blank" rel="noreferrer">
              <Gift size={15} /> {item.label}
            </a>
          ))}
        </div>
      )}
    </section>
  );
}

function useFamilyPass() {
  const params = new URLSearchParams(window.location.search);
  const invitedName = (params.get("invitado") || "").trim();
  const rawPlaces = Number.parseInt(params.get("lugares") || "2", 10);
  const invitedPlaces =
    Number.isInteger(rawPlaces) && rawPlaces >= 1 && rawPlaces <= 20
      ? rawPlaces
      : 2;
  const token = params.get(invitation.passParameter);

  const [state, setState] = useState(() => {
    if (invitedName) {
      return {
        status: "found",
        pass: { name: invitedName, places: invitedPlaces, isExample: false },
      };
    }
    if (token) {
      return { status: "loading", pass: null };
    }
    return {
      status: "example",
      pass: { name: "Familia López", places: 2, isExample: true },
    };
  });

  useEffect(() => {
    if (invitedName) {
      setState({
        status: "found",
        pass: { name: invitedName, places: invitedPlaces, isExample: false },
      });
      return undefined;
    }
    if (!token) {
      setState({
        status: "example",
        pass: { name: "Familia López", places: 2, isExample: true },
      });
      return undefined;
    }
    const controller = new AbortController();
    fetch(`/api/invitation-pass?token=${encodeURIComponent(token)}`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        if (response.status === 404) throw new Error("not-found");
        if (!response.ok) throw new Error("unavailable");
        return response.json();
      })
      .then((pass) =>
        setState({ status: "found", pass: { ...pass, isExample: false } }),
      )
      .catch((error) => {
        if (error.name === "AbortError") return;
        setState({
          status: error.message === "not-found" ? "not-found" : "unavailable",
          pass: null,
        });
      });
    return () => controller.abort();
  }, [invitedName, invitedPlaces, token]);

  return state;
}

function Rsvp() {
  const family = useFamilyPass();
  const [guestName, setGuestName] = useState("");
  const [attending, setAttending] = useState("");
  const [partySize, setPartySize] = useState(1);
  const [wishes, setWishes] = useState("");
  const [response, setResponse] = useState(null);
  const isRealPass = family.status === "found" && family.pass;
  const maxPlaces = isRealPass ? family.pass.places : 10;
  const phone = invitation.rsvpPhone.replace(/\D/g, "");

  const whatsappMessage =
    response &&
    [
      `💌 *Confirmación de boda — ${couple}*`,
      "",
      response.familyName
        ? `Hola *${couple}*, soy *${response.name}* (${response.familyName}).`
        : `Hola *${couple}*, soy *${response.name}*.`,
      response.attending
        ? `✅ *¡Sí asistiremos!* (${response.partySize} ${response.partySize === 1 ? "lugar" : "lugares"}).`
        : "🤍 Lamentablemente esta vez no podré asistir, pero les acompaño de corazón.",
      ...(response.wishes
        ? ["", "✨ *Buenos deseos:*", response.wishes]
        : []),
    ].join("\n");

  const whatsappUrl =
    phone && response
      ? `https://wa.me/${phone}?text=${encodeURIComponent(whatsappMessage)}`
      : "";

  const submit = (event) => {
    event.preventDefault();
    if (attending) {
      const payload = {
        name: guestName.trim(),
        attending: attending === "yes",
        partySize,
        wishes: wishes.trim(),
        familyName: isRealPass ? family.pass.name : "",
      };
      setResponse(payload);
      // Save RSVP automatically to Netlify Blobs when deployed on Netlify
      fetch("/api/guests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: payload.name,
          familyName: payload.familyName,
          places: payload.attending ? payload.partySize : 1,
          status: payload.attending ? "confirmed" : "declined",
          notes: payload.wishes,
        }),
      }).catch(() => {});
    }
  };

  return (
    <section
      id="rsvp"
      className="rsvp section-pad reveal"
      aria-labelledby="rsvp-title"
    >
      <span className="rsvp-heart">
        <Heart size={18} aria-hidden="true" />
      </span>
      <p className="eyebrow">TU PRESENCIA ES NUESTRO MEJOR REGALO</p>
      <h2 id="rsvp-title">¿Nos acompañas?</h2>
      <p className="intro">
        {invitation.rsvpDeadline
          ? `Confírmanos antes del ${invitation.rsvpDeadline}.`
          : "Nos encantará celebrar contigo."}
      </p>

      {family.status === "loading" && (
        <p className="pass-notice">Estamos comprobando tu pase familiar…</p>
      )}
      {(family.status === "found" || family.status === "example") &&
        family.pass && (
          <div
            className={`family-pass ${family.pass.isExample ? "family-pass--example" : ""}`}
          >
            {family.pass.isExample && (
              <span className="family-pass-badge">
                EJEMPLO DE INVITACIÓN PERSONALIZADA
              </span>
            )}
            <UsersRound size={18} aria-hidden="true" />
            <span>
              Invitación para <strong>{family.pass.name}</strong>
            </span>
            <b>
              {family.pass.places}{" "}
              {family.pass.places === 1 ? "lugar reservado" : "lugares reservados"}
            </b>
          </div>
        )}
      {family.status === "not-found" && (
        <p className="pass-notice pass-notice--error">
          No encontramos este pase. Revisa el enlace o contacta a los novios.
        </p>
      )}
      {family.status === "unavailable" && (
        <p className="pass-notice">
          No pudimos validar el pase en esta vista previa. Al publicar en
          Netlify se conectará la lista familiar.
        </p>
      )}

      {response ? (
        <div className="success" role="status">
          <Check size={19} aria-hidden="true" />
          <span>¡Gracias por responder, {response.name}!</span>
          <div className="rsvp-preview" aria-label="Vista previa del mensaje">
            <span className="rsvp-preview-label">
              MENSAJE PARA LOS NOVIOS
            </span>
            <pre>{whatsappMessage}</pre>
          </div>
          {whatsappUrl ? (
            <a
              className="submit-button"
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
            >
              ENVIAR CONFIRMACIÓN POR WHATSAPP <ArrowRight size={15} />
            </a>
          ) : (
            <small>
              Configura el WhatsApp de confirmación en src/invitation.js para
              enviar tu respuesta.
            </small>
          )}
          <button
            type="button"
            className="rsvp-edit-btn"
            onClick={() => setResponse(null)}
          >
            Editar mi respuesta
          </button>
          <small>WhatsApp se abrirá solo cuando pulses el botón.</small>
        </div>
      ) : (
        family.status !== "not-found" && (
          <form className="rsvp-form" onSubmit={submit}>
            <label htmlFor="guest">Tu nombre</label>
            <input
              id="guest"
              name="guest"
              autoComplete="name"
              required
              value={guestName}
              onChange={(event) => setGuestName(event.target.value)}
              placeholder={
                isRealPass
                  ? `Ej. ${family.pass.name}`
                  : "¿Cómo te llamas?"
              }
            />
            <label htmlFor="answer">¿Podrás venir?</label>
            <select
              id="answer"
              name="answer"
              required
              value={attending}
              onChange={(event) => setAttending(event.target.value)}
            >
              <option value="" disabled>
                Elige una opción
              </option>
              <option value="yes">¡Sí, ahí estaré!</option>
              <option value="no">Esta vez no podré</option>
            </select>
            {attending === "yes" && (
              <>
                <label htmlFor="party-size">
                  {isRealPass
                    ? `Personas que asistirán (máximo ${maxPlaces})`
                    : "Personas que asistirán"}
                </label>
                <select
                  id="party-size"
                  value={partySize}
                  onChange={(event) => setPartySize(Number(event.target.value))}
                >
                  {Array.from({ length: maxPlaces }, (_, index) => (
                    <option key={index + 1} value={index + 1}>
                      {index + 1} {index === 0 ? "persona" : "personas"}
                    </option>
                  ))}
                </select>
              </>
            )}
            <label htmlFor="wishes">
              Buenos deseos para los novios (opcional)
            </label>
            <textarea
              id="wishes"
              name="wishes"
              rows={3}
              maxLength={320}
              value={wishes}
              onChange={(event) => setWishes(event.target.value)}
              placeholder="Ej. ¡Muchas felicidades! Les deseamos una vida llena de amor y bendiciones."
            />
            <button className="submit-button" type="submit">
              PREPARAR CONFIRMACIÓN <ArrowRight size={15} aria-hidden="true" />
            </button>
            <small className="form-note">
              La respuesta no se envía hasta que pulses el botón de WhatsApp.
            </small>
          </form>
        )
      )}
    </section>
  );
}

function isAdminRoute() {
  const params = new URLSearchParams(window.location.search);
  const adminParam = params.get("admin");
  return (
    adminParam === "1" ||
    adminParam === "true" ||
    window.location.hash.toLowerCase() === "#admin"
  );
}

function isAlbumRoute() {
  const params = new URLSearchParams(window.location.search);
  const albumParam = params.get("album");
  return (
    albumParam === "1" ||
    albumParam === "true" ||
    window.location.hash.toLowerCase() === "#album-screen"
  );
}

function App() {
  const [adminMode, setAdminMode] = useState(isAdminRoute);
  const [albumMode, setAlbumMode] = useState(isAlbumRoute);
  const [entryStep, setEntryStep] = useState(0);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicStarted, setMusicStarted] = useState(false);
  const audioRef = useRef(null);
  const glintsRef = useRef(null);
  const opened = entryStep === 3;
  useReveal(opened && !adminMode && !albumMode);

  const startMusic = () => {
    const audio = audioRef.current;
    if (!audio || !invitation.musicUrl) return;
    setMusicStarted(true);
    if (!audio.paused) {
      setMusicPlaying(true);
      return;
    }
    audio.volume = 0.72;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => setMusicPlaying(true))
        .catch(() => setMusicPlaying(false));
    } else {
      setMusicPlaying(true);
    }
  };

  const toggleMusic = () => {
    const audio = audioRef.current;
    if (!audio || !invitation.musicUrl) return;
    if (!audio.paused) {
      audio.pause();
      setMusicPlaying(false);
      return;
    }
    startMusic();
  };

  useEffect(() => {
    const syncRoute = () => {
      setAdminMode(isAdminRoute());
      setAlbumMode(isAlbumRoute());
    };
    window.addEventListener("hashchange", syncRoute);
    window.addEventListener("popstate", syncRoute);
    return () => {
      window.removeEventListener("hashchange", syncRoute);
      window.removeEventListener("popstate", syncRoute);
    };
  }, []);

  useEffect(() => {
    document.title = adminMode
      ? `Panel de novios · ${couple}`
      : albumMode
        ? `Álbum digital · ${couple}`
        : `${couple} · Invitación de boda`;
  }, [adminMode, albumMode]);

  useEffect(() => {
    document.body.style.overflow =
      adminMode || albumMode || opened ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [adminMode, albumMode, opened]);

  useEffect(() => {
    const layer = glintsRef.current;
    if (adminMode || albumMode || !opened || !layer) return undefined;
    let pauseTimer;
    const handleScroll = () => {
      layer.classList.add("is-scroll-active");
      window.clearTimeout(pauseTimer);
      pauseTimer = window.setTimeout(
        () => layer.classList.remove("is-scroll-active"),
        1200,
      );
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.clearTimeout(pauseTimer);
      layer.classList.remove("is-scroll-active");
    };
  }, [adminMode, opened]);

  const revealInvitation = () => setEntryStep(1);
  const continueToDate = () => setEntryStep(2);
  const enterInvitation = () => {
    document.body.style.overflow = "";
    setEntryStep(3);
  };
  const exitAdmin = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete("admin");
    url.hash = "";
    window.history.replaceState({}, "", url.toString());
    setAdminMode(false);
  };
  const exitAlbum = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete("album");
    url.hash = "";
    window.history.replaceState({}, "", url.toString());
    setAlbumMode(false);
  };
  const theme = {
    "--paper": invitation.colors.paper,
    "--rust": invitation.colors.rust,
    "--gold": invitation.colors.gold,
    "--champagne": invitation.colors.champagne,
    "--sage": invitation.colors.sage,
    "--forest": invitation.colors.brown,
    "--ink": invitation.colors.brown,
    "--brown": invitation.colors.brown,
    "--burgundy": invitation.colors.burgundy,
  };

  if (adminMode) {
    return (
      <div className="app-shell" style={theme}>
        <div className="grain" aria-hidden="true" />
        <AdminPanel onBack={exitAdmin} />
      </div>
    );
  }

  if (albumMode) {
    return (
      <div className="app-shell" style={theme}>
        <div className="grain" aria-hidden="true" />
        <AlbumSection fullScreen onBack={exitAlbum} />
      </div>
    );
  }

  return (
    <div className="app-shell" style={theme}>
      <div className="grain" aria-hidden="true" />
      <div ref={glintsRef} className="golden-glints" aria-hidden="true">
        {Array.from({ length: 8 }, (_, index) => (
          <span key={index} />
        ))}
      </div>
      {invitation.musicUrl && (
        <audio
          ref={audioRef}
          src={invitation.musicUrl}
          loop
          preload="auto"
          onPlay={() => setMusicPlaying(true)}
          onPause={() => setMusicPlaying(false)}
        />
      )}
      {invitation.musicUrl && (musicStarted || opened) && (
        <button
          type="button"
          className={`floating-music-btn ${musicPlaying ? "is-playing" : ""}`}
          onClick={toggleMusic}
          aria-label={musicPlaying ? "Pausar música" : "Reproducir música"}
        >
          {musicPlaying ? <Pause size={14} aria-hidden="true" /> : <Music2 size={14} aria-hidden="true" />}
          <span>{musicPlaying ? "PAUSAR" : "MÚSICA"}</span>
        </button>
      )}
      <Envelope
        step={entryStep}
        onOpen={revealInvitation}
        onContinue={continueToDate}
        onEnter={enterInvitation}
        onStartMusic={startMusic}
      />
      <main
        className={`page ${opened ? "page--open" : ""}`}
        hidden={!opened}
        aria-hidden={!opened}
      >
        <WelcomePhoto />
        <Countdown />
        <Gallery active={opened} />
        <section
          className="details section-pad reveal"
          aria-labelledby="details-title"
        >
          <p className="eyebrow">DOS LUGARES, UN DÍA INOLVIDABLE</p>
          <h2 id="details-title">Celebremos juntos</h2>
          <div className="detail-cards">
            <EventCard
              kind="ceremony"
              title={invitation.ceremony.venue}
              details={invitation.ceremony}
            />
            <EventCard
              kind="reception"
              title={invitation.reception.venue}
              details={invitation.reception}
            />
          </div>
          <div className="dress-code-card" aria-label="Código de vestimenta">
            <p className="eyebrow">CÓDIGO DE VESTIMENTA</p>
            <h3>{invitation.dressCode}</h3>
            <div className="dress-code-figures">
              <div className="dress-figure">
                <svg
                  className="dress-figure-icon"
                  viewBox="0 0 64 80"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle cx="32" cy="12" r="7" stroke="currentColor" strokeWidth="1.8" />
                  <path
                    d="M21 25C21 22.8 22.8 21 25 21H39C41.2 21 43 22.8 43 25L47 48H41L39 34V73H33.5V52H30.5V73H25V34L23 48H17L21 25Z"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M27 21L32 34L37 21"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M28.5 23.5L32 25.5L35.5 23.5V27L32 25.5L28.5 27V23.5Z"
                    fill="var(--rust)"
                  />
                </svg>
                <strong>Caballeros</strong>
                <span>formal</span>
              </div>
              <span className="dress-figure-divider" aria-hidden="true" />
              <div className="dress-figure">
                <svg
                  className="dress-figure-icon"
                  viewBox="0 0 64 80"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle cx="32" cy="12" r="7" stroke="currentColor" strokeWidth="1.8" />
                  <path
                    d="M25 23C25 21.5 26.5 21 28 21L32 25L36 21C37.5 21 39 21.5 39 23L37 36L48 73H16L27 36L25 23Z"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M26.5 36H37.5"
                    stroke="var(--gold)"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M32 38L30 73M32 38L36 73"
                    stroke="currentColor"
                    strokeOpacity="0.28"
                    strokeWidth="1.2"
                  />
                </svg>
                <strong>Damas</strong>
                <span>Elegantes</span>
              </div>
            </div>
            <p className="dress-code-note">
              <strong>Nota para damas:</strong> Por favor evitar vestido blanco,
              beige, marfil o tonos similares, reservados para la novia.
            </p>
          </div>
          {invitation.parents && (
            <div className="parents-card" aria-label="Nuestros padres">
              <Heart size={18} aria-hidden="true" />
              <p className="eyebrow">CON EL AMOR Y LA BENDICIÓN DE</p>
              <h3>Nuestros padres</h3>
              <div className="parents-grid">
                <div className="parents-group">
                  <span className="parents-role">Padres de la novia</span>
                  {invitation.parents.bride.map((name) => (
                    <strong key={name}>{name}</strong>
                  ))}
                </div>
                <span className="parents-divider" aria-hidden="true" />
                <div className="parents-group">
                  <span className="parents-role">Padres del novio</span>
                  {invitation.parents.groom.map((name) => (
                    <strong key={name}>{name}</strong>
                  ))}
                </div>
              </div>
            </div>
          )}
          <div className="godparents-card">
            <Heart size={18} aria-hidden="true" />
            <p className="eyebrow">CON LA BENDICIÓN DE</p>
            <h3>Nuestros padrinos</h3>
            <div className="godparents-names">
              {invitation.godparents.map((name) => (
                <span key={name}>{name}</span>
              ))}
            </div>
          </div>
        </section>
        <Itinerary />
        <SaveDate />
        <GiftTable />
        <AlbumSection />
        <Rsvp />
        <footer
          className="footer"
          style={{ "--footer-image": `url(${invitation.coverPhoto.src})` }}
        >
          <p>Con amor</p>
          <h2>{couple}</h2>
          <p className="footer-full-names">{fullNames.join(" · ")}</p>
          <div className="footer-rule" />
          <span className="footer-date">
            <CalendarDays size={13} aria-hidden="true" /> {invitation.shortDate}
          </span>
          <small>HECHO CON AMOR, PARA COMPARTIRLO CONTIGO</small>
          <a className="footer-admin-link" href="#admin">
            Panel de novios
          </a>
        </footer>
      </main>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
