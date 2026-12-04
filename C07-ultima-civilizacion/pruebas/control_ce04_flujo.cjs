'use strict';
// CE04.02.01: observe actual function calls without modifying the shipped engine.
// Instrumentation is confined to a separate VM and compared with unmodified state.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),dist=path.join(root,'dist'),m=require('./motor.cjs'),core=fs.readFileSync(path.join(__dirname,'motor.cjs'),'utf8');
const phaseNames=['cycle','baseTick','rivalDecision','startEventCycle','climate','pollutionTransport','stepWater','afterWaterEvents','stepProduction','collectEventConsequences','stepTrade','stepForeignTrade','finishMaterials','militarySupply','legacyEconomicObservation','stepDemography','finishTick','society','migrationStep','infrastructure','reconcileGarrisons','resolveCampaigns','science','publishEvents','expansionStep','successionStep','recordLegacies','action','validateActorAction','order','validateOrder','reserveStructure'];
const setup=phaseNames.map(name=>'wrap('+JSON.stringify(name)+','+name+',fn=>'+name+'=fn);').join('\n');
const e=vm.runInNewContext(core+String.raw