(() => {
  "use strict";
  const timeline=document.getElementById("postcardsTimeline");
  if(!timeline)return;
  const state={photos:[],activePhoto:0,returnFocus:null};
  const svgNS="http://www.w3.org/2000/svg";

  function element(tag,className,text){
    const node=document.createElement(tag);
    if(className)node.className=className;
    if(text!==undefined&&text!==null)node.textContent=String(text);
    return node;
  }
  function formatDate(isoDate){
    const parts=String(isoDate||"").split("-");
    if(parts.length!==3)return String(isoDate||"");
    const date=new Date(Number(parts[0]),Number(parts[1])-1,Number(parts[2]));
    if(Number.isNaN(date.getTime()))return String(isoDate||"");
    return new Intl.DateTimeFormat("en-GB",{day:"2-digit",month:"short",year:"numeric"}).format(date).toUpperCase();
  }
  function makeEmpty(message,isError){
    timeline.classList.add("is-empty");
    timeline.replaceChildren();
    const card=element("div","empty postcards-empty"+(isError?" postcards-error":""));
    card.append(
      element("div","eyebrow",isError?"DISPATCHES · CONNECTION NOTE":"DISPATCHES · STARTING 24 DEC"),
      element("h2","",isError?"The postcards are out of reach.":"No postcards yet."),
      element("p","",message)
    );
    timeline.append(card);
    timeline.setAttribute("aria-busy","false");
  }
  function makeConnector(){
    const svg=document.createElementNS(svgNS,"svg");
    svg.setAttribute("class","postcard-connector");
    svg.setAttribute("viewBox","0 0 220 44");
    svg.setAttribute("aria-hidden","true");
    const path=document.createElementNS(svgNS,"path");
    path.setAttribute("d","M6 0 C6 24 72 24 214 24");
    svg.append(path);
    return svg;
  }
  function createPhotoCard(entry,dayInfo){
    const item=element("div","postcard-item");
    const button=element("button","postcard-photo-card"+(entry.ratio==="portrait"?" is-portrait":""));
    button.type="button";
    const location=String(entry.location||"BHUTAN").trim();
    const caption=String(entry.caption||"").trim();
    const image=String(entry.image||"").trim();
    const dateLabel=String(entry.dayLabel||dayInfo.dayLabel||formatDate(entry.date));
    const index=String(entry.index||String(state.photos.length+1).padStart(2,"0"));
    button.setAttribute("aria-label","Open photograph from "+location+". "+caption);
    const frame=element("span","postcard-photo-frame");
    const photo=element("img");
    if(image)photo.src=image;
    photo.alt=caption||("Photograph from "+location);
    photo.loading="lazy";
    photo.decoding="async";
    photo.addEventListener("error",()=>{photo.classList.add("is-broken");photo.alt="Photograph unavailable: "+image;});
    frame.append(photo);
    const meta=element("span","postcard-photo-meta");
    meta.append(element("span","",location),element("span","",dateLabel+" · "+index));
    const captionNode=element("span","postcard-caption",caption);
    button.append(frame,meta,captionNode);
    item.append(button);
    const photoIndex=state.photos.length;
    state.photos.push({
      src:String(entry.fullImage||entry.image||""),
      alt:caption||("Photograph from "+location),
      location:location,
      date:formatDate(entry.date),
      caption:caption
    });
    button.addEventListener("click",()=>openLightbox(photoIndex,button));
    return item;
  }
  function createNoteCard(entry,dayInfo){
    const item=element("div","postcard-item");
    const note=element("article","field-note");
    const dateLabel=String(entry.dayLabel||dayInfo.dayLabel||formatDate(entry.date));
    note.append(element("div","field-note-stamp","FIELD NOTE · "+dateLabel),element("p","",String(entry.text||"")));
    item.append(note);
    return item;
  }
  function render(entries){
    state.photos=[];
    timeline.classList.remove("is-empty");
    timeline.replaceChildren();
    const grouped=new Map();
    entries.forEach(entry=>{
      if(!entry||(entry.type!=="photo"&&entry.type!=="note"))return;
      if(!/^\d{4}-\d{2}-\d{2}$/.test(String(entry.date||"")))return;
      if(!grouped.has(entry.date))grouped.set(entry.date,[]);
      grouped.get(entry.date).push(entry);
    });
    const days=Array.from(grouped.entries()).sort((a,b)=>a[0].localeCompare(b[0]));
    if(!days.length){
      makeEmpty("Dispatches and field notes will appear along this timeline as the journey unfolds. The first entries can arrive from the road whenever a photo and a few words are ready.",false);
      return;
    }
    days.forEach(([date,dayEntries])=>{
      const dayLabel=String(dayEntries.find(entry=>entry.dayLabel)?.dayLabel||formatDate(date));
      const route=String(dayEntries.find(entry=>entry.route)?.route||"BHUTAN · FIELD DISPATCH");
      const day=element("section","postcard-day");
      const rail=element("div","postcard-day-rail");
      const node=element("span","postcard-date-node");
      node.setAttribute("aria-hidden","true");
      const time=element("time","postcard-day-date",dayLabel);
      time.dateTime=date;
      const routeLabel=element("p","postcard-day-route",route);
      rail.append(node,time,routeLabel);
      const content=element("div","postcard-day-content");
      content.append(makeConnector());
      const cluster=element("div","postcard-cluster");
      dayEntries.forEach(entry=>{
        cluster.append(entry.type==="photo"?createPhotoCard(entry,{dayLabel:dayLabel}):createNoteCard(entry,{dayLabel:dayLabel}));
      });
      content.append(cluster);
      day.append(rail,content);
      timeline.append(day);
    });
    timeline.setAttribute("aria-busy","false");
  }

  const lightbox=(()=>{
    const overlay=element("div","postcard-lightbox");
    overlay.hidden=true;
    overlay.setAttribute("role","dialog");
    overlay.setAttribute("aria-modal","true");
    overlay.setAttribute("aria-hidden","true");
    overlay.setAttribute("aria-label","Postcard photograph viewer");
    const stage=element("div","lightbox-stage");
    const close=element("button","lightbox-close","×");
    close.type="button";close.setAttribute("aria-label","Close photograph");
    const previous=element("button","lightbox-arrow lightbox-prev","‹");
    previous.type="button";previous.setAttribute("aria-label","Previous photograph");
    const next=element("button","lightbox-arrow lightbox-next","›");
    next.type="button";next.setAttribute("aria-label","Next photograph");
    const image=element("img","lightbox-image");
    const meta=element("div","lightbox-meta");
    const caption=element("p","lightbox-caption");
    const counter=element("div","lightbox-counter");
    stage.append(close,image,meta,caption,counter);
    overlay.append(stage,previous,next);
    document.body.append(overlay);
    close.addEventListener("click",closeLightbox);
    previous.addEventListener("click",()=>movePhoto(-1));
    next.addEventListener("click",()=>movePhoto(1));
    overlay.addEventListener("click",event=>{if(event.target===overlay)closeLightbox();});
    return{overlay,close,previous,next,image,meta,caption,counter};
  })();

  function updateLightbox(){
    const photo=state.photos[state.activePhoto];
    if(!photo)return;
    lightbox.image.src=photo.src;
    lightbox.image.alt=photo.alt;
    lightbox.meta.textContent=[photo.location,photo.date].filter(Boolean).join(" · ");
    lightbox.caption.textContent=photo.caption;
    lightbox.counter.textContent=String(state.activePhoto+1).padStart(2,"0")+" / "+String(state.photos.length).padStart(2,"0");
    lightbox.previous.disabled=state.photos.length<2;
    lightbox.next.disabled=state.photos.length<2;
  }
  function openLightbox(index,trigger){
    if(!state.photos.length)return;
    state.activePhoto=index;
    state.returnFocus=trigger;
    updateLightbox();
    lightbox.overlay.hidden=false;
    lightbox.overlay.setAttribute("aria-hidden","false");
    document.body.classList.add("postcard-lightbox-open");
    lightbox.close.focus();
  }
  function closeLightbox(){
    if(lightbox.overlay.hidden)return;
    lightbox.overlay.hidden=true;
    lightbox.overlay.setAttribute("aria-hidden","true");
    document.body.classList.remove("postcard-lightbox-open");
    if(state.returnFocus&&state.returnFocus.isConnected)state.returnFocus.focus();
    state.returnFocus=null;
  }
  function movePhoto(offset){
    if(state.photos.length<2)return;
    state.activePhoto=(state.activePhoto+offset+state.photos.length)%state.photos.length;
    updateLightbox();
  }
  document.addEventListener("keydown",event=>{
    if(lightbox.overlay.hidden)return;
    if(event.key==="Escape"){event.preventDefault();closeLightbox();}
    else if(event.key==="ArrowLeft"){event.preventDefault();movePhoto(-1);}
    else if(event.key==="ArrowRight"){event.preventDefault();movePhoto(1);}
    else if(event.key==="Tab"){
      const focusable=[lightbox.close,lightbox.previous,lightbox.next].filter(button=>!button.disabled);
      const first=focusable[0],last=focusable[focusable.length-1];
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
    }
  });

  fetch("data/postcards.json",{cache:"no-store"})
    .then(response=>{if(!response.ok)throw new Error("Postcard data request failed: "+response.status);return response.json();})
    .then(data=>{if(!Array.isArray(data))throw new Error("Postcard data must be a JSON array.");render(data);})
    .catch(()=>makeEmpty("The dispatch list could not be loaded. Check that data/postcards.json contains valid JSON, then reload the page.",true));
})();
