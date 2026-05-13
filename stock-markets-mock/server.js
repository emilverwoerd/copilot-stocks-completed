const http = require('http');
const url = require('url');

const PORT = process.env.PORT || 3001;

// ─── Stock database with realistic base prices ───────────────────────────────
const STOCKS = [
  { symbol: 'AAPL', name: 'Apple Inc.', type: 'Equity', region: 'United States', currency: 'USD', basePrice: 195 },
  { symbol: 'MSFT', name: 'Microsoft Corporation', type: 'Equity', region: 'United States', currency: 'USD', basePrice: 430 },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', type: 'Equity', region: 'United States', currency: 'USD', basePrice: 175 },
  { symbol: 'AMZN', name: 'Amazon.com Inc.', type: 'Equity', region: 'United States', currency: 'USD', basePrice: 185 },
  { symbol: 'TSLA', name: 'Tesla Inc.', type: 'Equity', region: 'United States', currency: 'USD', basePrice: 250 },
  { symbol: 'META', name: 'Meta Platforms Inc.', type: 'Equity', region: 'United States', currency: 'USD', basePrice: 500 },
  { symbol: 'NVDA', name: 'NVIDIA Corporation', type: 'Equity', region: 'United States', currency: 'USD', basePrice: 880 },
  { symbol: 'NFLX', name: 'Netflix Inc.', type: 'Equity', region: 'United States', currency: 'USD', basePrice: 620 },
  { symbol: 'JPM', name: 'JPMorgan Chase & Co.', type: 'Equity', region: 'United States', currency: 'USD', basePrice: 200 },
  { symbol: 'V', name: 'Visa Inc.', type: 'Equity', region: 'United States', currency: 'USD', basePrice: 280 },
  { symbol: 'WMT', name: 'Walmart Inc.', type: 'Equity', region: 'United States', currency: 'USD', basePrice: 165 },
  { symbol: 'DIS', name: 'The Walt Disney Company', type: 'Equity', region: 'United States', currency: 'USD', basePrice: 110 },
  { symbol: 'BA', name: 'The Boeing Company', type: 'Equity', region: 'United States', currency: 'USD', basePrice: 190 },
  { symbol: 'INTC', name: 'Intel Corporation', type: 'Equity', region: 'United States', currency: 'USD', basePrice: 32 },
  { symbol: 'AMD', name: 'Advanced Micro Devices Inc.', type: 'Equity', region: 'United States', currency: 'USD', basePrice: 165 },
  { symbol: 'TESL', name: 'SIMPLIFY VOLT TSLA REVOLUTION ETF', type: 'ETF', region: 'United States', currency: 'USD', basePrice: 19 },
  { symbol: 'TES.TRV', name: 'Tesoro Minerals Corp.', type: 'Equity', region: 'Toronto Venture', currency: 'CAD', basePrice: 0.45 },
  { symbol: 'TESGX', name: 'TEMPLETON GLOBAL SMALLER COMPANIES FUND CLASS C', type: 'Mutual Fund', region: 'United States', currency: 'USD', basePrice: 12 },
  { symbol: 'TESTF', name: 'Test Foreign Security', type: 'Equity', region: 'United States', currency: 'USD', basePrice: 5 },
  { symbol: 'PYPL', name: 'PayPal Holdings Inc.', type: 'Equity', region: 'United States', currency: 'USD', basePrice: 65 },
  { symbol: 'SPOT', name: 'Spotify Technology S.A.', type: 'Equity', region: 'United States', currency: 'USD', basePrice: 310 },
  { symbol: 'SHOP', name: 'Shopify Inc.', type: 'Equity', region: 'United States', currency: 'USD', basePrice: 70 },
  { symbol: 'SQ', name: 'Block Inc.', type: 'Equity', region: 'United States', currency: 'USD', basePrice: 72 },
  { symbol: 'UBER', name: 'Uber Technologies Inc.', type: 'Equity', region: 'United States', currency: 'USD', basePrice: 75 },
  { symbol: 'CRM', name: 'Salesforce Inc.', type: 'Equity', region: 'United States', currency: 'USD', basePrice: 270 },
  { symbol: 'ORCL', name: 'Oracle Corporation', type: 'Equity', region: 'United States', currency: 'USD', basePrice: 125 },
  { symbol: 'SAP.DEX', name: 'SAP SE', type: 'Equity', region: 'XETRA', currency: 'EUR', basePrice: 185 },
  { symbol: 'BABA', name: 'Alibaba Group Holding Ltd.', type: 'Equity', region: 'United States', currency: 'USD', basePrice: 85 },
  { symbol: 'TSM', name: 'Taiwan Semiconductor Manufacturing', type: 'Equity', region: 'United States', currency: 'USD', basePrice: 150 },
  { symbol: 'COIN', name: 'Coinbase Global Inc.', type: 'Equity', region: 'United States', currency: 'USD', basePrice: 220 },
];

// ─── Seeded random for reproducible but dynamic data ─────────────────────────
function seededRandom(seed) {
  let s = seed;
  return function () {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function hashString(str) {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash + str.charCodeAt(i)) & 0xffffffff;
  }
  return Math.abs(hash);
}

// ─── Dynamic time series generation ──────────────────────────────────────────
function generateTimeSeries(symbol, days = 100) {
  const stock = STOCKS.find((s) => s.symbol === symbol.toUpperCase());
  const basePrice = stock ? stock.basePrice : 50 + hashString(symbol) % 200;

  const rand = seededRandom(hashString(symbol));
  const today = new Date();
  const entries = {};

  let price = basePrice;

  // Walk backwards from today, skipping weekends
  let generated = 0;
  let d = new Date(today);

  while (generated < days) {
    const dayOfWeek = d.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      // Random walk with slight upward drift
      const change = (rand() - 0.48) * basePrice * 0.03;
      price = Math.max(basePrice * 0.5, Math.min(basePrice * 1.8, price + change));

      const open = price + (rand() - 0.5) * basePrice * 0.01;
      const high = Math.max(open, price) + rand() * basePrice * 0.015;
      const low = Math.min(open, price) - rand() * basePrice * 0.015;
      const close = price;
      const volume = Math.floor(5000 + rand() * 150000);

      const dateStr = d.toISOString().slice(0, 10);
      entries[dateStr] = {
        '1. open': open.toFixed(4),
        '2. high': high.toFixed(4),
        '3. low': low.toFixed(4),
        '4. close': close.toFixed(4),
        '5. volume': String(volume),
      };

      generated++;
    }

    d.setDate(d.getDate() - 1);
  }

  return entries;
}

// ─── Symbol search with fuzzy matching ───────────────────────────────────────
function searchSymbols(keywords) {
  const q = keywords.toLowerCase().trim();
  if (!q) return [];

  const scored = STOCKS.map((stock) => {
    const sym = stock.symbol.toLowerCase();
    const name = stock.name.toLowerCase();

    let score = 0;

    // Exact symbol match
    if (sym === q) score = 1.0;
    // Symbol starts with query
    else if (sym.startsWith(q)) score = 0.85;
    // Symbol contains query
    else if (sym.includes(q)) score = 0.7;
    // Name contains query word
    else if (name.includes(q)) score = 0.6;
    // Partial match in name words
    else {
      const words = name.split(/\s+/);
      for (const word of words) {
        if (word.startsWith(q)) {
          score = 0.5;
          break;
        }
      }
    }

    return { stock, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);

  return scored.map(({ stock, score }) => {
    const regionTimezones = {
      'United States': { open: '09:30', close: '16:00', tz: 'UTC-04' },
      'Toronto Venture': { open: '09:30', close: '16:00', tz: 'UTC-05' },
      'XETRA': { open: '09:00', close: '17:30', tz: 'UTC+02' },
    };
    const market = regionTimezones[stock.region] || { open: '09:30', close: '16:00', tz: 'UTC-04' };

    return {
      '1. symbol': stock.symbol,
      '2. name': stock.name,
      '3. type': stock.type,
      '4. region': stock.region,
      '5. marketOpen': market.open,
      '6. marketClose': market.close,
      '7. timezone': market.tz,
      '8. currency': stock.currency,
      '9. matchScore': score.toFixed(4),
    };
  });
}

// ─── Request handler ─────────────────────────────────────────────────────────
function handleRequest(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const parsed = url.parse(req.url, true);

  // Only handle GET /query
  if (req.method !== 'GET' || parsed.pathname !== '/query') {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found. Use GET /query with Alpha Vantage-style parameters.' }));
    return;
  }

  const fn = parsed.query.function;
  const apiKey = parsed.query.apikey;

  // Validate apikey is present (accept any value for mock)
  if (!apiKey) {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      'Error Message': 'The parameter apikey is invalid or missing. Please claim your free API key on https://www.alphavantage.co/support/#api-key.',
    }));
    return;
  }

  // Simulate rate limit if apikey is "ratelimit"
  if (apiKey === 'ratelimit') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      Note: 'Thank you for using Alpha Vantage! Our standard API rate limit is 25 requests per day. Please subscribe to any of the premium plans for a higher rate limit.',
    }));
    return;
  }

  switch (fn) {
    case 'SYMBOL_SEARCH': {
      const keywords = parsed.query.keywords || '';
      console.log(`[SEARCH] keywords="${keywords}"`);

      // Add a small random delay (50-300ms) to simulate network
      const delay = 50 + Math.floor(Math.random() * 250);
      setTimeout(() => {
        const matches = searchSymbols(keywords);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ bestMatches: matches }, null, 4));
      }, delay);
      break;
    }

    case 'TIME_SERIES_DAILY': {
      const symbol = (parsed.query.symbol || '').toUpperCase();
      if (!symbol) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          'Error Message': 'Invalid API call. Please retry or visit the documentation for TIME_SERIES_DAILY.',
        }));
        return;
      }

      console.log(`[DAILY] symbol="${symbol}"`);

      const today = new Date().toISOString().slice(0, 10);
      const timeSeries = generateTimeSeries(symbol);

      // Add a small random delay (100-500ms) to simulate network
      const delay = 100 + Math.floor(Math.random() * 400);
      setTimeout(() => {
        const response = {
          'Meta Data': {
            '1. Information': 'Daily Prices (open, high, low, close) and Volumes',
            '2. Symbol': symbol,
            '3. Last Refreshed': today,
            '4. Output Size': 'Compact',
            '5. Time Zone': 'US/Eastern',
          },
          'Time Series (Daily)': timeSeries,
        };

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(response, null, 4));
      }, delay);
      break;
    }

    default: {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        'Error Message': `Invalid API call. Unknown function: ${fn}. Supported: SYMBOL_SEARCH, TIME_SERIES_DAILY`,
      }));
    }
  }
}

// ─── Start server ────────────────────────────────────────────────────────────
const server = http.createServer(handleRequest);

server.listen(PORT, () => {
  console.log(`\n  🚀 Alpha Vantage Mock Server running on http://localhost:${PORT}`);
  console.log(`  ──────────────────────────────────────────────────────`);
  console.log(`  Endpoints:`);
  console.log(`    GET /query?function=SYMBOL_SEARCH&keywords=...&apikey=demo`);
  console.log(`    GET /query?function=TIME_SERIES_DAILY&symbol=...&apikey=demo`);
  console.log(`\n  Special apikeys:`);
  console.log(`    "ratelimit"  → simulates rate limit response`);
  console.log(`    (omit)       → simulates missing key error`);
  console.log(`    anything else → normal mock responses`);
  console.log(`  ──────────────────────────────────────────────────────\n`);
});
