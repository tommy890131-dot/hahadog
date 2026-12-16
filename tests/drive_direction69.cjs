'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(process.argv[2]||path.join(__dirname,'../formosa-city/taipei.html'),'utf8');
const block=src.slice(src.indexOf('const driveDirection69='),src.indexOf('function advanceCar('));
const ctx=vm.createContext({});
vm.runInContext(block+';this.step=directionPedal69;',ctx);
const step=ctx.step;
for(const sign of [1,-1]){
 const c={speed:0};
 assert.equal(step(c,sign,.02,false),sign,'fresh vehicle responds immediately');
 c.speed=sign*5;
 assert.equal(step(c,-sign,.02,false),-sign,'opposite pedal first commands braking while rolling');
 c.speed=0;
 for(let f=0;f<11;f++)assert.equal(step(c,-sign,.02,false),0,'remain stopped before direction changes');
 assert.equal(step(c,-sign,.021,false),-sign,'then deliberate reverse/forward shift');
 assert.equal(step(c,0,.10,false),0,'release leaves it neutral');
 assert.equal(step(c,-sign,.02,true),0,'service brake wins over throttle');
}
const c={speed:2};
assert.equal(step(c,-1,.1,false),-1);
c.speed=0;
assert.equal(step(c,-1,.15,false),0);
assert.equal(step(c,0,.03,false),0);
assert.equal(step(c,-1,.12,false),0,'release resets hold');
assert.equal(step(c,1,.02,false),1,'original direction responds immediately');
assert.equal(step(c,-.02,.02,false),0,'touch-stick near zero stays neutral');
console.log('PASS: both direction changes, neutral, brake priority and joystick dead zone');
