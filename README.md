# private-ai-tco-calc (2026 Private AI Infrastructure TCO Benchmarks)

Zero-dependency JavaScript/Node.js calculator and open CC-BY-4.0 dataset for modeling **12-month and 36-month Private AI Total Cost of Ownership (TCO)** across:

1. **Dedicated Single-Tenant Private Cloud GPU VMs** (1-year reserved US market rates)
2. **DIY On-Premises GPU Servers** (OEM hardware CapEx + colocation power/cooling + warranty + internal DevOps/MLOps FTE)
3. **Enterprise Zero-Retention APIs + Workspace Seats** (metered tokens + compliance gateway + seat minimums)

Interactive browser TCO calculator with downloadable PDF & DOCX CFO board briefs: **[privateaipricing.com](https://privateaipricing.com/)**

[Remote MCP server](#remote-mcp-server) · [Client setup](#mcp-client-setup) · [Tool arguments](#mcp-tools) · [A2A and REST](#a2a-and-rest)

## Local installation and usage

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
npx --package=private-ai-tco-calc private-ai-tco --seats 100 --tokens 320 --workload agentic --compliance soc2 --fte 0.5
npx --package=private-ai-tco-calc private-ai-tco --vram --params 70 --quant 8 --conc 12 --ctx 16
```

## Remote MCP server

Compare deployment costs or query the [December 2026 rate cards](data/dec-2026/). The hosted tools use the argument names below, which differ from the local JavaScript API.

- **Streamable HTTP** at `https://privateaipricing.com/api/mcp`. No API key, account or authorization header is required.
- **Official MCP Registry** [`com.privateaipricing/tco-benchmark`](https://registry.modelcontextprotocol.io/v0.1/servers/com.privateaipricing%2Ftco-benchmark/versions/latest)
- **Glama connector** [Private AI Pricing TCO & Rate-Card MCP](https://glama.ai/mcp/connectors/com.privateaipricing/tco-benchmark)

### Quick test with curl

List the 4 tools and their input schemas in `result.tools`.

```bash
curl -fsS 'https://privateaipricing.com/api/mcp' \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  --data '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'
```

At what monthly token volume would a fixed-price VM match the cost of an API with 80 paid seats?

```bash
curl -fsS 'https://privateaipricing.com/api/mcp' \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  --data '{
    "jsonrpc": "2.0",
    "id": 2,
    "method": "tools/call",
    "params": {
      "name": "calculate_api_vs_vm_breakeven",
      "arguments": {
        "monthlyTokensM": 350,
        "blendedApiPerM": 4,
        "seats": 80,
        "seatRateMo": 20,
        "cloudVmTotalMo": 6800
      }
    }
  }'
```

Under `result.structuredContent`, `result.breakEvenTokensM` is `1300`. At USD 4 per million tokens, the USD 5,200 gap between the VM and the seat fees pays for 1.3 billion tokens per month.

## MCP client setup

Choose one setup. If the file already has servers, merge the new entry into the existing object.

### Claude Desktop

In **Settings > Connectors**, add a custom connector with the URL `https://privateaipricing.com/api/mcp`.

For a file-based setup, make sure Node.js 22 and `npx` are on your PATH. Merge this into `claude_desktop_config.json` and restart Claude Desktop. The `mcp-remote` bridge connects over Streamable HTTP.

```json
{
  "mcpServers": {
    "private-ai-tco": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote@0.19.0",
        "https://privateaipricing.com/api/mcp",
        "--transport",
        "http-only"
      ]
    }
  }
}
```

### Cursor

Save this in `.cursor/mcp.json` for the project and enable `private-ai-tco` in MCP settings.

```json
{
  "mcpServers": {
    "private-ai-tco": {
      "url": "https://privateaipricing.com/api/mcp"
    }
  }
}
```

### VS Code

For Copilot, add this to the workspace-root `.mcp.json` when workspace configuration is enabled, or to the user `mcp-config.json`.

```json
{
  "mcpServers": {
    "private-ai-tco": {
      "type": "http",
      "url": "https://privateaipricing.com/api/mcp"
    }
  }
}
```

For editor-managed servers in `.vscode/mcp.json`, use the `servers` key.

```json
{
  "servers": {
    "private-ai-tco": {
      "type": "http",
      "url": "https://privateaipricing.com/api/mcp"
    }
  }
}
```

### Generic Streamable HTTP client

Clients that accept an MCP Registry remote object can use this JSON. In a URL-based client, select Streamable HTTP and paste the `url` value.

```json
{
  "type": "streamable-http",
  "url": "https://privateaipricing.com/api/mcp"
}
```

## MCP tools

The live `tools/list` response marks every argument as optional and disallows extra keys. Numeric bounds are inclusive.

### `calculate_private_ai_tco`

Compare 12- and 36-month costs for a private VM, an on-premises GPU server and an enterprise API. Express `monthlyTokensM` in millions and `devopsLoadedSalary` in USD per year.

| Argument | Type | Allowed values |
| --- | --- | --- |
| `seats` | `integer` | 5 to 1000 |
| `monthlyTokensM` | `integer` | 10 to 3000 |
| `agentIntensity` | `string` | `chat`, `rag`, `agentic` |
| `modelTier` | `string` | `efficient`, `balanced`, `frontier` |
| `deploymentFocus` | `string` | `private_vm`, `on_prem`, `enterprise_api` |
| `complianceScope` | `string` | `standard`, `soc2`, `hipaa`, `gdpr`, `gov` |
| `devopsFte` | `number` | 0.1 to 2 |
| `devopsLoadedSalary` | `number` | 90000 to 320000 |

### `calculate_api_vs_vm_breakeven`

Find the crossover between an API and a fixed VM. Enter millions of tokens per month, USD per million tokens, monthly USD per seat and monthly VM cost in USD.

| Argument | Type | Allowed values |
| --- | --- | --- |
| `monthlyTokensM` | `number` | 1 to 20000 |
| `blendedApiPerM` | `number` | 0.05 to 100 |
| `seats` | `integer` | 1 to 5000 |
| `seatRateMo` | `number` | 0 to 300 |
| `cloudVmTotalMo` | `number` | 200 to 500000 |

### `calculate_onprem_capex_breakeven`

Estimate hardware payback and 36-month cost. Enter monthly colocation and VM costs in USD, annual salary in USD and warranty as a percentage.

| Argument | Type | Allowed values |
| --- | --- | --- |
| `serverCapexUsd` | `number` | 5000 to 5000000 |
| `coloPowerMo` | `number` | 0 to 100000 |
| `devopsFte` | `number` | 0 to 5 |
| `devopsSalary` | `number` | 50000 to 400000 |
| `cloudVmMo` | `number` | 200 to 500000 |
| `warrantyPct` | `number` | 0 to 30 |

### `query_dec2026_gpu_rate_cards`

Filter the December 2026 GPU rate cards by provider or GPU name. Set `includeBreakeven` to `false` to omit the crossover matrix.

| Argument | Type | Allowed values |
| --- | --- | --- |
| `provider` | `string` | `AWS EC2`, `Google Cloud`, `Lambda`, `CoreWeave`, `RunPod Secure` |
| `gpuModel` | `string` | Any string |
| `includeBreakeven` | `boolean` | `true` or `false` |

## A2A and REST

**A2A v0.3.0** supports synchronous `message/send` over JSON-RPC at `POST https://privateaipricing.com/api/a2a`.
Read the [agent card](https://privateaipricing.com/.well-known/agent-card.json) for skill IDs and input modes.
For example, use `calculate-private-ai-tco` as the `skill` in a message data part.

**REST** uses `https://privateaipricing.com` as its base URL. The [OpenAPI 3.1.1 specification](https://privateaipricing.com/openapi.json) lists request schemas and responses.

| Method and path | Purpose | Query parameters or body |
| --- | --- | --- |
| `GET /api/v1/tco` | Compare ownership costs | `seats`, `monthlyTokensM`, `agentIntensity`, `modelTier`, `complianceScope`, `devopsFte` |
| `POST /api/v1/tco` | Compare ownership costs | JSON body with the `calculate_private_ai_tco` fields |
| `GET /api/v1/breakeven` | Run a break-even or VRAM calculation | `mode`, `monthlyTokensM`, `blendedApiPerM`, `seats`, `cloudVmTotalMo` |
| `GET /api/v1/rate-cards` | Filter rate cards | `provider`, `gpuModel` |

For `GET /api/v1/breakeven`, choose `api`, `capex` or `vram` as the `mode`. The rate cards are a dated snapshot.

[Look up H100 rates on AWS EC2](https://privateaipricing.com/api/v1/rate-cards?provider=AWS+EC2&gpuModel=H100)

## Full 2026 Reference Guides

- [Private AI Pricing & 36-Month TCO Modeler](https://privateaipricing.com/)
- [Private Cloud VM vs On-Premises GPU Server Cost](https://privateaipricing.com/private-cloud-vm-vs-on-prem-gpu-cost/)
- [Hidden DevOps & MLOps Costs in Private AI Deployments](https://privateaipricing.com/hidden-devops-mlops-costs-private-ai/)
- [Private LLM API vs Dedicated Server Break-Even](https://privateaipricing.com/private-llm-api-vs-dedicated-server-breakeven/)
- [SOC 2, HIPAA & GDPR Private AI Compliance Cost Drivers](https://privateaipricing.com/private-ai-compliance-costs-soc2-hipaa-gdpr/)

## License

Code: MIT License. Dataset (`data/gpu-vm-benchmarks-2026.csv`): CC-BY-4.0.
