# vinted-mcp-server — Claude Desktop & Cursor MCP Server (Zero Proxy)

Zero-dependency **Model Context Protocol (`stdio` JSON-RPC 2.0)** server backed by [jistudio~vinted-scraper](https://apify.com/jistudio/vinted-scraper) on Apify Cloud (`256 MB` RAM, `$0` start fee, no browser cookies or proxy needed).

## Quick Setup (Claude Desktop / Cursor)

```json
{
  "mcpServers": {
    "vinted-mcp-server": {
      "command": "node",
      "args": ["/path/to/vinted-mcp-server/bin/server.mjs"],
      "env": {
        "APIFY_TOKEN": "YOUR_APIFY_TOKEN"
      }
    }
  }
}
```

- **Live Apify Actor**: [https://apify.com/jistudio/vinted-scraper](https://apify.com/jistudio/vinted-scraper)
- **All MCPs & SDKs**: https://jistudiodev.github.io/ · https://github.com/jistudiodev
- **License**: MIT — Public storefront data only; independent MCP tool.
