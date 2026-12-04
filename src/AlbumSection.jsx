import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Camera,
  ExternalLink,
  Film,
  Grid3x3,
  Heart,
  ImagePlus,
  LayoutList,
  Loader2,
  Upload,
  X,
} from "lucide-react";
import { invitation } from "./invitation.js";

const ALBUM_LOCAL_KEY = "boda-alejandro-valeria-album-v1";
const couple = (invitation.displayNames || invitation.names).join(" & ");
const handleSlug = (invitation.displayNames || invitation.names)
  .map((name) =>
    name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, ""),
  )
  .join(".y.");

export const SAMPLE_ALBUM_POSTS = [
  {
    id: "sample-1",
    author: "Sofía Ramírez",
    caption: "¡Qué momento tan mágico! Que sean felices para siempre 💍✨",
    mediaType: "image",
    mediaUrl:
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80",
    likes: 28,
    createdAt: "Hace 2 h",
    isSample: true,
  },
  {
    id: "sample-2",
    author: "Familia Mendoza",
    caption: "El instante más emotivo de la entrada 🕊️🤍",
    mediaType: "video",
    mediaUrl: "/video/paloma-apertura.mp4",
    posterUrl: "/images/paloma-poster.jpg",
    likes: 34,
    createdAt: "Hace 1 h",
    isSample: true,
  },
  {
    id: "sample-3",
    author: "Carlos & Andrea",
    caption: "Brindando por el amor de Alejandro y Valeria 🥂",
    mediaType: "image",
    mediaUrl:
      "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80",
    likes: 19,
    createdAt: "Hace 50 min",
    isSample: true,
  },
  {
    id: "sample-4",
    author: "Mariana Delgado",
    caption: "Los detalles de la mesa y las flores están espectaculares 🌸",
    mediaType: "image",
    mediaUrl:
      "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=900&q=80",
    likes: 24,
    createdAt: "Hace 35 min",
    isSample: true,
  },
  {
    id: "sample-5",
    author: "Eduardo Salazar",
    caption: "¡Vivan los novios! Qué noche inolvidable 🎶",
    mediaType: "image",
    mediaUrl:
      "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80",
    likes: 31,
    createdAt: "Hace 20 min",
    isSample: true,
  },
  {
    id: "sample-6",
    author: "Patricia Castillo",
    caption: "El anillo y el ramo, pura elegancia ✨💐",
    mediaType: "image",
    mediaUrl:
      "https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=900&q=80",
    likes: 22,
    createdAt: "Hace 10 min",
    isSample: true,
  },
];

async function compressImageIfNeeded(file) {
  if (!file.type.startsWith("image/") || file.size < 450_000) {
    return file;
  }
  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxDim = 1440;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.round(img.width * scale);
      const h = Math.round(img.height * scale);
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      canvas.toBlob(
        (blob) => {
          if (!blob) return resolve(file);
          resolve(
            new File([blob], file.name.replace(/\.\w+$/, ".jpg"), {
              type: "image/jpeg",
            }),
          );
        },
        "image/jpeg",
        0.84,
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });
}

function getAuthorInitials(name) {
  return String(name || "IN")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

export function AlbumSection({ fullScreen = false, onBack }) {
  const [cloudPosts, setCloudPosts] = useState([]);
  const [likedIds, setLikedIds] = useState(() => {
    try {
      const saved = JSON.parse(
        window.localStorage.getItem(`${ALBUM_LOCAL_KEY}-likes`) || "[]",
      );
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });
  const [localLikesBump, setLocalLikesBump] = useState({});
  const [viewMode, setViewMode] = useState(fullScreen ? "feed" : "grid");
  const [showUpload, setShowUpload] = useState(false);
  const [author, setAuthor] = useState("");
  const [caption, setCaption] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [activePost, setActivePost] = useState(null);
  const fileInputRef = useRef(null);

  const fullScreenUrl = useMemo(() => {
    const url = new URL(window.location.href);
    url.search = "?album=1";
    url.hash = "";
    return url.toString();
  }, []);

  useEffect(() => {
    let mounted = true;
    fetch("/api/album")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (mounted && Array.isArray(data?.posts)) {
          setCloudPosts(data.posts);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const allPosts = useMemo(() => {
    const combined = [...cloudPosts, ...SAMPLE_ALBUM_POSTS];
    return combined.map((post) => ({
      ...post,
      likes: (Number(post.likes) || 0) + (localLikesBump[post.id] || 0),
    }));
  }, [cloudPosts, localLikesBump]);

  const totalLikes = useMemo(
    () => allPosts.reduce((sum, p) => sum + (Number(p.likes) || 0), 0),
    [allPosts],
  );
  const totalVideos = useMemo(
    () => allPosts.filter((p) => p.mediaType === "video").length,
    [allPosts],
  );

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    setUploadError("");
    if (!file) return;
    if (!file.type.startsWith("image/") && !file.type.startsWith("video/")) {
      setUploadError("Solo se permiten fotografías o videos.");
      return;
    }
    if (file.type.startsWith("video/") && file.size > 5 * 1024 * 1024) {
      setUploadError(
        "El video supera 5 MB. Comparte un clip corto (hasta 5 MB).",
      );
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleLike = (post) => {
    if (likedIds.includes(post.id)) return;
    const nextLiked = [...likedIds, post.id];
    setLikedIds(nextLiked);
    setLocalLikesBump((prev) => ({
      ...prev,
      [post.id]: (prev[post.id] || 0) + 1,
    }));
    try {
      window.localStorage.setItem(
        `${ALBUM_LOCAL_KEY}-likes`,
        JSON.stringify(nextLiked),
      );
    } catch {}
    if (!post.isSample) {
      fetch("/api/album", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "like", id: post.id }),
      }).catch(() => {});
    }
  };

  const handleUploadSubmit = async (event) => {
    event.preventDefault();
    if (!selectedFile) {
      setUploadError("Elige una foto o video para subir.");
      return;
    }
    setUploading(true);
    setUploadError("");

    try {
      const preparedFile = await compressImageIfNeeded(selectedFile);
      const formData = new FormData();
      formData.append("file", preparedFile);
      formData.append("author", author.trim() || "Invitado");
      formData.append("caption", caption.trim());

      const res = await fetch("/api/album", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.posts)) {
          setCloudPosts(data.posts);
        } else if (data?.post) {
          setCloudPosts((prev) => [data.post, ...prev]);
        }
      } else {
        // Fallback preview in local session if Netlify Blobs isn't running locally
        const localPost = {
          id: `local-${Date.now()}`,
          author: author.trim() || "Invitado",
          caption: caption.trim(),
          mediaType: preparedFile.type.startsWith("video/") ? "video" : "image",
          mediaUrl: URL.createObjectURL(preparedFile),
          likes: 1,
          createdAt: "Ahora",
          isSample: true,
        };
        setCloudPosts((prev) => [localPost, ...prev]);
      }

      setAuthor("");
      setCaption("");
      setSelectedFile(null);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl("");
      setShowUpload(false);
      setViewMode("feed");
    } catch {
      const localPost = {
        id: `local-${Date.now()}`,
        author: author.trim() || "Invitado",
        caption: caption.trim(),
        mediaType: selectedFile.type.startsWith("video/") ? "video" : "image",
        mediaUrl: URL.createObjectURL(selectedFile),
        likes: 1,
        createdAt: "Ahora",
        isSample: true,
      };
      setCloudPosts((prev) => [localPost, ...prev]);
      setShowUpload(false);
      setViewMode("feed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <section
      id="album"
      className={`album-section ${fullScreen ? "album-section--fullscreen" : "section-pad reveal"}`}
      aria-labelledby="album-title"
    >
      {fullScreen && onBack ? (
        <div className="album-top-bar">
          <button type="button" className="admin-back" onClick={onBack}>
            <ArrowLeft size={15} aria-hidden="true" /> Volver a la invitación
          </button>
        </div>
      ) : null}
      <span className="rsvp-heart">
        <Camera size={18} aria-hidden="true" />
      </span>
      <p className="eyebrow">COMPARTE TUS RECUERDOS</p>
      <h2 id="album-title">Álbum digital</h2>
      <p className="intro">
        Sube tus fotos y videos de la boda para crear juntos nuestro álbum en
        vivo.
      </p>

      <div className="ig-shell">
        {/* Instagram-style profile header */}
        <div className="ig-profile">
          <div className="ig-avatar-ring" aria-hidden="true">
            <img src={invitation.coverPhoto.src} alt="" />
          </div>
          <div className="ig-profile-meta">
            <div className="ig-handle">@boda.{handleSlug}</div>
            <div className="ig-stats">
              <div>
                <strong>{allPosts.length}</strong>
                <span>posts</span>
              </div>
              <div>
                <strong>{allPosts.length - totalVideos}</strong>
                <span>fotos</span>
              </div>
              <div>
                <strong>{totalVideos}</strong>
                <span>videos</span>
              </div>
              <div>
                <strong>{totalLikes}</strong>
                <span>me gusta</span>
              </div>
            </div>
          </div>
        </div>

        <div className="ig-bio">
          <strong>{couple}</strong> · {invitation.dateLabel}
          <span> 📸 Comparte tus mejores momentos con nosotros</span>
        </div>

        <div className="ig-toolbar">
          <button
            type="button"
            className="ig-upload-btn"
            onClick={() => setShowUpload((open) => !open)}
          >
            <ImagePlus size={15} aria-hidden="true" />
            {showUpload ? "CERRAR FORMULARIO" : "SUBIR FOTO O VIDEO"}
          </button>
          <div className="ig-view-switch" role="tablist" aria-label="Vista">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "grid"}
              className={viewMode === "grid" ? "is-active" : ""}
              onClick={() => setViewMode("grid")}
              title="Vista cuadrícula"
            >
              <Grid3x3 size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "feed"}
              className={viewMode === "feed" ? "is-active" : ""}
              onClick={() => setViewMode("feed")}
              title="Vista feed"
            >
              <LayoutList size={16} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Open in dedicated Instagram screen */}
        {!fullScreen && (
          <div className="ig-extra-actions">
            <a
              className="ig-open-screen-btn"
              href={fullScreenUrl}
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLink size={14} aria-hidden="true" /> ABRIR ÁLBUM EN OTRA
              PANTALLA
            </a>
          </div>
        )}

        {/* Upload Drawer */}
        {showUpload && (
          <form className="ig-upload-form" onSubmit={handleUploadSubmit}>
            <div className="ig-upload-field">
              <label htmlFor="album-author">Tu nombre</label>
              <input
                id="album-author"
                type="text"
                required
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Ej. Familia Gómez"
              />
            </div>
            <div className="ig-upload-field">
              <label htmlFor="album-caption">Mensaje o descripción</label>
              <input
                id="album-caption"
                type="text"
                maxLength={240}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Ej. ¡Qué gran momento en el brindis!"
              />
            </div>
            <div className="ig-upload-field">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,video/*"
                onChange={handleFileChange}
                hidden
              />
              <button
                type="button"
                className="ig-pick-file"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={15} aria-hidden="true" />
                {selectedFile
                  ? selectedFile.name
                  : "Elegir foto o video desde tu dispositivo"}
              </button>
            </div>
            {previewUrl && selectedFile && (
              <div className="ig-upload-preview">
                {selectedFile.type.startsWith("video/") ? (
                  <video src={previewUrl} controls playsInline muted />
                ) : (
                  <img src={previewUrl} alt="Vista previa" />
                )}
              </div>
            )}
            {uploadError && <p className="ig-upload-error">{uploadError}</p>}
            <button
              type="submit"
              className="submit-button ig-submit-btn"
              disabled={uploading}
            >
              {uploading ? (
                <>
                  <Loader2 size={15} className="ig-spin" aria-hidden="true" />{" "}
                  SUBIENDO AL ÁLBUM…
                </>
              ) : (
                "PUBLICAR EN EL ÁLBUM"
              )}
            </button>
          </form>
        )}

        {/* Instagram 3-column Grid View */}
        {viewMode === "grid" ? (
          <div className="ig-grid">
            {allPosts.map((post) => (
              <button
                key={post.id}
                type="button"
                className="ig-grid-item"
                onClick={() => setActivePost(post)}
                aria-label={`Ver publicación de ${post.author}`}
              >
                {post.mediaType === "video" ? (
                  <>
                    <video
                      src={post.mediaUrl}
                      poster={post.posterUrl}
                      muted
                      playsInline
                      preload="metadata"
                    />
                    <span className="ig-video-badge" aria-hidden="true">
                      <Film size={13} />
                    </span>
                  </>
                ) : (
                  <img src={post.mediaUrl} alt={post.caption || post.author} loading="lazy" />
                )}
                <span className="ig-grid-likes">
                  <Heart size={11} fill="currentColor" aria-hidden="true" />{" "}
                  {post.likes}
                </span>
              </button>
            ))}
          </div>
        ) : (
          /* Instagram Feed View */
          <div className="ig-feed">
            {allPosts.map((post) => {
              const isLiked = likedIds.includes(post.id);
              return (
                <article key={post.id} className="ig-post">
                  <header className="ig-post-head">
                    <span className="ig-post-avatar" aria-hidden="true">
                      {getAuthorInitials(post.author)}
                    </span>
                    <div className="ig-post-author">
                      <strong>{post.author}</strong>
                      <span>{post.createdAt}</span>
                    </div>
                  </header>
                  <div
                    className="ig-post-media"
                    onDoubleClick={() => handleLike(post)}
                  >
                    {post.mediaType === "video" ? (
                      <video
                        src={post.mediaUrl}
                        poster={post.posterUrl}
                        controls
                        playsInline
                        preload="metadata"
                      />
                    ) : (
                      <img
                        src={post.mediaUrl}
                        alt={post.caption || post.author}
                        loading="lazy"
                      />
                    )}
                  </div>
                  <div className="ig-post-footer">
                    <button
                      type="button"
                      className={`ig-like-btn ${isLiked ? "is-liked" : ""}`}
                      onClick={() => handleLike(post)}
                      aria-label="Me gusta"
                    >
                      <Heart
                        size={18}
                        fill={isLiked ? "currentColor" : "none"}
                        aria-hidden="true"
                      />
                      <span>{post.likes} me gusta</span>
                    </button>
                    {post.caption && (
                      <p className="ig-post-caption">
                        <strong>{post.author}</strong> {post.caption}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Lightbox modal when clicking a grid thumbnail */}
      {activePost && (
        <div
          className="ig-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setActivePost(null)}
        >
          <div
            className="ig-modal-card"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="ig-modal-close"
              onClick={() => setActivePost(null)}
              aria-label="Cerrar"
            >
              <X size={18} />
            </button>
            <header className="ig-post-head">
              <span className="ig-post-avatar" aria-hidden="true">
                {getAuthorInitials(activePost.author)}
              </span>
              <div className="ig-post-author">
                <strong>{activePost.author}</strong>
                <span>{activePost.createdAt}</span>
              </div>
            </header>
            <div className="ig-post-media">
              {activePost.mediaType === "video" ? (
                <video
                  src={activePost.mediaUrl}
                  poster={activePost.posterUrl}
                  controls
                  autoPlay
                  playsInline
                />
              ) : (
                <img
                  src={activePost.mediaUrl}
                  alt={activePost.caption || activePost.author}
                />
              )}
            </div>
            <div className="ig-post-footer">
              <button
                type="button"
                className={`ig-like-btn ${likedIds.includes(activePost.id) ? "is-liked" : ""}`}
                onClick={() => handleLike(activePost)}
              >
                <Heart
                  size={18}
                  fill={likedIds.includes(activePost.id) ? "currentColor" : "none"}
                  aria-hidden="true"
                />
                <span>
                  {(Number(activePost.likes) || 0) +
                    (localLikesBump[activePost.id] || 0)}{" "}
                  me gusta
                </span>
              </button>
              {activePost.caption && (
                <p className="ig-post-caption">
                  <strong>{activePost.author}</strong> {activePost.caption}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
