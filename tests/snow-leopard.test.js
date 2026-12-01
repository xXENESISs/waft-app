import assert from "node:assert/strict";
import { animals } from "../js/animals.js";
import { createBattle, createFighter, getEffectiveStat, canUseAction, performAction } from "../js/battle-engine.js";

const leopard = animals["snow-leopard"];
assert.equal(Object.values(leopard.stats).reduce((a,b)=>a+b,0),600);
const unitBattle=createBattle("snow-leopard","honey-badger");
const unit=unitBattle.fighterA;
assert.equal(unit.hp,720); assert.equal(unit.stamina,268);
for (const [biome,m] of [["arctic",2],["mountain",2],["desert",0.5],["forest",1],["marine",1],["jungle",1]]) {
  unitBattle.biome=biome; unitBattle.biomeStat=null;
  assert.equal(getEffectiveStat(unit,"agility",unitBattle),85*m);
  assert.equal(getEffectiveStat(unit,"explosiveness",unitBattle),80*m);
}
function run(rolls, own=160, enemy=300, hp=820, biome="forest", defend=null) {
  const b=createBattle("snow-leopard","honey-badger");
  b.biome=biome; b.biomeStat=null;
  const a=b.fighterA,d=b.fighterB;
  a.stamina=own; d.stamina=enemy; d.hp=hp;
  a.specialCharge=4; assert.equal(canUseAction(a,"special",b),false);
  a.specialCharge=5; assert.equal(canUseAction(a,"special",b),true);
  if(defend) defend(a,d,b);
  const old=Math.random; let index=0;
  Math.random=()=>rolls[index++]??0.99;
  try { performAction(a,d,"special",b); } finally { Math.random=old; }
  assert.equal(a.specialCharge,0);
  return {a,d,b,rolls:index};
}
let r=run([.99,.99]); assert.equal(r.d.hp,820); assert.equal(r.a.stamina,160);
r=run([.99,0,.99]); assert.equal(r.d.hp,762); assert.equal(r.a.stamina,189); assert.equal(r.d.stamina,271);
r=run([0,.99,.99]); assert.equal(r.d.hp,762); assert.equal(r.a.stamina,189);
r=run([0,.99,0,0]); assert.equal(r.d.hp,675); assert.equal(r.a.stamina,233); assert.equal(r.d.stamina,227);
r=run([0,0,0,0]); assert.equal(r.d.hp,646); assert.equal(r.a.stamina,248); assert.equal(r.d.stamina,212);
r=run([0,.99,0,.99],260); assert.equal(r.a.stamina,268); assert.equal(r.d.stamina,292);
r=run([0,.99,0,.99],160,5); assert.equal(r.a.stamina,165); assert.equal(r.d.stamina,0);
r=run([0,.99,0,.99],160,300,10); assert.equal(r.d.hp,0); assert.equal(r.a.stamina,165); assert.equal(r.rolls,2);
r=run([0,0],160,300,820,"forest",(a,d)=>{d.overinflationActive=true;}); assert.equal(r.d.hp,820); assert.equal(r.a.stamina,160); assert.equal(r.a.hp,670);
console.log("Snow Leopard: 600 stats, biome modifiers, charge, independent rolls, criticals, stamina caps, KO, immunity OK");
