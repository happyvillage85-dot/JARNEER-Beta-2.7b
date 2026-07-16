import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Thermometer, Droplets, X, MessageSquare, Activity, TrendingDown, TrendingUp, Minus, FlaskConical, Clock, Cpu, ChevronRight } from 'lucide-react';
import type { Screen } from '../data/mockData';
import type { MicState } from '../components/MicButton';

// ─── Tank data (matches the mockup) ──────────────────────────────────────────
const TANKS = [
  { id: 'TQ-01', batch: '26-017', recipe: 'Golden Ale',  temp: 18.5, sg: 1.046, ph: 5.25, fermentation: 82, timeLeft: '3d 12h', status: 'activo' as const, trend: 'stable'   as const },
  { id: 'TQ-02', batch: '26-018', recipe: 'IPA',         temp: 17.8, sg: 1.046, ph: 5.18, fermentation: 74, timeLeft: '5d 04h', status: 'activo' as const, trend: 'stable'   as const },
  { id: 'TQ-03', batch: '26-019', recipe: 'APA',         temp: 18.7, sg: 1.048, ph: 4.35, fermentation: 92, timeLeft: '2d 14h', status: 'activo' as const, trend: 'dropping' as const },
  { id: 'TQ-04', batch: '26-020', recipe: 'Stout',       temp: 18.1, sg: 1.047, ph: 5.22, fermentation: 67, timeLeft: '6d 00h', status: 'activo' as const, trend: 'stable'   as const },
  { id: 'TQ-05', batch: '26-021', recipe: 'Session IPA', temp: 17.6, sg: 1.046, ph: 5.15, fermentation: 73, timeLeft: '5d 08h', status: 'activo' as const, trend: 'stable'   as const },
  { id: 'TQ-06', batch: '26-022', recipe: 'Lager',       temp: 18.2, sg: 1.047, ph: 5.20, fermentation: 88, timeLeft: '2d 18h', status: 'activo' as const, trend: 'rising'   as const },
];

type Tank = typeof TANKS[0];
type DetailTab = 'resumen' | 'graficas' | 'parametros' | 'historial';

interface HomeProps {
  micState: MicState;
  onMic: () => void;
  onNavigate: (s: Screen) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  mode: 'online' | 'bunker';
  onToggleMode: () => void;
}

export function Home({ onNavigate }: HomeProps) {
  const [selected, setSelected] = useState<Tank | null>(TANKS[2]); // TQ-03 selected by default
  const [tab, setTab] = useState<DetailTab>('resumen');

  return (
    <div className="flex h-full overflow-hidden">
      {/* ── Tank grid ── */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6">
        {/* Section label */}
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="live-dot" />
            <span className="font-mono text-[10px] uppercase tracking-[0.3em]" style={{ color: 'rgba(74,96,112,0.8)' }}>Fermentadores activos — 6/6</span>
          </div>
          <button onClick={() => onNavigate('fermentadores')}
            className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider transition-colors"
            style={{ color: '#00e1ff' }}
          >
            Ver todos <ChevronRight size={11} />
          </button>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-6">
          {TANKS.map((tank, i) => (
            <TankCard
              key={tank.id}
              tank={tank}
              delay={i * 0.05}
              selected={selected?.id === tank.id}
              onClick={() => { setSelected(tank); setTab('resumen'); }}
            />
          ))}
        </div>

        {/* Mobile detail (replaces side panel) */}
        <AnimatePresence>
          {selected && (
            <motion.div
              className="mt-4 md:hidden"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
            >
              <DetailPanel tank={selected} tab={tab} setTab={setTab} onClose={() => setSelected(null)} onNavigate={onNavigate} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Quick stats row */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <QuickStat label="Temperatura media" value="18.2°C" sub="Objetivo 18.0–19.0°C" color="#FFAA00" />
          <QuickStat label="SG promedio" value="1.047" sub="Fermentación activa" color="#00e1ff" />
          <QuickStat label="Fermentación media" value="79.3%" sub="6 tanques en proceso" color="#34d399" />
          <QuickStat label="Tiempo medio restante" value="4d 06h" sub="Estimado por IA" color="#FA6A00" />
        </div>

        {/* AI Core status */}
        <div className="mt-4 rounded-2xl p-4 flex items-center gap-4"
          style={{ background: 'rgba(6,12,20,0.7)', border: '1px solid rgba(255,170,0,0.1)', backdropFilter: 'blur(12px)' }}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
            style={{ background: 'rgba(255,170,0,0.1)', border: '1px solid rgba(255,170,0,0.25)' }}
          >
            <Cpu size={18} style={{ color: '#FFAA00' }} />
          </div>
          <div className="flex-1">
            <p className="font-mono text-[10px] uppercase tracking-widest" style={{ color: 'rgba(74,96,112,0.7)' }}>J.A.R.B.E.E.R. Core</p>
            <div className="flex items-center gap-4 mt-1">
              <CoreStat label="IA Core" value="Online" dot="#34d399" />
              <CoreStat label="Flujo de datos" value="Activo" dot="#34d399" />
              <CoreStat label="Aprendizaje" value="Continuo" dot="#FFAA00" />
              <CoreStat label="Sincronización" value="Tiempo real" dot="#34d399" />
            </div>
          </div>
          <button onClick={() => onNavigate('assistant')}
            className="shrink-0 flex items-center gap-2 rounded-xl px-4 py-2.5 font-display text-sm font-bold uppercase tracking-widest transition-all duration-200"
            style={{ background: 'rgba(255,170,0,0.1)', border: '1px solid rgba(255,170,0,0.3)', color: '#FFAA00' }}
          >
            <MessageSquare size={14} />
            Hablar con J.A.R.B.E.E.R.
          </button>
        </div>
      </div>

      {/* ── Detail panel — desktop only ── */}
      <AnimatePresence>
        {selected && (
          <motion.div
            key={selected.id}
            initial={{ opacity: 0, x: 32 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 32 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="hidden md:flex shrink-0 w-[360px] flex-col overflow-y-auto"
            style={{
              borderLeft: '1px solid rgba(255,255,255,0.07)',
              background: 'rgba(2,5,10,0.82)',
              backdropFilter: 'blur(24px)',
            }}
          >
            <DetailPanel tank={selected} tab={tab} setTab={setTab} onClose={() => setSelected(null)} onNavigate={onNavigate} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Tank Card ────────────────────────────────────────────────────────────────
function TankCard({ tank, delay, selected, onClick }: { tank: Tank; delay: number; selected: boolean; onClick: () => void }) {
  const TrendIcon = tank.trend === 'dropping' ? TrendingDown : tank.trend === 'rising' ? TrendingUp : Minus;
  const trendColor = tank.trend === 'dropping' ? '#00e1ff' : tank.trend === 'rising' ? '#34d399' : 'rgba(74,96,112,0.7)';

  return (
    <motion.button
      onClick={onClick}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -2, transition: { duration: 0.18 } }}
      whileTap={{ scale: 0.97 }}
      className="relative rounded-2xl p-4 text-left transition-all duration-200"
      style={{
        background: selected
          ? 'rgba(255,170,0,0.08)'
          : 'rgba(6,12,20,0.7)',
        border: selected
          ? '1.5px solid rgba(255,170,0,0.4)'
          : '1px solid rgba(255,255,255,0.07)',
        backdropFilter: 'blur(16px)',
        boxShadow: selected ? '0 0 24px rgba(255,170,0,0.12), inset 0 1px 0 rgba(255,170,0,0.08)' : 'none',
      }}
    >
      {/* Tank ID */}
      <div className="mb-2 flex items-center justify-between">
        <span className="font-display text-sm font-black" style={{ color: selected ? '#FFAA00' : 'rgba(255,170,0,0.8)' }}>{tank.id}</span>
        <TrendIcon size={12} style={{ color: trendColor }} />
      </div>

      {/* Status */}
      <div className="mb-3 flex items-center gap-1.5">
        <span className="h-1.5 w-1.5 rounded-full" style={{ background: '#34d399', boxShadow: '0 0 5px rgba(52,211,153,0.7)', animation: 'live-pulse 2s ease-in-out infinite' }} />
        <span className="font-mono text-[9px] font-bold uppercase tracking-widest" style={{ color: '#34d399' }}>Activo</span>
      </div>

      {/* Metrics */}
      <div className="space-y-1.5 mb-4">
        <div className="flex items-center gap-1.5">
          <Thermometer size={11} style={{ color: 'rgba(74,96,112,0.6)' }} />
          <span className="font-mono text-xs font-bold text-white">{tank.temp}°C</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Droplets size={11} style={{ color: 'rgba(74,96,112,0.6)' }} />
          <span className="font-mono text-xs font-bold text-white">{tank.sg.toFixed(3)} SG</span>
        </div>
      </div>

      {/* Fermentation % */}
      <div>
        <div className="font-display text-2xl font-black leading-none" style={{ color: selected ? '#FFAA00' : 'rgba(255,255,255,0.9)' }}>
          {tank.fermentation}%
        </div>
        <div className="font-mono text-[9px] uppercase tracking-widest mt-0.5" style={{ color: 'rgba(74,96,112,0.65)' }}>Fermentación</div>
        <div className="mt-2 h-1 overflow-hidden rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }}>
          <motion.div className="h-full rounded-full"
            style={{ background: selected ? 'linear-gradient(90deg,#FFAA00,#FA6A00)' : 'linear-gradient(90deg,rgba(255,170,0,0.6),rgba(250,106,0,0.6))' }}
            initial={{ width: 0 }}
            animate={{ width: `${tank.fermentation}%` }}
            transition={{ duration: 1, delay: delay + 0.2, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </div>

      {/* Recipe label */}
      <div className="mt-2.5">
        <span className="truncate font-mono text-[9px]" style={{ color: 'rgba(74,96,112,0.7)' }}>{tank.recipe}</span>
      </div>

      {/* Selected indicator */}
      {selected && (
        <motion.div layoutId="tank-selector"
          className="absolute inset-0 rounded-2xl pointer-events-none"
          style={{ border: '1.5px solid rgba(255,170,0,0.5)', boxShadow: 'inset 0 0 20px rgba(255,170,0,0.04)' }}
        />
      )}
    </motion.button>
  );
}

// ─── Detail Panel ─────────────────────────────────────────────────────────────
function DetailPanel({ tank, tab, setTab, onClose, onNavigate }: {
  tank: Tank; tab: DetailTab; setTab: (t: DetailTab) => void; onClose: () => void; onNavigate: (s: Screen) => void;
}) {
  const TABS: { id: DetailTab; label: string }[] = [
    { id: 'resumen', label: 'Resumen' },
    { id: 'graficas', label: 'Gráficas' },
    { id: 'parametros', label: 'Parámetros' },
    { id: 'historial', label: 'Historial' },
  ];

  const sgFinal = (tank.sg - 0.037).toFixed(3);
  const daysLeft = Math.ceil(parseFloat(tank.timeLeft));

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-5 pt-4 pb-3 shrink-0" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
        <div className="flex items-center justify-between mb-3">
          <div>
            <span className="font-display text-base font-black" style={{ color: '#FFAA00' }}>{tank.id}</span>
            <span className="ml-2 font-mono text-[10px] uppercase tracking-wider" style={{ color: 'rgba(74,96,112,0.7)' }}>Detalle de fermentación</span>
          </div>
          <button onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-lg transition-colors"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.07)' }}
          >
            <X size={13} style={{ color: 'rgba(74,96,112,0.7)' }} />
          </button>
        </div>
        {/* Tabs */}
        <div className="flex gap-0.5">
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className="flex-1 rounded-lg py-1.5 font-mono text-[9px] uppercase tracking-wider transition-all duration-150"
              style={{
                background: tab === t.id ? 'rgba(255,170,0,0.1)' : 'transparent',
                border: tab === t.id ? '1px solid rgba(255,170,0,0.2)' : '1px solid transparent',
                color: tab === t.id ? '#FFAA00' : 'rgba(74,96,112,0.65)',
              }}
            >{t.label}</button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
        <AnimatePresence mode="wait">
          {tab === 'resumen' && (
            <motion.div key="resumen" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">

              {/* Status row */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl p-3" style={{ background: 'rgba(52,211,153,0.06)', border: '1px solid rgba(52,211,153,0.15)' }}>
                  <p className="font-mono text-[8px] uppercase tracking-wider mb-1" style={{ color: 'rgba(52,211,153,0.7)' }}>Estado actual</p>
                  <p className="font-display text-lg font-black" style={{ color: '#34d399' }}>Activo</p>
                </div>
                <div className="rounded-xl p-3" style={{ background: 'rgba(255,170,0,0.06)', border: '1px solid rgba(255,170,0,0.18)' }}>
                  <p className="font-mono text-[8px] uppercase tracking-wider mb-1" style={{ color: 'rgba(255,170,0,0.7)' }}>Fermentación</p>
                  <p className="font-display text-lg font-black" style={{ color: '#FFAA00' }}>{tank.fermentation}%</p>
                </div>
              </div>

              {/* Three metric tiles */}
              <div className="grid grid-cols-3 gap-2">
                <MetricTile label="Temperatura" value={`${tank.temp}°C`} sub={`Rango óptimo: ${(tank.temp-0.8).toFixed(1)}-${(tank.temp+0.3).toFixed(1)}°C`} color="#FFAA00" />
                <MetricTile label="Densidad (SG)" value={tank.sg.toFixed(3)} sub="Objetivo: 1.010-1.012" color="#00e1ff" />
                <MetricTile label="pH Actual" value={tank.ph.toFixed(2)} sub="Rango óptimo: 4.20-4.60" color="#34d399" />
              </div>

              {/* IA Prediction */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl p-3" style={{ background: 'rgba(255,170,0,0.04)', border: '1px solid rgba(255,170,0,0.12)' }}>
                  <div className="flex items-center gap-1.5 mb-2">
                    <Cpu size={11} style={{ color: '#FFAA00' }} />
                    <span className="font-mono text-[8px] uppercase tracking-wider" style={{ color: '#FFAA00' }}>Predicción IA</span>
                  </div>
                  <p className="font-sans text-xs leading-relaxed" style={{ color: 'rgba(180,200,216,0.85)' }}>
                    La fermentación alcanzará su punto final en
                  </p>
                  <p className="mt-1 font-display text-base font-bold" style={{ color: '#FFAA00' }}>{tank.timeLeft}</p>
                </div>
                <div className="rounded-xl p-3" style={{ background: 'rgba(0,225,255,0.04)', border: '1px solid rgba(0,225,255,0.12)' }}>
                  <p className="font-mono text-[8px] uppercase tracking-wider mb-2" style={{ color: 'rgba(0,225,255,0.7)' }}>Densidad final est.</p>
                  <p className="font-display text-xl font-black" style={{ color: '#00e1ff' }}>{sgFinal} SG</p>
                </div>
              </div>

              {/* Recommendation */}
              <div className="rounded-xl p-3.5" style={{ background: 'rgba(255,170,0,0.04)', border: '1px solid rgba(255,170,0,0.1)' }}>
                <div className="flex items-center gap-2 mb-2">
                  <Activity size={12} style={{ color: '#FFAA00' }} />
                  <span className="font-mono text-[9px] uppercase tracking-wider font-bold" style={{ color: '#FFAA00' }}>Recomendación de J.A.R.B.E.E.R.</span>
                </div>
                <div className="space-y-1">
                  {getRecommendations(tank).map((r, i) => (
                    <p key={i} className="font-sans text-[11px] leading-relaxed flex items-center gap-2" style={{ color: 'rgba(180,200,216,0.85)' }}>
                      <span className="h-1 w-1 rounded-full shrink-0" style={{ background: '#FFAA00' }} />{r}
                    </p>
                  ))}
                </div>
              </div>

              {/* Lote info */}
              <div className="flex items-center justify-between rounded-xl px-3.5 py-2.5"
                style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.06)' }}
              >
                <div className="flex items-center gap-2">
                  <FlaskConical size={12} style={{ color: 'rgba(74,96,112,0.65)' }} />
                  <span className="font-mono text-[10px]" style={{ color: 'rgba(74,96,112,0.75)' }}>Lote {tank.batch} · {tank.recipe}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock size={11} style={{ color: 'rgba(74,96,112,0.55)' }} />
                  <span className="font-mono text-[10px]" style={{ color: 'rgba(74,96,112,0.75)' }}>{tank.timeLeft} restante</span>
                </div>
              </div>
            </motion.div>
          )}

          {tab === 'graficas' && (
            <motion.div key="graficas" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
              <div className="rounded-xl p-3" style={{ background: 'rgba(6,12,20,0.6)', border: '1px solid rgba(255,255,255,0.07)' }}>
                <div className="flex items-center gap-3 mb-3">
                  <p className="font-mono text-[10px] uppercase tracking-wider font-bold text-white">Curva de fermentación</p>
                  <div className="flex items-center gap-3 ml-auto">
                    <div className="flex items-center gap-1.5">
                      <div className="w-4 h-0.5 rounded-full" style={{ background: '#FFAA00' }} />
                      <span className="font-mono text-[8px]" style={{ color: 'rgba(74,96,112,0.7)' }}>Temperatura (°C)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-4 h-0.5 rounded-full" style={{ background: '#00e1ff', borderTop: '2px dashed #00e1ff' }} />
                      <span className="font-mono text-[8px]" style={{ color: 'rgba(74,96,112,0.7)' }}>Densidad (SG)</span>
                    </div>
                  </div>
                </div>
                <FermentationChart fermentation={tank.fermentation} />
              </div>
            </motion.div>
          )}

          {tab === 'parametros' && (
            <motion.div key="parametros" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-3">
              {[
                { label: 'Temperatura actual', value: `${tank.temp}°C`, opt: `Óptimo: ${(tank.temp-0.8).toFixed(1)}-${(tank.temp+0.3).toFixed(1)}°C` },
                { label: 'Densidad (SG)', value: tank.sg.toFixed(3), opt: 'Objetivo: 1.010-1.012' },
                { label: 'pH', value: tank.ph.toFixed(2), opt: 'Rango: 4.20-4.60' },
                { label: 'Fermentación', value: `${tank.fermentation}%`, opt: 'Etapa activa' },
                { label: 'Tiempo restante', value: tank.timeLeft, opt: 'Estimado por IA' },
                { label: 'Lote', value: tank.batch, opt: tank.recipe },
              ].map(p => (
                <div key={p.label} className="flex items-center justify-between rounded-xl px-3.5 py-3"
                  style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.06)' }}
                >
                  <span className="font-mono text-xs" style={{ color: 'rgba(74,96,112,0.8)' }}>{p.label}</span>
                  <div className="text-right">
                    <p className="font-display text-sm font-bold text-white">{p.value}</p>
                    <p className="font-mono text-[9px]" style={{ color: 'rgba(74,96,112,0.55)' }}>{p.opt}</p>
                  </div>
                </div>
              ))}
            </motion.div>
          )}

          {tab === 'historial' && (
            <motion.div key="historial" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-2">
              {getHistory(tank).map((h, i) => (
                <div key={i} className="flex items-start gap-3 rounded-xl px-3.5 py-3"
                  style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}
                >
                  <div className="mt-0.5 h-2 w-2 shrink-0 rounded-full" style={{ background: h.color }} />
                  <div>
                    <p className="font-mono text-xs text-white">{h.event}</p>
                    <p className="font-mono text-[9px]" style={{ color: 'rgba(74,96,112,0.6)' }}>{h.time} · {h.user}</p>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* CTA button */}
        <button onClick={() => onNavigate('assistant')}
          className="w-full flex items-center justify-center gap-2 rounded-2xl py-3.5 font-display text-sm font-bold uppercase tracking-widest transition-all duration-200"
          style={{ background: 'rgba(255,170,0,0.1)', border: '1.5px solid rgba(255,170,0,0.3)', color: '#FFAA00' }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,170,0,0.18)'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,170,0,0.1)'; }}
        >
          <MessageSquare size={15} />
          Hablar con J.A.R.B.E.E.R.
        </button>
      </div>
    </div>
  );
}

// ─── Fermentation chart (SVG) ─────────────────────────────────────────────────
function FermentationChart({ fermentation }: { fermentation: number }) {
  const W = 280, H = 110;
  const PAD = { t: 10, r: 34, b: 22, l: 26 };
  const cW = W - PAD.l - PAD.r;
  const cH = H - PAD.t - PAD.b;
  const DAYS = 20;

  const tempData = [19.0, 19.2, 19.4, 19.5, 19.3, 19.1, 18.9, 18.7, 18.6, 18.4, 18.2, 18.0, 17.8, 17.5, 17.2, 17.0, 16.8, 16.5, 16.3, 16.0];
  const sgData   = [1.080,1.073,1.066,1.060,1.054,1.050,1.047,1.043,1.040,1.037,1.033,1.030,1.027,1.024,1.021,1.019,1.017,1.015,1.013,1.011];

  const tempMin = 12, tempMax = 22;
  const sgMin = 0.978, sgMax = 1.084;

  const xOf = (i: number) => PAD.l + (i / (DAYS - 1)) * cW;
  const tempY = (t: number) => PAD.t + cH - ((t - tempMin) / (tempMax - tempMin)) * cH;
  const sgY   = (sg: number) => PAD.t + cH - ((sg - sgMin) / (sgMax - sgMin)) * cH;

  const tempPath = tempData.map((t, i) => `${i === 0 ? 'M' : 'L'}${xOf(i).toFixed(1)},${tempY(t).toFixed(1)}`).join(' ');
  const sgPath   = sgData.map((sg, i) => `${i === 0 ? 'M' : 'L'}${xOf(i).toFixed(1)},${sgY(sg).toFixed(1)}`).join(' ');

  const curDay = Math.round((fermentation / 100) * (DAYS - 1));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 120 }}>
      {/* Grid */}
      {[0, 0.33, 0.66, 1].map((f, i) => (
        <line key={i} x1={PAD.l} y1={PAD.t + cH * f} x2={W - PAD.r} y2={PAD.t + cH * f}
          stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
      ))}
      {[0, 5, 10, 15, 20].map(d => (
        <line key={d} x1={xOf(d)} y1={PAD.t} x2={xOf(d)} y2={PAD.t + cH}
          stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
      ))}

      {/* Current day marker */}
      <line x1={xOf(curDay)} y1={PAD.t} x2={xOf(curDay)} y2={PAD.t + cH}
        stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" strokeDasharray="3 3" />

      {/* Temperature line */}
      <path d={tempPath} fill="none" stroke="#FFAA00" strokeWidth="2" strokeLinejoin="round" />

      {/* SG line */}
      <path d={sgPath} fill="none" stroke="#00e1ff" strokeWidth="1.8" strokeLinejoin="round" strokeDasharray="5 3" />

      {/* Current point dots */}
      <circle cx={xOf(curDay)} cy={tempY(tempData[curDay])} r="3.5" fill="#FFAA00" style={{ filter: 'drop-shadow(0 0 4px rgba(255,170,0,0.8))' }} />
      <circle cx={xOf(curDay)} cy={sgY(sgData[curDay])} r="3" fill="#00e1ff" style={{ filter: 'drop-shadow(0 0 4px rgba(0,225,255,0.8))' }} />

      {/* Y-axis left (temp) */}
      {[20, 16, 12].map((t, i) => (
        <text key={i} x={PAD.l - 4} y={tempY(t) + 3} textAnchor="end" fontSize="7" fontFamily="JetBrains Mono, monospace" fill="rgba(255,170,0,0.55)">{t}</text>
      ))}

      {/* Y-axis right (SG) */}
      <text x={W - PAD.r + 4} y={PAD.t + 4} textAnchor="start" fontSize="7" fontFamily="JetBrains Mono, monospace" fill="rgba(0,225,255,0.55)">1.080</text>
      <text x={W - PAD.r + 4} y={sgY(1.040) + 3} textAnchor="start" fontSize="7" fontFamily="JetBrains Mono, monospace" fill="rgba(0,225,255,0.55)">1.040</text>
      <text x={W - PAD.r + 4} y={H - PAD.b + 3} textAnchor="start" fontSize="7" fontFamily="JetBrains Mono, monospace" fill="rgba(0,225,255,0.55)">0.980</text>

      {/* X-axis labels */}
      {[0, 5, 10, 15, 20].map(d => (
        <text key={d} x={xOf(d)} y={H - 4} textAnchor="middle" fontSize="7" fontFamily="JetBrains Mono, monospace" fill="rgba(74,96,112,0.65)">{d}</text>
      ))}
      <text x={W / 2} y={H} textAnchor="middle" fontSize="6.5" fontFamily="JetBrains Mono, monospace" fill="rgba(74,96,112,0.45)">DÍAS</text>
    </svg>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────
function MetricTile({ label, value, sub, color }: { label: string; value: string; sub: string; color: string }) {
  return (
    <div className="rounded-xl p-2.5 text-center" style={{ background: `${color}09`, border: `1px solid ${color}20` }}>
      <p className="font-mono text-[8px] uppercase tracking-wide mb-1" style={{ color: `${color}aa` }}>{label}</p>
      <p className="font-display text-base font-black leading-tight" style={{ color }}>{value}</p>
      <p className="font-mono text-[7.5px] mt-1 leading-tight" style={{ color: 'rgba(74,96,112,0.6)' }}>{sub}</p>
    </div>
  );
}

function QuickStat({ label, value, sub, color }: { label: string; value: string; sub: string; color: string }) {
  return (
    <div className="rounded-2xl p-3.5" style={{ background: 'rgba(6,12,20,0.65)', border: '1px solid rgba(255,255,255,0.06)', backdropFilter: 'blur(12px)' }}>
      <p className="font-mono text-[9px] uppercase tracking-wider mb-1.5" style={{ color: 'rgba(74,96,112,0.7)' }}>{label}</p>
      <p className="font-display text-xl font-black leading-none" style={{ color }}>{value}</p>
      <p className="font-mono text-[9px] mt-1" style={{ color: 'rgba(74,96,112,0.6)' }}>{sub}</p>
    </div>
  );
}

function CoreStat({ label, value, dot }: { label: string; value: string; dot: string }) {
  return (
    <div>
      <p className="font-mono text-[9px] uppercase tracking-widest" style={{ color: 'rgba(74,96,112,0.6)' }}>{label}</p>
      <div className="flex items-center gap-1.5 mt-0.5">
        <span className="h-1.5 w-1.5 rounded-full" style={{ background: dot }} />
        <span className="font-mono text-[10px] font-bold" style={{ color: dot }}>{value}</span>
      </div>
    </div>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function getRecommendations(tank: Tank): string[] {
  if (tank.fermentation >= 85) return [
    'Fermentación en fase final. Preparar trasvase.',
    'La densidad está en el rango óptimo.',
    'Vigilar pH durante las próximas 24h.',
  ];
  if (tank.fermentation >= 60) return [
    'Mantener la temperatura actual.',
    'Controlar °Plato cada 24h.',
    'Verificar actividad visual del airlock.',
  ];
  return [
    'Fermentación inicial activa. Vigilar temperatura.',
    'Verificar actividad de la levadura.',
    'No abrir el fermentador en las próximas 48h.',
  ];
}

function getHistory(tank: Tank) {
  return [
    { event: `Lectura °Plato: ${tank.fermentation * 0.09 + 3}°P`, time: 'Hoy 08:30', user: 'Juanfran', color: '#34d399' },
    { event: `Temperatura ajustada a ${tank.temp}°C`, time: 'Ayer 16:00', user: 'Sistema', color: '#FFAA00' },
    { event: 'Muestra tomada para análisis pH', time: 'Ayer 09:15', user: 'Juanfran', color: '#00e1ff' },
    { event: `Lote ${tank.batch} transferido a ${tank.id}`, time: '3 días', user: 'Juanfran', color: '#FFAA00' },
    { event: 'Levadura inoculada. Inicio fermentación', time: '4 días', user: 'Sistema', color: '#34d399' },
  ];
}
