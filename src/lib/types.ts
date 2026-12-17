export const tasks = ["chat", "classification", "summarisation", "code", "rag", "agentic"] as const;
export type Task = typeof tasks[number];
export type Quality = "frontier" | "good" | "cheapest";
export type Workload = { id:string; name:string; provider:string; modelId:string; requests:number; inputTokens:number; outputTokens:number; task:Task; quality:Quality; repeatedPrefixPct:number; batchPct:number; inferred?:string[] };
export type Model = { id:string; apiId?:string; provider:string; name:string; tier:"frontier"|"mid"|"small"; input:number; output:number; cachedInput:number|null; batch:boolean; cache:boolean; source:string };
export type Lever = { downgrade:number; caching:number; batch:number; routing:number; commitment:number };
export type LineResult = { line:Workload; current:number; recommended:Model; optimized:number; levers:Lever; options:Model[]; reason:string };
export type Analysis = { lines:LineResult[]; current:number; optimized:number; annualSavings:number; monthlySavings:number; levers:Lever };
