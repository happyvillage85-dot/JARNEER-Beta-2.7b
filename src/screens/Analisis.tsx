import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, TrendingDown, Cpu, Activity } from 'lucide-react';
import { ScreenHeader } from '../components/ScreenHeader';
import { GlassCard } from '../components/GlassCard';
import { BATCHES } from '../data/mockData';

export function Analisis() {
  const activos = BATCHES.filter(b => !['Envasado', 'Completado'].includes(b.stage)).length;
  const avgPlato = (BATCHES.reduce((s, b) => s + b.plato, 0) / BATCHES.length).toFixed(1);
  const avgAbv = (BATCHES.reduce((s, b) => s + b.abv, 0) / BATCHES.length).toFixed(1);
  const avgIbu = Math.round(BATCHES.reduce((s, b) => s + b.ibu, 0) / BATCHES.length);

  return (
    <div className="flex min-h-full flex-col pb-32">
      <ScreenHeader title="Análisis" subtitle="Rendimiento de producción · IA J.A.R.B.E.E.R." />
      <div className="space-y-3 px-4">

        {/* KPIs principales */}
        <div className="grid grid-cols-2 gap-3">
          <Kpi icon={<Activity size={14} />} label="Lotes activos" value={String(activos)} accent="amber" delay={0.08} />
          <Kpi icon={<BarChart3 size={14} />} label="°Plato medio" value={`${avgPlato}°P`} accent="gold" delay={0.12} />
          <Kpi icon={<TrendingUp size={14} />} label="ABV medio" value={`${avgAbv}%`} accent="cyan" delay={0.16} />
          <Kpi icon={<TrendingDown size={14} />} label="IBU medio" value={String(avgIbu)} accent="emerald" delay={0.20} />
        </div>

        {/* Recomendación IA */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.24 }}>
          <GlassCard className="p-4" corners delay={0.24}>
            <div className="mb-3 flex items-center gap-2">
              <Cpu size={14} style={{ color: '#FFAA00' }} />
              <span className="font-display text-sm font-bold text-white">Recomendación IA</span>
            </div>
            <p className="font-sans text-sm leading-relaxed" style={{ color: 'rgba(180,200,216,0.9)' }}>
              El F-04 (Stout) presenta temperatura elevada (22°C). Recomendado bajar a 18-20°C en las próximas 2 horas para evitar ésteres no deseados. El resto de fermentadores muestran parámetros estables.
            </p>
            <div className="mt-3 flex items-center gap-2">
              <span className="rounded-lg px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider"
                style={{ background: 'rgba(250,106,0,0.08)', border: '1px solid rgba(250,106,0,0.18)', color: '#FA6A00' }}>Prioridad media</span>
              <span className="font-mono text-[9px]" style={{ color: 'rgba(74,96,112,0.6)' }}>Generado por J.A.R.B.E.E.R.</span>
            </div>
          </GlassCard>
        </motion.div>

        {/* Distribución de lotes */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.30 }}>
          <GlassCard className="p-4" corners delay={0.30}>
            <p className="mb-3 font-display text-sm font-bold text-white">Distribución de lotes</p>
            <div className="space-y-2.5">
              {BATCHES.map((b, i) => (
                <div key={b.batch} className="flex items-center gap-3">
                  <span className="w-20 truncate font-mono text-[10px]" style={{ color: 'rgba(180,200,216,0.8)' }}>{b.recipe}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full" style={{ background: 'rgba(255,255,255,0.05)' }}>
                    <motion.div className="h-full rounded-full"
                      style={{ background: 'linear-gradient(90deg,#FFAA00,#FA6A00)' }}
                      initial={{ width: 0 }} animate={{ width: `${b.stageProgress}%` }}
                      transition={{ duration: 1, delay: 0.35 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </div>
                  <span className="w-8 text-right font-mono text-[10px] font-bold" style={{ color: '#FFAA00' }}>{b.stageProgress}%</span>
                </div>
              ))}
            </div>
          </GlassCard>
        </motion.div>
      </div>
    </div>
  );
}

function Kpi({ icon, label, value, accent, delay }: {
  icon: React.ReactNode; label: string; value: string; accent: string; delay: number;
}) {
  const colors: Record<string, { text: string; bg: string; border: string; glow: string }> = {
    amber:   { text: '#FFAA00', bg: 'rgba(255,170,0,0.04)',  border: 'rgba(255,170,0,0.11)',  glow: 'rgba(255,170,0,0.18)' },
    gold:    { text: '#FFD060', bg: 'rgba(255,208,96,0.04)', border: 'rgba(255,208,96,0.13)', glow: 'rgba(255,208,96,0.2)' },
    cyan:    { text: '#00e1ff', bg: 'rgba(0,225,255,0.04)',  border: 'rgba(0,225,255,0.11)', glow: 'rgba(0,225,255,0.18)' },
    emerald: { text: '#34d399', bg: 'rgba(52,211,153,0.04)', border: 'rgba(52,211,153,0.11)', glow: 'rgba(52,211,153,0.16)' },
  };
  const c = colors[accent] ?? colors.amber;
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-2xl p-4"
      style={{ background: c.bg, border: `1px solid ${c.border}`, boxShadow: `0 4px 18px ${c.glow}` }}
    >
      <div className="mb-2 flex items-center gap-2">
        <span style={{ color: c.text }}>{icon}</span>
        <span className="font-mono text-[9px] uppercase tracking-wider" style={{ color: 'rgba(74,96,112,0.75)' }}>{label}</span>
      </div>
      <p className="font-display text-xl font-bold" style={{ color: c.text, textShadow: `0 0 10px ${c.glow}` }}>{value}</p>
    </motion.div>
  );
}
