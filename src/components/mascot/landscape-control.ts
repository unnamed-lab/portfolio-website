import type {MascotControl} from './mascot-control';

type View=NonNullable<MascotControl['lens']>;
interface Traveller {
  update(lens:View,speed:number,reset?:boolean):void;
  push(heading:-1|1):void;
  rest():void;
  dispose():void;
}

export function createTraveller(control: MascotControl, notify: () => void, gestures=true):Traveller {
  let settle: ReturnType<typeof setTimeout> | undefined;
  let previous:number|undefined;
  let visited:number|undefined;
  function cancel():void {
    clearTimeout(settle);
    delete control.onFinished;
  }
  function set(clip:MascotControl['clip'], heading:MascotControl['heading'],scrub?:number):void {
    const changed=control.clip!==clip;
    control.scrub=scrub;
    control.heading=heading;
    control.clip=clip;
    if(changed) {
      control.revision++;
      notify();
    }
    control.invalidate?.();
  }
  function rest():void {
    cancel();
    set('Idle',0);
  }
  function gesture(clip:'Inspect'|'Point'|'Wave'|'PushAway', heading:MascotControl['heading']):void {
    cancel();
    set(clip,heading);
    if(control.invalidate) control.onFinished=rest;
    else settle=setTimeout(rest,clip==='Inspect'?1633:clip==='Wave'?1333:1433);
  }
  return {
    rest,
    push:heading=>gesture('PushAway',heading),
    update(lens, speed, reset=false) {
      const d=lens.distance;
      const delta=d-(previous??0);
      const unchanged=previous===d;
      previous=lens.distance;
      control.lens=lens;
      if(unchanged) return control.invalidate?.();
      cancel();
      const heading=delta>0?-1:1;
      if(visited!==undefined && Math.abs(d-visited)>.85) visited=undefined;
      // A static WebP cannot scrub a landing. Reflow/restoration gets a
      // grounded poster; only the live rig holds a distance-linked pose.
      if(gestures && d>=15.2 && d<16.6 && (control.invalidate || !reset)){
        if(d<16) set('Jump',heading,(d-15.2)/.8);
        else set('Land',heading,(d-16)/.6);
        if(!control.invalidate) settle=setTimeout(()=>{if(!control.invalidate) rest()},180);
        return;
      }
      if(reset || d===0) return rest();
      if(gestures && d===41 && visited!==41){
        visited=41;
        return gesture('Wave',-1);
      }
      const run=Math.abs(speed)>(control.clip==='Run'?2.2:3.5);
      // Integrate travel, not elapsed time or a signed absolute coordinate.
      control.phase=((control.phase??0)+Math.abs(delta)/(run?2.25:1.45))%1;
      set(run?'Run':'Walk',heading);
      // Inspect and point only once the reader pauses, never while crossing.
      settle=setTimeout(()=>{
        const stop=gestures && [6,22,37].find(s=>Math.abs(s-d)<.38);
        if(stop && visited!==stop){
          visited=stop;
          gesture(stop===6?'Inspect':'Point',-1);
        } else rest();
      },180);
    },
    dispose:cancel,
  };
}
