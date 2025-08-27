import { StockPriceService, StockData } from "../src/stockService";
import axios from "axios";

jest.mock("axios");
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe("StockPriceService", () => {
  let stockService: StockPriceService;

  beforeEach(() => {
    stockService = new StockPriceService();
    jest.clearAllMocks();
  });

  it("should successfully fetch stock price for valid symbol", async () => {
    const mockResponse = {
      data: `
        <html>
          <body>
            <div data-testid="qsp-price">150.25</div>
          </body>
        </html>
      `,
    };

    mockedAxios.get.mockResolvedValueOnce(mockResponse);

    const result = await stockService.getStockPrice("AAPL");

    expect(result).toEqual({
      symbol: "AAPL",
      price: 150.25,
      currency: "USD",
      timestamp: expect.any(Date),
    });
    expect(mockedAxios.get).toHaveBeenCalledWith(
      "https://finance.yahoo.com/quote/AAPL",
      expect.objectContaining({
        timeout: 10000,
        headers: expect.objectContaining({
          "User-Agent": expect.stringContaining("Mozilla"),
        }),
      })
    );
  });

  it("should handle stock symbol not found (404 error)", async () => {
    const mockError = {
      isAxiosError: true,
      response: { status: 404 },
    };

    mockedAxios.get.mockRejectedValueOnce(mockError);
    mockedAxios.isAxiosError.mockReturnValueOnce(true);

    await expect(stockService.getStockPrice("INVALID")).rejects.toThrow(
      "Stock symbol 'INVALID' not found"
    );
  });

  it("should handle access forbidden (403 error)", async () => {
    const mockError = {
      isAxiosError: true,
      response: { status: 403 },
    };

    mockedAxios.get.mockRejectedValueOnce(mockError);
    mockedAxios.isAxiosError.mockReturnValueOnce(true);

    await expect(stockService.getStockPrice("AAPL")).rejects.toThrow(
      "Access forbidden - Yahoo Finance may be blocking requests"
    );
  });

  it("should handle missing price data in response", async () => {
    const mockResponse = {
      data: `
        <html>
          <body>
            <div>No price data here</div>
          </body>
        </html>
      `,
    };

    mockedAxios.get.mockResolvedValueOnce(mockResponse);

    await expect(stockService.getStockPrice("TEST")).rejects.toThrow(
      "Could not find price data for symbol: TEST"
    );
  });

  it("should fetch multiple stock prices successfully", async () => {
    const mockResponse1 = {
      data: '<html><body><div data-testid="qsp-price">150.25</div></body></html>',
    };
    const mockResponse2 = {
      data: '<html><body><div data-testid="qsp-price">2800.50</div></body></html>',
    };

    mockedAxios.get
      .mockResolvedValueOnce(mockResponse1)
      .mockResolvedValueOnce(mockResponse2);

    const result = await stockService.getMultipleStockPrices(["AAPL", "GOOGL"]);

    expect(result).toHaveLength(2);
    expect(result[0]).toEqual({
      symbol: "AAPL",
      price: 150.25,
      currency: "USD",
      timestamp: expect.any(Date),
    });
    expect(result[1]).toEqual({
      symbol: "GOOGL",
      price: 2800.5,
      currency: "USD",
      timestamp: expect.any(Date),
    });
  });
});
