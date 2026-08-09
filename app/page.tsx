"use client";

import { useEffect, useState } from "react";
import "./page.css";

type MarketItem = {
  price: number;
  ema20: number;
  ema50: number;
  rsi: number;
  support: number;
  resistance: number;
  atr: number;
  signal: string;
  strength: number;
  entry: number;
  stopLoss: number;
  target1: number;
  target2: number;
};

type MarketData = {
  success: boolean;
  updatedAt: string;
  nifty: MarketItem;
  bankNifty: MarketItem;
  vix: {
    price: number;
  };
  source: string;
};

const money = (value: number) =>
  value.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

function SignalBox({ data }: { data: MarketItem }) {
  const signal = data.signal;

  const signalClass =
    signal === "CALL"
      ? "call"
      : signal === "PUT"
        ? "put"
        : "neutral";

  return (
    <div className="signal-box">
      <div className={`signal-dot ${signalClass}`} />
      <span className={`signal-text ${signalClass}`}>{signal}</span>
    </div>
  );
}

function IndicatorPanel({
  title,
  data,
}: {
  title: string;
  data: MarketItem;
}) {
  return (
    <div className="panel">
      <div className="eyebrow">TECHNICAL ANALYSIS</div>
      <h2>{title} Indicators</h2>

      <div className="indicator-list">
        <div className="indicator-row">
          <span>Price</span>
          <strong>{money(data.price)}</strong>
        </div>

        <div className="indicator-row">
          <span>EMA 20</span>
          <strong>{money(data.ema20)}</strong>
        </div>

        <div className="indicator-row">
          <span>EMA 50</span>
          <strong>{money(data.ema50)}</strong>
        </div>

        <div className="indicator-row">
          <span>RSI</span>
          <strong>{data.rsi.toFixed(2)}</strong>
        </div>

        <div className="indicator-row">
          <span>Support</span>
          <strong>{money(data.support)}</strong>
        </div>

        <div className="indicator-row">
          <span>Resistance</span>
          <strong>{money(data.resistance)}</strong>
        </div>

        <div className="indicator-row">
          <span>ATR</span>
          <strong>{data.atr.toFixed(2)}</strong>
        </div>
      </div>
    </div>
  );
}

function SignalPanel({
  title,
  data,
}: {
  title: string;
  data: MarketItem;
}) {
  const isTrade = data.signal !== "NO TRADE";

  return (
    <div className="panel signal-panel">
      <div className="eyebrow">AUTOMATED SIGNAL</div>

      <h2>{title} Signal</h2>

      <SignalBox data={data} />

      <div className="strength-row">
        <span>Signal Strength</span>
        <strong>{data.strength}/100</strong>
      </div>

      {isTrade ? (
        <div className="trade-grid">
          <div className="trade-card">
            <span>ENTRY</span>
            <strong>{money(data.entry)}</strong>
          </div>

          <div className="trade-card">
            <span>STOP LOSS</span>
            <strong>{money(data.stopLoss)}</strong>
          </div>

          <div className="trade-card">
            <span>TARGET 1</span>
            <strong>{money(data.target1)}</strong>
          </div>

          <div className="trade-card">
            <span>TARGET 2</span>
            <strong>{money(data.target2)}</strong>
          </div>
        </div>
      ) : (
        <div className="no-trade-message">
          Market conditions are mixed. Wait for stronger confirmation.
        </div>
      )}
    </div>
  );
}

export default function Home() {
  const [data, setData] = useState<MarketData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadMarketData() {
    try {
      setError("");

      const response = await fetch(`/api/market?t=${Date.now()}`, {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Market API failed");
      }

      const result = await response.json();

      if (!result.success) {
        throw new Error("Invalid market data");
      }

      setData(result);
    } catch (err) {
      console.error("Market data error:", err);
      setError("Market data load nahi ho pa raha.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMarketData();

    const interval = setInterval(loadMarketData, 30000);

    return () => clearInterval(interval);
  }, []);

  if (loading && !data) {
    return (
      <main className="loading-screen">
        <div className="loading-logo">📊</div>
        <h2>MarketRakshak</h2>
        <p>Market data loading...</p>
      </main>
    );
  }

  if (error && !data) {
    return (
      <main className="loading-screen">
        <div className="error-icon">!</div>
        <h2>Market Data Unavailable</h2>
        <p>{error}</p>
        <button className="retry-btn" onClick={loadMarketData}>
          Retry
        </button>
      </main>
    );
  }

  if (!data) return null;

  const updatedTime = new Date(data.updatedAt).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  return (
    <main className="app">
      <header className="navbar">
        <div className="brand">
          <span className="brand-icon">📊</span>
          <span>MarketRakshak</span>
        </div>

        <div className="live">
          <span className="live-dot" />
          LIVE ANALYSIS
        </div>
      </header>

      <section className="hero">
        <div className="eyebrow hero-eyebrow">
          AI MARKET ANALYSIS SYSTEM
        </div>

        <h1>
          Smart Market
          <br />
          <span>Analysis</span>
        </h1>

        <p>
          Automated technical analysis for NIFTY 50 and BANK NIFTY using
          market indicators, momentum and volatility.
        </p>
      </section>

      <section className="market-cards">
        <div className="market-card">
          <div className="card-label">NIFTY 50</div>
          <div className="market-price">{money(data.nifty.price)}</div>

          <div className="mini-data">
            <span>EMA20 {money(data.nifty.ema20)}</span>
            <span>RSI {data.nifty.rsi.toFixed(2)}</span>
          </div>
        </div>

        <div className="market-card">
          <div className="card-label">BANK NIFTY</div>
          <div className="market-price">{money(data.bankNifty.price)}</div>

          <div className="mini-data">
            <span>EMA20 {money(data.bankNifty.ema20)}</span>
            <span>RSI {data.bankNifty.rsi.toFixed(2)}</span>
          </div>
        </div>

        <div className="market-card">
          <div className="card-label">INDIA VIX</div>
          <div className="market-price">{data.vix.price.toFixed(2)}</div>

          <div className="vix-label">Market Volatility</div>
        </div>
      </section>

      <section className="analysis-grid">
        <SignalPanel title="NIFTY 50" data={data.nifty} />
        <IndicatorPanel title="NIFTY 50" data={data.nifty} />

        <SignalPanel title="BANK NIFTY" data={data.bankNifty} />
        <IndicatorPanel title="BANK NIFTY" data={data.bankNifty} />
      </section>

      <section className="status-bar">
        <div>
          <span className="connected-dot" />
          <strong>DATA CONNECTED</strong>
        </div>

        <div>
          Source: <strong>{data.source}</strong>
        </div>

        <div>
          Updated: <strong>{updatedTime}</strong>
        </div>

        <div>
          Auto Refresh: <strong>30 sec</strong>
        </div>
      </section>

     <footer>
  ⚠️ MarketRakshak is an analytical/educational tool. Signals are
  generated from technical indicators and are not guaranteed financial
  advice.

  <div
    style={{
      marginTop: "18px",
      paddingTop: "18px",
      borderTop: "1px solid #164b36",
      color: "#9fb5ad",
      fontSize: "15px",
    }}
  >
    ✨ Developed by{" "}
    <strong style={{ color: "#42e88a" }}>
      Abhishek Gupta
    </strong>
  </div>
</footer>

</main>
);
}