#!/usr/bin/env node
/** Zero-dependency stdio JSON-RPC 2.0 MCP Server calling jistudio~vinted-scraper on Apify Cloud. */
import readline from "node:readline";

const TOKEN = process.env.APIFY_TOKEN || "";
const ACTOR = "jistudio~vinted-scraper";

async function callApify(input) {
  if (!TOKEN) throw new Error("Missing APIFY_TOKEN environment variable.");
  const url = `https://api.apify.com/v2/acts/${ACTOR}/run-sync-get-dataset-items?token=${encodeURIComponent(TOKEN)}&memory=256`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
    signal: AbortSignal.timeout(120000),
  });
  if (!res.ok) throw new Error(`Apify HTTP ${res.status}: ${(await res.text()).slice(0, 240)}`);
  return res.json();
}

const TOOLS = [
  {
    "name": "vinted_search_items",
    "description": "Search Vinted across 18+ EU/UK/US/AU domains with price filters and buyer protection fees (zero proxy, 256 MB RAM).",
    "inputSchema": {
      "type": "object",
      "properties": {
        "country": {
          "type": "string",
          "default": "uk"
        },
        "searchText": {
          "type": "string"
        },
        "minPrice": {
          "type": "number"
        },
        "maxPrice": {
          "type": "number"
        },
        "sortBy": {
          "type": "string",
          "default": "newest_first"
        },
        "maxItems": {
          "type": "integer",
          "default": 20
        }
      },
      "required": [
        "searchText"
      ]
    }
  },
  {
    "name": "vinted_seller_wardrobe",
    "description": "Fetch public listings from a Vinted seller wardrobe URL or numeric ID.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "country": {
          "type": "string",
          "default": "uk"
        },
        "sellerIds": {
          "type": "array",
          "items": {
            "type": "string"
          }
        },
        "maxItems": {
          "type": "integer",
          "default": 25
        }
      },
      "required": [
        "sellerIds"
      ]
    }
  }
];

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
function reply(id, result, error) {
  const msg = error ? { jsonrpc: "2.0", id, error } : { jsonrpc: "2.0", id, result };
  process.stdout.write(JSON.stringify(msg) + "\n");
}

rl.on("line", async (line) => {
  if (!line.trim()) return;
  let req;
  try { req = JSON.parse(line); } catch { return; }
  const { id, method, params } = req;
  if (method === "initialize") {
    return reply(id, { protocolVersion: "2024-11-05", capabilities: { tools: {} }, serverInfo: { name: "vinted-mcp-server", version: "1.0.0" } });
  }
  if (method === "notifications/initialized") return;
  if (method === "tools/list") return reply(id, { tools: TOOLS });
  if (method === "tools/call") {
    try {
      const items = await callApify(params?.arguments || {});
      return reply(id, { content: [{ type: "text", text: JSON.stringify(items, null, 2) }] });
    } catch (err) {
      return reply(id, { content: [{ type: "text", text: String(err) }], isError: true });
    }
  }
  if (id !== undefined) reply(id, null, { code: -32601, message: "Method not found" });
});
