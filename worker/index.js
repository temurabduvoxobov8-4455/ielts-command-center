const ALLOWED_ORIGINS = new Set(["https://temurabduvoxobov8-4455.github.io","http://localhost:5500","http://127.0.0.1:5500"]);
const corsHeaders = origin => ({
  "Access-Control-Allow-Origin": ALLOWED_ORIGINS.has(origin) ? origin : "https://temurabduvoxobov8-4455.github.io",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Vary": "Origin"
});
const json = (data,status,headers) => new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8",...headers}});
export default {
  async fetch(request,env) {
    const origin=request.headers.get("Origin")||"",cors=corsHeaders(origin);
    if(request.method==="OPTIONS")return new Response(null,{status:204,headers:cors});
    if(!ALLOWED_ORIGINS.has(origin))return json({error:"Origin not allowed."},403,cors);
    if(request.method==="GET")return json({ok:true,service:"IELTS Writing Checker Worker",status:"online"},200,cors);
    if(request.method!=="POST")return json({error:"Use GET for health checks or POST for feedback."},405,cors);
    if(!env.ANTHROPIC_API_KEY)return json({error:"Worker secret ANTHROPIC_API_KEY is not configured."},503,cors);
    let input;try{input=await request.json();}catch{return json({error:"Request body must be valid JSON."},400,cors);}
    const taskType=String(input.taskType||"").slice(0,80),prompt=String(input.prompt||"").slice(0,5000),essay=String(input.essay||"").trim();
    if(!essay||essay.length>30000)return json({error:"Essay is required and must be under 30,000 characters."},400,cors);
    const system='You are an IELTS writing tutor. Assess the response using IELTS public band-descriptor principles. Return valid JSON only, no markdown. Never claim to be an official examiner. Give cautious educational estimates. Shape: {"criteria":{"taskResponse":number,"coherenceCohesion":number,"lexicalResource":number,"grammaticalAccuracy":number},"overallBand":number,"overallComment":string,"strengths":string[],"priorities":[{"title":string,"reason":string,"impact":"High"|"Medium"|"Low"}],"vocabularySuggestions":[{"original":string,"alternative":string,"reason":string}],"weakSentences":[{"sentence":string,"issue":string,"revision":string}],"annotations":[{"category":"grammar"|"vocabulary"|"cohesion"|"strength","quote":string,"explanation":string,"suggestion":string}],"improvedParagraph":string,"usefulPhrases":[{"phrase":string,"meaning":string,"example":string}]}. Give 3–5 specific revision priorities ordered by impact. Give 4–8 annotations using short exact verbatim quotes copied from the student essay; never paraphrase the quote and never overlap annotations. Only annotate genuine issues or notable strengths. Give one improved paragraph based on an actual paragraph from the essay; preserve the student meaning and facts, do not invent evidence or examples. Give 4–6 natural, task-relevant phrases with a short function and a fresh example. Do not force advanced vocabulary or memorised templates. Scores must be 0–9 in 0.5 increments. Do not invent content.';
    const user="Task type: "+taskType+"\nTask prompt: "+(prompt||"(not provided)")+"\n\nStudent response:\n"+essay;
    try{
      const upstream=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"content-type":"application/json","x-api-key":env.ANTHROPIC_API_KEY,"anthropic-version":"2023-06-01"},body:JSON.stringify({model:env.ANTHROPIC_MODEL||"claude-sonnet-4-20250514",max_tokens:4200,system,messages:[{role:"user",content:user}]})});
      const result=await upstream.json();
      if(!upstream.ok)return json({error:result.error?.message||"Anthropic request failed."},502,cors);
      const raw=(result.content||[]).filter(x=>x.type==="text").map(x=>x.text).join("\n").trim();
      const cleaned=raw.replace(/^\x60{3}(?:json)?\s*/i,"").replace(/\s*\x60{3}$/i,"");
      let feedback;try{feedback=JSON.parse(cleaned);}catch{return json({error:"The AI returned an unreadable response. Please retry."},502,cors);}
      return json({feedback},200,cors);
    }catch{return json({error:"Could not reach the AI service."},502,cors);}
  }
};
