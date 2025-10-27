/**
 * Represents a single stock (e.g., AAPL, META)
 * It acts as the Observable in the Observer pattern.
 */
class Stock {
  constructor(symbol, price) {
    this.symbol = symbol;
    this.price = price;
    this.observers = new Set(); // Portfolios or observers listening to price updates
  }

  /**
   * Register an observer (e.g., a Portfolio)
   */
  addObserver(observer) {
    this.observers.add(observer);
  }

  /**
   * Unregister an observer
   */
  removeObserver(observer) {
    this.observers.delete(observer);
  }

  /**
   * Notify all observers when price changes
   */
  notifyObservers() {
    for (const obs of this.observers) {
      obs.update(this); // Pass the updated stock object
    }
  }

  /**
   * Simulate receiving a new current price from the market.
   */
  setCurrentPrice(newPrice) {
    this.price = newPrice;
    console.log(`[${this.symbol}] New price: $${newPrice}`);
    this.notifyObservers(); // Trigger reactivity
  }
}

/**
 * Represents a portfolio that contains multiple stocks and allocations.
 * Acts as the Observer in the Observer pattern.
 */
class Portfolio {
  constructor() {
    this.stocks = {};       // e.g., { AAPL: { stock: StockObj, shares: 10 } }
    this.allocations = {};  // e.g., { AAPL: 0.6, META: 0.4 }
    this.totalValue = 0;
  }

  /**
   * Add a stock to the portfolio with a number of shares.
   */
  addStock(stock, shares) {
    this.stocks[stock.symbol] = { stock, shares };
    stock.addObserver(this); // Observe stock price updates
    this.updateTotalValue();
  }

  /**
   * Define the target portfolio allocation (by percentage).
   * For example: { AAPL: 0.6, META: 0.4 }
   */
  setAllocation(allocationObj) {
    this.allocations = allocationObj;
  }

  /**
   * Called automatically whenever one of the observed stocks updates its price.
   */
  update(updatedStock) {
    console.log(`Portfolio noticed ${updatedStock.symbol} changed price.`);
    this.updateTotalValue();
  }

  /**
   * Recalculate total portfolio value based on latest prices.
   */
  updateTotalValue() {
    let total = 0;
    for (const sym in this.stocks) {
      const { stock, shares } = this.stocks[sym];
      total += stock.price * shares;
    }
    this.totalValue = total;
  }

  /**
   * Rebalance the portfolio to match the target allocations.
   * Returns which stocks to buy/sell.
   */
  rebalance() {
    this.updateTotalValue();

    const rebalancePlan = {};

    for (const sym in this.stocks) {
      const { stock, shares } = this.stocks[sym];
      const currentValue = stock.price * shares;
      const targetValue = this.totalValue * (this.allocations[sym] || 0);

      const diff = targetValue - currentValue;
      if (diff > 0) {
        // Need to buy more shares
        const sharesToBuy = diff / stock.price;
        rebalancePlan[sym] = {
          action: 'BUY',
          shares: sharesToBuy.toFixed(2),
          amount: diff.toFixed(2),
        };
      } else if (diff < 0) {
        // Need to sell some shares
        const sharesToSell = Math.abs(diff) / stock.price;
        rebalancePlan[sym] = {
          action: 'SELL',
          shares: sharesToSell.toFixed(2),
          amount: Math.abs(diff).toFixed(2),
        };
      } else {
        rebalancePlan[sym] = { action: 'HOLD' };
      }
    }

    console.log("\n--- REBALANCE PLAN ---");
    console.table(rebalancePlan);
    return rebalancePlan;
  }
}

/** ==============================
 * DEMO USAGE
 * ============================== */
const AAPL = new Stock("AAPL", 200);
const META = new Stock("META", 300);

const myPortfolio = new Portfolio();
myPortfolio.addStock(AAPL, 10);
myPortfolio.addStock(META, 5);

// Define the target allocation
myPortfolio.setAllocation({
  AAPL: 0.6,
  META: 0.4
});

console.log("\nInitial rebalance check:");
myPortfolio.rebalance();

// Simulate price changes (Observable triggers the Portfolio)
AAPL.setCurrentPrice(220);
META.setCurrentPrice(250);

// After prices change, rebalance again
myPortfolio.rebalance();
