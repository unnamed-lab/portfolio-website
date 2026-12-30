"use client";

import { useState } from 'react';
import { measureLayout, stationOffsets, stations } from './mascot-layout';

const LABELS = ['Portrait','Selected work','Joint','Engineering','Experience','Beyond','Impact','Contact'];

export default function LandscapeStudy(): React.JSX.Element {
  const [isolated,setIsolated] = useState(false);
  return <aside aria-label="Landscape map" data-isolated={isolated}
    className="fixed bottom-3 left-3 z-40 flex max-w-[calc(100%-1.5rem)] border border-rule bg-card text-sm">
    <select aria-label="Path station" className="min-h-11 min-w-0 cursor-pointer px-2" value=""
      onChange={event=>{
        const main=document.querySelector('main');
        if(!main) return;
        const offsets=stationOffsets(measureLayout(main));
        window.scrollTo({top:offsets[stations.indexOf(Number(event.target.value))],behavior:'instant'});
      }}>
      <option disabled value="">Go to station</option>
      {stations.map((distance,i)=><option key={distance} value={distance}>{distance} · {LABELS[i]}</option>)}
    </select>
    <button type="button" className="min-h-11 cursor-pointer border-l border-rule px-3 text-forest hover:underline motion-reduce:hidden"
      onClick={()=>setIsolated(!isolated)}>{isolated?'Show page':'Landscape only'}</button>
  </aside>;
}
