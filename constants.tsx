
export const MSFT_Q2_2024_CONTEXT = `
MICROSOFT REPORTS SECOND QUARTER FISCAL YEAR 2024 RESULTS
REDMOND, Wash. — January 30, 2024
Revenue was $62.0 billion and increased 18% (up 16% in constant currency).
Operating income was $27.0 billion and increased 33% (up 30% in constant currency).
Net income was $21.9 billion and increased 33% (up 30% in constant currency).
Diluted earnings per share was $2.93 and increased 33% (up 30% in constant currency).
Microsoft Cloud revenue was $33.7 billion, up 24% (up 22% in constant currency).
"We are moving from talking about AI to applying AI at scale," said Satya Nadella, chairman and chief executive officer of Microsoft.
Productivity and Business Processes: Revenue was $19.2 billion (up 13%).
Intelligent Cloud: Revenue was $25.9 billion (up 20%).
More Personal Computing: Revenue was $16.9 billion (up 19%).
Dividends: Returned $8.4 billion to shareholders via share repurchases and dividends.
Guidance: Expecting continued growth in Cloud services and integration of Activision Blizzard.
Risk Factors: Competition in AI, regulatory scrutiny, macroeconomic volatility.
`;

// Fixed: Keys must be lowercase to align with the FinalDecision interface definition in types.ts.
export const WEIGHTS = {
  fundamentals: 0.35,
  technical: 0.25,
  forecast: 0.20,
  sentiment: 0.20
};
