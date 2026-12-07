"use client";

import React from "react";
import { UnoptImage } from "@/components/ui/unopt-image";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

interface ProgramaResumen {
  id: number;
  titulo: string;
  slug: string;
  tipo: string;
  imagen: string;
}

interface PosgradoFluidProps {
  maestrias: ProgramaResumen[];
  doctorados: ProgramaResumen[];
}

/**
 * CARD EDITORIAL: El centro del diseño. Visual, compacta y elegante.
 */
function VisualProgramCard({ programa }: { programa: ProgramaResumen }) {
  const basePath = programa.tipo === "maestria" ? "/posgrado/maestrias" : "/posgrado/doctorados";
  
  return (
    <Link 
      href={`${basePath}/${programa.slug}`}
      className="group relative block aspect-video w-full overflow-hidden rounded-xl border border-white/10 bg-brand-900 shadow-lg transition-all duration-500 hover:border-uncp-gold/50 hover:shadow-uncp-gold/5"
    >
      <UnoptImage
        src={programa.imagen}
        alt={programa.titulo}
        fill
        className="object-cover transition-transform duration-300 group-hover:scale-[1.03] opacity-70 group-hover:opacity-100"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent z-10" />
      <div className="absolute inset-x-0 bottom-0 z-20 p-4">
        <h4 className="font-serif text-sm md:text-base font-bold text-white group-hover:text-uncp-gold transition-colors leading-tight">
          {programa.titulo}
        </h4>
      </div>
    </Link>
  );
}

export default function PosgradoFluid({ maestrias, doctorados }: PosgradoFluidProps) {
  return (
    <section className="relative w-full bg-brand-950">
      
      {/* ── FONDO ATMOSFÉRICO (FIJO Y VISIBLE) ──────────────────────── */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          <UnoptImage 
            src="/images/fondouncp1920x1080.webp" 
            alt="" 
            fill 
            className="object-cover opacity-45 grayscale brightness-[0.5]" 
          />
          <div className="absolute inset-0 bg-gradient-to-b from-brand-950/60 via-brand-950/10 to-brand-950/90" />
        </div>
      </div>

      <div className="page-shell-wide relative z-10">
        <div className="grid lg:grid-cols-12 gap-8">
          
          {/* LADO IZQUIERDO: ANCLA INSTITUCIONAL (STICKY) */}
          <aside className="lg:col-span-3 py-12 lg:sticky lg:top-0 lg:h-screen flex flex-col justify-between border-r border-white/5">
            <div className="space-y-6">
               <div className="h-12 w-12 relative opacity-90">
                  <UnoptImage src="/images/logo-posgrado-educacion.webp" alt="" fill className="object-contain" />
               </div>
               <h2 className="font-serif text-4xl font-black leading-tight tracking-tight text-white">
                 Oferta académica
               </h2>
            </div>

            <div className="space-y-4 pb-8">
               <Link href="/posgrado/nosotros" className="group flex items-center gap-3 text-white hover:text-uncp-gold transition-all">
                  <span className="text-sm font-bold underline-offset-4 group-hover:underline">Conoce la Unidad</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
               </Link>
            </div>
          </aside>

          {/* LADO DERECHO: FLUJO DE CONTENIDO (COMPACTADO) */}
          <main className="lg:col-span-9 py-12 space-y-12">
            
            {/* 02. MAESTRÍAS (LISTADO COMPLETO) */}
            <article className="space-y-4">
               <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <h4 className="font-serif text-xl font-black text-white">Maestrías</h4>
                  <Link href="/posgrado/maestrias" className="text-sm font-bold text-uncp-gold underline-offset-4 hover:text-white hover:underline">Ver todas</Link>
               </div>
               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {maestrias.map(m => <VisualProgramCard key={m.id} programa={m} />)}
               </div>
            </article>

            {/* 03. DOCTORADOS (LISTADO COMPLETO) */}
            <article className="space-y-4">
               <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <h4 className="font-serif text-xl font-black text-white">Doctorado</h4>
                  <Link href="/posgrado/doctorados" className="text-sm font-bold text-uncp-gold underline-offset-4 hover:text-white hover:underline">Ver todos</Link>
               </div>
               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {doctorados.map(d => <VisualProgramCard key={d.id} programa={d} />)}
               </div>
            </article>

            {/* Formación continua */}
            <article className="flex flex-col items-start gap-4 border-t border-white/15 pt-6 md:flex-row md:items-center md:justify-between">
               <div>
                  <h4 className="font-serif text-xl font-black text-white">Diplomados, cursos y talleres</h4>
                  <p className="mt-1 text-sm text-white/70">Formación continua de corta duración.</p>
               </div>
               <Link href="/posgrado/formacion-continua" className="shrink-0 text-sm font-bold text-uncp-gold underline-offset-4 hover:text-white hover:underline">
                  Ver formación continua
               </Link>
            </article>

            {/* 04. DOCENTES */}
            <article className="flex flex-col items-start gap-4 border-t border-white/15 pt-6 md:flex-row md:items-center md:justify-between">
               <div>
                  <h4 className="font-serif text-xl font-black text-white">Plana docente</h4>
                  <p className="mt-1 text-sm text-white/70">Conoce a los docentes de la Unidad de Posgrado.</p>
               </div>
               <Link href="/posgrado/plana-docente" className="shrink-0 rounded-md bg-uncp-gold px-5 py-2.5 text-sm font-bold text-brand-950 transition-colors hover:bg-gold-300">
                  Ver docentes
               </Link>
            </article>

          </main>
        </div>
      </div>
    </section>
  );
}
