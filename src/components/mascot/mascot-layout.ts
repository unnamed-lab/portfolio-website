import type { Lens } from './paper-path';

interface Layout {
  width:number; height:number; gutter:number;
  homeX:number; homeY:number; work:number; preview:number; divider:number;
  thinking:number; about:number; beyond:number; impact:number; end:number;
  finishX:number; finishY?:number; impactY?:number;
  safeZones?: ReadonlyArray<{top:number;bottom:number}>;
}

export interface Composition extends Lens {
  reach:number;
  scene:string;
  progress:number;
  safeTop:number;
}

const APPROACH=240;

export function landscapeSafeTop(
  height:number,
  scroll:number,
  zones:ReadonlyArray<{top:number;bottom:number}>,
):number {
  let top=0;
  for(const zone of zones){
    const zoneTop=zone.top-scroll;
    const zoneBottom=zone.bottom-scroll;
    if(zoneBottom+24<=0||zoneTop>=height+APPROACH) continue;
    // Approaching from below the fold, ramp the reserve up as the block nears
    // so the mask edge sweeps down instead of jumping in a single frame.
    const reserve=zoneTop>=height
      ? height*(1-(zoneTop-height)/APPROACH)
      : Math.min(height,zoneBottom+24);
    top=Math.max(top,reserve);
  }
  return Math.min(height,top);
}

/** Read only on layout changes. The reveal wrapper, not the translated title,
 * supplies the box. Reserve the final compositions even on very tall screens. */
export function measureLayout(main:HTMLElement):Layout {
  const width=document.documentElement.clientWidth, height=innerHeight;
  const box=(s:string):DOMRect=>main.querySelector(s)!.getBoundingClientRect();
  const top=(s:string):number=>box(s).top+scrollY;
  const end=Math.max(1,document.documentElement.scrollHeight-height);
  const mid=Math.min(height*.55,620);
  const portrait=box('#home figure');
  const actions=box('#home h1 + p + div');
  const card=box('#work article');
  const gutter=card.left;
  const stacked=width<1024;
  const homeY=Math.min(height-32,(stacked ? actions.bottom+35 : portrait.bottom+36)+scrollY);
  const room=homeY>=actions.bottom+scrollY && box('#home a:last-child').right<width-gutter-72;
  const metrics=top('#impact dl');
  const reserve=Math.min(end/10,height*.25);
  const before=(natural:number,next:number,index:number):number=>Math.max(index*reserve,Math.min(natural,next-reserve));
  const impact=before(metrics-height*.8,end,6);
  const beyond=before(top('#beyond')-mid,impact,5);
  const about=before(top('#about')-mid,beyond,4);
  const thinking=before(top('#thinking figure')+100-mid,about,3);
  const divider=before(top('#technical-work')-mid,thinking,2);
  return {width,height,gutter,homeY,
    homeX:stacked ? room ? width-gutter-44 : width-gutter/2 : portrait.left-52,
    work:before(card.top+scrollY-Math.min(460,mid),divider,1),preview:box('#work article figure').height,
    divider,thinking,about,beyond,impact,end,
    finishX:Math.min(width-gutter-52,box('#contact h2').right+62),
    finishY:top('#contact')-end+14,impactY:metrics-impact+40,
    safeZones:['#home h1 + p + div','#work h2 + p'].map(selector=>{
      const rect=box(selector);
      return {top:rect.top+scrollY,bottom:rect.bottom+scrollY};
    }),
  };
}

export const stations=[0,6,16,22,27,33,37,41];
export function stationOffsets({work,divider,thinking,about,beyond,impact,end}:Layout):number[]{
  return [0,work,divider,thinking,about,beyond,impact,end];
}

const clamp=(t:number):number=>Math.min(1,Math.max(0,t));
const smooth=(t:number):number=>t*t*(3-2*t);
const mix=(a:number,b:number,t:number):number=>a+(b-a)*t;

// A chapter controls world travel, independently of its HTML length. Camera
// framing can open out at a rule without accelerating the rig across the page.
export function sampleLandscape(layout:Layout,scroll:number):Composition {
  const {width,height,gutter,work,preview,divider,thinking,beyond,impact,end}=layout;
  const phone=width<768, compact=width<1024;
  const edge=width-gutter+Math.min(gutter/2,58);
  const mid=Math.min(height*.55,620);
  const level=Math.min(460,mid);
  const trim=Math.min(39,gutter*.76);
  const rail=Math.min(190,Math.max(edge-width+gutter,phone?20:54));
  const centre=phone?width-gutter-36:width/2;
  const bounds=stationOffsets(layout);
  const names=['home','work','technical-work','thinking','about','beyond','impact','contact'];
  const y=Math.max(0,Math.min(scroll,end));
  const i=Math.max(0,bounds.findLastIndex(start=>start<=y));
  const progress=i===7?1:clamp((y-bounds[i])/(bounds[i+1]-bounds[i]));
  const distance=i===7?41:mix(stations[i],stations[i+1],progress);
  const view={viewportWidth:width,distance,scene:names[i],progress,x:edge,y:mid,zoom:trim,pitch:.19,reach:rail,fov:46,depth:1,
    safeTop:landscapeSafeTop(height,scroll,layout.safeZones??[])};
  const compose=(t:number,x:number,floor:number,zoom:number,pitch:number,reach:number,fov=46,depth=1):void=>{
    const weight=smooth(clamp(t));
    view.x=mix(view.x,x,weight);
    view.y=mix(view.y,floor,weight);
    view.zoom=mix(view.zoom,zoom,weight);
    view.pitch=mix(view.pitch,pitch,weight);
    view.reach=mix(view.reach,reach,weight);
    view.fov=mix(view.fov,fov,weight);
    view.depth=mix(view.depth,depth,weight);
  };
  if(y<work){
    const smallStart=layout.homeX>=width-gutter;
    compose(1-progress/(compact?.35:.82),layout.homeX,layout.homeY,smallStart?trim:phone?27:compact?36:48,.32,smallStart?rail:Math.min(width*.34,460),43,.92);
  }
  // Behind the first row, the opaque preview itself covers the camera pan.
  const offset=y-work;
  const entry=phone?Math.min(175,preview):work*.62;
  const aperture=offset<0?1+offset/entry:1-Math.max(0,offset-42)/Math.max(120,preview-66);
  compose(aperture,centre,level-(phone?5:2),phone?23:compact?29:34,.29,phone?135:compact?175:290,48,1.08);
  const joint=(y-divider)/Math.min(height*.23,205);
  compose(1-Math.abs(joint),edge-(phone?0:68),mid-(y-divider)*.83,phone?trim:37,.32,phone?rail:200,40,1.12);
  compose(1-Math.abs(y-thinking)/(height*.35),edge,mid,trim,.32,phone?rail:150,44,1.03);
  const arch=(y-beyond)/Math.min(height*.28,(impact-beyond)*.5);
  compose(1-Math.abs(arch),edge-(phone?42:compact?86:162),mid+50-(y-beyond)*.9,phone?23:compact?34:43,.34,phone?105:compact?220:370,52,.9);
  const arrival=clamp((y-beyond)/(impact-beyond));
  compose(arrival,edge,Math.min(height-36,layout.impactY??mid),trim,.23,rail,44,1.05);
  const exit=clamp((y-impact)/(end-impact));
  compose(exit,phone?layout.finishX:width-gutter-Math.min(240,width*.2),Math.max(154,layout.finishY??mid),phone?26:compact?36:43,.22,phone?135:310,48,.96);
  view.y=Math.max(80+view.zoom*2,Math.min(height-22,Math.max(view.y,view.safeTop+view.zoom*2.25)));
  return view;
}
