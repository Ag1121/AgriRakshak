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
  vix: { price: number };
  source: string;
};

const money = (v: number) =>
  v.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

function Signal({ data }: { data: MarketItem }) {
  const cls =
    data.signal === "CALL"
      ? "call"
      : data.signal === "PUT"
      ? "put"
      : "neutral";

  return (
    <div className={`signal-box ${cls}`}>
      <div className="signal-top">
        <span className="pulse" />
        AUTOMATED SIGNAL
      </div>

      <div className="signal-name">{data.signal}</div>

      <div className="strength">
        <div>
          Signal Strength <b>{data.strength}/100</b>
        </div>
        <div className="strength-bar">
          <span style={{ width: `${data.strength}%` }} />
        </div>
      </div>

      {data.signal !== "NO TRADE" && (
        <div className="trade-grid">
          <div>
            <small>ENTRY</small>
            <b>{money(data.entry)}</b>
          </div>
          <div>
            <small>STOP LOSS</small>
            <b>{money(data.stopLoss)}</b>
          </div>
          <div>
            <small>TARGET 1</small>
            <b>{money(data.target1)}</b>
          </div>
          <div>
            <small>TARGET 2</small>
            <b>{money(data.target2)}</b>
          </div>
        </div>
      )}

      {data.signal === "NO TRADE" && (
        <p className="wait">
          Market conditions are mixed. Waiting for confirmation.
        </p>
      )}
    </div>
  );
}

function Chart({ data }: { data: MarketItem }) {
  const points = [
    data.support,
    data.support + data.atr * 0.4,
    data.price - data.atr * 0.5,
    data.price + data.atr * 0.2,
    data.resistance - data.atr * 0.4,
    data.price,
  ];

  const min = Math.min(...points);
  const max = Math.max(...points);

  const getY = (v: number) => 250 - ((v - min) / (max - min || 1)) * 190;

  return (
    <div className="chart">
      <div className="chart-head">
        <div>
          <span className="live-dot" /> LIVE CHART
        </div>
        <strong>{money(data.price)}</strong>
      </div>

      <svg viewBox="0 0 900 280" preserveAspectRatio="none">
        <defs>
          <linearGradient id="area" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopOpacity="0.35" />
            <stop offset="100%" stopOpacity="0" />
          </linearGradient>
        </defs>

        {[50, 100, 150, 200, 250].map((y) => (
          <line
            key={y}
            x1="0"
            y1={y}
            x2="900"
            y2={y}
            className="grid-line"
          />
        ))}

        <polyline
          points={points
            .map((p, i) => `${i * 170 + 30},${getY(p)}`)
            .join(" ")}
          className="price-line"
        />

        <polygon
          points={`30,${getY(points[0])} ${points
            .map((p, i) => `${i * 170 + 30},${getY(p)}`)
            .join(" ")} 880,280 30,280`}
          fill="url(#area)"
          className="price-area"
        />

        {points.map((p, i) => (
          <circle
            key={i}
            cx={i * 170 + 30}
            cy={getY(p)}
            r="4"
            className="price-dot"
          />
        ))}
      </svg>

      <div className="chart-levels">
        <span>SUPPORT {money(data.support)}</span>
        <span>EMA20 {money(data.ema20)}</span>
        <span>EMA50 {money(data.ema50)}</span>
        <span>RESISTANCE {money(data.resistance)}</span>
      </div>
    </div>
  );
}

function Indicators({ data }: { data: MarketItem }) {
  const items = [
    ["PRICE", money(data.price)],
    ["EMA 20", money(data.ema20)],
    ["EMA 50", money(data.ema50)],
    ["RSI", data.rsi.toFixed(2)],
    ["SUPPORT", money(data.support)],
    ["RESISTANCE", money(data.resistance)],
    ["ATR", data.atr.toFixed(2)],
  ];

  return (
    <div className="indicators">
      <div className="section-title">TECHNICAL MATRIX</div>

      {items.map(([name, value]) => (
        <div className="indicator" key={name}>
          <span>{name}</span>
          <b>{value}</b>
        </div>
      ))}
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

      if (!response.ok) throw new Error("API failed");

      const result = await response.json();

      if (!result.success) throw new Error("Invalid data");

      setData(result);
    } catch (err) {
      console.error(err);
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
        <div className="earth" />
        <h2>MARKET<span>RAKSHAK</span></h2>
        <p>Connecting to market intelligence...</p>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="loading-screen">
        <h2>MARKET<span>RAKSHAK</span></h2>
        <p>{error}</p>
        <button onClick={loadMarketData}>RETRY CONNECTION</button>
      </main>
    );
  }

  const updated = new Date(data.updatedAt).toLocaleTimeString("en-IN");

  return (
    <main className="terminal">

      <div className="stars" />
      <div className="glow glow-one" />
      <div className="glow glow-two" />

      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">◉</div>
          <div>
            <h1>MARKET<span>RAKSHAK</span></h1>
            <small>AI MARKET INTELLIGENCE</small>
          </div>
        </div>

        <div className="market-status">
          <span className="live-dot" />
          LIVE ANALYSIS
        </div>
      </header>

      <section className="hero-terminal">
        <div className="earth-wrap">
          <div className="earth">
            <div className="earth-grid" />
            <div className="earth-light" />
          </div>
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
        </div>

        <div className="hero-copy">
          <div className="eyebrow">GLOBAL MARKET INTELLIGENCE</div>

          <h2>
            TRADE WITH
            <br />
            <span>DATA.</span>
          </h2>

          <p>
            Automated technical analysis powered by market momentum,
            volatility and price structure.
          </p>

          <div className="hero-status">
            <span className="live-dot" />
            MARKET DATA CONNECTED
          </div>
        </div>
      </section>

      <section className="ticker">
        <div>
          NIFTY 50 <strong>{money(data.nifty.price)}</strong>
          <small>RSI {data.nifty.rsi.toFixed(2)}</small>
        </div>

        <div>
          BANK NIFTY <strong>{money(data.bankNifty.price)}</strong>
          <small>RSI {data.bankNifty.rsi.toFixed(2)}</small>
        </div>

        <div>
          INDIA VIX <strong>{data.vix.price.toFixed(2)}</strong>
          <small>VOLATILITY</small>
        </div>
      </section>

      <section className="dashboard">

        <div className="instrument">
          <div className="instrument-head">
            <div>
              <span className="eyebrow">INDEX / NSE</span>
              <h2>NIFTY 50</h2>
            </div>

            <div className="price">
              ₹{money(data.nifty.price)}
              <small>LIVE</small>
            </div>
          </div>

          <Chart data={data.nifty} />
          <Indicators data={data.nifty} />
          <Signal data={data.nifty} />
        </div>

        <div className="instrument">
          <div className="instrument-head">
            <div>
              <span className="eyebrow">INDEX / NSE</span>
              <h2>BANK NIFTY</h2>
            </div>

            <div className="price">
              ₹{money(data.bankNifty.price)}
              <small>LIVE</small>
            </div>
          </div>

          <Chart data={data.bankNifty} />
          <Indicators data={data.bankNifty} />
          <Signal data={data.bankNifty} />
        </div>

      </section>

      <section className="system-bar">
        <div>
          <span className="green-dot" />
          DATA CONNECTED
        </div>

        <div>SOURCE: <b>{data.source}</b></div>
        <div>UPDATED: <b>{updated}</b></div>
        <div>AUTO REFRESH: <b>30 SEC</b></div>
      </section>

      <footer>
        <div>
          ⚠️ Analytical / educational tool. Signals are generated from
          technical indicators and are not guaranteed financial advice.
        </div>

        <div className="developer">
          ✨ Developed by <strong>Abhishek Gupta</strong>
        </div>
      </footer>
    </main>
  );
}