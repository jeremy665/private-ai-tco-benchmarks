# Private AI TCO & December 2026 Cloud GPU Rate-Card Benchmarks

Open CC-BY-4.0 engineering documentation for **[Private AI Pricing](https://privateaipricing.com/)**.

## Live Verified December 2026 Study

- Full benchmark report & downloadable CSV/JSON tables: [2026 Cloud GPU vs On-Prem & ZDR API Benchmark](https://privateaipricing.com/cloud-gpu-vs-on-prem-zdr-api-benchmark-2026/)
- Interactive 12-month & 36-month TCO Modeler: [privateaipricing.com](https://privateaipricing.com/)
- OpenAPI 3.1.1 Specification: [privateaipricing.com/openapi.json](https://privateaipricing.com/openapi.json)
- Zero-Auth Streamable HTTP MCP Endpoint: `https://privateaipricing.com/api/mcp`
- Google A2A v0.3.0 Agent Card: [privateaipricing.com/.well-known/agent-card.json](https://privateaipricing.com/.well-known/agent-card.json)

## Headline Verified Findings (December 19, 2026)

1. **2.52x H100 SXM Cloud Spread:** Identical NVIDIA H100 80GB SXM On-Demand rates span $4.39/GPU-hr (RunPod Secure) and $4.59/GPU-hr (Lambda 8x) up to $6.88/GPU-hr (AWS `p5.48xlarge`), $8.07/GPU-hr (CoreWeave 8x), and $11.06/GPU-hr (Google Cloud `a3-highgpu-8g`).
2. **3.03x L40S Cloud Spread:** NVIDIA L40S 48GB On-Demand rates range from $1.09/GPU-hr (RunPod Secure) to $1.86/GPU-hr (AWS `g6e.xlarge`) and $3.30/GPU-hr (CoreWeave 8x).
3. **GCP H200 Price Inversion:** Google Cloud `a3-ultragpu-8g` (8x H200 141GB at $84.81/hr) lists 4.2% lower on-demand in `us-central1` than `a3-highgpu-8g` (8x H100 80GB at $88.49/hr).
4. **Enterprise Break-Even Crossover:** Below 300M tokens/month, balanced ZDR APIs with 50% prompt caching ($3.29/MTok blended) beat idle 24x7 GPU VMs; at 4.0B tokens/month (500 seats), colocated 8x H100 HGX hardware ($28,900/mo amortized 36m TCO) achieves 9.8-month CapEx payback versus AWS `p5.48xlarge`.

## License

- Benchmark datasets: CC-BY-4.0
- CLI & library (`private-ai-tco-calc`): MIT
