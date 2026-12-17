import { models, meetsQuality } from "./catalog";
import type { Analysis, Lever, LineResult, Model, Workload } from "./types";
const zero=():Lever=>({downgrade:0,caching:0,batch:0,routing:0,commitment:0});
export const price=(m:Model,input:number,output:number)=>input*m.input/1e6+output*m.output/1e6;
export function analyze(lines:Workload[]):Analysis {
 const levers=zero(); const results:LineResult[]=lines.map(line=>{
  const currentModel=models.find(m=>m.id===line.modelId&&m.provider===line.provider)??models.find(m=>m.id===line.modelId)??models[0];
  const options=models.filter(m=>meetsQuality(m,line.task,line.quality)).sort((a,b)=>price(a,line.inputTokens,line.outputTokens)-price(b,line.inputTokens,line.outputTokens)).slice(0,3);
  // Avoid claiming a downgrade when the selected cheaper option is the current model.
  const recommended=options[0]??currentModel;
  const tokensIn=line.requests*line.inputTokens,tokensOut=line.requests*line.outputTokens;
  const current=price(currentModel,tokensIn,tokensOut);
  let base=price(recommended,tokensIn,tokensOut); const earned=zero();
  earned.downgrade=Math.max(0,current-base); // Recalculate later levers on the selected model only.
  if(recommended.cache&&recommended.cachedInput!==null){const eligible=tokensIn*(line.repeatedPrefixPct/100);earned.caching=eligible*(recommended.input-recommended.cachedInput)/1e6*.8;base-=earned.caching;}
  if(recommended.batch){earned.batch=base*line.batchPct/100*.5;base-=earned.batch;}
  // At most 10% of total traffic is routed, and only when the chosen quality bar permits a small model.
  const mini=models.filter(m=>m.tier==="small"&&meetsQuality(m,line.task,line.quality)).sort((a,b)=>price(a,line.inputTokens,line.outputTokens)-price(b,line.inputTokens,line.outputTokens))[0];
  if(mini&&mini.id!==recommended.id){const listCost=price(recommended,tokensIn,tokensOut);const remainingFactor=listCost?base/listCost:0;earned.routing=Math.max(0,price(recommended,tokensIn*.1,tokensOut*.1)-price(mini,tokensIn*.1,tokensOut*.1))*remainingFactor;base-=earned.routing;}
  earned.commitment=base*.2; base-=earned.commitment;
  Object.keys(levers).forEach(k=>{levers[k as keyof Lever]+=earned[k as keyof Lever]});
  const reason=recommended.id===currentModel.id?"Your current model is already the lowest-cost fit for this quality bar.":`${recommended.name} is the least expensive catalog option that clears the ${line.quality} quality bar for ${line.task}.`;
  return {line,current,recommended,optimized:Math.max(0,base),levers:earned,options,reason};
 });
 const current=results.reduce((n,r)=>n+r.current,0),optimized=results.reduce((n,r)=>n+r.optimized,0),monthlySavings=Math.max(0,current-optimized);
 return {lines:results,current,optimized,monthlySavings,annualSavings:monthlySavings*12,levers};
}
