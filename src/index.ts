import express, { Request, Response } from "express";
import { StockPriceService, StockData } from "./stockService";

const app = express();
const port = process.env.PORT || 3001;
const stockService = new StockPriceService();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS middleware for development
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept"
  );
  next();
});

// Routes

// Health check endpoint
app.get("/health", (req: Request, res: Response) => {
  res.json({
    status: "OK",
    message: "Stock Price AI Agent is running",
    timestamp: new Date().toISOString(),
  });
});

// Root endpoint with API documentation
app.get("/", (req: Request, res: Response) => {
  res.json({
    message: "Stock Price AI Agent API",
    version: "1.0.0",
    endpoints: {
      "GET /": "API documentation",
      "GET /health": "Health check",
      "GET /stock/:symbol": "Get stock price for a single symbol",
      "POST /stocks": "Get stock prices for multiple symbols",
      "GET /stock/:symbol/json": "Get detailed stock data in JSON format",
    },
    examples: {
      "Single stock": "GET /stock/AAPL",
      "Multiple stocks":
        'POST /stocks with body {"symbols": ["AAPL", "GOOGL", "MSFT"]}',
      "Detailed data": "GET /stock/AAPL/json",
    },
  });
});

// Get stock price for a single symbol
app.get("/stock/:symbol", async (req: Request, res: Response) => {
  try {
    const { symbol } = req.params;

    if (!symbol) {
      return res.status(400).json({
        error: "Stock symbol is required",
      });
    }

    console.log(`Received request for stock: ${symbol}`);
    const stockData = await stockService.getStockPrice(symbol);

    // Return a simple response with the price
    res.json({
      symbol: stockData.symbol,
      price: stockData.price,
      currency: stockData.currency,
      message: `Current price of ${stockData.symbol} is ${stockData.currency} ${stockData.price}`,
      timestamp: stockData.timestamp,
    });
  } catch (error: any) {
    console.error(
      `Error fetching stock price for ${req.params.symbol}:`,
      error.message
    );

    res.status(500).json({
      error: error.message,
      symbol: req.params.symbol,
      timestamp: new Date().toISOString(),
    });
  }
});

// Get detailed stock data in JSON format
app.get("/stock/:symbol/json", async (req: Request, res: Response) => {
  try {
    const { symbol } = req.params;

    if (!symbol) {
      return res.status(400).json({
        error: "Stock symbol is required",
      });
    }

    console.log(`Received detailed request for stock: ${symbol}`);
    const stockData = await stockService.getStockPrice(symbol);

    // Return detailed stock data
    res.json(stockData);
  } catch (error: any) {
    console.error(
      `Error fetching detailed stock data for ${req.params.symbol}:`,
      error.message
    );

    res.status(500).json({
      error: error.message,
      symbol: req.params.symbol,
      timestamp: new Date().toISOString(),
    });
  }
});

// Get stock prices for multiple symbols
app.post("/stocks", async (req: Request, res: Response) => {
  try {
    const { symbols } = req.body;

    if (!symbols || !Array.isArray(symbols) || symbols.length === 0) {
      return res.status(400).json({
        error: "An array of stock symbols is required in the request body",
      });
    }

    if (symbols.length > 10) {
      return res.status(400).json({
        error: "Maximum 10 symbols allowed per request",
      });
    }

    console.log(`Received request for multiple stocks: ${symbols.join(", ")}`);

    // Fetch stock data for all symbols
    const results = await Promise.allSettled(
      symbols.map((symbol) => stockService.getStockPrice(symbol))
    );

    const stockData: Array<StockData | { symbol: string; error: string }> =
      results.map((result, index) => {
        if (result.status === "fulfilled") {
          return result.value;
        } else {
          return {
            symbol: symbols[index],
            error: result.reason?.message || "Unknown error",
          };
        }
      });

    res.json({
      message: `Stock data for ${symbols.length} symbols`,
      timestamp: new Date().toISOString(),
      data: stockData,
    });
  } catch (error: any) {
    console.error("Error fetching multiple stock prices:", error.message);

    res.status(500).json({
      error: error.message,
      timestamp: new Date().toISOString(),
    });
  }
});

// Error handling middleware
app.use((err: Error, req: Request, res: Response, next: any) => {
  console.error("Unhandled error:", err);
  res.status(500).json({
    error: "Internal server error",
    message: err.message,
    timestamp: new Date().toISOString(),
  });
});

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: "Endpoint not found",
    message: `The endpoint ${req.method} ${req.path} does not exist`,
    availableEndpoints: [
      "GET /",
      "GET /health",
      "GET /stock/:symbol",
      "POST /stocks",
      "GET /stock/:symbol/json",
    ],
  });
});

// Start the server
app.listen(port, () => {
  console.log(`🚀 Stock Price AI Agent is running on port ${port}`);
  console.log(`📊 Ready to fetch stock prices from Yahoo Finance`);
  console.log(`🌐 API Documentation: http://localhost:${port}/`);
  console.log(`💡 Example: http://localhost:${port}/stock/AAPL`);
});

export default app;
