/* CALM FOCUS · system-aware theme controller */
(function(){
  "use strict";
  const KEY="ielts_theme",root=document.documentElement;
  const media=window.matchMedia?window.matchMedia("(prefers-color-scheme: dark)"):null;
  const preferred=()=>media&&media.matches?"dark":"light";
  function paint(theme){
    const value=theme==="dark"?"dark":"light";
    root.dataset.theme=value;
    root.style.colorScheme=value;
    const meta=document.querySelector('meta[name="theme-color"]');
    if(meta)meta.setAttribute("content",value==="dark"?"#0B0E1A":"#F6F7FB");
    const button=document.getElementById("themeToggle");
    if(button){
      button.setAttribute("aria-label",value==="dark"?"Switch to light mode":"Switch to dark mode");
      button.setAttribute("title",value==="dark"?"Switch to light mode":"Switch to dark mode");
      button.setAttribute("aria-pressed",String(value==="dark"));
      if(window.IELTSIcons)button.replaceChildren(window.IELTSIcons.create(value==="dark"?"sun":"moon","icon theme-icon"));
      else button.textContent=value==="dark"?"☼":"◐";
    }
    return value;
  }
  function apply(theme,persist){const value=paint(theme);if(persist)localStorage.setItem(KEY,value);return value;}
  function toggle(){return apply(root.dataset.theme==="dark"?"light":"dark",true);}
  if(media&&media.addEventListener){media.addEventListener("change",event=>{if(!localStorage.getItem(KEY))paint(event.matches?"dark":"light");});}
  window.IELTSTheme={apply,toggle,getPreferred:preferred};
})();
