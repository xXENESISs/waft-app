import assert from "node:assert/strict";
import { animals } from "../js/animals.js";
import { createBattle, canUseAction, performAttack, performAction, getEffectiveStat, resolveTurn } from "../js/battle-engine.js";
import { tickFighterEffects } from "../js/effects.js";
const bird=animals.secretarybird;
assert.equal(Object.values(bird.stats).reduce((a,b)=>a+b,0),600);
for(const id of Object.keys(animals)){const b=animals[id].biomes;for(const k of ["favorable","neutral","unfavorable"])assert.equal(b[k].length,2);assert.equal(new Set(Object.values(b).flat()).size,6);}
function setup(id="honey-badger"){
 const b=createBattle("secretarybird",id);b.biome="mountain";b.biomeStat=null;
 return [b,b.fighterA,b.fighterB];
}
function rolls(values,fn){const old=Math.random;let i=0;Math.random=()=>values[i++]??.99;try{return fn()}finally{Math.random=old}}
let [b,a,d]=setup();
assert.equal(a.hp,730);assert.equal(a.stamina,316);
a.stamina=24;assert.equal(canUseAction(a,"quick",b),false);a.stamina=25;assert.equal(canUseAction(a,"quick",b),true);
[b,a,d]=setup();let hp=d.hp;
rolls([.99],()=>performAttack(a,d,"quick",b));assert.equal(d.hp,hp);assert.equal(a.stamina,291);assert.equal(a.specialCharge,0);
[b,a,d]=setup();hp=d.hp;
let hit=rolls([0,.99,.99],()=>performAttack(a,d,"quick",b));const base=hit.baseDamage;assert.equal(hp-d.hp,base);assert.equal(a.specialCharge,1);
[b,a,d]=setup();hp=d.hp;
rolls([0,0,0,.99,0,0,0,.99,0,.99],()=>performAttack(a,d,"quick",b));
assert.equal(hp-d.hp,Math.round(base*1.5)+3*Math.round(base*.5)+Math.round(Math.round(base*.5)*1.5));assert.equal(a.stamina,291);assert.equal(a.specialCharge,1);assert.equal(d.specialCharge,1);
[b,a,d]=setup();d.hp=1;rolls([0,.99,0,0],()=>performAttack(a,d,"quick",b));assert.equal(d.hp,0);assert.equal(a.specialCharge,1);
[b,a,d]=setup();a.specialCharge=4;assert.equal(canUseAction(a,"special",b),false);a.specialCharge=5;assert.equal(canUseAction(a,"special",b),true);
a.stamina=200;d.stamina=300;hp=d.hp;rolls([0,0],()=>performAction(a,d,"special",b));assert.equal(hp-d.hp,Math.round(base*2*1.5));assert.equal(a.specialCharge,0);assert.equal(a.stamina,250);assert.equal(d.stamina,250);
assert.equal(getEffectiveStat(d,"defense",b),45);tickFighterEffects(d,b);assert.equal(d.effects.find(x=>x.id==="cobra-breaker-defense").duration,3);
for(let i=1;i<=3;i++){b.turn++;tickFighterEffects(d,b);assert.equal(getEffectiveStat(d,"defense",b),i===3?90:45);}
[b,a,d]=setup();a.specialCharge=5;a.stamina=300;d.stamina=4;rolls([0,0],()=>performAction(a,d,"special",b));assert.equal(a.stamina,304);assert.equal(d.stamina,0);
[b,a,d]=setup();a.specialCharge=5;hp=d.hp;rolls([.99],()=>performAction(a,d,"special",b));assert.equal(d.hp,hp);assert.equal(d.effects.length,0);assert.equal(a.specialCharge,0);
[b,a,d]=setup();a.specialCharge=5;d.overinflationActive=true;hp=d.hp;rolls([0,0],()=>performAction(a,d,"special",b));assert.equal(d.hp,hp);assert.equal(d.effects.length,0);assert.equal(a.specialCharge,0);
// Check the probability boundary at every stage (a roll equal to the threshold fails).
for (const [sequence,count] of [
  [[0,.99,.4],1],
  [[0,.99,.399,.99,.3],2],
  [[0,.99,.399,.99,.299,.99,.2],3],
  [[0,.99,.399,.99,.299,.99,.199,.99,.1],4],
  [[0,.99,.399,.99,.299,.99,.199,.99,.099,.99],5]
]) {
  [b,a,d]=setup();
  hp=d.hp;
  rolls(sequence,()=>performAttack(a,d,"quick",b));
  assert.equal(hp-d.hp,base+(count-1)*Math.round(base*.5));
  assert.equal(a.specialCharge,1);
  assert.equal(d.specialCharge,1);
  assert.equal(a.stamina,291);
}
// Ordinary attack types do not activate the passive.
[b,a,d]=setup();hp=d.hp;
rolls([0,.99,0,0,0],()=>performAttack(a,d,"normal",b));
assert.equal(hp-d.hp,base);assert.equal(a.stamina,311);assert.equal(a.specialCharge,1);
// Noncritical special deals double damage but does not transfer stamina.
[b,a,d]=setup();a.specialCharge=5;a.stamina=200;d.stamina=300;hp=d.hp;
rolls([0,.99],()=>performAction(a,d,"special",b));
assert.equal(hp-d.hp,base*2);assert.equal(a.stamina,200);assert.equal(d.stamina,300);
assert.equal(getEffectiveStat(d,"defense",b),45);
// Refresh rather than stack Cobra Breaker.
a.specialCharge=5;b.turn++;
rolls([0,.99],()=>performAction(a,d,"special",b));
assert.equal(d.effects.filter(x=>x.id==="cobra-breaker-defense").length,1);
assert.equal(d.effects.find(x=>x.id==="cobra-breaker-defense").duration,3);
assert.equal(getEffectiveStat(d,"defense",b),45);
// An immune opponent cannot be subjected to a cadence chain.
[b,a,d]=setup();d.overinflationActive=true;hp=d.hp;
rolls([0,0,0,0,0,0],()=>performAttack(a,d,"quick",b));
assert.equal(d.hp,hp);assert.equal(a.hp,705);assert.equal(a.specialCharge,0);
console.log("Secretarybird: stats, 2-2-2, stamina, missed hit, full cadence, independent critical, KO, charge, Cobra Breaker, duration, stamina caps and immunity OK");
