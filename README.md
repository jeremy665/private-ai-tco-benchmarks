# private-ai-tco-calc (2026 Private AI Infrastructure TCO Benchmarks)

Zero-dependency JavaScript/Node.js calculator and open CC-BY-4.0 dataset for modeling **12-month and 36-month Private AI Total Cost of Ownership (TCO)** across:

1. **Dedicated Single-Tenant Private Cloud GPU VMs** (1-year reserved US market rates)
2. **DIY On-Premises GPU Servers** (OEM hardware CapEx + colocation power/cooling + warranty + internal DevOps/MLOps FTE)
3. **Enterprise Zero-Retention APIs + Workspace Seats** (metered tokens + compliance gateway + seat minimums)

Interactive browser TCO calculator with downloadable PDF & DOCX CFO board briefs: **[privateaipricing.com](https://privateaipricing.com/)**

## Quick Install & Usage

```bash
npm install private-ai-tco-calc
```

```js
import { estimatePrivateAiTco, sizeGpuVram } from 'private-ai-tco-calc';

const model = estimatePrivateAiTco({
  seats: 100,
  monthlyTokensM: 320,
  workload: 'agentic',   // 'chat' | 'rag' | 'agentic'
  modelTier: 'balanced', // 'efficient' | 'balanced' | 'frontier'
  compliance: 'soc2',    // 'standard' | 'soc2' | 'hipaa' | 'gdpr' | 'gov'
  devopsFte: 0.5,
  devopsSalary: 185000,
});

console.log(model.tco36);
// { privateVm: ..., onPrem: ..., enterpriseApi: ... }

const vram = sizeGpuVram({ paramsB: 70, quantBits: 8, concurrentUsers: 12, contextK: 16 });
console.log(vram);
```

## CLI Usage

```bash
npx private-ai-tco --seats 100 --tokens 320 --workload agentic --compliance soc2 --fte 0.5
npx private-ai-tco --vram --params 70 --quant 8 --conc 12 --ctx 16
```

## Full 2026 Reference Guides

- [Private AI Pricing & 36-Month TCO Modeler](https://privateaipricing.com/)
- [Private Cloud VM vs On-Premises GPU Server Cost](https://privateaipricing.com/private-cloud-vm-vs-on-prem-gpu-cost/)
- [Hidden DevOps & MLOps Costs in Private AI Deployments](https://privateaipricing.com/hidden-devops-mlops-costs-private-ai/)
- [Private LLM API vs Dedicated Server Break-Even](https://privateaipricing.com/private-llm-api-vs-dedicated-server-breakeven/)
- [SOC 2, HIPAA & GDPR Private AI Compliance Cost Drivers](https://privateaipricing.com/private-ai-compliance-costs-soc2-hipaa-gdpr/)

## License

Code: MIT License. Dataset (`data/gpu-vm-benchmarks-2026.csv`): CC-BY-4.0.
