# Stock Markets App

A web application to search, visualize, and compare stock market data using the Alpha Vantage API.

## Assignment

The goal is to build a stock market application with the following requirements (see [assignment.md](assignment.md) for the original brief):

- **Search** — A search box to look up stocks/symbols via the Alpha Vantage API
- **Charts** — Display daily time series data as interactive charts for selected symbols
- **Multi-Chart Comparison** — Place multiple charts side-by-side to compare stocks
- **Remove Charts** — Remove individual charts from the view

### API Endpoints

| Endpoint | URL |
|----------|-----|
| Symbol Search | `https://www.alphavantage.co/query?function=SYMBOL_SEARCH&keywords={keyword}&apikey={API_KEY}` |
| Daily Time Series | `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol={symbol}&apikey={API_KEY}` |

> The API key is provided in `api-key.txt`.

## Workshop

This project is part of a hands-on workshop on building a complete application using GitHub Copilot agents. The [assignment.md](assignment.md) file serves as the primary input that you feed to the AI agents during the workshop — it contains the requirements they will plan and implement.

See [workshop.md](workshop.md) for the full workshop guide covering:

1. **Copilot Models & Cost Efficiency** — Choosing the right model for each task
2. **Custom Agents** — Creating planning and developer agents (`.agent.md`)
3. **MCP Servers** — Connecting PrimeVue documentation via MCP for accurate component generation
4. **Building the App** — Using agents to plan and implement the full application without writing code yourself

## Project Structure

```
.github/agents/           ← Custom Copilot agent definitions
.vscode/mcp.json          ← MCP server configuration (PrimeVue)
api-key.txt               ← Alpha Vantage API key
assignment.md             ← Application requirements — the core input for the workshop agents
workshop.md               ← Full workshop instructions
```
