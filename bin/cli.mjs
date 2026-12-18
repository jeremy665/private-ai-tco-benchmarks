#!/usr/bin/env node
import { estimatePrivateAiTco, sizeGpuVram } from '../src/index.mjs';

const args = process.argv.slice(2);
const readArg = (name, def) => {
  const idx = args.indexOf(`--${name}`);
  return idx >= 0 && args[idx + 1] ? args[idx + 1] : def;
};

if (args.includes('--vram')) {
  const res = sizeGpuVram({
    paramsB: Number(readArg('params', 70)),
    quantBits: Number(readArg('quant', 8)),
    concurrentUsers: Number(readArg('conc', 12)),
    contextK: Number(readArg('ctx', 16)),
  });
  console.log(JSON.stringify(res, null, 2));
} else {
  const res = estimatePrivateAiTco({
    seats: Number(readArg('seats', 100)),
    monthlyTokensM: Number(readArg('tokens', 320)),
    workload: readArg('workload', 'agentic'),
    modelTier: readArg('model', 'balanced'),
    compliance: readArg('compliance', 'soc2'),
    devopsFte: Number(readArg('fte', 0.5)),
    devopsSalary: Number(readArg('salary', 185000)),
  });
  console.log(JSON.stringify(res, null, 2));
}
