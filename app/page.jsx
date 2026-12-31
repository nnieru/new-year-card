"use client";
import {useEffect, useRef, useState} from "react";

export default function Card(){
  const host=useRef(null);
  const [run,replay]=useState(0);
  const [mode,set]=useState("waiting");
  useEffect(()=>{
    let live=true, dispose;
    const fallback=()=>{if(live) set("still")};
    if(!run && matchMedia("(prefers-reduced-motion: reduce)").matches){
      fallback();
      return;
    }
    import("./mountain").then(({start})=>{
      if(live) dispose=start(host.current,phase=>live&&set(phase),fallback);
    }).catch(fallback);
    return ()=>{live=false;dispose?.()};
  },[run]);
  const end=mode==="end"||mode==="still";
  return <main className={mode}>
    <div className="sky" aria-hidden="true">
      <div className="moon"/>
      {Array.from({length:134},(_,i)=><i key={i} style={{left:(i*73.37)%100+"%",top:(i*i*17.21)%69+"%",animationDelay:-i%5+"s"}}/>)}
    </div>
    <div className="world" ref={host} aria-hidden="true"/>
    <section aria-live="polite">
      {end ? <div className="message">
        <h1>Happy New Year <strong>2027!</strong></h1>
        <p>Every little step brought us here.<br/>Here's to another year of beautiful adventures.</p>
      </div> : <div className="intro"><small>✦　 NEW YEAR’S EVE　 ✦</small><h2>Midnight on<br/>the Mountain</h2></div>}
    </section>
    {end && <button onClick={()=>{set("waiting");replay(run+1)}}><span aria-hidden="true">↻</span> {mode==="still"?"Play animation":"Replay"}</button>}
    <noscript>Happy New Year 2027! Every little step brought us here. Here's to another year of beautiful adventures.</noscript>
  </main>
}
