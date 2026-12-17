import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { models } from "@/lib/catalog";
import { buildIntakeMessages, validateIntakeOutput } from "@/lib/intake";
import { createClient } from "@/lib/server";
const requestSchema=z.object({description:z.string().trim().min(1).max(4000)});
export async function POST(req:NextRequest){
 try {
  const body=requestSchema.safeParse(await req.json());if(!body.success)return NextResponse.json({message:"Description must be between 1 and 4,000 characters."},{status:400});
  if(!process.env.OPENAI_API_KEY)return NextResponse.json({message:"AI intake is not configured. You can still complete the manual form below."},{status:503});
  const db=createClient();if(!db)return NextResponse.json({message:"AI intake is temporarily unavailable. Continue with the manual form."},{status:503});
  const ip=req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()||"unknown";const ipHash=createHash("sha256").update(ip).digest("hex");
  const {data:allowed,error}=await db.rpc("meterline_allow_usage",{p_ip_hash:ipHash,p_kind:"intake",p_cost_usd:0.005});
  if(error||allowed!==true)return NextResponse.json({message:"This service has reached its daily AI allowance or request limit. The manual form still works."},{status:429});
  const catalog=models.map(m=>`${m.provider}: ${m.name} (modelId=${m.id})`).join("\n");
  const messages=buildIntakeMessages(body.data.description,catalog,process.env.INTAKE_PROMPT);
  const response=await fetch("https://api.openai.com/v1/chat/completions",{method:"POST",headers:{Authorization:`Bearer ${process.env.OPENAI_API_KEY}`,"Content-Type":"application/json"},signal:AbortSignal.timeout(12000),body:JSON.stringify({model:"gpt-6-luna",temperature:0,response_format:{type:"json_object"},max_tokens:1800,messages})});
  if(!response.ok)throw new Error("The AI service did not return a draft.");const payload=await response.json();const raw=JSON.parse(payload.choices?.[0]?.message?.content||"{}");const parsed=validateIntakeOutput(raw);if(!parsed.success)throw new Error("The AI response could not be validated. Please use the manual form.");
  return NextResponse.json(parsed.data);
 }catch(error){return NextResponse.json({message:error instanceof Error?error.message:"AI intake failed. Continue with the manual form."},{status:502})}
}
