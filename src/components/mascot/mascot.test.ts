import assert from 'node:assert/strict';
import test from 'node:test';
import { setTimeout as wait } from 'node:timers/promises';
import {sampleJourney, crossesDivider} from './mascot-waypoints';
import {createDirector, createMascotControl} from './mascot-control';

const marks = [{at:0,x:40,y:500},{at:600,x:240,y:500}];

test('#given a stride #when a lazy image finishes decoding #then keep moving until the normal settle', () => {
  const control = createMascotControl();
  const director = createDirector(control, () => {});
  try {
    director.move(100, marks, 400, 0, 1200);
    director.move(100, marks, 400, 0, 0, true);
    assert.equal(control.clip, 'Run');
  } finally { director.cancel(); }
});

test('the curved path lands on each measured anchor and rises between them',()=>{
  const points = [0,300,600].map(at=>sampleJourney(at,marks,1,30));
  assert.deepEqual(points.map(({x,y})=>[x,y]),[[40,500],[140,470],[240,500]]);
});
test('reverse travel faces back along the same path',()=>{
  assert.equal(sampleJourney(200,marks,-1,30).heading,-1);
});
test('#given a divider #when reversing mid-air #then jump time follows position and cannot leak into a later scene',()=>{
  const control=createMascotControl();
  const director=createDirector(control,()=>{});
  try {
    const clips=[260,340,260,590].map(at=>{
      director.move(at,marks,300,0,500);
      return [control.clip,control.scrub];
    });
    assert.equal(clips[0][0],'Jump');
    assert.equal(clips[1][0],'Land');
    assert.deepEqual(clips[0],clips[2]);
    assert.deepEqual(clips[3],['Walk',undefined]);
  } finally { director.cancel(); }
});
test('#given a gesture window #when refreshing and scrolling inside it #then the same gesture continues without restarting',()=>{
  const control=createMascotControl();
  const director=createDirector(control,()=>{});
  const target={at:600,x:240,y:500,id:'work',pose:'Inspect' as const,hold:72,look:-1 as const};
  try {
    const samples=[570,590,600].map(at=>{
      director.move(at,[marks[0],target],300,0,600,at===590);
      return [control.clip,control.heading,control.revision];
    });
    assert.deepEqual(samples, Array(3).fill(['Inspect',-1,1]));
  } finally { director.cancel(); }
});
test('jump once on a divider crossing but skip a distant navigation jump',()=>{
  assert.deepEqual([[180,220],[220,190],[200,215],[0,1500]].map(([a,b])=>crossesDivider(a,b,200,700)),[true,true,false,false]);
});

test('#given a jump #when scrolling stops mid-air #then finish the landing and release the scrub', async () => {
  const clips: string[] = [];
  const control = createMascotControl();
  const director = createDirector(control, clip => clips.push(clip));
  try {
    director.move(260, marks, 300, 0, 500);
    await wait(1350);
    director.move(260, marks, 300, 0, 0, true);
    assert.deepEqual({ clips, scrub: control.scrub }, { clips: ['Jump', 'Land', 'Idle'], scrub: undefined });
    director.move(261, marks, 300, 0, 90);
    assert.equal(control.scrub, undefined, 'one pixel after landing must not restart the jump');
    director.move(420, marks, 300, 0, 500);
    director.move(270, marks, 300, 0, -500);
    assert.equal(control.clip, 'Jump');
  } finally { director.cancel(); }
});

test('#given one fast wheel tick #when crossing the whole hop zone #then jump once, unlike a distant navigation skip', () => {
  const control = createMascotControl();
  const director = createDirector(control, () => {});
  try {
    director.move(180, marks, 300, 0, 0, true);
    director.move(390, marks, 300, 0, 1400);
    assert.equal(control.clip, 'Jump');
    director.move(0, marks, 300, 0, 0, true);
    director.move(1500, marks, 300, 0, 2000);
    assert.notEqual(control.clip, 'Jump');
  } finally { director.cancel(); }
});

test('#given a section facing left #when pushing right #then return to the section heading', async () => {
  const control = createMascotControl();
  const director = createDirector(control, () => {});
  director.perform('Idle', -1);
  director.perform('PushAway', 1);
  await wait(1250);
  assert.deepEqual([control.clip, control.heading], ['Idle', -1]);
});
