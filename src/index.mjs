// private-ai-tco-calc: Zero-dependency deterministic 12-month and 36-month Private AI TCO & GPU VRAM calculator.
// Reference benchmark dataset and interactive browser PDF/DOCX board brief: https://privateaipricing.com/

export const GPU_TIERS = [
  { code: 'TIER_S', spec: '1x NVIDIA L40S 48GB', maxTokensM: 180, maxSeats: 45, vmComputeMo: 1180, vpcMo: 240, onPremCapex: 22500, coloPowerMo: 520, warrantyAnnual: 2400 },
  { code: 'TIER_M', spec: '1x H100 80GB or 2x L40S 48GB', maxTokensM: 580, maxSeats: 160, vmComputeMo: 2650, vpcMo: 420, onPremCapex: 58000, coloPowerMo: 980, warrantyAnnual: 6400 },
  { code: 'TIER_L', spec: '2x H100 80GB NVLink (HA Pair)', maxTokensM: 1600, maxSeats: 420, vmComputeMo: 5400, vpcMo: 760, onPremCapex: 148000, coloPowerMo: 1850, warrantyAnnual: 16200 },
  { code: 'TIER_XL', spec: '4x-8x H100/H200 Cluster', maxTokensM: 999999, maxSeats: 999999, vmComputeMo: 11800, vpcMo: 1450, onPremCapex: 315000, coloPowerMo: 3400, warrantyAnnual: 34000 },
];

export const COMPLIANCE_PROFILES = {
  standard: { vmToolMo: 180, vmAuditYr: 3000, onPremToolMo: 320, onPremAuditYr: 6500, apiSeatMo: 34, apiGwMo: 240 },
  soc2: { vmToolMo: 490, vmAuditYr: 11500, onPremToolMo: 820, onPremAuditYr: 24000, apiSeatMo: 46, apiGwMo: 550 },
  hipaa: { vmToolMo: 720, vmAuditYr: 16500, onPremToolMo: 1180, onPremAuditYr: 34000, apiSeatMo: 54, apiGwMo: 890 },
  gdpr: { vmToolMo: 560, vmAuditYr: 13000, onPremToolMo: 940, onPremAuditYr: 26000, apiSeatMo: 48, apiGwMo: 640 },
  gov: { vmToolMo: 1650, vmAuditYr: 38000, onPremToolMo: 2400, onPremAuditYr: 68000, apiSeatMo: 72, apiGwMo: 1800 },
};

const WORKLOAD_MULT = { chat: 1.0, rag: 1.4, agentic: 2.1 };
const MODEL_API_RATE = { efficient: 0.95, balanced: 4.8, frontier: 12.5 };
const MODEL_VRAM_MULT = { efficient: 0.65, balanced: 1.0, frontier: 1.85 };

export function estimatePrivateAiTco({
  seats = 100,
  monthlyTokensM = 320,
  workload = 'agentic',
  modelTier = 'balanced',
  compliance = 'soc2',
  devopsFte = 0.5,
  devopsSalary = 185000,
} = {}) {
  const s = Math.max(5, Math.round(Number(seats) || 100));
  const tokBase = Math.max(10, Number(monthlyTokensM) || 320);
  const mult = WORKLOAD_MULT[workload] || 1.4;
  const effectiveTokensM = Math.round(tokBase * mult);
  const comp = COMPLIANCE_PROFILES[compliance] || COMPLIANCE_PROFILES.soc2;
  const vramMult = MODEL_VRAM_MULT[modelTier] || 1.0;
  const apiRate = MODEL_API_RATE[modelTier] || 4.8;

  const demand = effectiveTokensM * vramMult * (compliance === 'gov' ? 1.25 : 1.0);
  const tier = GPU_TIERS.find((t) => demand <= t.maxTokensM && s <= t.maxSeats) || GPU_TIERS[GPU_TIERS.length - 1];

  const vmOpsFte = Math.max(0.05, Math.round(devopsFte * 0.18 * 100) / 100);
  const vm12 = Math.round(
    tier.vmComputeMo * (compliance === 'gov' ? 1.22 : 1.0) * 12 +
    (tier.vpcMo + 380 + s * 2.5) * 12 +
    comp.vmToolMo * 12 + comp.vmAuditYr +
    vmOpsFte * devopsSalary,
  );
  const vm36 = Math.round(vm12 + vm12 * 2 * 0.96);

  const capex = Math.round(tier.onPremCapex * (compliance === 'gov' ? 1.15 : 1.0));
  const onPremAnnual = Math.round(
    tier.coloPowerMo * 12 + tier.warrantyAnnual +
    devopsFte * devopsSalary +
    comp.onPremToolMo * 12 + comp.onPremAuditYr +
    6800,
  );
  const onPrem12 = capex + onPremAnnual;
  const onPrem36 = Math.round(capex + onPremAnnual * 3 + capex * 0.08);

  const billedSeats = compliance === 'standard' ? s : Math.max(s, 25);
  const apiOpsFte = Math.max(0.08, Math.round(devopsFte * 0.28 * 100) / 100);
  const api12 = Math.round(
    billedSeats * comp.apiSeatMo * 12 +
    effectiveTokensM * apiRate * 12 +
    comp.apiGwMo * 12 + comp.vmAuditYr * 0.65 +
    apiOpsFte * devopsSalary,
  );
  const api36 = Math.round(api12 + api12 * 1.12 + api12 * 1.24);

  return {
    seats: s,
    effectiveTokensM,
    hardwareTier: tier.code,
    hardwareSpec: tier.spec,
    tco12: { privateVm: vm12, onPrem: onPrem12, enterpriseApi: api12 },
    tco36: { privateVm: vm36, onPrem: onPrem36, enterpriseApi: api36 },
    hiddenOnPremOpsSharePct: Math.round(((onPrem36 - capex) / onPrem36) * 100),
    savings36VsOnPrem: onPrem36 - vm36,
    savings36VsApi: api36 - vm36,
  };
}

export function sizeGpuVram({ paramsB = 70, quantBits = 8, concurrentUsers = 12, contextK = 16 } = {}) {
  const weightsGb = Math.round(paramsB * (quantBits / 8) * 1.12);
  const kvPer1kGb = paramsB <= 14 ? 0.06 : paramsB <= 35 ? 0.11 : paramsB <= 80 ? 0.18 : 0.28;
  const kvCacheGb = Math.round(concurrentUsers * contextK * kvPer1kGb * 10) / 10;
  return { weightsGb, kvCacheGb, totalVramGb: Math.ceil(weightsGb + kvCacheGb) };
}
