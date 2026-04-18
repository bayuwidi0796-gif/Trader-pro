export interface MarketData {
  price: number;
  time: string;
}

export interface TradingSignal {
  side: 'BUY' | 'SELL';
  entry: number;
  sl: number;
  tp1: number;
  tp2: number;
  rr: string;
  analysis: string;
  trigger: string;
  timestamp: string;
}

export interface SystemLog {
  id: string;
  title: string;
  type: 'up' | 'down' | 'neutral';
  msg: string;
  time: string;
}
