export interface Manager {
  id: string;
  name: string;
  role: string;
  oldBaseSalary: number;
  newBaseSalary: number;
  attainment: number; // 0.0 to 1.5+
}

export interface Tier {
  min: number;
  max: number;
  oldMultiplier: number;
  newMultiplier: number;
  label: string;
  color: string;
}

export const TIERS: Tier[] = [
  { min: 0, max: 0.75, oldMultiplier: 0, newMultiplier: 0, label: "< 75%", color: "#ef4444" },
  { min: 0.75, max: 0.90, oldMultiplier: 1.5, newMultiplier: 1.0, label: "75% - 89,99%", color: "#f97316" },
  { min: 0.90, max: 1.00, oldMultiplier: 2.25, newMultiplier: 1.5, label: "90% - 99,99%", color: "#eab308" },
  { min: 1.00, max: 1.10, oldMultiplier: 3.0, newMultiplier: 2.0, label: "100% - 109,99%", color: "#22c55e" },
  { min: 1.10, max: 1.20, oldMultiplier: 3.75, newMultiplier: 2.5, label: "110% - 119,99%", color: "#06b6d4" },
  { min: 1.20, max: Infinity, oldMultiplier: 4.5, newMultiplier: 3.0, label: "Acima de 120%", color: "#3b82f6" },
];

export const INITIAL_MANAGERS: Manager[] = [
  { id: "1", name: "Clarissa Borges", role: "Gerente Regional - Governo", oldBaseSalary: 14000, newBaseSalary: 18000, attainment: 1.0 },
  { id: "2", name: "Luis Gradwol", role: "Gerente Regional - Agro/Corp", oldBaseSalary: 14000, newBaseSalary: 18000, attainment: 1.0 },
  { id: "3", name: "Valdir Martins", role: "Gerente Regional - Financeiro I", oldBaseSalary: 16000, newBaseSalary: 22000, attainment: 1.0 },
  { id: "4", name: "Wellington França", role: "Gerente Regional - Financeiro II", oldBaseSalary: 22000, newBaseSalary: 22000, attainment: 1.0 },
];
