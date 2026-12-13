/* IELTS COMMAND CENTER · authenticated cloud sync */
(function(){
  "use strict";
  const statusEl=()=>document.getElementById("cloudSyncStatus");
  const setStatus=(label,state)=>{
    const el=statusEl(); if(el){el.textContent=label;el.className="cloud-sync-status "+(state||"");}
    const foot=document.getElementById("footerSaveStatus"); if(foot)foot.textContent=label==="CLOUD SAVED"?"Your data is synced to your private Google account.":label==="SYNCING…"?"Syncing your progress to the cloud…":"Your progress is saved in this browser.";
  };
  const configured=()=>{
    const c=window.IELTS_FIREBASE_CONFIG||{};
    return !!(window.firebase&&c.apiKey&&c.projectId&&c.appId&&c.authDomain&&
      !String(c.apiKey).startsWith("PASTE_")&&!String(c.projectId).startsWith("PASTE_"));
  };
  let auth=null,db=null,user=null,saveTimer=null,appCheckReady=false,appReady=false,applyingCloud=false;
  const keysForSync=()=>Object.keys(localStorage).filter(k=>
    ["totalStudySeconds","studyDays","ielts_scores","ielts_score_history","ielts_mistakes","ielts_practice_sessions","ieltsReadingAttempts","practiceSessions","ielts_user_profile","ielts_user_goals","ielts_writing_checker_history_v1"].includes(k)||k.startsWith("ielts_daily_checklist_")||k.startsWith("ielts_study_seconds_")||k.startsWith("ielts_writing_v2_"));
  const snapshot=()=>{const data={};keysForSync().forEach(k=>{data[k]=localStorage.getItem(k);});return data;};
  const reportCloudError=(err,context)=>{
    const code=err&&err.code?String(err.code):"unknown";
    const message=err&&err.message?String(err.message):"No additional error details.";
    console.error(context,err);
    const note=document.getElementById("authSetupMessage");
    if(note)note.textContent="Cloud sync failed ("+code+"): "+message;
    setStatus("SYNC ERROR · "+code,"");
  };
  const saveCloud=async()=>{
    if(!user||!db||applyingCloud)return;
    setStatus("SYNCING…","syncing");
    try{
      await db.collection("users").doc(user.uid).set({data:snapshot(),updatedAt:firebase.firestore.FieldValue.serverTimestamp()},{merge:true});
      setStatus("CLOUD SAVED","connected");
    }catch(err){reportCloudError(err,"Cloud sync failed:");}
  };
  const scheduleSave=()=>{
    if(!user||applyingCloud)return;
    clearTimeout(saveTimer);setStatus("SYNCING…","syncing");
    saveTimer=setTimeout(saveCloud,1200);
  };
  const originalSetItem=Storage.prototype.setItem;
  Storage.prototype.setItem=function(key,value){
    originalSetItem.call(this,key,value);
    if(this===localStorage && !applyingCloud)scheduleSave();
  };
  const updateAuthUi=()=>{
    const button=document.getElementById("cloudAuthButton");
    if(button)button.textContent=user?(user.displayName||user.email||"Google account").split(" ")[0]+" · Sign out":"Continue with Google";
    const signIn=document.getElementById("googleSignInButton");
    if(signIn)signIn.textContent=user?"Sign out":"Continue with Google";
    const note=document.getElementById("authSetupMessage");
    if(note)note.textContent=!configured()?"Firebase is not configured yet. Your progress is saved in this browser (local storage).":user?"Signed in as "+(user.email||"Google user")+".":"Google sign-in is ready. App Check can be added later.";
  };
  window.migrateLocalToCloud=async()=>{
    if(!user||!db){const note=document.getElementById("authSetupMessage");if(note)note.textContent="Sign in to Google first. Your local data remains safe in this browser.";return;}
    const button=document.getElementById("migrateCloudButton");if(button){button.disabled=true;button.textContent="Migrating…";}
    try{
      const ref=db.collection("users").doc(user.uid),existing=await ref.get();
      const cloudData=existing.exists&&existing.data().data?existing.data().data:{};
      const merged={...cloudData,...snapshot()};
      await ref.set({data:merged,updatedAt:firebase.firestore.FieldValue.serverTimestamp()},{merge:true});
      applyingCloud=true;Object.keys(merged).forEach(key=>{if(typeof merged[key]==="string")localStorage.setItem(key,merged[key]);});applyingCloud=false;
      setStatus("CLOUD SAVED","connected");
      const note=document.getElementById("authSetupMessage");if(note)note.textContent="Migration complete. Local values were kept where both copies contained the same key.";
    }catch(err){applyingCloud=false;reportCloudError(err,"Local-to-cloud migration failed:");}
    finally{if(button){button.disabled=false;button.textContent="Migrate local data to cloud";}}
  };
  window.openCloudAuth=()=>{const m=document.getElementById("cloudAuthModal");if(m){m.classList.add("open");m.setAttribute("aria-hidden","false");}};
  window.closeCloudAuth=()=>{const m=document.getElementById("cloudAuthModal");if(m){m.classList.remove("open");m.setAttribute("aria-hidden","true");}};
  window.signInWithGoogle=async()=>{
    if(!configured()){setStatus("LOCAL SAVE","");const note=document.getElementById("authSetupMessage");if(note)note.textContent="Firebase is not configured yet. Your progress is being saved in this browser (local storage).";window.openCloudAuth();return;}
    try{
      if(user){await auth.signOut();return;}
      const provider=new firebase.auth.GoogleAuthProvider();
      provider.setCustomParameters({prompt:"select_account"});
      await auth.signInWithPopup(provider);
    }catch(err){console.error(err);const note=document.getElementById("authSetupMessage");if(note)note.textContent=err.code==="auth/unauthorized-domain"?"Add this GitHub Pages domain to Firebase Authentication → Settings → Authorized domains.":(err.message||"Google sign-in could not be completed.");}
  };
  async function loadCloudForUser(currentUser){
    user=currentUser;updateAuthUi();
    if(!user){setStatus(configured()?"LOCAL SAVE":"SETUP REQUIRED","");return;}
    try{
      setStatus("LOADING CLOUD…","syncing");
      const ref=db.collection("users").doc(user.uid),doc=await ref.get();
      if(doc.exists&&doc.data().data){
        applyingCloud=true;
        const cloudData=doc.data().data;
        Object.keys(cloudData).forEach(key=>{if(typeof cloudData[key]==="string")localStorage.setItem(key,cloudData[key]);});
        applyingCloud=false;
        if(typeof refreshApp==="function")refreshApp();
        setStatus("CLOUD SAVED","connected");
      }else{
        await saveCloud();
      }
      updateAuthUi();
    }catch(err){applyingCloud=false;reportCloudError(err,"Cloud load failed:");}
  }
  function initCloud(){
    if(!configured()){setStatus("SETUP REQUIRED","");updateAuthUi();return;}
    try{
      if(!firebase.apps.length)firebase.initializeApp(window.IELTS_FIREBASE_CONFIG);
      // App Check is optional. On the Firebase Spark plan, allow Auth and
      // Firestore to work without a reCAPTCHA/Fraud Defense key.
      const siteKey=window.IELTS_RECAPTCHA_SITE_KEY;
      if(siteKey&&!String(siteKey).startsWith("PASTE_")){
        try{
          firebase.appCheck().activate(new firebase.appCheck.ReCaptchaV3Provider(siteKey),true);
          appCheckReady=true;
        }catch(checkError){console.warn("App Check was not activated; continuing without it.",checkError);}
      }
      auth=firebase.auth();db=firebase.firestore();appReady=true;
      auth.onAuthStateChanged(loadCloudForUser);
      updateAuthUi();
    }catch(err){console.error("Firebase initialisation failed:",err);setStatus("CONFIG ERROR","");}
  }
  document.addEventListener("DOMContentLoaded",initCloud);
  window.addEventListener("online",()=>{if(user)scheduleSave();});
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"&&user)saveCloud();});
  window.addEventListener("beforeunload",()=>{if(user&&saveTimer){clearTimeout(saveTimer);saveCloud();}});
})();