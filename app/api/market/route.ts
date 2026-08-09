import { NextResponse } from "next/server";

type CandleData = {
  timestamps: number[];
  open: number[];
  high: number[];
  low: number[];
  close: number[];
  volume: number[];
};

async function getYahooData(symbol: string): Promise<CandleData> {
  const url =
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}` +
    `?range=5d&interval=15m&events=history`;

  const response = await fetch(url, {
    cache: "no-store",
    headers: {
      "User-Agent": "Mozilla/5.0",
    },
  });

  if (!response.ok) {
    throw new Error(`Yahoo request failed: ${response.status}`);
  }

  const data = await response.json();
  const result = data?.chart?.result?.[0];

  if (!result) {
    throw new Error(`No market data for ${symbol}`);
  }

  const timestamps = result.timestamp || [];
  const quote = result.indicators?.quote?.[0] || {};

  return {
    timestamps,
    open: quote.open || [],
    high: quote.high || [],
    low: quote.low || [],
    close: quote.close || [],
    volume: quote.volume || [],
  };
}

function clean(values: number[]) {
  return values.filter(
    (value) => typeof value === "number" && Number.isFinite(value)
  );
}

function calculateEMA(values: number[], period: number) {
  if (values.length < period) return values[values.length - 1] || 0;

  const multiplier = 2 / (period + 1);

  let ema = values
    .slice(0, period)
    .reduce((sum, value) => sum + value, 0) / period;

  for (let i = period; i < values.length; i++) {
    ema = (values[i] - ema) * multiplier + ema;
  }

  return ema;
}

function calculateRSI(values: number[], period = 14) {
  if (values.length <= period) return 50;

  let gains = 0;
  let losses = 0;

  for (let i = 1; i <= period; i++) {
    const change = values[i] - values[i - 1];

    if (change >= 0) {
      gains += change;
    } else {
      losses += Math.abs(change);
    }
  }

  let averageGain = gains / period;
  let averageLoss = losses / period;

  for (let i = period + 1; i < values.length; i++) {
    const change = values[i] - values[i - 1];

    const gain = Math.max(change, 0);
    const loss = Math.max(-change, 0);

    averageGain =
      (averageGain * (period - 1) + gain) / period;

    averageLoss =
      (averageLoss * (period - 1) + loss) / period;
  }

  if (averageLoss === 0) return 100;

  const rs = averageGain / averageLoss;

  return 100 - 100 / (1 + rs);
}

function calculateSupport(values: number[], lookback = 20) {
  const recent = values.slice(-lookback);

  return Math.min(...recent);
}

function calculateResistance(values: number[], lookback = 20) {
  const recent = values.slice(-lookback);

  return Math.max(...recent);
}

function calculateATR(data: CandleData, period = 14) {
  const start = Math.max(1, data.close.length - period);

  const trueRanges: number[] = [];

  for (let i = start; i < data.close.length; i++) {
    const high = data.high[i];
    const low = data.low[i];
    const previousClose = data.close[i - 1];

    if (
      !Number.isFinite(high) ||
      !Number.isFinite(low) ||
      !Number.isFinite(previousClose)
    ) {
      continue;
    }

    const tr = Math.max(
      high - low,
      Math.abs(high - previousClose),
      Math.abs(low - previousClose)
    );

    trueRanges.push(tr);
  }

  if (!trueRanges.length) return 50;

  return (
    trueRanges.reduce((sum, value) => sum + value, 0) /
    trueRanges.length
  );
}

function analyze(data: CandleData) {
  const closes = clean(data.close);

  if (closes.length < 30) {
    throw new Error("Not enough candles for analysis");
  }

  const price = closes[closes.length - 1];

  const ema20 = calculateEMA(closes, 20);
  const ema50 = calculateEMA(closes, 50);
  const rsi = calculateRSI(closes);

  const support = calculateSupport(closes);
  const resistance = calculateResistance(closes);

  const atr = calculateATR(data);

  let bullishPoints = 0;
  let bearishPoints = 0;

  // EMA trend
  if (price > ema20) bullishPoints++;
  else bearishPoints++;

  if (ema20 > ema50) bullishPoints++;
  else bearishPoints++;

  // RSI
  if (rsi >= 55 && rsi < 70) {
    bullishPoints++;
  }

  if (rsi <= 45 && rsi > 30) {
    bearishPoints++;
  }

  // Momentum
  const previousPrice = closes[closes.length - 5];

  if (price > previousPrice) {
    bullishPoints++;
  } else {
    bearishPoints++;
  }

  const totalPoints = bullishPoints + bearishPoints;

  let signal = "NO TRADE";

  if (
    bullishPoints >= 3 &&
    bullishPoints > bearishPoints
  ) {
    signal = "CALL";
  } else if (
    bearishPoints >= 3 &&
    bearishPoints > bullishPoints
  ) {
    signal = "PUT";
  }

  const strength = Math.min(
    95,
    Math.max(
      50,
      Math.round(
        (Math.max(bullishPoints, bearishPoints) /
          Math.max(totalPoints, 1)) *
          100
      )
    )
  );

  const risk = Math.max(atr * 1.2, price * 0.0015);

  let entry = price;
  let stopLoss = price;
  let target1 = price;
  let target2 = price;

  if (signal === "CALL") {
    entry = price;
    stopLoss = price - risk;
    target1 = price + risk * 1.5;
    target2 = price + risk * 2.5;
  }

  if (signal === "PUT") {
    entry = price;
    stopLoss = price + risk;
    target1 = price - risk * 1.5;
    target2 = price - risk * 2.5;
  }

  return {
    price,
    ema20,
    ema50,
    rsi,
    support,
    resistance,
    atr,
    signal,
    strength,
    entry,
    stopLoss,
    target1,
    target2,
    bullishPoints,
    bearishPoints,
  };
}

export async function GET() {
  try {
    const [nifty, bankNifty, vix] =
      await Promise.all([
        getYahooData("^NSEI"),
        getYahooData("^NSEBANK"),
        getYahooData("^INDIAVIX"),
      ]);

    const niftyAnalysis = analyze(nifty);
    const bankAnalysis = analyze(bankNifty);

    const vixCloses = clean(vix.close);
    const vixPrice =
      vixCloses[vixCloses.length - 1] || 0;

    return NextResponse.json({
      success: true,

      updatedAt: new Date().toISOString(),

      nifty: niftyAnalysis,

      bankNifty: bankAnalysis,

      vix: {
        price: vixPrice,
      },

      source: "Yahoo Finance",
    });

  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        error:
          "Live market data temporarily unavailable.",
      },
      {
        status: 500,
      }
    );
  }
}