import test from 'node:test';
import assert from 'node:assert/strict';
import { estimatePrivateAiTco, sizeGpuVram } from '../src/index.mjs';

test('estimatePrivateAiTco models 100-seat SOC 2 agentic scenario cleanly', () => {
  const r = estimatePrivateAiTco({ seats: 100, monthlyTokensM: 320, workload: 'agentic', compliance: 'soc2', devopsFte: 0.5 });
  assert.ok(r.tco36.privateVm < r.tco36.onPrem);
  assert.ok(r.tco36.privateVm < r.tco36.enterpriseApi);
  assert.ok(r.hiddenOnPremOpsSharePct > 65);
});

test('sizeGpuVram computes 70B FP8 weights plus KV cache accurately', () => {
  const v = sizeGpuVram({ paramsB: 70, quantBits: 8, concurrentUsers: 12, contextK: 16 });
  assert.ok(v.weightsGb >= 75 && v.totalVramGb > 100);
});
