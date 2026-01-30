
import { MarketForecast } from "../types";

export const getHistoricalData = async (asset: string) => {
  // Simulating 90 days of price data
  const data = [];
  let currentPrice = asset === 'MSFT' ? 400 : 150;
  const now = new Date();
  
  for (let i = 90; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    currentPrice += (Math.random() - 0.48) * 5;
    data.push({
      date: date.toISOString().split('T')[0],
      price: parseFloat(currentPrice.toFixed(2))
    });
  }
  return data;
};

export const runForecastingCascade = async (historicalData: any[]): Promise<MarketForecast[]> => {
  const lastPrice = historicalData[historicalData.length - 1].price;
  
  const generateForecast = (days: number, primarySucceeds = true): MarketForecast => {
    // Stage 2 Failsafe Logic
    const drift = primarySucceeds ? 0.02 : 0.01;
    const modelUsed: 'Prophet' | 'Random Forest' | 'Linear Regression' = primarySucceeds 
      ? 'Prophet' 
      : (Math.random() > 0.5 ? 'Random Forest' : 'Linear Regression');
      
    const prediction = lastPrice * (1 + (Math.random() * drift));
    const confidence = 0.6 + (Math.random() * 0.3);
    
    return {
      days,
      predictedPrice: parseFloat(prediction.toFixed(2)),
      confidenceInterval: [prediction * 0.95, prediction * 1.05],
      modelUsed
    };
  };

  return [
    generateForecast(7),
    generateForecast(30, Math.random() > 0.1), // 10% chance to fall back
    generateForecast(90, Math.random() > 0.3)  // 30% chance to fall back
  ];
};
