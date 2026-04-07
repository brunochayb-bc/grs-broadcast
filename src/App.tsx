import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  TrendingUp, 
  Users, 
  DollarSign, 
  Info,
  Target,
  ArrowRight,
  BarChart3,
  PieChart,
  LayoutDashboard,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell,
  Legend
} from "recharts";
import { INITIAL_MANAGERS, TIERS, type Manager, type Tier } from "./constants";
import { cn, formatCurrency, formatPercent } from "./lib/utils";

export default function App() {
  const [managers, setManagers] = useState<Manager[]>(INITIAL_MANAGERS);

  const getTier = (attainment: number): Tier => {
    return TIERS.find(t => attainment >= t.min && attainment < t.max) || TIERS[TIERS.length - 1];
  };

  const calculateRV = (manager: Manager, mode: "atual" | "novo") => {
    const tier = getTier(manager.attainment);
    const base = mode === "atual" ? manager.oldBaseSalary : manager.newBaseSalary;
    const multiplier = mode === "atual" ? tier.oldMultiplier : tier.newMultiplier;
    return base * multiplier;
  };

  const totals = useMemo(() => {
    return managers.reduce((acc, m) => {
      const rvOld = calculateRV(m, "atual");
      const rvNew = calculateRV(m, "novo");
      return {
        old: {
          base: acc.old.base + m.oldBaseSalary,
          rv: acc.old.rv + rvOld,
          total: acc.old.total + m.oldBaseSalary + rvOld
        },
        new: {
          base: acc.new.base + m.newBaseSalary,
          rv: acc.new.rv + rvNew,
          total: acc.new.total + m.newBaseSalary + rvNew
        }
      };
    }, { 
      old: { base: 0, rv: 0, total: 0 }, 
      new: { base: 0, rv: 0, total: 0 } 
    });
  }, [managers]);

  const chartData = useMemo(() => {
    return managers.map(m => ({
      name: m.name.split(" ")[0],
      "Atual": m.oldBaseSalary + calculateRV(m, "atual"),
      "Novo": m.newBaseSalary + calculateRV(m, "novo"),
    }));
  }, [managers]);

  const handleAttainmentChange = (id: string, value: number) => {
    setManagers(prev => prev.map(m => 
      m.id === id ? { ...m, attainment: value / 100 } : m
    ));
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans selection:bg-broadcast-navy selection:text-white pb-20">
      {/* Institutional Logo Bar */}
      <div className="bg-white border-b border-slate-100 px-6 py-4">
        <div className="mx-auto max-w-7xl flex items-center gap-2">
          <div className="bg-broadcast-navy p-1.5 rounded-lg">
            <BarChart3 className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-black tracking-tighter text-broadcast-navy">Broadcast</span>
        </div>
      </div>

      {/* Main Header */}
      <header className="border-b border-slate-200 bg-white px-6 py-10 shadow-sm">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-3 text-broadcast-blue">
                <LayoutDashboard className="h-5 w-5" />
                <span className="text-xs font-bold uppercase tracking-[0.2em]">Executive Dashboard</span>
              </div>
              <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
                Remuneração Variável - <span className="text-broadcast-blue">Gerentes Regionais</span>
              </h1>
              <p className="text-slate-500 max-w-xl">
                Simulador de impacto financeiro para transição de modelo de remuneração de Gerentes Regionais.
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setManagers(INITIAL_MANAGERS)}
                className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-600 transition-all hover:bg-slate-50 hover:border-slate-300 active:scale-[0.98]"
              >
                <RefreshCw className="h-4 w-4" />
                Resetar Simulação
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-12">
        {/* Executive Stats Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <ExecutiveStatCard 
            title="Total Salário Base" 
            oldValue={totals.old.base}
            newValue={totals.new.base}
            icon={Users}
            trend="up"
          />
          <ExecutiveStatCard 
            title="Total RV Estimado" 
            oldValue={totals.old.rv}
            newValue={totals.new.rv}
            icon={TrendingUp}
            trend="down"
            isRV
          />
          <ExecutiveStatCard 
            title="Total Geral (Comp)" 
            oldValue={totals.old.total}
            newValue={totals.new.total}
            icon={DollarSign}
            trend="neutral"
            highlight
          />
        </div>

        <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-3">
          {/* Managers List */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Target className="h-5 w-5 text-broadcast-blue" />
                Análise Individual por Regional
              </h2>
            </div>
            
            <div className="space-y-6">
              {managers.map((manager) => {
                const rvOld = calculateRV(manager, "atual");
                const rvNew = calculateRV(manager, "novo");
                const totalOld = manager.oldBaseSalary + rvOld;
                const totalNew = manager.newBaseSalary + rvNew;
                const tier = getTier(manager.attainment);
                const deltaTotal = totalNew - totalOld;
                
                return (
                  <motion.div 
                    layout
                    key={manager.id} 
                    className="executive-card overflow-hidden"
                  >
                    {/* Manager Header */}
                    <div className="bg-slate-50/80 px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-bold text-slate-900">{manager.name}</h3>
                        <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{manager.role}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="data-label">Atingimento Atual</p>
                          <p className="text-lg font-black text-broadcast-navy">{formatPercent(manager.attainment)}</p>
                        </div>
                        <div className="h-10 w-1 rounded-full" style={{ backgroundColor: tier.color }} />
                      </div>
                    </div>

                    <div className="p-8">
                      {/* Comparison Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                        {/* Old Model Column */}
                        <div className="space-y-4 opacity-60 grayscale-[0.5]">
                          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Modelo Atual</span>
                            <span className="text-xs font-mono font-bold text-slate-500">x{tier.oldMultiplier}</span>
                          </div>
                          <div className="space-y-3">
                            <ComparisonRow label="Salário Base" value={manager.oldBaseSalary} />
                            <ComparisonRow label="RV Trimestral" value={rvOld} />
                            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                              <span className="text-sm font-bold text-slate-500">Total Comp</span>
                              <span className="text-lg font-mono font-bold text-slate-600">{formatCurrency(totalOld)}</span>
                            </div>
                          </div>
                        </div>

                        {/* New Model Column */}
                        <div className="space-y-4 relative">
                          <div className="flex items-center justify-between border-b border-broadcast-blue/20 pb-2">
                            <span className="text-xs font-bold text-broadcast-blue uppercase tracking-widest">Modelo Novo</span>
                            <span className="text-xs font-mono font-bold text-broadcast-navy">x{tier.newMultiplier}</span>
                          </div>
                          <div className="space-y-3">
                            <ComparisonRow 
                              label="Salário Base" 
                              value={manager.newBaseSalary} 
                              delta={manager.newBaseSalary - manager.oldBaseSalary}
                              highlight 
                            />
                            <ComparisonRow 
                              label="RV Trimestral" 
                              value={rvNew} 
                              delta={rvNew - rvOld}
                              highlight 
                            />
                            <div className="pt-2 border-t border-broadcast-blue/20 flex items-center justify-between">
                              <span className="text-sm font-bold text-broadcast-navy">Total Comp</span>
                              <div className="text-right">
                                <span className="text-xl font-mono font-black text-broadcast-navy">{formatCurrency(totalNew)}</span>
                                <div className={cn(
                                  "text-[10px] font-bold flex items-center justify-end gap-1 mt-0.5",
                                  deltaTotal >= 0 ? "text-emerald-600" : "text-amber-600"
                                )}>
                                  {deltaTotal >= 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                                  {formatCurrency(Math.abs(deltaTotal))} ({formatPercent(deltaTotal / totalOld)})
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Control Slider */}
                      <div className="mt-12 pt-8 border-t border-slate-100">
                        <div className="flex items-center justify-between mb-4">
                          <span className="data-label">Simular Atingimento</span>
                          <span className="text-sm font-black text-broadcast-blue bg-broadcast-light px-3 py-1 rounded-lg">
                            {Math.round(manager.attainment * 100)}%
                          </span>
                        </div>
                        <input 
                          type="range" 
                          min="0" 
                          max="150" 
                          step="1"
                          value={Math.round(manager.attainment * 100)}
                          onChange={(e) => handleAttainmentChange(manager.id, parseInt(e.target.value))}
                          className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-broadcast-blue"
                        />
                        <div className="relative mt-2 h-6">
                          <div className="absolute inset-0 flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                            <span style={{ left: '0%', transform: 'translateX(0%)' }} className="absolute">0%</span>
                            <span style={{ left: '50%', transform: 'translateX(-50%)' }} className="absolute">75%</span>
                            <span style={{ left: '66.6%', transform: 'translateX(-50%)' }} className="absolute">100%</span>
                            <span style={{ left: '80%', transform: 'translateX(-50%)' }} className="absolute">120%</span>
                            <span style={{ left: '100%', transform: 'translateX(-100%)' }} className="absolute">150%</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Sidebar - Insights & Reference */}
          <div className="space-y-8">
            {/* Chart Card */}
            <div className="executive-card p-6">
              <div className="flex items-center gap-2 mb-6">
                <BarChart3 className="h-5 w-5 text-broadcast-blue" />
                <h2 className="font-bold text-slate-900">Total Comp Analysis</h2>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ left: -20 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis 
                      dataKey="name" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 11, fill: "#94a3b8", fontWeight: 600 }}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 10, fill: "#94a3b8" }}
                      tickFormatter={(value) => `R$${value/1000}k`}
                    />
                    <Tooltip 
                      cursor={{ fill: "#f8fafc" }}
                      contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)" }}
                    />
                    <Legend iconType="circle" wrapperStyle={{ paddingTop: "20px", fontSize: "11px", fontWeight: 600 }} />
                    <Bar dataKey="Atual" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Novo" fill="#1A5F7A" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Multipliers Reference */}
            <div className="executive-card p-6">
              <div className="flex items-center gap-2 mb-6">
                <PieChart className="h-5 w-5 text-broadcast-blue" />
                <h2 className="font-bold text-slate-900">Nova Regra de Múltiplos Salariais</h2>
              </div>
              <div className="space-y-4">
                {TIERS.map((tier) => (
                  <div key={tier.label} className="group">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[11px] font-bold text-slate-500 uppercase tracking-tight">{tier.label}</span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] text-slate-400 line-through">x{tier.oldMultiplier}</span>
                        <ArrowRight className="h-3 w-3 text-slate-300" />
                        <span className="font-mono text-[11px] font-black text-broadcast-navy">x{tier.newMultiplier}</span>
                      </div>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${(tier.newMultiplier / 4.5) * 100}%` }}
                        className="h-full transition-all duration-500" 
                        style={{ backgroundColor: tier.color }} 
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Executive Summary */}
            <div className="rounded-2xl bg-broadcast-navy p-8 text-white shadow-xl relative overflow-hidden">
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-4">
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  <h3 className="font-bold text-lg">Parecer Executivo</h3>
                </div>
                <p className="text-sm leading-relaxed text-slate-300 font-medium">
                  A transição para o novo modelo demonstra uma **otimização da estrutura de custos**. 
                  O aumento do salário base reduz a volatilidade da remuneração, enquanto o ajuste dos múltiplos garante que o custo total da folha permaneça estável mesmo em cenários de alta performance.
                </p>
                <div className="mt-6 pt-6 border-t border-white/10 flex items-center gap-4">
                  <div className="flex -space-x-2">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="h-8 w-8 rounded-full border-2 border-broadcast-navy bg-slate-700 flex items-center justify-center text-[10px] font-bold">
                        GR
                      </div>
                    ))}
                  </div>
                  <span className="text-xs text-slate-400">4 Regionais Analisados</span>
                </div>
              </div>
              <div className="absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-white/5 blur-3xl" />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function ExecutiveStatCard({ 
  title, 
  oldValue, 
  newValue, 
  icon: Icon, 
  trend,
  highlight = false,
  isRV = false
}: { 
  title: string; 
  oldValue: number; 
  newValue: number; 
  icon: any; 
  trend: "up" | "down" | "neutral";
  highlight?: boolean;
  isRV?: boolean;
}) {
  const delta = newValue - oldValue;
  const percent = (delta / oldValue) * 100;

  return (
    <div className={cn(
      "executive-card p-6 relative overflow-hidden",
      highlight && "bg-broadcast-navy border-broadcast-navy text-white"
    )}>
      <div className="flex items-start justify-between relative z-10">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className={cn(
              "p-2 rounded-lg",
              highlight ? "bg-white/10" : "bg-broadcast-light"
            )}>
              <Icon className={cn("h-4 w-4", highlight ? "text-white" : "text-broadcast-blue")} />
            </div>
            <span className={cn(
              "text-[10px] font-bold uppercase tracking-[0.15em]",
              highlight ? "text-slate-400" : "text-slate-500"
            )}>
              {title}
            </span>
          </div>
          
          <div className="space-y-1">
            <h3 className="text-3xl font-black tracking-tight font-mono">
              {formatCurrency(newValue)}
            </h3>
            <div className="flex items-center gap-2">
              <span className={cn(
                "text-[11px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1",
                trend === "up" ? (highlight ? "bg-emerald-500/20 text-emerald-400" : "bg-emerald-100 text-emerald-700") :
                trend === "down" ? (highlight ? "bg-amber-500/20 text-amber-400" : "bg-amber-100 text-amber-700") :
                (highlight ? "bg-slate-500/20 text-slate-400" : "bg-slate-100 text-slate-600")
              )}>
                {delta > 0 ? <ArrowUpRight className="h-3 w-3" /> : delta < 0 ? <ArrowDownRight className="h-3 w-3" /> : null}
                {Math.abs(percent).toFixed(1)}%
              </span>
              <span className={cn(
                "text-[10px] font-medium",
                highlight ? "text-slate-500" : "text-slate-400"
              )}>
                vs Anterior
              </span>
            </div>
          </div>
        </div>
      </div>
      {highlight && (
        <div className="absolute -bottom-12 -right-12 h-32 w-32 rounded-full bg-white/5 blur-3xl" />
      )}
    </div>
  );
}

function ComparisonRow({ label, value, delta, highlight = false }: { label: string, value: number, delta?: number, highlight?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className={cn("text-xs font-medium", highlight ? "text-slate-600" : "text-slate-400")}>{label}</span>
      <div className="text-right">
        <div className={cn("text-sm font-mono font-bold", highlight ? "text-broadcast-navy" : "text-slate-500")}>
          {formatCurrency(value)}
        </div>
        {delta !== undefined && delta !== 0 && (
          <div className={cn(
            "text-[9px] font-bold flex items-center justify-end gap-0.5",
            delta > 0 ? "text-emerald-600" : "text-amber-600"
          )}>
            {delta > 0 ? "+" : "-"}{formatCurrency(Math.abs(delta))}
          </div>
        )}
      </div>
    </div>
  );
}

