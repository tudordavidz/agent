import axios from "axios";
import * as cheerio from "cheerio";

export interface StockData {
  symbol: string;
  price: number;
  currency: string;
  timestamp: Date;
}

export class StockPriceService {
  private readonly baseUrl = "https://finance.yahoo.com/quote/";

  constructor() {
    // Don't set global defaults to avoid being detected
  }

  async getStockPrice(symbol: string): Promise<StockData> {
    try {
      const url = `${this.baseUrl}${symbol.toUpperCase()}`;
      console.log(`Fetching stock data for ${symbol} from: ${url}`);

      const response = await axios.get(url, {
        timeout: 10000,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        },
      });

      const $ = cheerio.load(response.data);

      let priceText = "";

      const qspPrice = $('[data-testid="qsp-price"]');
      if (qspPrice.length > 0) {
        priceText = qspPrice.text().trim();
        console.log("Found price with qsp-price selector:", priceText);
      }

      if (!priceText) {
        const yfinElement = $(".yf-ipw1h0.base").first();
        if (yfinElement.length > 0) {
          priceText = yfinElement.text().trim();
          console.log("Found price with yf-ipw1h0 selector:", priceText);
        }
      }

      if (!priceText) {
        throw new Error(`Could not find price data for symbol: ${symbol}`);
      }

      const price = parseFloat(priceText.replace(/[,$]/g, ""));

      if (isNaN(price) || price <= 0) {
        throw new Error(
          `Invalid price data for symbol: ${symbol}. Got: ${priceText}`
        );
      }

      return {
        symbol: symbol.toUpperCase(),
        price: Math.round(price * 100) / 100, // Round to 2 decimal places
        currency: "USD",
        timestamp: new Date(),
      };
    } catch (error: any) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 404) {
          throw new Error(`Stock symbol '${symbol}' not found`);
        } else if (error.response?.status === 403) {
          throw new Error(
            "Access forbidden - Yahoo Finance may be blocking requests"
          );
        } else {
          throw new Error(`Network error: ${error.message}`);
        }
      }
      throw error;
    }
  }

  async getMultipleStockPrices(symbols: string[]): Promise<StockData[]> {
    const promises = symbols.map((symbol) => this.getStockPrice(symbol));

    try {
      return await Promise.all(promises);
    } catch (error) {
      throw error;
    }
  }
}
