# Stock Price AI Agent

Node.js TypeScript application that crawls Yahoo Finance to fetch real-time stock prices via REST API.

## 🚀 Quick Start

### Local Development

```bash
npm install
npm run dev          # Development mode
npm start           # Production mode
npm test            # Run tests
```

### Docker

```bash

# Simple deployment script
./deploy.sh                   # Auto-deploy with Docker
```

## 🏗️ Architecture

```
Client → Express Server → StockPriceService → Yahoo Finance
         (index.ts)       (Web Scraping)     (HTML Source)
                         Axios + Cheerio
```

### Components

- **Express Server**: REST API endpoints and routing
- **StockPriceService**: Web scraping logic for Yahoo Finance
- **CLI Tool**: Command-line interface for quick checks
- **Testing**: Jest unit tests with 86%+ coverage

### Tech Stack

- TypeScript, Node.js, Express
- Axios (HTTP), Cheerio (HTML parsing)
- Jest (Testing), Docker (Containerization)

## 📝 Usage

```bash
# API
curl http://localhost:3001/stock/AAPL

# CLI
npm run cli AAPL GOOGL MSFT
```

**API Response:**

```json
{
  "symbol": "AAPL",
  "price": 191.45,
  "currency": "USD",
  "timestamp": "2025-08-27T10:30:00.000Z"
}
```
