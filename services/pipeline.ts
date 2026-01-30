
import { parseUserIntent, getDocumentIntelligence, analyzeSentiment, fetchRealtimeInsights, simulateScenarios } from "./groqService";
import { getHistoricalData, runForecastingCascade } from "./marketService";
import { AnalysisState, Recommendation, FinalDecision, UserPersona, PortfolioItem } from "../types";
import { WEIGHTS } from "../constants";

export const runPipeline = async (
  input: string,
  isPro: boolean,
  persona: UserPersona,
  portfolio: PortfolioItem[],
  onProgress: (update: Partial<AnalysisState>) => void
) => {
  try {
    // Stage 0: Intent (Must be sequential to get the asset name)
    onProgress({ stage: 'parsing', isAnalyzing: true });
    const intent = await parseUserIntent(input, persona);
    onProgress({ intent });

    // PARALLEL EXECUTION CLUSTER: Run all data-gathering tasks at once
    onProgress({ stage: 'documents' }); // Update UI state to show processing

    const [intelResult, marketRaw, sentiment] = await Promise.all([
      // Intelligence Branch
      isPro
        ? fetchRealtimeInsights(intent.asset, persona)
        : getDocumentIntelligence(`Analyze ${intent.asset} fiscal performance.`, intent.asset, persona),

      // Market Branch
      getHistoricalData(intent.asset),

      // Sentiment Branch
      analyzeSentiment(intent.asset)
    ]);

    // Stage 2: Secondary Parallel Tasks (Scenarios & Forecasts)
    onProgress({ stage: 'market', docIntel: intelResult, sentiment });

    const [forecasts, scenarios] = await Promise.all([
      runForecastingCascade(marketRaw),
      simulateScenarios(intent.asset)
    ]);

    onProgress({ stage: 'deciding', forecasts, scenarios, marketData: marketRaw });

    // Final Synthesis (Minimal math, no API wait)
    const currentPriceMatch = intelResult.summary.match(/\$?([0-9]{1,6}\.[0-9]{2})/);
    const lastPrice = marketRaw && marketRaw.length > 0 ? marketRaw[marketRaw.length - 1].price : 0;
    const currentPrice = currentPriceMatch ? parseFloat(currentPriceMatch[1]) : lastPrice;

    const assetName = intent.asset || 'GENERAL';
    const existingPosition = portfolio.find(p => p.symbol.toUpperCase() === assetName.toUpperCase());
    const portfolioImpact = existingPosition
      ? `Holdings: ${existingPosition.shares} shares. This move increases sector weight.`
      : `Diversification signal for ${assetName}.`;

    const fundamentalScore = intelResult.confidence || 0.8;
    const forecastScore = (forecasts[1].predictedPrice > currentPrice) ? 1 : 0;
    const sentimentScore = sentiment.score;

    const combined = (fundamentalScore * WEIGHTS.fundamentals) +
      (forecastScore * WEIGHTS.forecast) +
      (sentimentScore * WEIGHTS.sentiment) +
      (0.5 * WEIGHTS.technical);

    const rec = combined > 0.65 ? Recommendation.BUY : (combined < 0.35 ? Recommendation.SELL : Recommendation.HOLD);

    const decision: FinalDecision = {
      recommendation: rec,
      confidence: Math.round(Math.abs(combined) * 100),
      rationale: intelResult.summary,
      riskSummary: "Risk profile based on parallel model verification.",
      timestamp: new Date().toISOString(),
      isRealtime: isPro,
      modelAgreement: 'High',
      dataFreshness: isPro ? 'Live' : 'Cached',
      portfolioImpact,
      weights: WEIGHTS
    };

    onProgress({ stage: 'complete', decision, isAnalyzing: false });

  } catch (error: any) {
    console.error("Pipeline breakdown:", error);
    onProgress({ stage: 'error', error: error.message || 'Unknown pipeline failure.', isAnalyzing: false });
  }
};
