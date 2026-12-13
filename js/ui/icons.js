/* CALM FOCUS · Lucide-style inline SVG sprite. No network or icon font required. */
(function(){
  "use strict";
  const paths={
    "layout-dashboard":'<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    "bar-chart":'<path d="M3 3v18h18"/><path d="M18 17V9M13 17V5M8 17v-3"/>',
    "line-chart":'<path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-5 5"/>',
    "pen-line":'<path d="m12 20 9-9-3-3-9 9-1 4z"/><path d="m15 5 3 3M4 20h4"/>',
    "book-open":'<path d="M12 7v14"/><path d="M3 18V5a2 2 0 0 1 2-2h3a4 4 0 0 1 4 4 4 4 0 0 1 4-4h3a2 2 0 0 1 2 2v13a1 1 0 0 1-1 1h-4a4 4 0 0 0-4 2 4 4 0 0 0-4-2H4a1 1 0 0 1-1-1z"/>',
    "sparkles":'<path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z"/><path d="m19 14 1.2 2.8L23 18l-2.8 1.2L19 22l-1.2-2.8L15 18l2.8-1.2L19 14z"/>',
    "headphones":'<path d="M3 14v-3a9 9 0 0 1 18 0v3"/><path d="M5 14h2v6H5a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2zM19 14h-2v6h2a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2z"/>',
    "mic":'<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8"/>',
    "timer":'<circle cx="12" cy="13" r="9"/><path d="M12 9v4l3 2M9 2h6M12 2v2"/>',
    "flame":'<path d="M8.5 14.5A4.5 4.5 0 0 0 13 19c2.5 0 4.5-2 4.5-4.5 0-2.2-1.1-3.5-2.5-5.5-.3 2-1.2 2.7-2 3-1-3-2-5-4-7 0 3-3 5.5-3 9a6 6 0 0 0 12 0"/>',
    "trophy":'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M7 6H4v2a4 4 0 0 0 4 4M17 6h3v2a4 4 0 0 1-4 4"/>',
    "target":'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    "calendar":'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    "check-circle":'<path d="m8 12 3 3 5-6"/><circle cx="12" cy="12" r="9"/>',
    "plus":'<path d="M12 5v14M5 12h14"/>',
    "download":'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
    "upload":'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5M12 3v12"/>',
    "moon":'<path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13z"/>',
    "sun":'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>',
    "settings":'<path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 2z"/>',
    "search":'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    "x":'<path d="m18 6-12 12M6 6l12 12"/>',
    "chevron-right":'<path d="m9 18 6-6-6-6"/>',
    "arrow-up-right":'<path d="M7 17 17 7M7 7h10v10"/>',
    "bookmark":'<path d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18l-6-4-6 4z"/>',
    "play":'<path d="m7 4 13 8-13 8z"/>',
    "pause":'<path d="M8 5h3v14H8zM15 5h3v14h-3z"/>',
    "rotate-ccw":'<path d="M3 12a9 9 0 1 0 2.6-6.4L3 8"/><path d="M3 3v5h5"/>',
    "lightbulb":'<path d="M9 18h6M10 22h4M8 14a7 7 0 1 1 8 0c-.8.6-1 1.3-1 2H9c0-.7-.2-1.4-1-2z"/>',
    "alert-triangle":'<path d="m10.3 3.9-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3.1l-8-14a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    "info":'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    "cloud":'<path d="M17.5 19H9a7 7 0 1 1 6.7-9h1.8a4.5 4.5 0 0 1 0 9z"/>',
    "cloud-off":'<path d="m2 2 20 20M5.5 5.5A7 7 0 0 1 15.7 10M17.5 19H9a7 7 0 0 1-5.8-10.9"/>'
  };
  const sprite=document.createElementNS("http://www.w3.org/2000/svg","svg");
  sprite.setAttribute("aria-hidden","true");sprite.setAttribute("width","0");sprite.setAttribute("height","0");
  sprite.style.cssText="position:absolute;width:0;height:0;overflow:hidden";
  sprite.innerHTML=Object.entries(paths).map(([name,body])=>'<symbol id="i-'+name+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'+body+'</symbol>').join("");
  document.body.appendChild(sprite);
  function create(name,className){const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("class",className||"icon");svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("aria-hidden","true");svg.setAttribute("focusable","false");const use=document.createElementNS("http://www.w3.org/2000/svg","use");use.setAttribute("href","#i-"+(paths[name]?name:"info"));svg.appendChild(use);return svg;}
  window.IELTSIcons={create, names:Object.keys(paths)};
})();
