import assert from 'node:assert/strict';
import test from 'node:test';
import { PerspectiveCamera, Vector3 } from 'three';
import { archStations, framePerspectiveCamera, paperGeometry, track, trackFrame } from './paper-path';
import { landscapeSafeTop, sampleLandscape } from './mascot-layout';
import {createTraveller} from './landscape-control';
import {createMascotControl} from './mascot-control';

test('#given a moving foot #when reversing a millimetre #then keep the same part of the walk cycle',()=>{
  const control=createMascotControl();
  const traveller=createTraveller(control,()=>{});
  try {
    const view={distance:4.7125,x:200,y:400,pitch:.2,zoom:40,reach:110};
    traveller.update(view,1);
    const phase=control.phase;
    traveller.update({...view,distance:view.distance-.001},-1);
    assert.ok(phase!==undefined && control.phase!==undefined && Math.abs(phase-control.phase)<.002);
  }finally{traveller.dispose()}
});

test('#given the expansion joint #when scrubbing then skipping past it #then never queue a late jump',()=>{
  const control=createMascotControl();
  const traveller=createTraveller(control,()=>{});
  try {
    const states=[15.9,16.5,15.9,14,18].map(distance=>{
      traveller.update({distance,x:200,y:400,pitch:.2,zoom:40,reach:110},5);
      return [control.clip,control.scrub];
    });
    assert.deepEqual(states.map(v=>v[0]),['Jump','Land','Jump','Run','Run']);
    assert.deepEqual(states[2],states[0]);
  }finally{traveller.dispose()}
});

test('#given a longer archive #when returning to the same chapter fraction #then reproduce its camera and world distance',()=>{
  const layout={homeX:850,homeY:715,width:1440,height:900,gutter:80,work:719,preview:350,divider:2096,thinking:3375,about:4670,beyond:5940,impact:6500,end:6866,finishX:280};
  const expanded={...layout,thinking:3675,about:4970,beyond:6240,impact:6800,end:7166};
  assert.deepEqual(sampleLandscape(expanded,4300),sampleLandscape(layout,4000));
});

test('#given a pitched perspective lens #when retracing the ramp #then projected feet meet the same ground pixel',()=>{
  const camera = new PerspectiveCamera(46,1440/900,.1,140);
  for (const distance of [0,4.5,12,16,33,41,12,0]) {
    const lens = {distance,x:847,y:560,zoom:45,pitch:.24+distance*.002,fov:42+distance*.08,depth:1};
    const sole = track(distance);
    framePerspectiveCamera(camera,lens,1440,900);
    const p = new Vector3(sole.x,sole.y,sole.z).project(camera);
    assert.deepEqual([Math.round((1+p.x)*720),Math.round((1-p.y)*450)],[847,560]);
  }
});

test('#given the arch stations #when sampling each track frame #then the basis straddles the path orthogonally',()=>{
  for (const distance of archStations) {
    const frame = trackFrame(distance);
    assert.ok(Math.abs(frame.tangent.length()-1)<.001);
    assert.ok(Math.abs(frame.lateral.length()-1)<.001);
    assert.ok(Math.abs(frame.up.length()-1)<.001);
    assert.ok(Math.abs(frame.tangent.dot(frame.lateral))<.001);
    assert.ok(Math.abs(frame.tangent.dot(frame.up))<.001);
    assert.ok(Math.abs(frame.lateral.dot(frame.up))<.001);
  }
});

test('#given the landscape geometry #when built for desktop #then arches rise well above the mascot',()=>{
  const geometry = paperGeometry(false);
  geometry.computeBoundingBox();
  assert.ok(geometry.boundingBox!.max.y>2.9);
  assert.ok(geometry.boundingBox!.min.x<-80);
  assert.ok(geometry.boundingBox!.max.x>25);
  geometry.dispose();
});

test('#given every homepage chapter #when sampled #then the lens stays in the authored perspective range',()=>{
  const layout={homeX:850,homeY:715,width:1440,height:900,gutter:80,work:719,preview:350,divider:2096,thinking:3375,about:4670,beyond:5940,impact:6500,end:6866,finishX:280};
  for (const scroll of [0,719,2096,3375,4670,5940,6500,6866]) {
    const view = sampleLandscape(layout,scroll);
    assert.ok(view.fov>=38 && view.fov<=54);
    assert.ok(view.depth>=.85 && view.depth<=1.2);
  }
});

test('#given a visible hero reading block #when the world passes beneath it #then reserve the whole block',()=>{
  assert.equal(landscapeSafeTop(900,0,[{top:190,bottom:668}]),692);
});

test('#given a reading block outside the viewport #when scrolling past it #then restore the full world',()=>{
  assert.equal(landscapeSafeTop(900,800,[{top:190,bottom:668}]),0);
});

test('#given a gallery introduction near the bottom edge #when entering it #then never expose geometry behind the copy',()=>{
  assert.equal(landscapeSafeTop(900,100,[{top:850,bottom:980}]),900);
});

test('#given a reading block approaching the fold #when it nears the viewport #then the reserve rises without a jump',()=>{
  const zone={top:1056,bottom:1114};
  let previous=landscapeSafeTop(900,0,[zone]);
  assert.ok(previous>0 && previous<900);
  for(let scroll=10;scroll<=1200;scroll+=10){
    const current=landscapeSafeTop(900,scroll,[zone]);
    assert.ok(Math.abs(current-previous)<=40,`jump at ${scroll}: ${previous} -> ${current}`);
    previous=current;
  }
  assert.equal(previous,0);
});

test('#given the gallery copy in view #when framing the travelling mascot #then its silhouette clears the reserved reading zone',()=>{
  const layout={homeX:850,homeY:715,width:1440,height:900,gutter:80,work:719,preview:350,divider:2096,thinking:3375,about:4670,beyond:5940,impact:6500,end:6866,finishX:280,
    safeZones:[{top:970,bottom:1114}]};
  const view=sampleLandscape(layout,690);
  assert.ok(view.y >= view.safeTop+view.zoom*2);
});
