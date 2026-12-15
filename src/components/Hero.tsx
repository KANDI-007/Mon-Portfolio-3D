import { Mail, Phone, MapPin, Download, Github, Linkedin, Instagram, ArrowRight } from 'lucide-react';
import { lazy, Suspense, useRef, useEffect, useState, type CSSProperties } from 'react';
import { motion, useScroll, useTransform, useSpring, type MotionValue } from 'framer-motion';
import {
  site,
  socialLinks,
  mailto,
  telLink,
  orbitRoles,
  scrollToSection,
} from '../config/site';
import { portraitPhotos } from '../utils/imagePaths';
import { usePreferences } from '../context/PreferencesContext';

const HeroCanvas = lazy(() => import('./HeroCanvas'));

/** Rayon orbital en % — juste hors de la photo agrandie */
const ORBIT_RADIUS = 52;

/**
 * Pastille en coordonnées polaires autour du centre 50/50.
 * Jamais de rotate sur le texte → toujours lisible.
 */
const OrbitBadge = ({
  role,
  baseAngle,
  rotate,
}: {
  role: string;
  baseAngle: number;
  rotate: MotionValue<number>;
}) => {
  const left = useTransform(rotate, (r) => {
    const rad = ((baseAngle + r) * Math.PI) / 180;
    return `${50 + Math.cos(rad) * ORBIT_RADIUS}%`;
  });
  const top = useTransform(rotate, (r) => {
    const rad = ((baseAngle + r) * Math.PI) / 180;
    return `${50 + Math.sin(rad) * ORBIT_RADIUS}%`;
  });

  return (
    <motion.span
      initial={false}
      style={{ left, top, x: '-50%', y: '-50%' }}
      className="orbit-badge pointer-events-none absolute z-30 rounded-full border border-gold-400/50 bg-slate-950/95 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-gold-100 sm:px-3.5 sm:py-1.5 sm:text-[12px]"
    >
      {role}
    </motion.span>
  );
};

/**
 * Burst type PromoBurst / ElectricBurst (Projet-Etude + Projet-Summer)
 * adapté or/bleu autour de la photo.
 */
const PhotoBurst = ({ show }: { show: boolean }) => {
  if (!show) return null;

  return (
    <div className="hero-photo-burst" aria-hidden>
      <div className="hero-photo-burst-glow" />
      <svg className="hero-photo-burst-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path className="hero-photo-burst-path gold" d="M5 20 Q30 10 50 50 T95 25" />
        <path className="hero-photo-burst-path blue" d="M8 80 Q40 60 50 50 T92 78" />
        <path className="hero-photo-burst-path gold" d="M20 5 Q40 40 50 50 T70 95" />
        <path className="hero-photo-burst-path blue" d="M80 8 Q55 35 50 50 T15 90" />
      </svg>
      {Array.from({ length: 14 }, (_, i) => (
        <span
          key={i}
          className="hero-photo-burst-spark"
          style={{
            left: `${12 + ((i * 17) % 76)}%`,
            top: `${18 + ((i * 23) % 64)}%`,
            animationDelay: `${0.08 + i * 0.04}s`,
          }}
        />
      ))}
    </div>
  );
};

const OrbitPortrait = () => {
  const portraitRef = useRef<HTMLDivElement>(null);
  const [burstShow, setBurstShow] = useState(true);

  const { scrollYProgress } = useScroll({
    target: portraitRef,
    offset: ['start end', 'end start'],
  });

  const rawRotate = useTransform(scrollYProgress, [0, 1], [0, 360]);
  const rotate = useSpring(rawRotate, { stiffness: 50, damping: 30, mass: 0.45 });

  useEffect(() => {
    const t = window.setTimeout(() => setBurstShow(false), 1100);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <div
      ref={portraitRef}
      className="relative mx-auto aspect-square w-[min(100%,340px)] sm:w-[min(100%,440px)] lg:w-[min(100%,500px)]"
    >
      {/* Halo derrière, même centre */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 z-0 h-[72%] w-[72%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-gold-400/35 via-blue-500/20 to-transparent blur-3xl" />

      {/* Pastilles — centre géométrique 50% / 50% */}
      {orbitRoles.map((role, index) => {
        const baseAngle = (index / orbitRoles.length) * 360 - 90;
        return (
          <OrbitBadge
            key={role}
            role={role}
            baseAngle={baseAngle}
            rotate={rotate}
          />
        );
      })}

      {/*
        Wrapper STATIQUE pour le centrage (left/top + translate).
        Framer Motion ne doit PAS gérer le transform ici, sinon le -translate est écrasé.
      */}
      <div className="absolute left-1/2 top-1/2 z-20 w-[58%] -translate-x-1/2 -translate-y-1/2 sm:w-[56%] lg:w-[54%]">
        <PhotoBurst show={burstShow} />

        <div className="hero-photo-core overflow-hidden [overflow:clip] rounded-[1.35rem] border-2 border-gold-400/70 shadow-[0_0_50px_rgba(212,175,55,0.4)] sm:rounded-[1.75rem]">
          <img
            src={portraitPhotos.hero}
            alt={site.name}
            width={680}
            height={900}
            fetchPriority="high"
            className="haut-image aspect-[3/4] h-auto w-full object-cover object-[center_18%]"
          />
        </div>
      </div>
    </div>
  );
};

const Hero = () => {
  const [showCanvas, setShowCanvas] = useState(false);
  const { t, lang } = usePreferences();

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)').matches;
    setShowCanvas(desktop);
  }, []);

  const contactInfo = [
    { icon: Mail, text: site.email, link: mailto },
    { icon: Phone, text: site.phone, link: telLink },
    { icon: MapPin, text: site.location, link: site.mapsUrl },
  ];

  const title = lang === 'en' ? 'Full Stack Developer' : site.title;
  const tagline = t.hero.tagline;

  return (
    <section id="hero" className="relative min-h-[100svh] overflow-hidden px-4 pb-16 pt-24 sm:px-6 lg:px-8">
      <div className="hero-bg absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(212,175,55,0.14),transparent_42%),radial-gradient(circle_at_85%_10%,rgba(37,99,235,0.18),transparent_40%),linear-gradient(180deg,#020617,#0b1224 55%,#020617)]" />

      {showCanvas && (
        <Suspense fallback={null}>
          <HeroCanvas />
        </Suspense>
      )}

      <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-6">
        <div className="order-2 space-y-8 lg:order-1">
          <p className="font-display text-2xl text-gold-300 sm:text-3xl">
            {t.hero.hello}
          </p>

          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.28em] text-gold-400">
              {title}
            </p>
            <h1 className="haut-titre font-display text-5xl leading-[1.06] sm:text-7xl">
              <span className="ligne-cache">
                <span className="ligne block text-white" style={{ '--i': 0 } as CSSProperties}>
                  {t.hero.iAm}
                </span>
              </span>
              <span className="ligne-cache">
                <span className="ligne gold-shimmer block pb-1" style={{ '--i': 1 } as CSSProperties}>
                  {site.firstName}
                </span>
              </span>
              <span className="ligne-cache">
                <span className="ligne block text-gold-400" style={{ '--i': 2 } as CSSProperties}>
                  {site.lastName}
                </span>
              </span>
            </h1>
          </div>

          <p className="max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
            {tagline}
          </p>

          <div className="flex flex-wrap gap-3">
            {contactInfo.map((info) => (
              <a
                key={info.text}
                href={info.link}
                target={info.link.startsWith('http') ? '_blank' : undefined}
                rel={info.link.startsWith('http') ? 'noopener noreferrer' : undefined}
                className="glass-card group flex items-center gap-3 rounded-2xl px-4 py-3 transition hover:border-gold-400/50"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-500/15 text-gold-300">
                  <info.icon size={18} />
                </span>
                <span className="text-sm font-medium text-slate-100 group-hover:text-gold-200">{info.text}</span>
              </a>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => scrollToSection('projects')}
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-gold-500 via-gold-400 to-gold-300 px-6 py-3.5 text-sm font-semibold text-slate-950 shadow-lg shadow-gold-500/30 transition hover:scale-[1.03]"
            >
              {t.hero.viewProjects}
              <ArrowRight size={18} />
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('contact')}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-gold-400/50 px-6 py-3.5 text-sm font-semibold text-gold-200 transition hover:bg-gold-500/10"
            >
              {t.hero.contactMe}
            </button>
            <a
              href={site.cvHref}
              download={site.cvFileName}
              className="inline-flex items-center gap-2 rounded-2xl border border-white/15 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-gold-400/60 hover:text-gold-200"
            >
              <Download size={18} />
              {t.hero.downloadCv}
            </a>
          </div>

          <div className="flex items-center gap-3">
            {[
              { href: socialLinks.github, icon: Github, label: 'GitHub' },
              { href: socialLinks.linkedin, icon: Linkedin, label: 'LinkedIn' },
              { href: socialLinks.instagram, icon: Instagram, label: 'Instagram' },
            ].map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 text-slate-200 transition hover:border-gold-400 hover:text-gold-300"
              >
                <social.icon size={18} />
              </a>
            ))}
          </div>
        </div>

        <div className="relative order-1 flex w-full justify-center px-1 py-6 sm:px-2 sm:py-4 lg:order-2 lg:py-2">
          <OrbitPortrait />
        </div>
      </div>
    </section>
  );
};

export default Hero;
