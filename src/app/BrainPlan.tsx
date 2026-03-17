"use client";
// src/app/BrainPlan.tsx — toda la lógica client-side acá

import React, { useState } from 'react';
import { generarPlanEstudio } from '../services/api';
import { MateriaInput, PlanDeEstudio, DiaCronograma } from '../types';

function formatearFecha(fechaISO: string): string {
  const fecha = new Date(fechaISO);
  return fecha.toLocaleDateString('es-AR', {
    weekday: 'long', day: 'numeric', month: 'long',
  });
}

function colorBorde(dia: DiaCronograma, total: number): string {
  if (dia.diaNumero === total) return 'border-l-yellow-400';
  if (dia.diaNumero <= Math.ceil(total * 0.33)) return 'border-l-[#4ade80]';
  if (dia.diaNumero <= Math.ceil(total * 0.66)) return 'border-l-blue-400';
  return 'border-l-purple-400';
}

function colorFondo(dia: DiaCronograma, total: number): string {
  if (dia.diaNumero === total) return 'bg-yellow-400/5';
  if (dia.diaNumero <= Math.ceil(total * 0.33)) return 'bg-[#4ade80]/5';
  if (dia.diaNumero <= Math.ceil(total * 0.66)) return 'bg-blue-400/5';
  return 'bg-purple-400/5';
}

function getEmoji(dia: DiaCronograma, total: number): string {
  if (dia.diaNumero === total) return '🔁';
  if (dia.horasEstimadas >= 3) return '🔥';
  if (dia.horasEstimadas >= 2) return '📚';
  return '✏️';
}

// ─── Pantalla Plan ───────────────────────────────────────────────────────────

function PantallaPlan({ plan, onNuevoPlan }: { plan: PlanDeEstudio; onNuevoPlan: () => void }) {
  const totalHoras = plan.cronograma.reduce((acc, d) => acc + d.horasEstimadas, 0);

  return (
    <div className="relative z-10 max-w-3xl mx-auto pt-16 px-4 pb-16">
      <div className="bg-[#141414] border border-[#27272a] rounded-2xl p-6 md:p-8 mb-6 shadow-2xl">
        <div className="flex items-start justify-between flex-wrap gap-3 mb-6">
          <div>
            <p className="text-[#4ade80] text-sm font-medium mb-1">Plan generado para</p>
            <h2 className="text-2xl md:text-3xl font-bold text-white">{plan.tituloMateria}</h2>
            <p className="text-[#71717a] text-sm mt-1">
              Parcial: <span className="text-white capitalize">{formatearFecha(plan.fechaParcial)}</span>
            </p>
          </div>
          <button onClick={onNuevoPlan} className="text-[#a1a1aa] hover:text-white text-sm flex items-center gap-1 transition-colors">
            ← Nuevo plan
          </button>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {[
            { valor: plan.diasTotales, label: 'días de estudio' },
            { valor: `${totalHoras}h`, label: 'horas totales' },
            { valor: `${(totalHoras / plan.diasTotales).toFixed(1)}h`, label: 'promedio/día' },
          ].map((s) => (
            <div key={s.label} className="bg-[#0d0d0d] border border-[#27272a] rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-[#4ade80]">{s.valor}</p>
              <p className="text-xs text-[#71717a] mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-3 mb-4 px-1">
        {[
          { color: 'bg-[#4ade80]', label: 'Etapa inicial' },
          { color: 'bg-blue-400', label: 'Desarrollo' },
          { color: 'bg-purple-400', label: 'Cierre' },
          { color: 'bg-yellow-400', label: 'Repaso final' },
        ].map((l) => (
          <span key={l.label} className="flex items-center gap-1.5 text-xs text-[#a1a1aa]">
            <span className={`w-2 h-2 rounded-full ${l.color} inline-block`} />
            {l.label}
          </span>
        ))}
      </div>

      <div className="space-y-3">
        {plan.cronograma.map((dia) => (
          <div
            key={dia.id}
            className={`border-l-4 rounded-r-xl p-4 transition-all hover:brightness-110 ${colorBorde(dia, plan.diasTotales)} ${colorFondo(dia, plan.diasTotales)}`}
          >
            <div className="flex items-start justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="text-lg">{getEmoji(dia, plan.diasTotales)}</span>
                <p className="font-semibold text-white text-sm">
                  Día {dia.diaNumero} —{' '}
                  <span className="capitalize text-[#a1a1aa] font-normal">{formatearFecha(dia.fechaAsignada)}</span>
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs px-2 py-1 bg-[#1a1a1a] border border-[#27272a] rounded-full text-[#a1a1aa]">
                  ⏱ {dia.horasEstimadas}h
                </span>
                {dia.paginasAsignadas && dia.paginasAsignadas !== 'Sin páginas específicas' && (
                  <span className="text-xs px-2 py-1 bg-[#1a1a1a] border border-[#27272a] rounded-full text-[#a1a1aa]">
                    📄 {dia.paginasAsignadas}
                  </span>
                )}
              </div>
            </div>
            <p className="mt-2 text-[#d4d4d8] text-sm leading-relaxed">{dia.temasALeer}</p>
          </div>
        ))}
      </div>

      <button
        onClick={onNuevoPlan}
        className="mt-8 w-full border-2 border-dashed border-[#27272a] hover:border-[#4ade80] text-[#a1a1aa] hover:text-[#4ade80] py-4 rounded-xl font-medium text-sm transition-all"
      >
        + Generar otro plan
      </button>
    </div>
  );
}

// ─── Pantalla Formulario ─────────────────────────────────────────────────────

function PantallaFormulario({ onPlanGenerado }: { onPlanGenerado: (p: PlanDeEstudio) => void }) {
  const [titulo, setTitulo] = useState('');
  const [contenidos, setContenidos] = useState('');
  const [fecha, setFecha] = useState('');
  const [archivo, setArchivo] = useState<File | null>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const manana = new Date();
  manana.setDate(manana.getDate() + 1);
  const fechaMinima = manana.toISOString().split('T')[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!archivo) { setError('Tenés que subir el PDF del material de estudio.'); return; }
    setCargando(true);
    try {
      const paquete: MateriaInput = {
        tituloMateria: titulo,
        contenidosSolicitados: contenidos,
        fechaParcial: new Date(fecha + 'T12:00:00'),
        archivoPDF: archivo,
      };
      const plan = await generarPlanEstudio(paquete);
      onPlanGenerado(plan);
    } catch (err: any) {
      setError(err.message || 'Algo salió mal. ¿Está prendido el backend?');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="relative z-10 max-w-3xl mx-auto pt-20 px-4 pb-12">
      <div className="bg-[#141414] border border-[#27272a] rounded-2xl p-6 md:p-10 shadow-2xl">
        <div className="mb-8">
          <h2 className="text-2xl md:text-3xl font-bold mb-2 text-white">Configurar Plan</h2>
          <p className="text-[#a1a1aa]">Completá los datos para generar tu cronograma a medida.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex flex-col gap-2">
            <label className="font-medium text-sm text-[#e4e4e7]">Título de la Materia</label>
            <input type="text" required value={titulo} onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ej: Análisis Matemático I"
              className="p-4 rounded-xl border border-[#3f3f46] focus:outline-none focus:border-[#4ade80] bg-[#0d0d0d] text-white transition-all" />
          </div>
          <div className="flex flex-col gap-2">
            <label className="font-medium text-sm text-[#e4e4e7]">Temas a evaluar</label>
            <textarea required value={contenidos} onChange={(e) => setContenidos(e.target.value)} rows={4}
              placeholder="Pegá acá los temas del programa..."
              className="p-4 rounded-xl border border-[#3f3f46] focus:outline-none focus:border-[#4ade80] bg-[#0d0d0d] text-white resize-none transition-all" />
          </div>
          <div className="flex flex-col gap-2">
            <label className="font-medium text-sm text-[#e4e4e7]">Fecha límite (Parcial)</label>
            <input type="date" required min={fechaMinima} value={fecha} onChange={(e) => setFecha(e.target.value)}
              className="p-4 rounded-xl border border-[#3f3f46] focus:outline-none focus:border-[#4ade80] bg-[#0d0d0d] text-white transition-all [color-scheme:dark]" />
          </div>
          <div className="flex flex-col gap-2">
            <label className="font-medium text-sm text-[#e4e4e7]">Material (PDF)</label>
            <label htmlFor="archivo-pdf"
              className="border-2 border-dashed border-[#3f3f46] hover:border-[#4ade80] rounded-xl p-10 flex flex-col items-center justify-center bg-[#0d0d0d] hover:bg-[#111827] transition-all cursor-pointer">
              {archivo ? (
                <div className="text-center">
                  <p className="text-[#4ade80] font-medium">📄 {archivo.name}</p>
                  <p className="text-xs text-[#71717a] mt-1">{(archivo.size / 1024 / 1024).toFixed(2)} MB · Click para cambiar</p>
                </div>
              ) : (
                <>
                  <span className="text-white font-medium text-center">Subir documento PDF</span>
                  <span className="text-sm text-[#4ade80] mt-1">Máximo 10MB</span>
                </>
              )}
              <input type="file" id="archivo-pdf" className="hidden" accept=".pdf"
                onChange={(e) => setArchivo(e.target.files ? e.target.files[0] : null)} />
            </label>
          </div>
          {error && (
            <div className="flex items-start gap-2 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">
              <span>⚠️</span><span>{error}</span>
            </div>
          )}
          <button type="submit" disabled={cargando}
            className="mt-2 w-full bg-white text-black font-bold text-lg py-4 rounded-xl transition-all hover:bg-gray-200 disabled:bg-[#3f3f46] disabled:text-[#71717a] disabled:cursor-not-allowed flex items-center justify-center gap-2">
            {cargando ? (
              <>
                <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Generando magia con IA...
              </>
            ) : 'Generar Plan Mágico ✨'}
          </button>
        </form>
      </div>
    </div>
  );
}

// ─── Componente principal ────────────────────────────────────────────────────

export default function BrainPlan() {
  const [vista, setVista] = useState<'inicio' | 'formulario' | 'plan'>('inicio');
  const [planGenerado, setPlanGenerado] = useState<PlanDeEstudio | null>(null);

  const handlePlanGenerado = (plan: PlanDeEstudio) => {
    setPlanGenerado(plan);
    setVista('plan');
  };

  const handleNuevoPlan = () => {
    setPlanGenerado(null);
    setVista('inicio');
  };

  return (
    <main className="min-h-screen bg-[#0d0d0d] text-white font-sans relative overflow-x-hidden">
      <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[600px] md:w-[800px] h-[300px] md:h-[400px] bg-[#22c55e]/10 blur-[120px] rounded-full pointer-events-none" />

      {vista === 'inicio' && (
        <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4">
          <h1 className="text-4xl md:text-6xl font-bold text-center tracking-tight mb-4">
            <span className="text-[#4ade80]">BrainPlan</span>
          </h1>
          <p className="text-[#a1a1aa] text-lg md:text-xl max-w-xl text-center mb-10">
            Aún no tenés planes de estudio activos. Subí tu material y dejá que la IA organice tus tiempos.
          </p>
          <button onClick={() => setVista('formulario')}
            className="bg-white text-black font-semibold text-lg px-8 py-4 rounded-xl flex items-center gap-3 hover:bg-gray-200 transition-all hover:scale-105">
            Agregar nuevo plan
          </button>
        </div>
      )}

      {vista === 'formulario' && (
        <>
          <div className="relative z-10 max-w-3xl mx-auto pt-8 px-4">
            <button onClick={() => setVista('inicio')} className="text-[#a1a1aa] hover:text-white flex items-center gap-2 transition-colors">
              ← Volver al inicio
            </button>
          </div>
          <PantallaFormulario onPlanGenerado={handlePlanGenerado} />
        </>
      )}

      {vista === 'plan' && planGenerado && (
        <PantallaPlan plan={planGenerado} onNuevoPlan={handleNuevoPlan} />
      )}
    </main>
  );
}