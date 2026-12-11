/* IELTS COMMAND CENTER · AI Writing Checker
   All drafts and results are stored locally. The AI endpoint is optional. */
(function(){
  "use strict";
  const $=id=>document.getElementById(id);
  const HISTORY_KEY="ielts_writing_checker_history_v1";
  const ENDPOINT_KEY="ielts_writing_checker_endpoint_v1";
  const safe=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const read=(key,fallback)=>{try{const value=JSON.parse(localStorage.getItem(key));return value??fallback;}catch{return fallback;}};
  const words=text=>String(text||"").trim().match(/\S+/g)||[];
  let remaining=2400,timer=null,running=false;
  const task=()=>$("wcTaskType")?.value||"Task 2 — Essay";
  const endpoint=()=>String(localStorage.getItem(ENDPOINT_KEY)||"").trim();
  const formatTime=seconds=>String(Math.floor(seconds/60)).padStart(2,"0")+":"+String(seconds%60).padStart(2,"0");
  const history=()=>read(HISTORY_KEY,[]);
  function updateCounter(){
    const count=words($("wcEssay")?.value).length;
    if($("wcWordCount"))$("wcWordCount").textContent=count+" words";
    const taskOne=task().startsWith("Task 1");
    if($("wcTargetWords"))$("wcTargetWords").textContent=taskOne?"Task 1 target: 150+ words":"Task 2 target: 250+ words";
    if($("wcClock"))$("wcClock").textContent=formatTime(remaining);
  }
  function stopTimer(message){
    if(timer)clearInterval(timer);timer=null;running=false;
    if($("wcTimerStatus"))$("wcTimerStatus").textContent=message||"Timer stopped";
    if($("wcStartTimer"))$("wcStartTimer").textContent="Resume timer";
  }
  function startTimer(){
    if(running)return;
    if(remaining<=0)remaining=task().startsWith("Task 1")?1200:2400;
    running=true;
    if($("wcTimerStatus"))$("wcTimerStatus").textContent="Timer running";
    if($("wcStartTimer"))$("wcStartTimer").textContent="Pause timer";
    timer=setInterval(()=>{
      remaining=Math.max(0,remaining-1);updateCounter();
      if(remaining===0){stopTimer("Time is up — submit when ready.");}
    },1000);
  }
  function resetTimer(){
    stopTimer("Timer reset");
    remaining=task().startsWith("Task 1")?1200:2400;
    updateCounter();
    if($("wcStartTimer"))$("wcStartTimer").textContent="Start timer";
  }
  function setConnection(){
    const connected=!!endpoint();
    if($("wcConnectionState"))$("wcConnectionState").textContent=connected?"CONNECTED":"NOT SET";
    if($("wcEndpoint")&&document.activeElement!==$("wcEndpoint"))$("wcEndpoint").value=endpoint();
  }
  function renderHistory(){
    const host=$("wcHistory");if(!host)return;
    const items=history();
    if($("wcHistoryCount"))$("wcHistoryCount").textContent=items.length+" saved";
    host.innerHTML=items.length?items.slice(0,8).map(item=>'<div class="wc-history-item"><div><strong>'+safe(item.taskType)+'</strong><small>'+safe(new Date(item.createdAt).toLocaleDateString())+' · '+safe(item.wordCount)+' words · '+safe(item.overallBand?"Band "+item.overallBand:"Not scored")+'</small></div><button type="button" data-wc-open="'+safe(item.id)+'">OPEN</button></div>').join(""):'<p class="empty-state">Your submitted drafts will appear here.</p>';
    host.querySelectorAll("[data-wc-open]").forEach(button=>button.addEventListener("click",()=>openHistory(button.dataset.wcOpen)));
  }
  function openHistory(id){
    const item=history().find(x=>x.id===id);if(!item)return;
    $("wcTaskType").value=item.taskType;$("wcPrompt").value=item.prompt||"";$("wcEssay").value=item.essay||"";
    updateCounter();renderResult(item.feedback,item.feedback?"Saved AI estimate":"Saved draft");
    $("wcResults")?.scrollIntoView({behavior:"smooth",block:"start"});
  }
  function renderResult(data,label){
    const host=$("wcResults");if(!host)return;
    if(!data){host.innerHTML='<div class="panel-heading"><div><span class="eyebrow">AFTER SUBMISSION</span><h3>Writing feedback</h3></div></div><p class="empty-state">'+safe(label||"No feedback available.")+'</p>';return;}
    const criteria=[
      ["Task Response / Achievement",data.criteria?.taskResponse],
      ["Coherence & Cohesion",data.criteria?.coherenceCohesion],
      ["Lexical Resource",data.criteria?.lexicalResource],
      ["Grammatical Range & Accuracy",data.criteria?.grammaticalAccuracy]
    ];
    const score=value=>Number.isFinite(Number(value))?Math.max(0,Math.min(9,Number(value))).toFixed(1):"—";
    const weak=(data.weakSentences||[]).slice(0,6).map(x=>'<div class="wc-weak-sentence"><p>'+safe(x.sentence)+'</p><small>Why: '+safe(x.issue||"Review clarity and accuracy")+'</small>'+(x.revision?'<p><b>Possible revision:</b> '+safe(x.revision)+'</p>':"")+'</div>').join("")||'<p class="muted-note">No specific sentence was flagged.</p>';
    const vocabulary=(data.vocabularySuggestions||[]).slice(0,8).map(x=>'<li><b>'+safe(x.original)+'</b> → '+safe(x.alternative)+'<br><small>'+safe(x.reason||"")+'</small></li>').join("")||"<li>No vocabulary suggestions returned.</li>";
    const strengths=(data.strengths||[]).slice(0,6).map(x=>'<li>'+safe(x)+'</li>').join("")||"<li>Review the criterion notes below.</li>";
    const priorities=(data.priorities||[]).slice(0,6).map(x=>'<li>'+safe(x)+'</li>').join("")||"<li>Continue revising for accuracy and task focus.</li>";
    host.innerHTML='<div class="wc-result-heading"><div><span class="eyebrow">'+safe(label||"AI FEEDBACK")+'</span><h3>Estimated performance</h3></div><div class="wc-overall-estimate">Band '+score(data.overallBand)+'</div></div><div class="wc-score-grid">'+criteria.map(([name,value])=>'<div class="wc-score-card"><span>'+name+'</span><strong>'+score(value)+'</strong></div>').join("")+'</div><p class="muted-note">'+safe(data.overallComment||"Use these estimates as revision guidance, not an official IELTS result.")+'</p><div class="wc-feedback-columns"><div><h4>Strengths</h4><ul class="wc-feedback-list">'+strengths+'</ul><h4>Revision priorities</h4><ul class="wc-feedback-list">'+priorities+'</ul></div><div><h4>Vocabulary improvements</h4><ul class="wc-feedback-list">'+vocabulary+'</ul></div></div><h4>Sentences to review</h4>'+weak+'<p class="disclaimer">AI-generated educational estimate only. Official IELTS scores are awarded by trained examiners.</p>';
  }
  function validateFeedback(data){
    if(!data||typeof data!=="object"||!data.criteria)throw new Error("The AI response did not contain criterion scores.");
    const keys=["taskResponse","coherenceCohesion","lexicalResource","grammaticalAccuracy"];
    for(const key of keys){const value=Number(data.criteria[key]);if(!Number.isFinite(value)||value<0||value>9)throw new Error("The AI response contained an invalid criterion score.");}
    const overall=Number(data.overallBand);if(!Number.isFinite(overall)||overall<0||overall>9)throw new Error("The AI response contained an invalid overall estimate.");
    return data;
  }
  async function requestFeedback(taskType,prompt,essay){
    const url=endpoint();if(!url)throw new Error("Set your Cloudflare Worker URL before requesting AI feedback.");
    const response=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({taskType,prompt,essay})});
    const payload=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error(payload.error||"AI service returned HTTP "+response.status);
    return validateFeedback(payload.feedback||payload);
  }
  async function submit(){
    const essay=$("wcEssay").value.trim(),prompt=$("wcPrompt").value.trim(),taskType=taskTypeSafe();
    const count=words(essay).length;
    if(count<20){alert("Please write at least 20 words before submitting.");return;}
    if(count>4000){alert("Please keep the response under 4,000 words.");return;}
    stopTimer("Submitted");
    const button=$("wcSubmit");button.disabled=true;button.textContent="Analysing…";
    renderResult(null,"Analysing your response. This may take a short moment.");
    try{
      const feedback=await requestFeedback(taskType,prompt,essay);
      const item={id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),createdAt:new Date().toISOString(),taskType,prompt,essay,wordCount:count,remainingSeconds:remaining,overallBand:feedback.overallBand,feedback};
      const items=history();items.unshift(item);localStorage.setItem(HISTORY_KEY,JSON.stringify(items.slice(0,40)));
      renderResult(feedback,"AI ESTIMATE · "+taskType);renderHistory();
      if($("wcTimerStatus"))$("wcTimerStatus").textContent="Feedback saved locally";
    }catch(error){
      renderResult(null,"Could not get AI feedback.");
      const host=$("wcResults");
      host.insertAdjacentHTML("beforeend",'<p class="wc-error">'+safe(error.message||"Unknown error")+'</p><p class="muted-note">Your draft has not been sent anywhere else or deleted. Check the Worker URL and deployment settings, then try again.</p>');
      const item={id:String(Date.now()),createdAt:new Date().toISOString(),taskType,prompt,essay,wordCount:count,remainingSeconds:remaining,overallBand:null,feedback:null};
      const items=history();items.unshift(item);localStorage.setItem(HISTORY_KEY,JSON.stringify(items.slice(0,40)));renderHistory();
    }finally{button.disabled=false;button.textContent="Submit for feedback";}
  }
  function taskTypeSafe(){return String(task()).slice(0,80);}
  function init(){
    if(!$("wcEssay"))return;
    $("wcEssay").addEventListener("input",updateCounter);
    $("wcTaskType").addEventListener("change",resetTimer);
    $("wcStartTimer").addEventListener("click",()=>running?stopTimer("Timer paused"):startTimer());
    $("wcResetTimer").addEventListener("click",resetTimer);
    $("wcSubmit").addEventListener("click",submit);
    $("wcSaveEndpoint").addEventListener("click",()=>{
      const value=$("wcEndpoint").value.trim();
      if(value){try{const parsed=new URL(value);if(parsed.protocol!=="https:")throw new Error();}catch{alert("Please enter a valid HTTPS Worker URL.");return;}}
      localStorage.setItem(ENDPOINT_KEY,value);setConnection();
    });
    updateCounter();setConnection();renderHistory();
  }
  document.addEventListener("DOMContentLoaded",init);
})();
