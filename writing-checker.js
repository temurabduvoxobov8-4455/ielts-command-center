/* IELTS COMMAND CENTER · AI Writing Checker
   All drafts and results are stored locally. The AI endpoint is optional. */
(function(){
  "use strict";
  const $=id=>document.getElementById(id);
  const HISTORY_KEY="ielts_writing_checker_history_v1";
  const ENDPOINT_KEY="ielts_writing_checker_endpoint_v1";
  const DRAFT_KEY="ielts_writing_checker_draft_v2";
  const INTEGRATION_KEY="ielts_writing_v2_integrations";
  const MISTAKE_LINK_KEY="ielts_writing_v2_mistake_links";
  const safe=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const read=(key,fallback)=>{try{const value=JSON.parse(localStorage.getItem(key));return value??fallback;}catch{return fallback;}};
  const words=text=>String(text||"").trim().match(/\S+/g)||[];
  let remaining=2400,timer=null,running=false,deadline=0,saveHandle=null,editorFontSize=17;
  let setupTaskType="Task 2 — Essay",setupMode="timed",setupMinutes=40;
  const promptBank={
    "Task 2 — Essay":{
      Education:["Some people believe that schools should teach practical skills such as cooking and financial management. To what extent do you agree or disagree?","Some people think that university education should be free for everyone. Discuss both views and give your own opinion."],
      Technology:["Technology has changed the way people communicate. Do the advantages of this development outweigh the disadvantages?","Some people believe that artificial intelligence will make many jobs unnecessary. To what extent do you agree or disagree?"],
      Environment:["Some people think that individuals can do little to improve the environment and that only governments and large companies can make a difference. Discuss both views and give your opinion.","Many cities are becoming increasingly polluted. What are the causes of this problem, and what measures can be taken to address it?"],
      Society:["In many countries, people are moving from rural areas to cities. What problems does this cause, and how can these problems be solved?","Some people believe that community service should be a compulsory part of school education. To what extent do you agree or disagree?"],
      Health:["Some people believe that governments should be responsible for promoting healthy lifestyles. Others think this is a personal responsibility. Discuss both views and give your opinion.","Many people now spend less time doing physical activity. What are the reasons for this, and what can be done to encourage people to exercise?"],
      Work:["Some people prefer working for a large company, while others prefer working for a small business. Discuss both views and give your opinion.","Working from home is becoming more common. Do the advantages outweigh the disadvantages?"]
    },
    "Task 1 — Academic":{
      Education:["The chart below shows the percentage of students choosing five different university subjects in 2010 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant."],
      Technology:["The line graph below compares the number of households with internet access in four countries between 2005 and 2025. Summarise the information by selecting and reporting the main features, and make comparisons where relevant."],
      Environment:["The bar chart below shows the amount of household waste recycled in five cities in 2000 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant."],
      Society:["The table below compares the average age and household size in six countries. Summarise the information by selecting and reporting the main features, and make comparisons where relevant."],
      Health:["The chart below illustrates changes in the number of people using three types of healthcare services between 2012 and 2022. Summarise the information by selecting and reporting the main features, and make comparisons where relevant."],
      Work:["The diagram below shows the stages involved in producing and delivering a manufactured product. Summarise the information by selecting and reporting the main features."]
    },
    "Task 1 — General Training":{
      Education:["You recently attended a training course that you found useful. Write a letter to a friend describing the course, explaining what you learned and recommending whether they should attend."],
      Technology:["You recently bought a piece of electronic equipment that does not work properly. Write a letter to the shop manager explaining the problem and saying what you would like them to do."],
      Environment:["Your local park has become dirty and poorly maintained. Write a letter to the local council describing the problem and suggesting improvements."],
      Society:["You are moving to a new neighbourhood. Write a letter to a neighbour introducing yourself and asking for information about the area."],
      Health:["You were unable to attend an appointment because you were ill. Write a letter to the clinic explaining the situation and asking to arrange another appointment."],
      Work:["You would like to apply for a part-time job. Write a letter to the manager explaining why you are interested and describing your relevant experience."]
    }
  };

  const task=()=>$("wcTaskType")?.value||"Task 2 — Essay";
  const endpoint=()=>String(localStorage.getItem(ENDPOINT_KEY)||"").trim();
  const formatTime=seconds=>String(Math.floor(seconds/60)).padStart(2,"0")+":"+String(seconds%60).padStart(2,"0");
  const history=()=>read(HISTORY_KEY,[]);

  function setSetupTask(value){
    setupTaskType=value;setupMinutes=value.startsWith("Task 1")?20:40;
    document.querySelectorAll("[data-wc-task]").forEach(button=>{
      const active=button.dataset.wcTask===value;
      button.classList.toggle("is-selected",active);button.setAttribute("aria-pressed",String(active));
    });
    if($("wcSetupVisualWrap"))$("wcSetupVisualWrap").hidden=value!=="Task 1 — Academic";
    updateSetupControls();
  }
  function setSetupMode(value){
    setupMode=value;
    document.querySelectorAll("[data-wc-mode]").forEach(button=>{
      const active=button.dataset.wcMode===value;
      button.classList.toggle("is-selected",active);button.setAttribute("aria-pressed",String(active));
    });
    updateSetupControls();
  }
  function updateSetupControls(){
    if($("wcSetupMinutes"))$("wcSetupMinutes").textContent=setupMinutes+" min";
    if($("wcSetupDuration"))$("wcSetupDuration").hidden=setupMode!=="timed";
  }
  function randomSetupPrompt(){
    const category=$("wcSetupCategory")?.value||"All",pool=promptBank[setupTaskType]||{};
    const categories=category==="All"?Object.keys(pool):[category];
    const options=categories.flatMap(key=>(pool[key]||[]).map(prompt=>({category:key,prompt})));
    if(!options.length)return;
    const choice=options[Math.floor(Math.random()*options.length)];
    $("wcSetupPrompt").value=choice.prompt;$("wcSetupCategory").value=choice.category;
    if($("wcSetupVisual"))$("wcSetupVisual").value="";
  }
  function startWritingSetup(){
    const prompt=$("wcSetupPrompt")?.value.trim()||"",visual=$("wcSetupVisual")?.value.trim()||"";
    $("wcTaskType").value=setupTaskType;
    $("wcPrompt").value=prompt+(visual?"\n\nVisual description: "+visual:"");
    remaining=setupMinutes*60;stopTimer("Timer ready");
    if($("wcTimerStatus"))$("wcTimerStatus").textContent=setupMode==="timed"?"Timed session ready":"Untimed practice";
    if($("wcClock"))$("wcClock").textContent=setupMode==="timed"?formatTime(remaining):"UNTIMED";
    if($("wcTimerRing"))$("wcTimerRing").style.setProperty("--wc-timer-progress",String(setupMode==="timed"?Math.max(0,Math.min(100,remaining/(setupMinutes*60)*100)):100));
    if($("wcStartTimer"))$("wcStartTimer").hidden=setupMode!=="timed";
    if($("wcResetTimer"))$("wcResetTimer").hidden=setupMode!=="timed";
    $("wcSetup").hidden=true;$("wcWorkspace").hidden=false;if($("wcActiveTask"))$("wcActiveTask").textContent=setupTaskType.replace(" — "," · ");if($("wcModeLabel"))$("wcModeLabel").textContent=setupMode==="timed"?"Timed · Exam mode":"Untimed · Practice mode";if($("wcEssay"))$("wcEssay").spellcheck=setupMode==="untimed";updateCounter();saveDraft();
    $("wcEssay")?.focus();$("wcWorkspace")?.scrollIntoView({behavior:"smooth",block:"start"});
    if(setupMode==="timed")startTimer();
  }
  function updateCounter(){
    const essay=$("wcEssay")?.value||"",count=words(essay).length,taskOne=task().startsWith("Task 1"),minimum=taskOne?150:250;
    const paragraphs=essay.split("\n\n").map(x=>x.trim()).filter(Boolean).length;
    const sentences=essay.split(/[.!?]+/).map(x=>x.trim()).filter(Boolean).length;
    if($("wcWordCount"))$("wcWordCount").textContent=count+" words";
    if($("wcWordRingValue"))$("wcWordRingValue").textContent=count;
    if($("wcWordRing"))$("wcWordRing").style.setProperty("--wc-word-progress",String(Math.min(100,count/minimum*100)));
    if($("wcTargetWords"))$("wcTargetWords").textContent=taskOne?"Task 1 target: 150+ words":"Task 2 target: 250+ words";
    if($("wcMinInstruction"))$("wcMinInstruction").textContent="Minimum "+minimum+" words";
    if($("wcWordProgressLabel"))$("wcWordProgressLabel").textContent=count+" / "+minimum+" words";
    if($("wcWordProgressFill"))$("wcWordProgressFill").style.width=Math.min(100,count/minimum*100)+"%";
    if($("wcWordProgress"))$("wcWordProgress").classList.toggle("is-complete",count>=minimum);
    if($("wcWordProgressState"))$("wcWordProgressState").textContent=count>=minimum?"Minimum reached ✓":"Below minimum · "+Math.max(0,minimum-count)+" to go";
    if($("wcCharacterCount"))$("wcCharacterCount").textContent=essay.length+" characters";
    if($("wcParagraphCount"))$("wcParagraphCount").textContent=paragraphs+" paragraphs";
    if($("wcSentenceCount"))$("wcSentenceCount").textContent=sentences+" sentences";
    if($("wcClock"))$("wcClock").textContent=setupMode==="timed"?formatTime(remaining):"UNTIMED";
  }
  function saveDraft(){
    if(!$("wcEssay"))return;
    if(running&&deadline)remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));
    const draft={taskType:task(),prompt:$("wcPrompt")?.value||"",essay:$("wcEssay").value||"",remaining,mode:setupMode,minutes:setupMinutes,updatedAt:Date.now()};
    try{localStorage.setItem(DRAFT_KEY,JSON.stringify(draft));if($("wcSaveState"))$("wcSaveState").textContent="Saved locally";if($("wcSavedAt"))$("wcSavedAt").textContent="Draft saved · "+new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});}catch{}
  }
  function scheduleSave(){if($("wcSaveState"))$("wcSaveState").textContent="Saving…";clearTimeout(saveHandle);saveHandle=setTimeout(saveDraft,650);}
  function restoreDraft(){
    let draft;try{draft=JSON.parse(localStorage.getItem(DRAFT_KEY)||"null");}catch{return;}
    if(!draft||(!draft.essay&&!draft.prompt)||Date.now()-Number(draft.updatedAt||0)>604800000)return;
    if(!confirm("Resume your saved writing draft?"))return;
    $("wcTaskType").value=draft.taskType||"Task 2 — Essay";$("wcPrompt").value=draft.prompt||"";$("wcEssay").value=draft.essay||"";
    setupMode=draft.mode==="untimed"?"untimed":"timed";setupMinutes=Math.max(5,Number(draft.minutes)||40);remaining=Math.max(0,Number(draft.remaining)||setupMinutes*60);
    $("wcSetup").hidden=true;$("wcWorkspace").hidden=false;
    if($("wcActiveTask"))$("wcActiveTask").textContent=task().replace(" — "," · ");
    if($("wcModeLabel"))$("wcModeLabel").textContent=setupMode==="timed"?"Timed · Exam mode":"Untimed · Practice mode";
    $("wcEssay").spellcheck=setupMode==="untimed";if($("wcStartTimer"))$("wcStartTimer").hidden=setupMode!=="timed";if($("wcResetTimer"))$("wcResetTimer").hidden=setupMode!=="timed";updateCounter();if(setupMode==="timed"&&remaining>0)startTimer();
  }
  function stopTimer(message){
    if(timer)clearInterval(timer);timer=null;running=false;deadline=0;
    if($("wcTimerStatus"))$("wcTimerStatus").textContent=message||"Timer stopped";
    if($("wcStartTimer"))$("wcStartTimer").textContent="Resume timer";
  }
  function startTimer(){
    if(setupMode!=="timed"||running)return;
    if(remaining<=0)remaining=setupMinutes*60;
    deadline=Date.now()+remaining*1000;running=true;
    if($("wcTimerStatus"))$("wcTimerStatus").textContent="Timer running";
    if($("wcStartTimer"))$("wcStartTimer").textContent="Pause timer";
    timer=setInterval(()=>{remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));updateCounter();scheduleSave();if(remaining===0)stopTimer("Time is up — you can keep writing.");},250);
  }
  function resetTimer(){
    stopTimer("Timer reset");
    remaining=setupMinutes*60;
    updateCounter();saveDraft();
    if($("wcStartTimer"))$("wcStartTimer").textContent="Start timer";
  }
  function validateWorkerUrl(value){
    if(!value)return "";
    let parsed;try{parsed=new URL(value);}catch{throw new Error("Enter a valid Worker URL.");}
    if(parsed.protocol!=="https:")throw new Error("The Worker URL must use HTTPS.");
    if(parsed.username||parsed.password)throw new Error("Do not include login credentials in the URL.");
    return parsed.href.replace(/\/$/,"");
  }
  function updateSettingsChecks(){
    const network=$("wcNetworkStatus"),worker=$("wcEndpointStatus");
    if(network){network.textContent=navigator.onLine?"Online":"Offline";network.classList.toggle("is-good",navigator.onLine);network.classList.toggle("is-bad",!navigator.onLine);}
    if(worker){worker.textContent=endpoint()?"URL saved":"Not configured";worker.classList.toggle("is-good",!!endpoint());worker.classList.toggle("is-bad",!endpoint());}
    if($("wcSettingsEndpoint")&&document.activeElement!==$("wcSettingsEndpoint"))$("wcSettingsEndpoint").value=endpoint();
  }
  function openSettings(){
    const modal=$("wcSettingsModal");if(!modal)return;
    if($("wcSettingsEndpoint"))$("wcSettingsEndpoint").value=endpoint();
    updateSettingsChecks();modal.hidden=false;document.body.classList.add("wc-settings-open");
    $("wcCloseSettings")?.focus();
  }
  function closeSettings(){
    const modal=$("wcSettingsModal");if(!modal||modal.hidden)return;
    modal.hidden=true;document.body.classList.remove("wc-settings-open");$("wcOpenSettings")?.focus();
  }
  function saveSettingsUrl(){
    const field=$("wcSettingsEndpoint"),status=$("wcSettingsStatus");
    try{
      const value=validateWorkerUrl(field?.value.trim()||"");
      localStorage.setItem(ENDPOINT_KEY,value);
      if($("wcEndpoint"))$("wcEndpoint").value=value;
      setConnection();updateSettingsChecks();
      if(status){status.textContent=value?"Worker URL saved in this browser.":"Worker URL removed.";status.className="wc-settings-status is-good";}
      return true;
    }catch(error){
      if(status){status.textContent=error.message;status.className="wc-settings-status is-bad";}
      field?.focus();return false;
    }
  }
  async function testWorkerConnection(){
    const status=$("wcSettingsStatus"),button=$("wcTestConnection");
    if(!endpoint()){if(status){status.textContent="Add and save a Worker URL before testing.";status.className="wc-settings-status is-bad";}return;}
    if(!navigator.onLine){if(status){status.textContent="This device is offline. Reconnect, then test again.";status.className="wc-settings-status is-bad";}updateSettingsChecks();return;}
    button.disabled=true;button.textContent="Testing…";
    if(status){status.textContent="Checking whether the Worker is reachable…";status.className="wc-settings-status";}
    const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),9000);
    try{
      const response=await fetch(endpoint(),{method:"GET",headers:{Accept:"application/json"},cache:"no-store",signal:controller.signal});
      const payload=await response.json().catch(()=>null);
      if(!response.ok||payload?.ok!==true)throw new Error(payload?.error||"The endpoint responded, but its health check was not recognised.");
      if(status){status.textContent="Connection successful. The Worker is online and responding. This does not test AI credentials.";status.className="wc-settings-status is-good";}
    }catch(error){
      const message=error.name==="AbortError"?"The check timed out after 9 seconds.":!navigator.onLine?"Your device went offline during the test.":error.message==="Failed to fetch"?"Could not reach the Worker. Check the URL, CORS settings and deployment.":error.message;
      if(status){status.textContent=message;status.className="wc-settings-status is-bad";}
    }finally{
      clearTimeout(timeout);button.disabled=false;button.textContent="Test connection";updateSettingsChecks();
    }
  }
  function setConnection(){
    const connected=!!endpoint(),status=$("wcConnectionState");
    if(status){
      status.textContent=connected?"CONNECTED":"NOT SET";
      status.classList.toggle("ui-status-success",connected);
      status.classList.toggle("ui-status-warning",!connected);
      status.classList.remove("ui-status-danger");
    }
    if($("wcEndpoint")&&document.activeElement!==$("wcEndpoint"))$("wcEndpoint").value=endpoint();
  }
  let compareIds=[];
  const historyDate=item=>{const date=new Date(item.createdAt||0);return Number.isNaN(date.getTime())?"Unknown date":date.toLocaleString([], {dateStyle:"medium",timeStyle:"short"});};
  const historyScore=item=>item.feedback?.source==="local"||item.overallBand===null||item.overallBand===undefined||item.overallBand===""?null:Number.isFinite(Number(item.overallBand))?Number(item.overallBand):null;
  function renderHistory(){
    const host=$("wcHistory");if(!host)return;
    const all=history().filter(item=>item&&item.id!==undefined);
    const filter=$("wcHistoryTaskFilter")?.value||"All";
    const search=($("wcHistorySearch")?.value||"").trim().toLowerCase();
    const sort=$("wcHistorySort")?.value||"newest";
    let items=all.filter(item=>(filter==="All"||item.taskType===filter)&&(!search||[item.taskType,item.prompt,item.essay].join(" ").toLowerCase().includes(search)));
    items.sort((a,b)=>sort==="oldest"?new Date(a.createdAt)-new Date(b.createdAt):sort==="highest"?((historyScore(b)??-1)-(historyScore(a)??-1)):new Date(b.createdAt)-new Date(a.createdAt));
    if($("wcHistoryCount"))$("wcHistoryCount").textContent=all.length+" saved";
    if($("wcHistoryVisibleCount"))$("wcHistoryVisibleCount").textContent=items.length+" shown";
    if($("wcHistorySummary"))$("wcHistorySummary").textContent=all.length?all.length+" saved attempts · up to 40 kept on this device":"Your saved writing attempts will appear here.";
    host.innerHTML=items.length?items.map(item=>{
      const score=historyScore(item),selected=compareIds.includes(String(item.id));
      return '<article class="wc-history-item ui-card ui-card-muted"><div class="wc-history-main"><strong>'+safe(item.taskType||"Writing task")+'</strong><small>'+safe(historyDate(item))+' · '+safe(item.wordCount??0)+' words · '+(score===null?'<span class="wc-unscored">Not scored</span>':'<b class="wc-history-band">Band '+score.toFixed(1)+'</b>')+'</small><p>'+safe(String(item.prompt||"No prompt saved").slice(0,135))+'</p></div><div class="wc-history-actions"><label class="wc-compare-pick"><input type="checkbox" data-wc-compare="'+safe(item.id)+'" '+(selected?'checked':'')+' aria-label="Select this attempt for comparison"><span>Compare</span></label><button type="button" data-wc-open="'+safe(item.id)+'">OPEN</button><button type="button" class="wc-history-delete" data-wc-delete="'+safe(item.id)+'" aria-label="Delete this attempt">DELETE</button></div></article>';
    }).join(""):'<div class="ui-empty"><strong>'+(all.length?"No matching submissions":"No submissions yet")+'</strong><p>'+(all.length?"Try another filter or search term.":"Your saved writing attempts will appear here.")+'</p></div>';
    host.querySelectorAll("[data-wc-open]").forEach(button=>button.addEventListener("click",()=>openHistory(button.dataset.wcOpen)));
    host.querySelectorAll("[data-wc-delete]").forEach(button=>button.addEventListener("click",()=>deleteHistory(button.dataset.wcDelete)));
    host.querySelectorAll("[data-wc-compare]").forEach(input=>input.addEventListener("change",()=>toggleHistoryCompare(input.dataset.wcCompare,input.checked)));
    renderHistoryTrend(all);
    renderHistoryComparison(all);
  }
  function toggleHistoryCompare(id,checked){
    id=String(id);
    if(checked){if(compareIds.length>=2){alert("Select no more than two attempts.");renderHistory();return;}if(!compareIds.includes(id))compareIds.push(id);}
    else compareIds=compareIds.filter(value=>value!==id);
    renderHistoryComparison(history());
  }
  function deleteHistory(id){
    if(!confirm("Delete this saved writing attempt? This cannot be undone."))return;
    localStorage.setItem(HISTORY_KEY,JSON.stringify(history().filter(item=>String(item.id)!==String(id))));
    compareIds=compareIds.filter(value=>value!==String(id));renderHistory();
  }
  function openHistory(id){
    const item=history().find(x=>String(x.id)===String(id));if(!item)return;
    $("wcTaskType").value=item.taskType||"Task 2 — Essay";$("wcPrompt").value=item.prompt||"";$("wcEssay").value=item.essay||"";
    $("wcSetup").hidden=true;$("wcWorkspace").hidden=false;
    if($("wcActiveTask"))$("wcActiveTask").textContent=String(item.taskType||"Writing task").replace(" — "," · ");
    updateCounter();renderResult(item.feedback,item.feedback?"Saved AI estimate":"Saved draft");
    $("wcResults")?.scrollIntoView({behavior:"smooth",block:"start"});
  }
  function renderHistoryTrend(items){
    const host=$("wcHistoryTrend");if(!host)return;
    const scored=items.filter(item=>historyScore(item)!==null).slice(0,12).reverse();
    if(scored.length<2){host.innerHTML='<div class="wc-history-chart-empty">Save at least two AI-scored attempts to see your Writing band trend.</div>';if($("wcHistoryTrendCaption"))$("wcHistoryTrendCaption").textContent=scored.length?"1 scored attempt":"No scored attempts yet";return;}
    const values=scored.map(historyScore),w=520,h=132,p=18,min=0,max=9,step=(w-p*2)/(values.length-1);
    const points=values.map((v,i)=>({x:p+i*step,y:h-p-(v/9)*(h-p*2)}));
    const path=points.map((pt,i)=>(i?"L":"M")+pt.x.toFixed(1)+" "+pt.y.toFixed(1)).join(" ");
    const dots=points.map((pt,i)=>'<circle cx="'+pt.x+'" cy="'+pt.y+'" r="4" fill="var(--ui-primary)"><title>'+values[i].toFixed(1)+'</title></circle>').join("");
    host.innerHTML='<svg class="wc-history-sparkline" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Writing band trend across '+values.length+' scored attempts"><path d="M'+p+' '+(h-p)+' H'+(w-p)+'" stroke="var(--ui-line)" fill="none"/><path d="'+path+'" stroke="var(--ui-primary)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'+dots+'</svg>';
    const first=values[0],last=values[values.length-1],change=last-first;
    if($("wcHistoryTrendCaption"))$("wcHistoryTrendCaption").textContent=values.length+" scored attempts · "+(change>0?"+":"")+change.toFixed(1)+" band from first to latest";
  }
  function renderHistoryComparison(items){
    const host=$("wcHistoryComparison");if(!host)return;
    const chosen=compareIds.map(id=>items.find(item=>String(item.id)===id)).filter(Boolean);
    if(chosen.length!==2){host.innerHTML='<div class="wc-history-chart-empty">Select two attempts using the Compare checkboxes to view a side-by-side breakdown.</div>';if($("wcCompareClear"))$("wcCompareClear").hidden=compareIds.length===0;return;}
    const [a,b]=chosen,sa=historyScore(a),sb=historyScore(b);
    const criteria=[["taskResponse","Task Response"],["coherenceCohesion","Coherence"],["lexicalResource","Vocabulary"],["grammaticalAccuracy","Grammar"]];
    const get=(item,key)=>{const value=item.feedback?.criteria?.[key];return item.feedback?.source==="local"||value===null||value===undefined||value===""?null:Number.isFinite(Number(value))?Number(value):null;};
    const scoreText=value=>value===null?"—":value.toFixed(1);
    const rows=criteria.map(([key,label])=>{const av=get(a,key),bv=get(b,key),delta=av===null||bv===null?null:bv-av;return '<div class="wc-compare-row"><span>'+label+'</span><b>'+scoreText(av)+'</b><b>'+scoreText(bv)+'</b><strong class="'+(delta===null?"":delta>0?"is-up":delta<0?"is-down":"")+'">'+(delta===null?"—":(delta>0?"+":"")+delta.toFixed(1))+'</strong></div>';}).join("");
    const overallDelta=sa===null||sb===null?null:sb-sa;
    host.innerHTML='<div class="wc-compare-head"><div><small>ATTEMPT A · '+safe(historyDate(a))+'</small><strong>'+(sa===null?"Not scored":"Band "+sa.toFixed(1))+'</strong></div><div><small>ATTEMPT B · '+safe(historyDate(b))+'</small><strong>'+(sb===null?"Not scored":"Band "+sb.toFixed(1))+'</strong></div></div><div class="wc-compare-table"><div class="wc-compare-row wc-compare-labels"><span>Criterion</span><b>A</b><b>B</b><strong>Change</strong></div>'+rows+'</div><p class="wc-compare-overall">Overall change: <strong>'+(overallDelta===null?"Not available":(overallDelta>0?"+":"")+overallDelta.toFixed(1)+" band")+'</strong></p>';
    if($("wcCompareClear"))$("wcCompareClear").hidden=false;
  }
  function renderResult(data,label){
    const host=$("wcResults");if(!host)return;
    if(!data){host.innerHTML='<div class="panel-heading"><div><span class="eyebrow">AFTER SUBMISSION</span><h3>Writing feedback</h3></div></div><div class="ui-empty"><strong>Feedback will appear here</strong><p>'+safe(label||"Submit your response to receive feedback.")+'</p></div>';return;}
    const local=data.source==="local";
    const criteria=[
      {key:"taskResponse",name:"Task Response / Achievement",short:"Task response",hint:"Answer every part of the task and develop relevant ideas."},
      {key:"coherenceCohesion",name:"Coherence & Cohesion",short:"Coherence",hint:"Organise paragraphs logically and connect ideas naturally."},
      {key:"lexicalResource",name:"Lexical Resource",short:"Vocabulary",hint:"Use precise, varied vocabulary with accurate collocations."},
      {key:"grammaticalAccuracy",name:"Grammatical Range & Accuracy",short:"Grammar",hint:"Use a range of structures while maintaining accuracy."}
    ];
    const numeric=value=>value!==null&&value!==undefined&&value!==""&&Number.isFinite(Number(value))?Math.max(0,Math.min(9,Number(value))):null;
    const score=value=>numeric(value)===null?"—":numeric(value).toFixed(1);
    const overall=local?null:numeric(data.overallBand);
    let target=null;try{const goals=JSON.parse(localStorage.getItem("ielts_user_goals")||"null");target=numeric(goals?.band);}catch{}
    const delta=overall!==null&&target!==null?overall-target:null,ring=overall===null?0:overall/9*100;
    const bandClass=overall===null?"wc-band-neutral":overall<5.5?"wc-band-low":overall<7?"wc-band-mid":"wc-band-high";
    const targetText=target===null?"Set a target band in your IELTS goals":delta===0?"Your target band reached":delta>0?"+"+delta.toFixed(1)+" above your target":Math.abs(delta).toFixed(1)+" below your target";
    const cards=criteria.map(item=>{
      const value=local?null:numeric(data.criteria?.[item.key]),pct=value===null?0:value/9*100;
      return '<article class="wc-criterion-card ui-card"><div class="wc-criterion-top"><span>'+safe(item.name)+'</span><strong class="wc-criterion-score">'+score(value)+'</strong></div><div class="wc-criterion-track" role="img" aria-label="'+safe(item.short)+' score '+(value===null?"not available":score(value)+" out of 9")+'"><span style="width:'+pct+'%"></span></div><p>'+safe(item.hint)+'</p></article>';
    }).join("");
    const chartValues=criteria.map(item=>numeric(data.criteria?.[item.key]));
    let chart='<div class="wc-chart-empty">A criterion comparison chart will appear when a valid AI score is available.</div>';
    if(!local&&chartValues.every(value=>value!==null)){
      const cx=150,cy=112,r=78,angles=[-90,0,90,180];
      const point=(value,index)=>{const radius=r*value/9,rad=angles[index]*Math.PI/180;return (cx+Math.cos(rad)*radius).toFixed(1)+","+(cy+Math.sin(rad)*radius).toFixed(1);};
      const scorePoints=chartValues.map(point).join(" "),targetPoints=angles.map((_,i)=>point(target===null?0:target,i)).join(" ");
      const grid=[3,6,9].map(level=>'<polygon points="'+angles.map((_,i)=>point(level,i)).join(" ")+'" class="wc-radar-grid"></polygon>').join("");
      const axes=angles.map((_,i)=>'<line x1="'+cx+'" y1="'+cy+'" x2="'+point(9,i)+'" class="wc-radar-axis"></line>').join("");
      const labels=['<text x="150" y="17" text-anchor="middle">Task response</text>','<text x="244" y="115" text-anchor="start">Coherence</text>','<text x="150" y="218" text-anchor="middle">Vocabulary</text>','<text x="56" y="115" text-anchor="end">Grammar</text>'].join("");
      chart='<div class="wc-radar-wrap"><svg class="wc-radar" viewBox="0 0 300 230" role="img" aria-label="Radar chart comparing four IELTS criterion scores from zero to nine">'+grid+axes+(target!==null?'<polygon points="'+targetPoints+'" class="wc-radar-target"></polygon>':"")+'<polygon points="'+scorePoints+'" class="wc-radar-score"></polygon>'+chartValues.map((v,i)=>{const xy=point(v,i).split(",");return '<circle cx="'+xy[0]+'" cy="'+xy[1]+'" r="3.5" class="wc-radar-dot"></circle>';}).join("")+labels+'</svg><div class="wc-radar-legend"><span><i class="wc-legend-score"></i>Your scores</span>'+(target!==null?'<span><i class="wc-legend-target"></i>Target · '+target.toFixed(1)+'</span>':"")+'</div></div>';
    }
    const weak=(data.weakSentences||[]).slice(0,6).map(x=>'<div class="wc-weak-sentence"><p>'+safe(x.sentence)+'</p><small>Why: '+safe(x.issue||"Review clarity and accuracy")+'</small>'+(x.revision?'<p><b>Possible revision:</b> '+safe(x.revision)+'</p>':"")+'</div>').join("")||'<p class="muted-note">No specific sentence was flagged.</p>';
    const vocabulary=(data.vocabularySuggestions||[]).slice(0,8).map(x=>'<li><b>'+safe(x.original)+'</b> → '+safe(x.alternative)+'<br><small>'+safe(x.reason||"")+'</small></li>').join("")||"<li>No vocabulary suggestions returned.</li>";
    const strengths=(data.strengths||[]).slice(0,6).map(x=>'<li>'+safe(x)+'</li>').join("")||"<li>Review the criterion notes below.</li>";
    const priorities=(data.priorities||[]).slice(0,6).map(x=>'<li>'+safe(x)+'</li>').join("")||"<li>Continue revising for accuracy and task focus.</li>";
    let stats="";
    if(data.localStats){
      const ls=data.localStats;
      stats='<section class="wc-local-stats"><h4>Browser diagnostic · no band score</h4><div class="wc-score-grid"><div class="wc-score-card"><span>Words</span><strong>'+Number(ls.wordCount||0)+'</strong></div><div class="wc-score-card"><span>Paragraphs</span><strong>'+Number(ls.paragraphCount||0)+'</strong></div><div class="wc-score-card"><span>Avg. words / sentence</span><strong>'+safe(ls.averageSentenceLength)+'</strong></div><div class="wc-score-card"><span>Linking expressions</span><strong>'+(ls.linkingWords||[]).length+'</strong></div></div><p><b>Linking words:</b> '+safe((ls.linkingWords||[]).join(", ")||"None detected")+'</p><p><b>Repeated words:</b> '+safe((ls.repeatedWords||[]).map(x=>x.word+" ("+x.count+")").join(", ")||"No frequent repetition detected")+'</p><p><b>Task relevance check:</b> '+safe(ls.taskFit)+'</p></section>';
    }
    const hero='<section class="wc-review-hero"><div class="wc-review-hero-copy"><span class="ui-kicker">'+safe(label||"AI FEEDBACK")+'</span><h3>'+(local?"Writing diagnostics":"Your writing overview")+'</h3><p>'+safe(data.overallComment||"Use these estimates as revision guidance, not an official IELTS result.")+'</p><div class="wc-review-target"><span class="ui-chip '+(delta!==null&&delta>=0?"ui-chip-success":"ui-chip-primary")+'">'+safe(local?"No official band estimate":targetText)+'</span></div></div><div class="wc-review-score"><div class="wc-ring wc-review-ring" style="--wc-ring-value:'+ring+'"><strong>'+(overall===null?"—":overall.toFixed(1))+'</strong><span>'+(local?"NO BAND":"OVERALL")+'</span></div><span class="wc-band '+bandClass+'">'+(overall===null?"Diagnostic":"Band "+overall.toFixed(1))+'</span></div></section>';
    host.innerHTML=hero+'<section class="wc-review-section"><div class="wc-review-section-heading"><div><span class="ui-kicker">IELTS ASSESSMENT</span><h4>Four assessment criteria</h4></div><span class="ui-chip">0–9 SCALE</span></div><div class="wc-criteria-grid">'+cards+'</div></section><section class="wc-review-section"><div class="wc-review-section-heading"><div><span class="ui-kicker">PERFORMANCE PROFILE</span><h4>Criterion comparison</h4></div></div><div class="wc-review-chart-card ui-card">'+chart+'</div></section>'+stats+'<div class="wc-feedback-columns"><div><h4>Strengths</h4><ul class="wc-feedback-list">'+strengths+'</ul></div><div><h4>Vocabulary improvements</h4><ul class="wc-feedback-list">'+vocabulary+'</ul></div></div><h4>Sentences to review</h4>'+weak+'<p class="disclaimer">'+(local?"Local checks cannot reliably estimate IELTS scores.":"AI-generated educational estimate only. Official IELTS scores are awarded by trained examiners.")+'</p>';
    renderAnnotatedResponse(host,data);
    renderActionableReview(host,data);
  }

  function renderActionableReview(host,data){
    const section=(kickerText,titleText,chipText)=>{
      const node=document.createElement("section");node.className="wc-review-section wc-actionable-section";
      const head=document.createElement("div");head.className="wc-review-section-heading";
      const copy=document.createElement("div");
      const kicker=document.createElement("span");kicker.className="ui-kicker";kicker.textContent=kickerText;
      const title=document.createElement("h4");title.textContent=titleText;copy.append(kicker,title);head.append(copy);
      if(chipText){const chip=document.createElement("span");chip.className="ui-chip";chip.textContent=chipText;head.append(chip);}
      node.append(head);return node;
    };
    const priorities=Array.isArray(data.priorities)?data.priorities.slice(0,8):[];
    const prioritySection=section("YOUR NEXT STEPS","Revision priorities",priorities.length+" actions");
    const priorityList=document.createElement("div");priorityList.className="wc-priority-list";
    priorities.forEach((item,index)=>{
      const value=typeof item==="string"?{title:item}:item&&typeof item==="object"?item:{title:String(item)};
      const card=document.createElement("label");card.className="wc-priority-item ui-card";
      const check=document.createElement("input");check.type="checkbox";check.className="wc-priority-check";check.setAttribute("aria-label","Mark priority "+(index+1)+" complete");
      const content=document.createElement("span");content.className="wc-priority-copy";
      const top=document.createElement("span");top.className="wc-priority-top";
      const title=document.createElement("strong");title.textContent=String(value.title||value.action||value.task||"Revision task").slice(0,240);
      const level=document.createElement("span");level.className="wc-priority-level";level.textContent=String(value.impact||value.priority||(["High","High","Medium","Medium"][index]||"Review")).slice(0,24);
      top.append(title,level);content.append(top);
      if(value.reason||value.description){const reason=document.createElement("span");reason.className="wc-priority-reason";reason.textContent=String(value.reason||value.description).slice(0,600);content.append(reason);}
      check.addEventListener("change",()=>{card.classList.toggle("is-complete",check.checked);});
      card.append(check,content);priorityList.append(card);
    });
    if(!priorities.length){const empty=document.createElement("p");empty.className="wc-actionable-empty";empty.textContent="No specific revision priorities were returned. Review the four criterion notes above.";priorityList.append(empty);}
    prioritySection.append(priorityList);host.append(prioritySection);

    const improved=typeof data.improvedParagraph==="string"?data.improvedParagraph.trim():String(data.improvedParagraph?.text||data.improvedParagraph?.paragraph||"").trim();
    const upgrade=section("MODEL UPGRADE","A stronger version","LEARNING EXAMPLE");
    const upgradeCard=document.createElement("div");upgradeCard.className="wc-model-upgrade ui-card";
    const upgradeNote=document.createElement("p");upgradeNote.className="wc-model-upgrade-note";upgradeNote.textContent="Compare the structure, precision and grammar with your original. This is a learning example, not a paragraph to memorise.";
    upgradeCard.append(upgradeNote);
    const paragraph=document.createElement("p");paragraph.className="wc-model-upgrade-text";paragraph.textContent=improved||"A model paragraph will appear here when the AI service returns one.";
    upgradeCard.append(paragraph);
    const upgradeActions=document.createElement("div");upgradeActions.className="wc-model-upgrade-actions";
    if(improved){
      const copy=document.createElement("button");copy.type="button";copy.className="button button-outline";copy.textContent="Copy improved paragraph";copy.addEventListener("click",()=>copyReviewText(improved,copy));upgradeActions.append(copy);
      const insert=document.createElement("button");insert.type="button";insert.className="button button-primary";insert.textContent="Insert at cursor";insert.addEventListener("click",()=>{
        const editor=$("wcEssay");if(!editor)return;
        const start=editor.selectionStart??editor.value.length,end=editor.selectionEnd??start;
        editor.setRangeText(improved,start,end,"end");editor.focus();updateCounter();scheduleSave();
        insert.textContent="Inserted";insert.disabled=true;
      });upgradeActions.append(insert);
    }
    upgradeCard.append(upgradeActions);upgrade.append(upgradeCard);host.append(upgrade);

    const phrases=Array.isArray(data.usefulPhrases)?data.usefulPhrases.slice(0,10):[];
    const phraseSection=section("LANGUAGE TOOLKIT","Useful phrases",phrases.length+" suggestions");
    const phraseGrid=document.createElement("div");phraseGrid.className="wc-phrase-grid";
    phrases.forEach(item=>{
      const value=typeof item==="string"?{phrase:item}:item&&typeof item==="object"?item:{phrase:String(item)};
      const card=document.createElement("article");card.className="wc-phrase-card ui-card";
      const phrase=document.createElement("strong");phrase.textContent=String(value.phrase||value.expression||value.text||"").slice(0,180);
      const meaning=document.createElement("p");meaning.textContent=String(value.meaning||value.use||value.function||"Use only when it fits the meaning and tone.").slice(0,300);
      card.append(phrase,meaning);
      if(value.example){const example=document.createElement("small");example.textContent=String(value.example).slice(0,400);card.append(example);}
      const copy=document.createElement("button");copy.type="button";copy.className="wc-phrase-copy";copy.textContent="Copy phrase";copy.addEventListener("click",()=>copyReviewText(phrase.textContent,copy));card.append(copy);
      phraseGrid.append(card);
    });
    if(!phrases.length){const empty=document.createElement("p");empty.className="wc-actionable-empty";empty.textContent="Useful phrases will appear here when the AI service returns suggestions.";phraseGrid.append(empty);}
    phraseSection.append(phraseGrid);host.append(phraseSection);

    const actionBar=document.createElement("div");actionBar.className="wc-review-action-bar";actionBar.setAttribute("aria-label","Review actions");
    const actionLabel=document.createElement("span");actionLabel.className="wc-review-action-label";actionLabel.textContent="Keep improving";
    const copyEssay=document.createElement("button");copyEssay.type="button";copyEssay.className="button button-outline";copyEssay.textContent="Copy my essay";copyEssay.addEventListener("click",()=>copyReviewText(String($("wcEssay")?.value||lastSubmission?.essay||""),copyEssay));
    const back=document.createElement("button");back.type="button";back.className="button button-primary";back.textContent="Back to editor";back.addEventListener("click",()=>{$("wcEssay")?.focus();$("wcEssay")?.scrollIntoView({behavior:"smooth",block:"center"});});
    actionBar.append(actionLabel,copyEssay,back);
    if(improved){const copyUpgrade=document.createElement("button");copyUpgrade.type="button";copyUpgrade.className="button button-outline";copyUpgrade.textContent="Copy model paragraph";copyUpgrade.addEventListener("click",()=>copyReviewText(improved,copyUpgrade));actionBar.insertBefore(copyUpgrade,copyEssay);}
    host.append(actionBar);
  }

  async function copyReviewText(value,button){
    const textValue=String(value||"");if(!textValue)return;
    try{
      if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(textValue);
      else{
        const temp=document.createElement("textarea");temp.value=textValue;temp.setAttribute("readonly","");temp.style.position="fixed";temp.style.opacity="0";document.body.append(temp);temp.select();
        const copied=document.execCommand("copy");temp.remove();if(!copied)throw new Error("Copy command unavailable");
      }
      const original=button.textContent;button.dataset.originalLabel=original;button.textContent="Copied";button.classList.add("is-copied");setTimeout(()=>{button.textContent=original;button.classList.remove("is-copied");},1600);
    }catch{const original=button.textContent;button.textContent="Copy unavailable";setTimeout(()=>{button.textContent=original;},1600);}
  }

  function renderAnnotatedResponse(host,data){
    const essay=String($("wcEssay")?.value||lastSubmission?.essay||"");
    const raw=Array.isArray(data.annotations)?data.annotations.slice(0,80):[];
    const allowed=new Set(["grammar","vocabulary","cohesion","strength"]);
    const normalised=[];
    for(const item of raw){
      if(!item||typeof item!=="object")continue;
      const category=String(item.category||item.type||"").toLowerCase();
      const quote=String(item.quote||item.text||item.original||item.sentence||"").trim();
      if(!allowed.has(category)||!quote||quote.length>500)continue;
      let start=Number.isInteger(item.start)?item.start:-1;
      let end=Number.isInteger(item.end)?item.end:-1;
      if(start<0||end<=start||end>essay.length||essay.slice(start,end)!==quote){
        start=essay.indexOf(quote);
        if(start<0)continue;
        end=start+quote.length;
      }
      if(normalised.some(entry=>start<entry.end&&end>entry.start))continue;
      normalised.push({category,quote,start,end,explanation:String(item.explanation||item.reason||"Review this part of your response.").slice(0,1200),suggestion:String(item.suggestion||item.replacement||item.revision||"").slice(0,800)});
    }
    normalised.sort((a,b)=>a.start-b.start);
    const section=document.createElement("section");section.className="wc-annotation-section wc-review-section";
    const heading=document.createElement("div");heading.className="wc-review-section-heading";
    const headingCopy=document.createElement("div");
    const kicker=document.createElement("span");kicker.className="ui-kicker";kicker.textContent="LINE-BY-LINE REVIEW";
    const title=document.createElement("h4");title.textContent="Annotated response";headingCopy.append(kicker,title);
    const count=document.createElement("span");count.className="ui-chip";count.textContent=normalised.length+" notes";heading.append(headingCopy,count);section.append(heading);
    const filters=document.createElement("div");filters.className="wc-annotation-filters";filters.setAttribute("role","group");filters.setAttribute("aria-label","Filter annotations");
    const categories=[["all","All"],["grammar","Grammar"],["vocabulary","Vocabulary"],["cohesion","Cohesion"],["strength","Strengths"]];
    let activeFilter="all";
    const reader=document.createElement("div");reader.className="wc-annotation-reader ui-card";
    const paragraph=document.createElement("p");paragraph.className="wc-annotated-text";paragraph.setAttribute("aria-label","Your submitted response with selectable feedback annotations");
    const detail=document.createElement("div");detail.className="wc-annotation-popover";detail.hidden=true;detail.setAttribute("role","dialog");detail.setAttribute("aria-modal","false");
    const detailTop=document.createElement("div");detailTop.className="wc-annotation-detail-top";
    const detailCategory=document.createElement("span");detailCategory.className="wc-annotation-category";
    const close=document.createElement("button");close.type="button";close.className="wc-annotation-close";close.textContent="Close";close.setAttribute("aria-label","Close annotation explanation");
    detailTop.append(detailCategory,close);
    const quoteNode=document.createElement("p");quoteNode.className="wc-annotation-quote";
    const explanation=document.createElement("p");explanation.className="wc-annotation-explanation";
    const suggestion=document.createElement("div");suggestion.className="wc-annotation-suggestion";
    detail.append(detailTop,quoteNode,explanation,suggestion);
    const marks=[];let activeMark=null;
    function showDetail(entry,button){
      activeMark=button;
      detailCategory.textContent=entry.category.charAt(0).toUpperCase()+entry.category.slice(1);
      quoteNode.textContent="“"+entry.quote+"”";explanation.textContent=entry.explanation;
      suggestion.replaceChildren();
      if(entry.suggestion){const label=document.createElement("strong");label.textContent="Possible improvement";const copy=document.createElement("p");copy.textContent=entry.suggestion;suggestion.append(label,copy);suggestion.hidden=false;}else suggestion.hidden=true;
      detail.hidden=false;marks.forEach(mark=>mark.setAttribute("aria-expanded",String(mark===button)));
      close.focus();
    }
    close.addEventListener("click",()=>{detail.hidden=true;marks.forEach(mark=>mark.setAttribute("aria-expanded","false"));activeMark?.focus();});
    detail.addEventListener("keydown",event=>{if(event.key==="Escape"){event.preventDefault();detail.hidden=true;marks.forEach(mark=>mark.setAttribute("aria-expanded","false"));activeMark?.focus();}});
    function applyFilter(category){
      activeFilter=category;
      filters.querySelectorAll("button").forEach(button=>{const active=button.dataset.filter===category;button.classList.toggle("is-active",active);button.setAttribute("aria-pressed",String(active));});
      marks.forEach(mark=>{mark.hidden=category!=="all"&&mark.dataset.category!==category;});
      if(detail.hidden===false&&!marks.some(mark=>!mark.hidden&&mark.getAttribute("aria-expanded")==="true"))detail.hidden=true;
    }
    categories.forEach(([key,label])=>{const button=document.createElement("button");button.type="button";button.className="wc-annotation-filter";button.dataset.filter=key;button.textContent=label;button.setAttribute("aria-pressed",String(key==="all"));button.addEventListener("click",()=>applyFilter(key));filters.append(button);});
    let cursor=0;
    normalised.forEach((entry,index)=>{
      if(entry.start>cursor)paragraph.append(document.createTextNode(essay.slice(cursor,entry.start)));
      const mark=document.createElement("button");mark.type="button";mark.className="wc-annotation-mark wc-annotation-"+entry.category;mark.dataset.category=entry.category;mark.textContent=entry.quote;mark.setAttribute("aria-label",entry.category+" feedback: "+entry.quote);mark.setAttribute("aria-expanded","false");mark.addEventListener("click",()=>showDetail(entry,mark));
      marks.push(mark);paragraph.append(mark);cursor=entry.end;
    });
    if(cursor<essay.length)paragraph.append(document.createTextNode(essay.slice(cursor)));
    if(!essay){const empty=document.createElement("p");empty.className="wc-annotation-empty";empty.textContent="The submitted essay text is not available for annotation.";reader.append(empty);}
    else if(!normalised.length){const empty=document.createElement("p");empty.className="wc-annotation-empty";empty.textContent="No phrase-level annotations were returned for this response. Use the criterion feedback and revision priorities above.";reader.append(empty);}
    else reader.append(paragraph);
    section.append(filters,reader,detail);host.append(section);
    applyFilter(activeFilter);
  }
    function validateFeedback(data){
    if(!data||typeof data!=="object"||!data.criteria)throw new Error("The AI response did not contain criterion scores.");
    const keys=["taskResponse","coherenceCohesion","lexicalResource","grammaticalAccuracy"];
    for(const key of keys){const value=Number(data.criteria[key]);if(!Number.isFinite(value)||value<0||value>9)throw new Error("The AI response contained an invalid criterion score.");}
    const overall=Number(data.overallBand);if(!Number.isFinite(overall)||overall<0||overall>9)throw new Error("The AI response contained an invalid overall estimate.");
    if(data.annotations!==undefined&&!Array.isArray(data.annotations))data.annotations=[];
    return data;
  }
  let feedbackController=null,feedbackProgressTimer=null,lastSubmission=null;
  function feedbackError(message,code){const error=new Error(message);error.code=code;return error;}
  async function requestFeedback(taskType,prompt,essay,signal){
    const url=endpoint();
    if(!url)throw feedbackError("The Cloudflare Worker URL has not been added yet. Add it in the connection settings to enable AI feedback.","not_configured");
    let response;
    try{
      response=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({taskType,prompt,essay}),signal});
    }catch(error){
      if(error.name==="AbortError")throw error;
      if(!navigator.onLine)throw feedbackError("Your device appears to be offline. Reconnect to the internet and try again.","offline");
      throw feedbackError("The AI service could not be reached. Check your connection and Worker URL, then retry.","network");
    }
    let payload;
    try{payload=await response.json();}
    catch{throw feedbackError("The service response was not valid JSON. Check the Worker deployment and try again.","invalid_response");}
    if(!response.ok){
      if(response.status===429)throw feedbackError("The AI service is receiving too many requests. Wait a moment before trying again.","rate_limit");
      if(response.status>=500)throw feedbackError("The AI service is temporarily unavailable (HTTP "+response.status+"). Try again shortly.","service");
      throw feedbackError(String(payload?.error||"The request was rejected (HTTP "+response.status+"). Check the Worker configuration."),"request");
    }
    try{return validateFeedback(payload.feedback||payload);}
    catch(error){throw feedbackError(error.message||"The AI response did not match the expected feedback format.","invalid_response");}
  }
  function setFeedbackState(mode,message){
    const host=$("wcFeedbackState");if(!host)return;
    host.hidden=false;host.replaceChildren();host.className="wc-feedback-state";
    if(mode==="loading"){
      host.classList.add("is-loading");
      const title=document.createElement("strong");title.textContent="Analysing your writing";
      const copy=document.createElement("p");copy.id="wcFeedbackProgressText";copy.textContent=message||"Preparing your feedback…";
      const skeleton=document.createElement("div");skeleton.className="wc-feedback-skeleton";skeleton.setAttribute("aria-hidden","true");
      skeleton.innerHTML='<span></span><span></span><span></span><span></span>';
      const cancel=document.createElement("button");cancel.type="button";cancel.className="button button-outline wc-feedback-cancel";cancel.textContent="Cancel request";cancel.addEventListener("click",()=>feedbackController?.abort());
      host.append(title,copy,skeleton,cancel);
      return;
    }
    if(mode==="error"){
      host.classList.add("is-error");
      const title=document.createElement("strong");title.textContent="AI feedback unavailable";
      const copy=document.createElement("p");copy.textContent=message;
      const actions=document.createElement("div");actions.className="wc-feedback-state-actions";
      const retry=document.createElement("button");retry.type="button";retry.className="button button-primary";retry.textContent="Try again";retry.addEventListener("click",()=>{if(lastSubmission)submit(true);});
      const dismiss=document.createElement("button");dismiss.type="button";dismiss.className="button button-outline";dismiss.textContent="Dismiss";dismiss.addEventListener("click",()=>{host.hidden=true;});
      actions.append(retry,dismiss);host.append(title,copy,actions);return;
    }
    host.classList.add("is-info");
    const copy=document.createElement("p");copy.textContent=message;host.append(copy);
  }
  function updateOfflineBanner(){
    const banner=$("wcOfflineBanner");if(!banner)return;
    banner.hidden=navigator.onLine;
    if(!navigator.onLine)banner.textContent="You are offline. Your draft is still saved in this browser, but AI feedback needs an internet connection.";
  }
  function localAnalysis(prompt,essay,taskType){
    const tokens=words(essay),lower=essay.toLowerCase();
    const paragraphs=essay.split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean);
    const sentences=essay.split(/[.!?]+/).map(x=>x.trim()).filter(Boolean);
    const linking=["however","therefore","moreover","furthermore","nevertheless","consequently","for example","for instance","in addition","on the other hand","in contrast","as a result","firstly","secondly","finally","although","because"];
    const foundLinks=linking.filter(term=>lower.includes(term));
    const freq={};tokens.forEach(word=>{const clean=word.toLowerCase().replace(/[^a-z'-]/g,"");if(clean.length>3&&!["this","that","with","from","were","have","been","they","their","there","which","would","could","should","about","also","into","than","then","when","what","your","will","them","some","more","most","such","very","each","many","much","only","over","because","these","those"].includes(clean))freq[clean]=(freq[clean]||0)+1;});
    const repeated=Object.entries(freq).filter(([,n])=>n>=3).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([word,count])=>({word,count}));
    const averageSentenceLength=sentences.length?Math.round(tokens.length/sentences.length*10)/10:0;
    const taskOne=taskType.startsWith("Task 1"),minWords=taskOne?150:250;
    const taskTerms=taskOne?["chart","graph","table","diagram","process","map","figure","percentage","increase","decrease","compare"]:["opinion","agree","disagree","view","argue","discuss","advantage","disadvantage","problem","solution","reason","cause"];
    const promptTerms=(prompt.toLowerCase().match(/[a-z]{4,}/g)||[]).filter(x=>!["which","where","when","what","describe","discuss","whether","should","would","could","about","there","their","these","those"].includes(x));
    const essayTerms=new Set(lower.match(/[a-z]{4,}/g)||[]);
    const promptOverlap=promptTerms.filter(x=>essayTerms.has(x)).length,taskOverlap=taskTerms.filter(x=>essayTerms.has(x)).length;
    const taskFit=prompt.trim()?(promptOverlap>=2||taskOverlap>=3?"Some relevant task vocabulary is present; manually verify every part of the prompt.":"Limited overlap detected. Check task focus and make sure every instruction is addressed."):"No prompt supplied, so task relevance cannot be checked automatically.";
    const strengths=[],priorities=[];
    if(paragraphs.length>=3)strengths.push("The response is divided into paragraphs.");
    if(foundLinks.length>=3)strengths.push("Several linking expressions are used.");
    if(averageSentenceLength>=10&&averageSentenceLength<=25)strengths.push("Average sentence length is within a readable range.");
    if(tokens.length<minWords)priorities.push("The response is below the usual "+minWords+"-word minimum.");
    if(paragraphs.length<3)priorities.push("Use clear paragraphing and develop each main idea.");
    if(averageSentenceLength>30)priorities.push("Some sentences may be too long; check punctuation and clarity.");
    if(repeated.length)priorities.push("Review repeated vocabulary and consider accurate alternatives.");
    if(!foundLinks.length)priorities.push("Check how ideas are connected; use linking expressions only where appropriate.");
    priorities.push("Check task coverage, grammar, evidence and precise vocabulary manually; this local tool cannot judge IELTS band descriptors reliably.");
    return {source:"local",overallComment:"Browser-only diagnostic, not an AI assessment and not an IELTS band score. It checks surface features only.",strengths,priorities,vocabularySuggestions:[],weakSentences:[],localStats:{wordCount:tokens.length,paragraphCount:paragraphs.length,linkingWords:foundLinks,repeatedWords:repeated,averageSentenceLength,taskFit,minimumWords:minWords}};
  }
  async function submit(isRetry=false){
    if(feedbackController)return;
    const essay=$("wcEssay").value.trim(),prompt=$("wcPrompt").value.trim(),taskType=taskTypeSafe(),count=words(essay).length;
    if(count<20){alert("Please write at least 20 words before submitting.");return;}
    if(count>4000){alert("Please keep the response under 4,000 words.");return;}
    stopTimer("Submitted");
    lastSubmission={essay,prompt,taskType,count};
    const button=$("wcSubmit");button.disabled=true;button.textContent="Analysing…";
    feedbackController=new AbortController();
    const progressMessages=["Checking your response against the four IELTS criteria…","Reviewing task coverage, organisation and vocabulary…","Preparing clear revision priorities…"];
    let progressIndex=0;
    setFeedbackState("loading",progressMessages[0]);
    feedbackProgressTimer=setInterval(()=>{
      progressIndex=(progressIndex+1)%progressMessages.length;
      const node=$("wcFeedbackProgressText");if(node)node.textContent=progressMessages[progressIndex];
    },2600);
    let feedback,label,errorNotice="";
    try{
      feedback=await requestFeedback(taskType,prompt,essay,feedbackController.signal);
      label="AI ESTIMATE · "+taskType;
      $("wcFeedbackState").hidden=true;
    }catch(error){
      if(error.name==="AbortError"){
        setFeedbackState("info","The request was cancelled. Your writing remains in the editor and your draft is saved locally.");
        button.disabled=false;button.textContent="Submit for feedback";
        clearInterval(feedbackProgressTimer);feedbackProgressTimer=null;feedbackController=null;saveDraft();return;
      }
      const messages={
        not_configured:"Worker not configured: add your Cloudflare Worker HTTPS URL in the connection panel. A browser-only diagnostic will be shown instead.",
        offline:"You are offline. Your draft is safe locally; reconnect and use Try again for AI feedback.",
        network:"Network error: the AI endpoint could not be reached. Check your internet connection and Worker URL.",
        rate_limit:"Rate limit reached: the AI service is busy. Wait briefly, then choose Try again.",
        invalid_response:"Invalid AI response: the Worker returned data that does not match the required feedback format.",
        service:error.message,
        request:error.message
      };
      errorNotice=messages[error.code]||error.message||"The AI request failed unexpectedly.";
      feedback=localAnalysis(prompt,essay,taskType);label="LOCAL CHECK · AI unavailable";
    }finally{
      clearInterval(feedbackProgressTimer);feedbackProgressTimer=null;feedbackController=null;
      button.disabled=false;button.textContent="Submit for feedback";
    }
    const item={id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),createdAt:new Date().toISOString(),taskType,prompt,essay,wordCount:count,remainingSeconds:remaining,overallBand:feedback.overallBand||null,feedback};
    const items=history();items.unshift(item);localStorage.setItem(HISTORY_KEY,JSON.stringify(items.slice(0,40)));localStorage.removeItem(DRAFT_KEY);
    integrateWritingAttempt(item);
    renderResult(feedback,label);renderHistory();
    if(errorNotice)setFeedbackState("error",errorNotice);
    else $("wcFeedbackState").hidden=true;
    if($("wcTimerStatus"))$("wcTimerStatus").textContent="Feedback saved locally";
  }
  function integrateWritingAttempt(item,migrating=false){
    const integrations=read(INTEGRATION_KEY,[]);
    if(integrations.some(entry=>String(entry.id)===String(item.id)))return;
    const created=new Date(item.createdAt||Date.now()),date=[created.getFullYear(),String(created.getMonth()+1).padStart(2,"0"),String(created.getDate()).padStart(2,"0")].join("-");
    const feedback=item.feedback||{},isLocal=feedback.source==="local";
    const band=!isLocal&&Number.isFinite(Number(item.overallBand))?Number(item.overallBand):null;
    const practiceKey="ielts_practice_sessions";
    const sessions=read(practiceKey,read("practiceSessions",[]));
    const sessionId=Date.now()+sessions.length;
    const elapsed=!migrating&&setupMode==="timed"?Math.max(0,setupMinutes-Math.ceil(Math.max(0,Number(item.remainingSeconds)||0)/60)):0;
    const session={id:sessionId,type:"Writing",detail:String(item.taskType||"Writing task"),topic:String(item.prompt||"").slice(0,500),notes:"AI Writing Checker · "+(isLocal?"Local diagnostic":"AI feedback"),band:band===null?"":band.toFixed(1),minutes:elapsed,date,sourceAttemptId:String(item.id)};
    sessions.unshift(session);
    localStorage.setItem(practiceKey,JSON.stringify(sessions));
    const mistakeList=read("ielts_mistakes",[]),linked=[];
    const annotations=Array.isArray(feedback.annotations)?feedback.annotations:[];
    annotations.slice(0,6).forEach((annotation,index)=>{
      const category=String(annotation?.category||"").toLowerCase();
      const quote=String(annotation?.quote||"").trim().slice(0,400);
      const explanation=String(annotation?.explanation||"").trim().slice(0,600);
      const suggestion=String(annotation?.suggestion||"").trim().slice(0,500);
      if(!["grammar","vocabulary","cohesion"].includes(category)||!quote||!suggestion)return;
      const mistake={id:Date.now()+mistakeList.length+index,skill:"Writing",mistake:quote+(explanation?" — "+explanation:""),correct:suggestion,date};
      mistakeList.unshift(mistake);linked.push(mistake.id);
    });
    if(linked.length)localStorage.setItem("ielts_mistakes",JSON.stringify(mistakeList));
    const links=read(MISTAKE_LINK_KEY,[]);links.push({attemptId:String(item.id),mistakeIds:linked});
    localStorage.setItem(MISTAKE_LINK_KEY,JSON.stringify(links.slice(-200)));
    const record={id:String(item.id),date,taskType:String(item.taskType||""),source:isLocal?"local":"ai",band,wordCount:Number(item.wordCount)||0,mistakeCount:linked.length};
    integrations.unshift(record);localStorage.setItem(INTEGRATION_KEY,JSON.stringify(integrations.slice(0,200)));
    localStorage.setItem("ielts_writing_v2_checklist_"+date,"true");
    window.dispatchEvent(new CustomEvent("ielts:writing-attempt-saved",{detail:{attempt:record,session,mistakes:mistakeList.filter(entry=>linked.includes(entry.id))}}));
  }
  function migrateExistingWritingAttempts(){
    history().slice().reverse().forEach(item=>{if(item&&item.id!==undefined)integrateWritingAttempt(item,true);});
  }
  function taskTypeSafe(){return String(task()).slice(0,80);}
  function init(){
    if(!$("wcEssay"))return;
    $("wcEssay").addEventListener("input",()=>{updateCounter();scheduleSave();});
    $("wcPrompt").addEventListener("input",scheduleSave);
    document.querySelectorAll("[data-wc-task]").forEach(button=>button.addEventListener("click",()=>setSetupTask(button.dataset.wcTask)));
    document.querySelectorAll("[data-wc-mode]").forEach(button=>button.addEventListener("click",()=>setSetupMode(button.dataset.wcMode)));
    $("wcRandomPrompt")?.addEventListener("click",randomSetupPrompt);
    $("wcTimeMinus")?.addEventListener("click",()=>{setupMinutes=Math.max(5,setupMinutes-5);updateSetupControls();});
    $("wcTimePlus")?.addEventListener("click",()=>{setupMinutes=Math.min(120,setupMinutes+5);updateSetupControls();});
    $("wcStartWriting")?.addEventListener("click",startWritingSetup);
    $("wcTaskType").addEventListener("change",()=>{resetTimer();updateCounter();saveDraft();if($("wcActiveTask"))$("wcActiveTask").textContent=task().replace(" — "," · ");});
    $("wcStartTimer").addEventListener("click",()=>running?stopTimer("Timer paused"):startTimer());
    $("wcResetTimer").addEventListener("click",()=>{if(confirm("Reset the writing timer?"))resetTimer();});
    $("wcSubmit").addEventListener("click",()=>submit());
    window.addEventListener("online",updateOfflineBanner);window.addEventListener("offline",updateOfflineBanner);updateOfflineBanner();
    $("wcHistoryTaskFilter")?.addEventListener("change",renderHistory);
    $("wcHistorySort")?.addEventListener("change",renderHistory);
    $("wcHistorySearch")?.addEventListener("input",renderHistory);
    $("wcCompareClear")?.addEventListener("click",()=>{compareIds=[];renderHistory();});
    $("wcSaveEndpoint").addEventListener("click",()=>{
      const field=$("wcEndpoint");
      try{const value=validateWorkerUrl(field.value.trim());localStorage.setItem(ENDPOINT_KEY,value);if($("wcSettingsEndpoint"))$("wcSettingsEndpoint").value=value;setConnection();}
      catch(error){alert(error.message);field.focus();}
    });
    $("wcOpenSettings")?.addEventListener("click",openSettings);
    $("wcCloseSettings")?.addEventListener("click",closeSettings);
    $("wcCloseSettingsFooter")?.addEventListener("click",closeSettings);
    $("wcSettingsModal")?.addEventListener("click",event=>{if(event.target===$("wcSettingsModal"))closeSettings();});
    $("wcSettingsSave")?.addEventListener("click",saveSettingsUrl);
    $("wcTestConnection")?.addEventListener("click",testWorkerConnection);
    $("wcSettingsEndpoint")?.addEventListener("keydown",event=>{if(event.key==="Enter"){event.preventDefault();saveSettingsUrl();}});
    $("wcSettingsModal")?.addEventListener("keydown",event=>{
      if(event.key==="Escape"){event.preventDefault();closeSettings();return;}
      if(event.key!=="Tab")return;
      const modal=$("wcSettingsModal"),focusable=[...modal.querySelectorAll('button:not([disabled]),input:not([disabled]),a[href],[tabindex]:not([tabindex="-1"])')].filter(node=>!node.hidden);
      if(!focusable.length)return;
      const first=focusable[0],last=focusable[focusable.length-1];
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
    });
    window.addEventListener("online",updateSettingsChecks);window.addEventListener("offline",updateSettingsChecks);
    setSetupTask(setupTaskType);setSetupMode(setupMode);updateSetupControls();
    $("wcTogglePrompt")?.addEventListener("click",()=>{const hidden=$("wcPromptColumn").classList.toggle("is-collapsed");$("wcWriteGrid").classList.toggle("is-prompt-hidden",hidden);$("wcTogglePrompt").textContent=hidden?"Show task":"Hide task";$("wcTogglePrompt").setAttribute("aria-expanded",String(!hidden));});
    $("wcFocusMode")?.addEventListener("click",()=>{const active=$("wcWriteShell").classList.toggle("is-focus");$("wcFocusMode").setAttribute("aria-pressed",String(active));$("wcFocusMode").textContent=active?"Exit focus":"Focus mode";});
    $("wcFontDown")?.addEventListener("click",()=>{editorFontSize=Math.max(14,editorFontSize-1);$("wcWriteShell").style.setProperty("--wc-editor-size",editorFontSize+"px");});
    $("wcFontUp")?.addEventListener("click",()=>{editorFontSize=Math.min(22,editorFontSize+1);$("wcWriteShell").style.setProperty("--wc-editor-size",editorFontSize+"px");});
    document.addEventListener("keydown",event=>{if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==="s"){event.preventDefault();saveDraft();}if((event.ctrlKey||event.metaKey)&&event.key==="Enter"&&!$("wcWorkspace").hidden){event.preventDefault();if(confirm("Submit this response for feedback?"))submit();}});
    document.addEventListener("visibilitychange",()=>{if(document.hidden)saveDraft();});window.addEventListener("beforeunload",saveDraft);restoreDraft();
    updateCounter();setConnection();migrateExistingWritingAttempts();renderHistory();
  }
  document.addEventListener("DOMContentLoaded",init);
})();
