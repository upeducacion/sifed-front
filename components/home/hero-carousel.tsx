"use client";

import Link from "next/link";
import { UnoptImage } from "@/components/ui/unopt-image";
import { ArrowRight, ChevronRight, ChevronLeft } from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence, Variants, useReducedMotion } from "framer-motion";

const AUTOPLAY_DELAY = 12000;

interface Slide {
  id: number;
  src: string;
  alt: string;
  badge: string;
  preTitle: string;
  title: string;
  subtitle: string;
  description: string;
  stats: { iconName: string; label: string; value: string }[];
  curriculumLink: string;
  inscripcionLink: string;
}

interface HeroCarouselProps {
  slides: Slide[];
}

// Variantes

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 10, filter: "blur(3px)" },
  visible: (delay = 0) => ({
    opacity: 1, y: 0, filter: "blur(0px)",
    transition: {
      delay: delay * 0.7,
      duration: 0.32,
      ease: [0.22, 1, 0.36, 1] as const
    },
  }),
  exit: { opacity: 0, y: -6, filter: "blur(2px)", transition: { duration: 0.18 } },
};

export default function HeroCarousel({ slides }: HeroCarouselProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const reduceMotion = useReducedMotion();
  const total = slides.length;
  const scrollSnaps = slides;

  const scrollTo = useCallback((i: number) => setSelectedIndex(i), []);
  const scrollPrev = useCallback(() => setSelectedIndex((i) => (i - 1 + total) % total), [total]);
  const scrollNext = useCallback(() => setSelectedIndex((i) => (i + 1) % total), [total]);

  // Pasa sola cada AUTOPLAY_DELAY; al elegir una a mano el reloj vuelve a empezar
  useEffect(() => {
    if (total < 2) return;
    const t = setTimeout(scrollNext, AUTOPLAY_DELAY);
    return () => clearTimeout(t);
  }, [selectedIndex, total, scrollNext]);

  const slide = slides[selectedIndex] ?? slides[0];

  return (
    <section className="relative w-full min-h-screen bg-brand-950 overflow-hidden group/hero" aria-label="Carrusel de Programas Académicos Destacados">

      {/* Fondo fijo de la UNCP: es igual en todas, así que no se desliza; solo cambia la persona */}
      <div className="absolute inset-0 overflow-hidden">
        <UnoptImage
          src="/images/fondouncp1920x1080.webp" alt="" aria-hidden fill
          quality={75}
          sizes="100vw"
          className="object-cover object-center opacity-50"
          priority
        />

        {/* Círculo de acento detrás de la persona; se reconstruye en cada diapositiva */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`aro-${slide.id}`}
            aria-hidden="true"
            initial={reduceMotion ? false : { opacity: 0, scale: 0.82 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-[9%] top-[16%] hidden aspect-square h-[62%] rounded-full border border-uncp-gold/35 lg:block"
          />
        </AnimatePresence>

        {/* Persona: entra desde la derecha con un leve desenfoque y sale hacia la izquierda */}
        <div className="absolute inset-y-[9%] right-[5%] hidden w-[42%] lg:block">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={slide.id}
              className="absolute inset-0"
              initial={reduceMotion ? false : { opacity: 0, x: 70, scale: 0.95, filter: "blur(8px)" }}
              animate={{ opacity: 1, x: 0, scale: 1, filter: "blur(0px)" }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -40, scale: 0.98, filter: "blur(6px)" }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            >
              <motion.div
                className="relative h-full w-full"
                              >
                <UnoptImage
                  src={slide.src} alt={slide.alt} fill
                  quality={85}
                  sizes="45vw"
                  className="object-contain object-bottom drop-shadow-2xl"
                  priority
                />
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Overlays */}
      {/* Móvil: velo uniforme. Desktop: solo oscurece la mitad del texto y deja el afiche nítido */}
      <div aria-hidden="true" className="absolute inset-0 z-[1] bg-brand-950/75 lg:bg-transparent lg:bg-gradient-to-r lg:from-brand-950/95 lg:via-brand-950/70 lg:via-40% lg:to-transparent lg:to-55% pointer-events-none" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 z-[1] h-32 bg-gradient-to-t from-brand-950/90 to-transparent pointer-events-none" />

      {/* Contenido principal */}
      <div className="absolute inset-0 z-10 flex items-center px-8 md:px-16 xl:px-24 pointer-events-none">
        <div className="w-full flex items-center justify-between gap-8 xl:gap-12">

          {/* Texto (izquierda) */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`text-${selectedIndex}`}
              className="flex-1 max-w-4xl lg:max-w-[48%] pointer-events-auto"
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              {slide.preTitle && (
                <motion.span
                  variants={fadeUp} custom={0.05}
                  className="block text-uncp-gold font-semibold text-sm md:text-base mb-3 drop-shadow-md"
                >
                  {slide.preTitle}
                </motion.span>
              )}

              {/* Título */}
              <h1 className="font-serif text-4xl md:text-5xl xl:text-6xl [@media(max-height:820px)]:xl:text-5xl 2xl:text-7xl font-black leading-[1.05] text-white tracking-tighter mb-5 drop-shadow-xl">
                {slide.title.split(" ").map((word, i) => (
                  <motion.span
                    key={`${selectedIndex}-w${i}`}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0, rotateX: 0 }}
                    exit={{ opacity: 0, y: -16 }}
                    transition={{ delay: 0.12 + i * 0.04, duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                    className="inline-block mr-[0.28em] last:mr-0"
                  >
                    {word}
                  </motion.span>
                ))}
              </h1>

              {/* Subtítulo */}
              <motion.p
                variants={fadeUp} custom={0.45}
                className="text-base md:text-xl font-semibold text-uncp-gold mb-5 tracking-wide max-w-3xl"
              >
                {slide.subtitle}
              </motion.p>

              {/* Línea acento */}
              <motion.div
                variants={fadeUp} custom={0.52}
                aria-hidden="true"
                className="flex items-center gap-3 mb-6"
              >
                <div className="h-px w-10 bg-uncp-gold/80 rounded-full" />
                <div className="h-px flex-1 max-w-[4rem] bg-white/30 rounded-full" />
              </motion.div>

              {/* Descripción */}
              <motion.p
                variants={fadeUp} custom={0.6}
                className="text-sm md:text-base text-white/90 font-medium leading-relaxed mb-8 max-w-2xl"
              >
                {slide.description}
              </motion.p>

              {/* Botones */}
              <motion.div
                variants={fadeUp} custom={0.7}
                className="flex flex-col sm:flex-row gap-3"
              >
                <Link
                  href={slide.curriculumLink}
                  aria-label={`Conocer más detalles de la ${slide.title}`}
                  className="flex h-12 items-center justify-center gap-2 rounded-md bg-uncp-gold px-7 text-sm font-bold text-brand-950 transition-colors hover:bg-gold-300"
                >
                  Conocer más
                  <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                </Link>

                <Link
                  href={slide.inscripcionLink}
                  aria-label={`Guía de inscripción para la ${slide.title}`}
                  className="flex h-12 items-center justify-center rounded-md border border-white/50 px-7 text-sm font-bold text-white transition-colors hover:bg-white hover:text-brand-950"
                >
                  Guía de inscripción
                </Link>
              </motion.div>

              {/* Datos del programa: texto simple con separadores, sin cajitas ni íconos */}
              <motion.dl
                variants={fadeUp} custom={0.8}
                className="mt-8 hidden divide-x divide-white/25 md:flex [@media(max-height:820px)]:mt-5"
              >
                {slide.stats.map((stat) => (
                  <div key={stat.label} className="px-5 first:pl-0 last:pr-0">
                    <dt className="text-xs text-white/65">{stat.label}</dt>
                    <dd className="mt-0.5 text-sm font-bold text-white">{stat.value}</dd>
                  </div>
                ))}
              </motion.dl>
            </motion.div>
          </AnimatePresence>

        </div>
      </div>

      {/* Flechas */}
      <div className="absolute inset-y-0 left-0 right-0 z-20 flex items-center justify-between px-4 pointer-events-none">
        <button
          onClick={scrollPrev}
          className="h-10 w-10 rounded-full bg-white/10 backdrop-blur-md text-white border border-white/20 flex items-center justify-center pointer-events-auto opacity-0 group-hover/hero:opacity-100 transition-all duration-300 hover:bg-brand-600 hover:border-brand-600 hover:scale-110 focus:opacity-100"
          aria-label="Ver slide anterior"
        >
          <ChevronLeft aria-hidden="true" className="h-5 w-5" />
        </button>
        <button
          onClick={scrollNext}
          className="h-10 w-10 rounded-full bg-white/10 backdrop-blur-md text-white border border-white/20 flex items-center justify-center pointer-events-auto opacity-0 group-hover/hero:opacity-100 transition-all duration-300 hover:bg-brand-600 hover:border-brand-600 hover:scale-110 focus:opacity-100"
          aria-label="Ver slide siguiente"
        >
          <ChevronRight aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>

      {/* Barra de progreso + indicadores */}
      <div className="absolute bottom-0 left-0 right-0 z-20 flex flex-col gap-4 pb-6 px-8 md:px-16">

        {/* Línea de progreso */}
        <div aria-hidden="true" className="relative w-full h-px bg-white/20 rounded-full overflow-hidden">
          <motion.div
            key={selectedIndex}
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-uncp-gold/50 to-uncp-gold rounded-full"
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: AUTOPLAY_DELAY / 1000, ease: "linear" }}
          />
        </div>

        {/* Dots + contador */}
        <div className="flex items-center justify-between">
          <div className="flex gap-2 pointer-events-auto" role="tablist">
            {scrollSnaps.map((_, idx) => (
              <button
                key={idx}
                role="tab"
                aria-selected={idx === selectedIndex}
                onClick={() => scrollTo(idx)}
                aria-label={`Ir al slide ${idx + 1}`}
                className="focus-visible:outline-white focus-visible:outline-2 focus-visible:outline-offset-4 rounded-full"
              >
                <motion.span
                  animate={{
                    width: idx === selectedIndex ? "2rem" : "0.375rem",
                    backgroundColor: idx === selectedIndex ? "#e5b212" : "rgba(255,255,255,0.5)",
                  }}
                  transition={{ duration: 0.4 }}
                  className="block h-1.5 rounded-full"
                />
              </button>
            ))}
          </div>

          <span aria-live="polite" className="text-white/70 text-xs font-bold tabular-nums select-none">
            {String(selectedIndex + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
          </span>
        </div>
      </div>

    </section>
  );
}
