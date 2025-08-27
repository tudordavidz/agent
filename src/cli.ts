import { StockPriceService } from "./stockService";

async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.log("📊 Stock Price AI Agent CLI");
    console.log("Usage: npm run cli <SYMBOL> [SYMBOL2] [SYMBOL3]...");
    console.log("Example: npm run cli AAPL GOOGL MSFT");
    return;
  }

  const stockService = new StockPriceService();

  console.log("🔍 Fetching stock prices...\n");

  for (const symbol of args) {
    try {
      const stockData = await stockService.getStockPrice(symbol);

      console.log(`📈 ${stockData.symbol}`);
      console.log(`   Price: ${stockData.currency} ${stockData.price}`);
      console.log(`   Time: ${stockData.timestamp.toLocaleString()}`);
      console.log("");
    } catch (error: any) {
      console.error(`❌ Error fetching ${symbol}: ${error.message}`);
    }
  }
}

main().catch(console.error);
