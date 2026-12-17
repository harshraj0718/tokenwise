import {describe,it,expect} from "vitest";
import {analyze,price} from "./engine";
import {models} from "./catalog";
import type {Workload} from "./types";
const base:Workload={id:"x",name:"test",provider:"OpenAI",modelId:"gpt-6.3-astra",requests:100000,inputTokens:2000,outputTokens:300,task:"chat",quality:"good",repeatedPrefixPct:0,batchPct:0};
describe("deterministic cost engine",()=>{
 it("converts token volumes and per-million rates to dollars",()=>{expect(price(models.find(m=>m.id==="gpt-6.3-astra")!,2_000_000,1_000_000)).toBe(56)});
 it("returns non-negative spend and savings",()=>{const x=analyze([base]);expect(x.current).toBeGreaterThanOrEqual(0);expect(x.optimized).toBeGreaterThanOrEqual(0);expect(x.monthlySavings).toBeGreaterThanOrEqual(0)});
 it("selects a model within the requested quality tier",()=>{const x=analyze([base]);expect(x.lines[0].recommended.tier).not.toBe("small")});
 it("does not count caching when repeated prefix is zero",()=>{const x=analyze([{...base,repeatedPrefixPct:0}]);expect(x.levers.caching).toBe(0)});
 it("applies caching only after selecting the recommended model",()=>{const x=analyze([{...base,repeatedPrefixPct:50}]);const r=x.lines[0];expect(r.levers.caching).toBeLessThanOrEqual(r.recommended.input*base.requests*base.inputTokens*.5/1e6)});
 it("does not apply batch savings when no traffic can wait",()=>{const x=analyze([{...base,batchPct:0}]);expect(x.levers.batch).toBe(0)});
 it("does not route requests below a frontier-only quality requirement",()=>{const x=analyze([{...base,quality:"frontier"}]);expect(x.levers.routing).toBe(0)});
 it("adds a 20 percent commitment estimate after operational levers",()=>{const x=analyze([base]);const r=x.lines[0];expect(r.levers.commitment).toBeCloseTo((r.optimized/.8)*.2,4)});
 it("keeps calculated savings reconciled with the difference in totals",()=>{const x=analyze([{...base,repeatedPrefixPct:60,batchPct:80}]);expect(x.monthlySavings).toBeCloseTo(x.current-x.optimized,8)});
 it("does not let all lever contributions exceed gross savings",()=>{const x=analyze([{...base,repeatedPrefixPct:100,batchPct:100}]);const sum=Object.values(x.levers).reduce((a,b)=>a+b,0);expect(sum).toBeLessThanOrEqual(x.monthlySavings+0.000001)});
});
