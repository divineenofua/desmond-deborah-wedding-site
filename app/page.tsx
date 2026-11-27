"use client";

import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import NextImage from "next/image";
import {
  Camera, CalendarDays, ChevronLeft, ChevronRight, Copy, Gift, Heart, LoaderCircle, MapPin,
  Menu, MoveDown, MoveUp, Pause, PenLine, Phone, Play, RotateCcw, Upload, X, ZoomIn, ZoomOut, Video, VolumeX
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { FormEvent } from "react";
import type { MotionValue } from "framer-motion";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseClient } from "@/src/supabase";
import type { WellWish } from "@/src/supabase";
import { wedding } from "@/src/wedding";

const navItems = [
  ["Home", "home"], ["Our Story", "story"], ["Gallery", "gallery"],
  ["The Big Day", "big-day"], ["Gifting", "gifting"], ["FAQs", "faqs"], ["Enquiries", "enquiries"],
];

function Countdown() {
  const [left, setLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  useEffect(() => {
    const update = () => {
      const diff = Math.max(0, new Date(wedding.date).getTime() - Date.now());
      setLeft({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff / 3600000) % 24),
        minutes: Math.floor((diff / 60000) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <div className="countdown" aria-label="Countdown to the wedding">
      {Object.entries(left).map(([label, value]) => (
        <div className="countdown-item" key={label}>
          <strong>{String(value).padStart(2, "0")}</strong>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}

function Navigation() {
  const [solid, setSolid] = useState(false);
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const go = (id: string) => {
    setMenu(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };
  return (
    <nav className={`nav ${solid ? "nav-solid" : ""}`} aria-label="Main navigation">
      <button className="brand" onClick={() => go("home")}>D <i>&</i> D</button>
      <div className="nav-links">
        {navItems.map(([label, id]) => <button key={id} onClick={() => go(id)}>{label}</button>)}
      </div>
      <button className="menu-button" aria-label="Open menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>
        {menu ? <X /> : <Menu />}
      </button>
      <AnimatePresence>
        {menu && (
          <motion.div className="mobile-menu" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
            {navItems.map(([label, id]) => <button key={id} onClick={() => go(id)}>{label}</button>)}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

function WelcomeModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [open]);

  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div className="welcome-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div className="welcome-modal" role="dialog" aria-modal="true" aria-labelledby="welcome-title"
            initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .98 }}>
            <span className="eyebrow">A Note From the Couple</span>
            <h2 id="welcome-title">Dear Family & Friends</h2>
            <div className="modal-ornament"><span /><Heart size={13} fill="currentColor" /><span /></div>
            <p>We are delighted to have you share in this beautiful chapter of our lives. Your love, prayers and presence mean so much to us. We cannot wait to celebrate this special day with you.</p>
            <p className="signature">With love,<br /><b>Deborah &amp; Desmond</b></p>
            <button className="gold-button" onClick={onClose}>OPEN OUR WEBSITE</button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function MusicPlayer({ started }: { started: boolean }) {
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    if (started && wedding.musicSource && audioRef.current) {
      audioRef.current.volume = 0.25;
      audioRef.current.play().catch(() => setPlaying(false));
    }
  }, [started]);
  const toggle = () => {
    const audio = audioRef.current;
    if (!audio || !wedding.musicSource) return;
    if (playing) { audio.pause(); setPlaying(false); }
    else { audio.play().catch(() => setPlaying(false)); }
  };
  return (
    <>
      {started && wedding.musicSource && (
        <audio
          ref={audioRef}
          loop
          src={wedding.musicSource}
          preload="none"
          onPlaying={event => setPlaying(!event.currentTarget.muted && event.currentTarget.volume > 0)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          onWaiting={() => setPlaying(false)}
          onVolumeChange={event => {
            const audio = event.currentTarget;
            setPlaying(!audio.paused && !audio.ended && !audio.muted && audio.volume > 0);
          }}
        />
      )}
      <button className={`music-button ${playing ? "playing" : ""}`} onClick={toggle}
        aria-label={!wedding.musicSource ? "Music not configured" : playing ? "Mute music" : "Play music"}
        title={!wedding.musicSource ? "Add an audio source in the wedding configuration" : playing ? "Mute music" : "Play music"}
        disabled={!wedding.musicSource}>
        {playing ? (
          <span className="music-equalizer" aria-hidden="true">
            {Array.from({ length: 5 }, (_, index) => <span className="music-equalizer-bar" key={index} />)}
          </span>
        ) : <VolumeX aria-hidden="true" />}
      </button>
    </>
  );
}

function Hero() {
  return (
    <header id="home" className="hero">
      <NextImage className="hero-background" src={wedding.heroImage} alt="" fill priority quality={85} sizes="100vw" />
      <div className="particles" aria-hidden="true">{Array.from({ length: 18 }, (_, i) => <i key={i} />)}</div>
      <motion.div className="hero-content" initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.1, delay: .15 }}>
        <span className="hero-kicker">TOGETHER IN LOVE</span>
        <h1>Deborah <em>&amp;</em> Desmond</h1>
        <p className="hero-date">27 December 2026</p>
        <Countdown />
        <div className="hero-actions">
          <button onClick={() => document.getElementById("enquiries")?.scrollIntoView({ behavior: "smooth" })}>ENQUIRIES</button>
          <button onClick={() => document.getElementById("gifting")?.scrollIntoView({ behavior: "smooth" })}>GIFTING</button>
        </div>
      </motion.div>
      <button className="scroll-cue" aria-label="Scroll to our story" onClick={() => document.getElementById("story")?.scrollIntoView({ behavior: "smooth" })}>
        {/* <span>DISCOVER OUR STORY</span><i /> */}
      </button>
    </header>
  );
}

function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  return <motion.div className={className} initial={reduce ? false : { opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .12 }} transition={{ duration: .75 }}>{children}</motion.div>;
}

function CoupleCards() {
  return (
    <div className="couple-grid">
      <Reveal>
        <article className="couple-card groom-card">
          <NextImage src={wedding.groomImage} alt="Desmond" width={1200} height={1500} quality={85} sizes="(max-width: 900px) 92vw, 42vw" />
          <div className="card-glass"><span>The Groom</span><h3>Desmond</h3><p>A warm heart, a steady hand and a life full of purpose.</p><p>My favourite place has always been wherever Deborah is.</p></div>
        </article>
      </Reveal>
      <Reveal>
        <article className="couple-card bride-card">
          <NextImage src={wedding.brideImage} alt="Deborah" width={1200} height={1500} quality={85} sizes="(max-width: 900px) 92vw, 42vw" />
          <div className="card-glass"><span>The Bride</span><h3>Deborah</h3><p>Graceful, joyful and wonderfully full of light.</p><p>With Desmond, every ordinary moment becomes a treasured memory.</p></div>
        </article>
      </Reveal>
    </div>
  );
}

function StoryRow({ item, index }: { item: typeof wedding.story[number]; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const isConclusion = index === wedding.story.length - 1;
  const paragraphs = isConclusion ? item.text : item.text.slice(0, 1);
  const hasMore = !isConclusion && item.text.length > 1;

  return (
    <Reveal className={`story-row ${isConclusion ? "story-row-2" : `story-row-${index % 2}`}`}>
      <figure><NextImage src={item.image} alt={item.title} width={1200} height={1500} quality={85} sizes="(max-width: 900px) 90vw, 48vw" /><figcaption>{item.chapter}</figcaption></figure>
      <article>
        <div className="story-meta">
          <span className="chapter">Chapter {item.chapter}</span>
          {item.perspective && <span className="story-perspective">{item.perspective}</span>}
        </div>
        <h3>{item.title}</h3>
        <div className="story-paragraphs">
          {paragraphs.map((paragraph, paragraphIndex) => <p key={`${item.chapter}-${index}-${paragraphIndex}`}>{paragraph}</p>)}
          {hasMore && (
            <div
              className={`story-more-paragraphs${expanded ? " expanded" : ""}`}
              aria-hidden={!expanded}
            >
              <div className="story-more-inner">
                {item.text.slice(1).map((paragraph, paragraphIndex) => (
                  <p key={`${item.chapter}-${index}-${paragraphIndex + 1}`}>{paragraph}</p>
                ))}
              </div>
            </div>
          )}
        </div>
        {hasMore && (
          <button className="story-read-toggle" type="button" aria-expanded={expanded} onClick={() => setExpanded(value => !value)}>
            {expanded ? "READ LESS ↑" : "READ MORE ↓"}
          </button>
        )}
      </article>
    </Reveal>
  );
}

function LoveStory() {
  return (
    <section id="story" className="story-section">
      <Reveal className="section-heading">
        <span className="eyebrow">Our Story</span>
        <h2>Of Divine Design</h2>
        <blockquote>“Somewhere between two separate journeys, we found a beautiful reason to walk together.”</blockquote>
      </Reveal>
      <CoupleCards />
      <div className="story-timeline">
        {wedding.story.map((item, i) => (
          <StoryRow key={`${item.chapter}-${i}`} item={item} index={i} />
        ))}
      </div>
    </section>
  );
}

type GalleryPhoto = typeof wedding.gallery[number];
const GALLERY_PRELOAD_RADIUS = 3;

function GallerySlide({
  photo,
  index,
  cursor,
  spacing,
  reducedMotion,
  accessible,
  shouldLoad,
  onOpen,
}: {
  photo: GalleryPhoto;
  index: number;
  cursor: MotionValue<number>;
  spacing: number;
  reducedMotion: boolean;
  accessible: boolean;
  shouldLoad: boolean;
  onOpen: (index: number) => void;
}) {
  const offset = useTransform(cursor, value => {
    const length = wedding.gallery.length;
    const distance = (index - value + length / 2) % length;
    return (distance + length) % length - length / 2;
  });
  const x = useTransform(offset, value => value * spacing);
  const rotateY = useTransform(offset, value => Math.max(-55, Math.min(55, -value * 30)));
  const scale = useTransform(offset, value => Math.max(.45, 1 - Math.abs(value) * .17));
  const z = useTransform(offset, value => -Math.abs(value) * 115);
  const opacity = useTransform(offset, value => Math.max(0, 1 - Math.abs(value) * .23));
  const blur = useTransform(offset, value => `blur(${Math.min(7, Math.abs(value) * 1.7)}px)`);
  const zIndex = useTransform(offset, value => 20 - Math.round(Math.abs(value)));

  return (
    <motion.button
      className="gallery-photo"
      type="button"
      style={{ x, rotateY, scale, z, opacity, filter: blur, zIndex }}
      transition={reducedMotion ? { duration: .08 } : undefined}
      onClick={() => onOpen(index)}
      aria-label={`Open photo ${index + 1}: ${photo.caption}`}
      aria-hidden={!accessible}
      tabIndex={accessible ? 0 : -1}
    >
      {shouldLoad && <NextImage src={photo.src} alt={photo.caption} fill quality={82} sizes="(max-width: 900px) 92vw, 1180px" draggable={false} />}
      <span>{photo.caption}</span>
    </motion.button>
  );
}

function PhotoGallery() {
  const reduceMotion = useReducedMotion() ?? false;
  const cursorTarget = useMotionValue(0);
  const cursor = useSpring(cursorTarget, reduceMotion
    ? { stiffness: 600, damping: 60, mass: .2 }
    : { stiffness: 170, damping: 27, mass: .8 });
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [slideSpacing, setSlideSpacing] = useState(315);
  const [loadedSlides, setLoadedSlides] = useState<Set<number>>(() => new Set(
    Array.from({ length: GALLERY_PRELOAD_RADIUS * 2 + 1 }, (_, index) =>
      (index - GALLERY_PRELOAD_RADIUS + wedding.gallery.length) % wedding.gallery.length,
    ),
  ));
  const stageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ startX: number; startCursor: number; lastX: number; lastTime: number; velocity: number } | null>(null);
  const draggedRef = useRef(false);
  const prefetchCenterRef = useRef(0);
  const wheelDistanceRef = useRef(0);
  const wheelTimerRef = useRef<number | null>(null);
  const length = wedding.gallery.length;

  const normalizeIndex = (value: number) => ((value % length) + length) % length;
  const loadNeighborhood = useCallback((target: number) => {
    const center = Math.round(target);
    if (prefetchCenterRef.current === center) return;
    prefetchCenterRef.current = center;
    setLoadedSlides(new Set(
      Array.from({ length: GALLERY_PRELOAD_RADIUS * 2 + 1 }, (_, index) =>
        ((center + index - GALLERY_PRELOAD_RADIUS) % length + length) % length,
      ),
    ));
  }, [length]);
  const goBy = useCallback((direction: number) => {
    const target = cursorTarget.get() + direction;
    loadNeighborhood(target);
    cursorTarget.set(target);
    setIndex(normalizeIndex(Math.round(target)));
  }, [cursorTarget, length, loadNeighborhood]);

  useEffect(() => {
    if (paused || hovering || dragging || lightboxIndex !== null || reduceMotion) return;
    const timer = window.setInterval(() => goBy(1), 6500);
    return () => window.clearInterval(timer);
  }, [paused, hovering, dragging, lightboxIndex, reduceMotion, goBy]);

  useEffect(() => {
    const updateSpacing = () => setSlideSpacing(window.innerWidth <= 600 ? 165 : window.innerWidth <= 900 ? 245 : 315);
    updateSpacing();
    window.addEventListener("resize", updateSpacing);
    return () => window.removeEventListener("resize", updateSpacing);
  }, []);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightboxIndex(null);
      if (event.key === "ArrowRight") setLightboxIndex(current => current === null ? null : normalizeIndex(current + 1));
      if (event.key === "ArrowLeft") setLightboxIndex(current => current === null ? null : normalizeIndex(current - 1));
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxIndex]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const handleWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY) && !event.shiftKey) return;
      event.preventDefault();
      wheelDistanceRef.current += event.shiftKey ? event.deltaY : event.deltaX;
      if (Math.abs(wheelDistanceRef.current) >= 55) {
        goBy(Math.sign(wheelDistanceRef.current));
        wheelDistanceRef.current = 0;
        if (wheelTimerRef.current !== null) window.clearTimeout(wheelTimerRef.current);
        wheelTimerRef.current = window.setTimeout(() => { wheelDistanceRef.current = 0; }, 180);
      }
    };
    stage.addEventListener("wheel", handleWheel, { passive: false });
    return () => stage.removeEventListener("wheel", handleWheel);
  }, [goBy]);

  useEffect(() => () => {
    if (wheelTimerRef.current !== null) window.clearTimeout(wheelTimerRef.current);
  }, []);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || (event.target as HTMLElement).closest(".gallery-arrow, .gallery-pause")) return;
    dragRef.current = {
      startX: event.clientX,
      startCursor: cursorTarget.get(),
      lastX: event.clientX,
      lastTime: performance.now(),
      velocity: 0,
    };
    draggedRef.current = false;
    prefetchCenterRef.current = Math.round(cursorTarget.get());
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const now = performance.now();
    const elapsed = Math.max(1, now - drag.lastTime);
    drag.velocity = (event.clientX - drag.lastX) / elapsed;
    drag.lastX = event.clientX;
    drag.lastTime = now;
    const distance = event.clientX - drag.startX;
    if (Math.abs(distance) > 5) draggedRef.current = true;
    const target = drag.startCursor - distance / slideSpacing;
    if (Math.round(target) !== prefetchCenterRef.current) loadNeighborhood(target);
    cursorTarget.set(target);
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    const momentum = Math.max(-1.25, Math.min(1.25, -drag.velocity * 220 / slideSpacing));
    const target = Math.round(cursorTarget.get() + momentum);
    loadNeighborhood(target);
    cursorTarget.set(target);
    setIndex(normalizeIndex(target));
    dragRef.current = null;
    setDragging(false);
  };

  const openLightbox = (photoIndex: number) => {
    if (draggedRef.current) {
      draggedRef.current = false;
      return;
    }
    setLightboxIndex(photoIndex);
  };

  const activeLightboxIndex = lightboxIndex;
  const photo = activeLightboxIndex === null ? null : wedding.gallery[activeLightboxIndex];

  return (
    <section id="gallery" className="gallery-section">
      <Reveal className="gallery-heading"><span className="eyebrow">A collection of moments</span><h2>Our Gallery</h2></Reveal>
      <div
        ref={stageRef}
        className={`gallery-stage${dragging ? " is-dragging" : ""}`}
        tabIndex={0}
        role="region"
        aria-label="Wedding photo carousel. Use arrow keys to navigate."
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
        onFocusCapture={() => setHovering(true)}
        onBlurCapture={event => {
          if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) setHovering(false);
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={event => {
          if (event.key === "ArrowRight") { event.preventDefault(); goBy(1); }
          if (event.key === "ArrowLeft") { event.preventDefault(); goBy(-1); }
        }}
      >
        {wedding.gallery.map((item, photoIndex) => (
          <GallerySlide
            key={`${photoIndex}-${item.src}`}
            photo={item}
            index={photoIndex}
            cursor={cursor}
            spacing={slideSpacing}
            reducedMotion={reduceMotion}
            accessible={Math.abs(((photoIndex - index + length / 2) % length + length) % length - length / 2) <= 2}
            shouldLoad={loadedSlides.has(photoIndex)}
            onOpen={openLightbox}
          />
        ))}
        <button className="gallery-arrow left" onClick={() => goBy(-1)} aria-label="Previous photo"><ChevronLeft /></button>
        <button className="gallery-arrow right" onClick={() => goBy(1)} aria-label="Next photo"><ChevronRight /></button>
        <button className="gallery-pause" onClick={() => setPaused(value => !value)} aria-label={paused ? "Resume slideshow" : "Pause slideshow"}>
          {paused ? <Play /> : <Pause />}
        </button>
        <div className="gallery-count" aria-live="polite"><b>{String(index + 1).padStart(2, "0")}</b><span />{String(length).padStart(2, "0")}</div>
      </div>
      {activeLightboxIndex !== null && photo && (
          <motion.div className="lightbox" role="dialog" aria-modal="true" aria-label="Wedding photo viewer" initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={() => setLightboxIndex(null)}>
            <button aria-label="Close photo" onClick={() => setLightboxIndex(null)}><X /></button>
            <button className="lightbox-arrow left" aria-label="Previous photo" onClick={event => { event.stopPropagation(); setLightboxIndex(normalizeIndex(activeLightboxIndex - 1)); }}><ChevronLeft /></button>
            <NextImage src={photo.src} alt={photo.caption} width={2000} height={2500} quality={90} sizes="(max-width: 1200px) 90vw, 1100px" onClick={event => event.stopPropagation()} />
            <button className="lightbox-arrow right" aria-label="Next photo" onClick={event => { event.stopPropagation(); setLightboxIndex(normalizeIndex(activeLightboxIndex + 1)); }}><ChevronRight /></button>
            <span className="lightbox-count">{String(activeLightboxIndex + 1).padStart(2, "0")} / {String(length).padStart(2, "0")}</span>
          </motion.div>
      )}
    </section>
  );
}

const WISH_IMAGE_BUCKET = "well-wishes";
const MAX_WISH_IMAGE_BYTES = 5 * 1024 * 1024;
const ACCEPTED_WISH_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const DEFAULT_WISH_PHOTO_POSITION = 28;

function getWishPhotoStyle(imageUrl: string): React.CSSProperties {
  const framing = imageUrl.match(/#wish-photo=v1,(\d{1,3}),(\d+(?:\.\d+)?)/);
  const position = framing ? Math.max(0, Math.min(100, Number(framing[1]))) : DEFAULT_WISH_PHOTO_POSITION;
  const zoom = framing ? Math.max(.6, Math.min(1.6, Number(framing[2]))) : 1;
  return {
    objectFit: zoom < 1 ? "contain" : "cover",
    objectPosition: `50% ${position}%`,
    transform: `scale(${zoom})`,
    transformOrigin: `50% ${position}%`,
  };
}

function WellWishModal({
  supabase,
  onClose,
  onPosted,
}: {
  supabase: SupabaseClient | null;
  onClose: () => void;
  onPosted: (wish: WellWish) => void;
}) {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const imageInput = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [photoPosition, setPhotoPosition] = useState(DEFAULT_WISH_PHOTO_POSITION);
  const [photoZoom, setPhotoZoom] = useState(1);

  useEffect(() => {
    if (!image) {
      setPreviewUrl("");
      return;
    }
    const url = URL.createObjectURL(image);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !submitting) onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose, submitting]);

  const selectImage = (file: File | undefined) => {
    setError("");
    if (!file) {
      setImage(null);
      return;
    }
    if (!ACCEPTED_WISH_IMAGE_TYPES.includes(file.type)) {
      setImage(null);
      setError("Choose a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > MAX_WISH_IMAGE_BYTES) {
      setImage(null);
      setError("The image must be 5 MB or smaller.");
      return;
    }
    setImage(file);
    setPhotoPosition(DEFAULT_WISH_PHOTO_POSITION);
    setPhotoZoom(1);
  };

  const submitWish = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    const cleanName = name.trim();
    const cleanMessage = message.trim();
    if (cleanName.length < 1 || cleanName.length > 80) {
      setError("Please enter a name of up to 80 characters.");
      return;
    }
    if (cleanMessage.length < 1 || cleanMessage.length > 1200) {
      setError("Please write a wish of up to 1,200 characters.");
      return;
    }
    if (!image) {
      setError("Please choose or take a selfie to add to your wish.");
      return;
    }
    if (!supabase) {
      setError("The memory wall is not connected yet. Please try again later.");
      return;
    }

    setSubmitting(true);
    try {
      const imageUrl = URL.createObjectURL(image);
      try {
        await new Promise<void>((resolve, reject) => {
          const validationImage = new Image();
          validationImage.onload = () => {
            if (validationImage.naturalWidth > 8000 || validationImage.naturalHeight > 8000) {
              reject(new Error("The image dimensions must be 8,000 pixels or smaller."));
            } else {
              resolve();
            }
          };
          validationImage.onerror = () => reject(new Error("That image could not be opened. Please choose another one."));
          validationImage.src = imageUrl;
        });
      } finally {
        URL.revokeObjectURL(imageUrl);
      }

      const extension = image.type === "image/png" ? "png" : image.type === "image/webp" ? "webp" : "jpg";
      const imagePath = `${crypto.randomUUID()}.${extension}`;
      const { error: uploadError } = await supabase.storage
        .from(WISH_IMAGE_BUCKET)
        .upload(imagePath, image, { contentType: image.type, cacheControl: "3600", upsert: false });
      if (uploadError) throw new Error(`Image upload failed: ${uploadError.message}`);

      const { data: publicUrl } = supabase.storage.from(WISH_IMAGE_BUCKET).getPublicUrl(imagePath);
      const framedImageUrl = `${publicUrl.publicUrl}#wish-photo=v1,${photoPosition},${photoZoom}`;
      const { data, error: insertError } = await supabase
        .from("well_wishes")
        .insert({ name: cleanName, message: cleanMessage, image_url: framedImageUrl })
        .select("id, name, message, image_url, created_at")
        .single();
      if (insertError) throw new Error(`Wish could not be posted: ${insertError.message}`);

      if (!data) throw new Error("The wish was saved but could not be returned. Please refresh the page.");
      onPosted(data);
      setSuccess(true);
    } catch (submitError) {
      const message = submitError instanceof Error ? submitError.message : "Something went wrong while posting your wish.";
      setError(message);
      console.error("Unable to post well wish:", submitError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        className="wish-modal-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={event => {
          if (event.target === event.currentTarget && !submitting) onClose();
        }}
      >
        <motion.div
          className="wish-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="wish-modal-title"
          initial={{ opacity: 0, y: 20, scale: .97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: .98 }}
        >
          <button className="wish-modal-close" type="button" aria-label="Close" onClick={onClose} disabled={submitting}><X /></button>
          {success ? (
            <div className="wish-success">
              <Heart fill="currentColor" />
              <span className="eyebrow">A memory for the wall</span>
              <h2 id="wish-modal-title">Your wish is posted</h2>
              <p>Thank you for sharing a little piece of your heart with us.</p>
              <button type="button" className="gold-button" onClick={onClose}>BACK TO THE SCRAPBOOK</button>
            </div>
          ) : (
            <>
              <span className="eyebrow">A little note for the couple</span>
              <h2 id="wish-modal-title">Post a Wish</h2>
              <p className="wish-modal-intro">Leave a kind word and a face to remember.</p>
              <form className="wish-form" onSubmit={submitWish}>
                <label>Your name
                  <input value={name} onChange={event => setName(event.target.value)} maxLength={80} required placeholder="How should we sign your wish?" />
                </label>
                <label>Your wish
                  <textarea value={message} onChange={event => setMessage(event.target.value)} maxLength={1200} required rows={4} placeholder="Write a heartfelt message for Deborah and Desmond..." />
                </label>
                <div className="wish-image-field">
                  <input ref={imageInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={event => selectImage(event.target.files?.[0])} aria-label="Choose a selfie" />
                  <span className="wish-photo-preview-label">PHOTO PREVIEW</span>
                  <div className={`wish-photo-frame wish-photo-preview-frame${previewUrl ? "" : " is-empty"}`}>
                    {previewUrl ? (
                      <img className="wish-card-photo" src={previewUrl} alt="Preview of your scrapbook photo" style={getWishPhotoStyle(`#wish-photo=v1,${photoPosition},${photoZoom}`)} />
                    ) : (
                      <div className="wish-photo-placeholder"><Camera /><span>Your photo will appear here</span></div>
                    )}
                  </div>
                  {previewUrl && (
                    <>
                      <span className="wish-image-filename">{image?.name}</span>
                      <div className="wish-photo-controls" aria-label="Adjust photo framing">
                        <button type="button" onClick={() => setPhotoPosition(value => Math.max(0, value - 8))} aria-label="Move image up" title="Move image up"><MoveUp /></button>
                        <button type="button" onClick={() => setPhotoPosition(value => Math.min(100, value + 8))} aria-label="Move image down" title="Move image down"><MoveDown /></button>
                        <button type="button" onClick={() => setPhotoZoom(value => Math.min(1.6, Number((value + .1).toFixed(1))))} aria-label="Zoom in" title="Zoom in"><ZoomIn /></button>
                        <button type="button" onClick={() => setPhotoZoom(value => Math.max(.6, Number((value - .1).toFixed(1))))} aria-label="Zoom out" title="Zoom out"><ZoomOut /></button>
                        <button type="button" onClick={() => { setPhotoPosition(DEFAULT_WISH_PHOTO_POSITION); setPhotoZoom(1); }} aria-label="Reset photo position" title="Reset position"><RotateCcw /></button>
                      </div>
                    </>
                  )}
                  <div className="wish-image-actions">
                    <button type="button" className="wish-change-image" onClick={() => imageInput.current?.click()}><Upload size={15} /> {image ? "CHANGE PHOTO" : "CHOOSE PHOTO"}</button>
                    {image && <button type="button" className="wish-change-image" onClick={() => { setImage(null); setPhotoPosition(DEFAULT_WISH_PHOTO_POSITION); setPhotoZoom(1); if (imageInput.current) imageInput.current.value = ""; }}>REMOVE PHOTO</button>}
                    {!image && <small className="wish-image-help">JPG, PNG, or WebP · up to 5 MB</small>}
                  </div>
                </div>
                {error && <p className="wish-form-error" role="alert">{error}</p>}
                <div className="wish-form-actions">
                  <button type="button" className="wish-cancel" onClick={onClose} disabled={submitting}>CANCEL</button>
                  <button type="submit" className="gold-button" disabled={submitting}>
                    {submitting ? <><LoaderCircle className="wish-spinner" /> POSTING...</> : <>POST WISH <Heart size={15} /></>}
                  </button>
                </div>
              </form>
            </>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function WellWishes() {
  const supabase = useMemo(() => getSupabaseClient(), []);
  const [wishes, setWishes] = useState<WellWish[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [reload, setReload] = useState(0);
  const [showFloatingButton, setShowFloatingButton] = useState(false);

  useEffect(() => {
    const updateVisibility = () => setShowFloatingButton(window.scrollY > 300);
    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });
    return () => window.removeEventListener("scroll", updateVisibility);
  }, []);

  useEffect(() => {
    let active = true;
    let requestId = 0;
    const loadWishes = async (showLoading: boolean) => {
      const currentRequestId = ++requestId;
      if (!supabase) {
        setWishes([]);
        setLoadError("");
        setLoading(false);
        return;
      }
      if (showLoading) setLoading(true);
      setLoadError("");
      try {
        const { data, error } = await supabase
          .from("well_wishes")
          .select("id, name, message, image_url, created_at")
          .order("created_at", { ascending: false });
        if (!active || currentRequestId !== requestId) return;
        if (error) {
          setLoadError("We couldn't load the scrapbook just now. Please try again.");
          console.error("Unable to load well wishes:", error);
        } else {
          setWishes(data ?? []);
        }
      } catch (requestError) {
        if (!active || currentRequestId !== requestId) return;
        setLoadError("We couldn't load the scrapbook just now. Please try again.");
        console.error("Unable to load well wishes:", requestError);
      } finally {
        if (active && currentRequestId === requestId) setLoading(false);
      }
    };
    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") void loadWishes(false);
    };
    const refreshOnFocus = () => { void loadWishes(false); };
    void loadWishes(true);
    document.addEventListener("visibilitychange", refreshWhenVisible);
    window.addEventListener("focus", refreshOnFocus);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", refreshWhenVisible);
      window.removeEventListener("focus", refreshOnFocus);
    };
  }, [reload, supabase]);

  const addWish = (wish: WellWish) => setWishes(current => [wish, ...current]);

  return (
    <section id="well-wishes" className="well-wishes-section">
      <Reveal className="well-wishes-heading">
        <span className="eyebrow">Well Wishes</span>
        <h2>Wishes Worth Hanging </h2>
        <p>Leave the couple a wish  and a selfie, Be a part of their Forever Journey.</p>
        <button className="wish-post-button" onClick={() => setModalOpen(true)}><PenLine size={17} /> POST A WISH</button>
      </Reveal>
      {showFloatingButton && createPortal(
        <button className="wish-floating-button" onClick={() => setModalOpen(true)} aria-label="Write a wish" title="Write a wish">
          <PenLine />
        </button>,
        document.body
      )}
      {loading ? (
        <div className="wish-status"><LoaderCircle className="wish-spinner" /> Gathering our memories...</div>
      ) : loadError ? (
        <div className="wish-status wish-status-error" role="alert">
          <p>{loadError}</p><button onClick={() => setReload(value => value + 1)}>TRY AGAIN</button>
        </div>
      ) : wishes.length === 0 ? (
        <div className="wish-empty-state"><span className="wish-empty-heart"><Heart /></span><p>The scrapbook is waiting for its first memory.<br />Be the first to leave a wish.</p></div>
      ) : (
        <div className="wish-wall">
          {wishes.map((wish, index) => (
            <article className="wish-card" key={wish.id} style={{ "--card-tilt": `${[-2.2, 1.5, -1, 2][index % 4]}deg` } as React.CSSProperties}>
              <span className="wish-pin" aria-hidden="true" />
              <div className="wish-photo-frame"><img className="wish-card-photo" src={wish.image_url.split("#", 1)[0]} alt={`${wish.name}'s selfie`} loading="lazy" style={getWishPhotoStyle(wish.image_url)} /></div>
              <div className="wish-card-copy"><h3>{wish.name}</h3><p>{wish.message}</p><time dateTime={wish.created_at}>{new Date(wish.created_at).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })}</time></div>
            </article>
          ))}
        </div>
      )}
      <AnimatePresence>{modalOpen && <WellWishModal supabase={supabase} onClose={() => setModalOpen(false)} onPosted={addWish} />}</AnimatePresence>
    </section>
  );
}

function Calendar() {
  const monthStart = new Date(2026, 11, 1).getDay();
  const days = Array.from({ length: 31 }, (_, i) => i + 1);
  return (
    <div className="mini-calendar" aria-label="December 2026 calendar">
      <div className="calendar-month">December <span>2026</span></div>
      {["S","M","T","W","T","F","S"].map((d,i) => <b className="weekday" key={i}>{d}</b>)}
      {Array.from({ length: monthStart }, (_, i) => <i key={`blank-${i}`} />)}
      {days.map(day => <span className={day === 27 ? "wedding-day" : ""} key={day}>{day === 27 ? <><Heart fill="currentColor" /><small>27</small></> : day}</span>)}
    </div>
  );
}

function BigDay() {
  return (
    <section id="big-day" className="big-day-section">
      <Reveal className="section-heading"><span className="eyebrow">The Big Day</span><h2>When &amp; Where</h2><p>The day we've been waiting for is almost here. We look forward to celebrating this beautiful beginning with you.</p></Reveal>
      <Reveal className="event-card">
        <div className="event-main">
          <div className="save-date"><CalendarDays /><span>Save the date</span><strong>27 December 2026</strong></div>
          <Calendar />
        </div>
        <div className="event-details">
          <div className="location-block"><MapPin /><div><span>Our Venue</span><h3>{wedding.venue.name}</h3><p>{wedding.venue.address}</p></div></div>
          <a className="outline-button" href={wedding.venue.mapsUrl} target="_blank" rel="noreferrer">GET DIRECTIONS <MapPin /></a>
          <div className="online-block"><Video /><div><h3>Join Online</h3><p>{wedding.zoomUrl ? "Join our celebration using the wedding Zoom link." : "The Zoom link for the wedding talk will be shared here soon."}</p></div></div>
          {wedding.zoomUrl && <a className="zoom-link" href={wedding.zoomUrl} target="_blank" rel="noreferrer">JOIN WEDDING VIDEO</a>}
        </div>
        <div className="invitation-note">Please note: Attendance is strictly by invitation.</div>
      </Reveal>
      <iframe className="map-frame" title="Wedding venue map" src={wedding.venue.mapsEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
    </section>
  );
}

function Gifting() {
  const [copied, setCopied] = useState("");
  const copy = async (label: string, value: string) => {
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(value);
      else {
        const input = document.createElement("textarea");
        input.value = value;
        input.style.position = "fixed";
        input.style.opacity = "0";
        document.body.appendChild(input);
        input.select();
        const copiedSuccessfully = document.execCommand("copy");
        document.body.removeChild(input);
        if (!copiedSuccessfully) throw new Error("Copy failed");
      }
      setCopied(label);
    } catch {
      setCopied("Unable to copy");
    }
    window.setTimeout(() => setCopied(""), 1600);
  };
  const rows = [
    ["BANK NAME", wedding.bank.bankName],
    ["ACCOUNT NAME", wedding.bank.accountName],
    ["ACCOUNT NUMBER", wedding.bank.accountNumber],
  ];
  return (
    <section id="gifting" className="gifting-section">
      <Reveal className="gifting-inner">
        <div className="gift-icon"><Gift /></div>
        <span className="eyebrow">A Token of Love</span>
        <h2>A Gift From The Heart</h2>
        <p className="gifting-copy">Your presence and prayers are already a precious gift. However, if you wish to celebrate us with a gift, we've made the details available below.</p>
        <div className="bank-card">
          {rows.map(([label, value]) => (
            <div className="bank-row" key={label}><div><span>{label}</span><strong>{value}</strong></div>
              <button onClick={() => copy(label, value)} aria-label={`Copy ${label.toLowerCase}`}><Copy /><small>{copied === label ? "Copied!" : "Copy"}</small></button>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

function DressCode() {
  return (
    <section className="dress-section">
      <Reveal className="section-heading"><span className="eyebrow">Dress Code</span><h2>The Colours of the Day</h2><p>Come dressed in love and celebrate with us.</p></Reveal>
      <Reveal className="colour-grid">
        {[["White","#FFFFFF","white"],["Burgundy","#800020","burgundy"],["Fayrouz Green","#008C85","fayrouz-green"]].map(([name,color,slug]) => (
          <div className="colour-item" key={name}><button className={`colour-circle ${slug}`} style={{ "--swatch": color } as React.CSSProperties} aria-label={name} /><p>{name}</p></div>
        ))}
      </Reveal>
    </section>
  );
}

function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faqs" className="faq-section">
      <Reveal className="faq-layout">
        <div className="faq-title"><span className="eyebrow">A little help</span><h2>Frequently<br />Asked <em>Questions</em></h2></div>
        <div className="accordion">
          {wedding.faqs.map((faq,i) => (
            <div className={`faq-item ${open === i ? "open" : ""}`} key={faq.question}>
              <button aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}><span>{String(i+1).padStart(2,"0")}</span><strong>{faq.question}</strong><b>{open === i ? "−" : "+"}</b></button>
              <AnimatePresence>{open === i && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}><p>{faq.answer}</p></motion.div>}</AnimatePresence>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

function NameMarquee() {
  const names = Array.from({ length: 8 }, (_, i) => <span key={i}>Deborah <i>&amp;</i> Desmond <b>✦</b></span>);
  return (
    <div className="name-marquee" aria-label="Deborah and Desmond">
      <div className="name-marquee-track">
        <div className="name-marquee-group">{names}</div>
        <div className="name-marquee-group" aria-hidden="true">{names}</div>
      </div>
    </div>
  );
}

function EnquiriesSection() {
  return (
    <section id="enquiries" className="enquiries-section">
      <Reveal className="enquiries-inner">
        <div className="enquiries-copy">
          <span className="eyebrow">We're here to help</span>
          <h2>For Any Enquiries</h2>
          <p>Please reach out to either of our contacts if you have any questions about the celebration.</p>
        </div>
        <div className="contact-grid">
          {wedding.contacts.map((contact, i) => (
            <a key={i} href={`tel:${contact.phone.replace(/[^+\d]/g, "")}`}>
              <Phone />
              <div><span>For Enquiries</span><strong>{contact.name}</strong><small>{contact.phone}</small></div>
            </a>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

function Footer() {
  return (
    <footer>
      <span>Made with love</span><div className="footer-flourish"><i /><Heart fill="currentColor" /><i /></div>
      <strong>Deborah &amp; Desmond</strong><p>27.12.2026</p>
    </footer>
  );
}

export default function Home() {
  const [welcome, setWelcome] = useState(true);
  const [started, setStarted] = useState(false);
  const closeWelcome = () => { setWelcome(false); setStarted(true); };
  return (
    <main>
      <WelcomeModal open={welcome} onClose={closeWelcome} />
      {!welcome && (
        <motion.div className="website-content" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .65 }}>
          <Navigation />
          <Hero />
          <LoveStory />
          <PhotoGallery />
          <WellWishes />
          <BigDay />
          <Gifting />
          <DressCode />
          <FAQ />
          <NameMarquee />
          <EnquiriesSection />
          <Footer />
          <MusicPlayer started={started} />
        </motion.div>
      )}
    </main>
  );
}
