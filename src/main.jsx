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
import "./style.css";

const couple = (invitation.displayNames || invitation.names).join(" & ");
const eventTitle = `Boda de ${couple}`;
const initials = (invitation.displayNames || invitation.names)
  .map((name) => name[0])
  .join(" & ");
const fullNames = (invitation.displayNames || invitation.names).map(
  (name) =>
    invitation.names.find((fullName) => fullName.startsWith(name)) || name,
);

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

function Envelope({ step, onOpen, onContinue, onEnter }) {
  if (step >= 3) return null;
  return (
    <div
      className={`opening-sequence opening-sequence--${step}`}
      aria-hidden={step > 2}
    >
      <section className="envelope-screen" aria-label="Sobre de invitación">
        <div className="envelope-frame">
          <img
            className="envelope-artwork"
            src="/images/sobre-ismael-sara-marfil.png"
            alt=""
            draggable="false"
          />
          <img
            className="envelope-seal-zoom"
            src="/images/sello-ismael-sara-borgona.png"
            alt=""
            draggable="false"
          />
          <div className="envelope-outline" />
          <div className="envelope-red-panel" />
          <button
            type="button"
            className="seal-trigger"
            onClick={onOpen}
            aria-label="Toca el sello para abrir"
          >
            <span className="wax-seal" aria-hidden="true" />
          </button>
          <p className="envelope-hint">TOCA EL SELLO PARA ABRIR</p>
        </div>
      </section>
      <section
        className="welcome-screen welcome-letter"
        aria-label="Mensaje de bienvenida"
      >
        <div className="welcome-card">
          <span className="welcome-monogram">{initials}</span>
          <h2>Tenemos algo especial que contarte…</h2>
          <p className="welcome-names">{couple}</p>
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
          <span className="date-monogram">{initials}</span>
          <p className="date-invitation">TE ESPERAMOS</p>
          <p className="welcome-date">
            10 <i>·</i> I <i>·</i> 2027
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
      "PRODID:-//RCM Invitaciones//Sara e Ismael//ES",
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
    link.download = "boda-sara-ismael.ics";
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
          Cinco recuerdos, una misma promesa y toda una vida por escribir.
        </p>
      </div>
      <div className="gallery">
        <div
          className={`gallery-photo ${photo.tone === "bw" ? "gallery-photo--bw" : ""}`}
          key={photoIndex}
        >
          <img src={photo.src} alt={photo.alt} loading="lazy" />
          <span className="photo-counter">
            0{photoIndex + 1} <i>/ 0{photos.length}</i>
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
  const query = [details.venue, details.address, "Pueblo Nuevo, Guanajuato"]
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
  const photo = invitation.photos[kind === "ceremony" ? 1 : 3];
  const links = mapLinks(details);
  return (
    <article className="detail-card">
      <img
        className="detail-photo"
        src={photo.src}
        alt={photo.alt}
        loading="lazy"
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
  const token = new URLSearchParams(window.location.search).get(
    invitation.passParameter,
  );
  const [state, setState] = useState({
    status: token ? "loading" : "idle",
    pass: null,
  });

  useEffect(() => {
    if (!token) {
      setState({ status: "idle", pass: null });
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
      .then((pass) => setState({ status: "found", pass }))
      .catch((error) => {
        if (error.name === "AbortError") return;
        setState({
          status: error.message === "not-found" ? "not-found" : "unavailable",
          pass: null,
        });
      });
    return () => controller.abort();
  }, [token]);

  return state;
}

function Rsvp() {
  const family = useFamilyPass();
  const [guestName, setGuestName] = useState("");
  const [attending, setAttending] = useState("");
  const [partySize, setPartySize] = useState(1);
  const [response, setResponse] = useState(null);
  const maxPlaces = family.pass?.places ?? 1;
  const phone = invitation.rsvpPhone.replace(/\D/g, "");
  const whatsappMessage =
    response &&
    [
      `Hola, somos ${response.familyName || couple}.`,
      `Confirmo${response.attending ? "" : " que no podré"} asistir a la boda de ${couple}.`,
      response.attending
        ? `Nombre: ${response.name}. Asistiremos ${response.partySize} persona(s).`
        : `Nombre: ${response.name}.`,
    ].join(" ");
  const whatsappUrl =
    phone && response
      ? `https://wa.me/${phone}?text=${encodeURIComponent(whatsappMessage)}`
      : "";

  const submit = (event) => {
    event.preventDefault();
    if (attending)
      setResponse({
        name: guestName,
        attending: attending === "yes",
        partySize,
        familyName: family.pass?.name || "",
      });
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
      {family.status === "found" && (
        <div className="family-pass">
          <UsersRound size={18} />
          <span>
            Invitación para <strong>{family.pass.name}</strong>
          </span>
          <b>{family.pass.places} lugares</b>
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
          {whatsappUrl ? (
            <a
              className="submit-button"
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
            >
              CONTINUAR EN WHATSAPP <ArrowRight size={15} />
            </a>
          ) : (
            <small>
              Configura el WhatsApp de confirmación en src/invitation.js para
              enviar tu respuesta.
            </small>
          )}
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
              placeholder="¿Cómo te llamas?"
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
            {family.pass && attending === "yes" && (
              <>
                <label htmlFor="party-size">
                  Personas que asistirán (máximo {maxPlaces})
                </label>
                <select
                  id="party-size"
                  value={partySize}
                  onChange={(event) => setPartySize(Number(event.target.value))}
                >
                  {Array.from({ length: maxPlaces }, (_, index) => (
                    <option key={index + 1} value={index + 1}>
                      {index + 1}
                    </option>
                  ))}
                </select>
              </>
            )}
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

function App() {
  const [entryStep, setEntryStep] = useState(0);
  const glintsRef = useRef(null);
  const opened = entryStep === 3;
  useReveal(opened);

  useEffect(() => {
    document.title = `${couple} · Invitación de boda`;
  }, []);

  useEffect(() => {
    document.body.style.overflow = opened ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [opened]);

  useEffect(() => {
    const layer = glintsRef.current;
    if (!opened || !layer) return undefined;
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
  }, [opened]);

  const revealInvitation = () => setEntryStep(1);
  const continueToDate = () => setEntryStep(2);
  const enterInvitation = () => {
    document.body.style.overflow = "";
    setEntryStep(3);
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

  return (
    <div className="app-shell" style={theme}>
      <div className="grain" aria-hidden="true" />
      <div ref={glintsRef} className="golden-glints" aria-hidden="true">
        {Array.from({ length: 8 }, (_, index) => (
          <span key={index} />
        ))}
      </div>
      <Envelope
        step={entryStep}
        onOpen={revealInvitation}
        onContinue={continueToDate}
        onEnter={enterInvitation}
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
          <p className="dress-note">
            <span>VESTIMENTA</span> {invitation.dressCode}
          </p>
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
        <Rsvp />
        <footer
          className="footer"
          style={{ "--footer-image": `url(${invitation.coverPhoto.src})` }}
        >
          <span className="footer-monogram">{initials}</span>
          <p>Con amor</p>
          <h2>{couple}</h2>
          <p className="footer-full-names">{fullNames.join(" · ")}</p>
          <div className="footer-rule" />
          <span className="footer-date">
            <CalendarDays size={13} aria-hidden="true" /> {invitation.shortDate}
          </span>
          <small>HECHO CON AMOR, PARA COMPARTIRLO CONTIGO</small>
        </footer>
      </main>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
