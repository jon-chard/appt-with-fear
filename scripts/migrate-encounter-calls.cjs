#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const file = path.resolve(__dirname, '../app/assets/js/game.js');
let source = fs.readFileSync(file, 'utf8');

const ids = new Map([
  ['Two Alchemists|7|13','alchemistsRemaining'],['First Alchemist|8|6','alchemist1'],['Lead Alchemist|8|6','alchemist1'],['Second Alchemist|7|7','alchemist2'],['Third Alchemist|7|6','alchemist3'],
  ['First Bodyguard|8|9','bodyguard1'],['Second Bodyguard|7|8','bodyguard2'],['Daddy Rich|9|8','daddyRich'],['Daddy Rich & Guards|9|8','daddyRichCombined'],
  ['The Tormentor|8|9','tormentor'],['Ripper Shark|10|8','ripperShark'],['Chainsaw Bronski|8|8','chainsawBronski'],['Tiger Cat|9|8','tigerCat'],['The Mantrapper|8|7','mantrapper'],['The Serpent|8|8','serpent'],
  ['The Reincarnation|10|12','reincarnation'],['The Reincarnation|10|8','reincarnation'],['The Mummy|10|10','mummy'],['F.E.A.R. Assassin|9|8','fearAssassin'],['Decoy Assassin|7|6','assassinDecoy'],
  ['Creature of Carnage|12|14','creatureOfCarnage'],['The Devastator|14|12','devastator'],['The Ringmaster|8|6','ringmaster'],['The Pickpocket|7|6','pickpocket'],['Fountain Creature|10|11','fountainCreature'],
  ['Scarlet Prankster|9|8','scarletPrankster'],['Sidney Knox|7|6','sidneyKnox'],['Titanium Cyborg|18|20','titaniumCyborgFull'],['Titanium Cyborg|9|10','titaniumCyborgJammed'],
  ['Ilya Karpov|8|8','ilyaKarpov'],['Ice Queen|7|8','iceQueen'],['The Poisoner|8|8','poisoner'],['First Lion|8|9','lion1'],['Second Lion|7|8','lion2'],['Tireless Butler|9|11','tirelessButler'],['Fire Warrior|7|6','fireWarrior1']
]);

const literal = /startFight\('([^']+)',\s*([0-9]+),\s*([0-9]+),\s*'([^']+)',\s*'[^']+'(?:,\s*(true|false)(?:,\s*([0-9]+)(?:,\s*'([^']*)')?)?)?\)/g;
source = source.replace(literal, (match, name, skill, stamina, outcome, mental, limit, limitScreen) => {
  const id = ids.get(`${name}|${skill}|${stamina}`);
  if (!id) return match;
  const overrides = [];
  if (mental === 'true') overrides.push('mental:true');
  if (limit) overrides.push(`limit:${limit}`);
  if (limitScreen) overrides.push(`limitScreen:'${limitScreen}'`);
  if (id === 'reincarnation' && stamina === '8') overrides.push('stamina:8');
  return `startEncounter('${id}','${outcome}'${overrides.length?`,{${overrides.join(',')}}`:''})`;
});

source = source
  .replace("if(DEBUG)window.FEAR_DEBUG={getState:", "if(DEBUG)window.FEAR_DEBUG={encounterRegistry:()=>structuredClone(ENCOUNTERS),victoryEffects:()=>structuredClone(VICTORY_EFFECTS),victoryDestinations:()=>structuredClone(VICTORY_DESTINATIONS),victoryOutcomes:()=>structuredClone(VICTORY_OUTCOMES),getState:")
  .replace("startEncounter('fountainCreature',state.power==='psi'?'fountainPsi':'fountain')", "startEncounter('fountainCreature','fountain')")
  .replace("startFight('Fountain Creature',10,state.power==='psi'?8:11,'fountain','clark-street-opening.png')", "startEncounter('fountainCreature',state.power==='psi'?'fountainPsi':'fountain')")
  .replace("startFight('The Reincarnation',10,12-hits*6,'reincarnationenergy','clark-street-opening.png')", "startEncounter('reincarnation','reincarnationenergy',{stamina:12-hits*6})")
  .replace("startFight(`${['First','Second','Third','Fourth'][fought]} Fire Warrior`,stats[0],stats[1],'firewarriorstrength','fire-warriors-department-store.png')", "startEncounter(['fireWarrior1','fireWarrior2','fireWarrior3','fireWarrior4'][fought],'firewarriorstrength')")
  .replace("startFight(names[fought],stats[0],stats[1],'macabrestrength','clark-street-opening.png')", "startEncounter(['fourArmedBeast','tigerMan','drMacabre'][fought],'macabrestrength')")
  .replace("startFight(`${fought?'Second':'First'} Lion`,stats[0],stats[1],'ringlionstrength','ringmaster.png')", "startEncounter(fought?'lion2':'lion1','ringlionstrength')")
  .replace("startFight(`${['First','Second','Third','Fourth'][ordinal]} Radiation Dog · ${ordinal+1} of 4`,stats[0],stats[1],'dogsstrength','murdock-labs.png')", "startEncounter(['radiationDog1','radiationDog2','radiationDog3','radiationDog4'][ordinal],'dogsstrength',{name:`${['First','Second','Third','Fourth'][ordinal]} Radiation Dog · ${ordinal+1} of 4`})")
  .replaceAll("startFight('Radiation Dog',stats[0],stats[1],'dogsenergy','murdock-labs.png')", "startEncounter(['radiationDog1','radiationDog2','radiationDog3','radiationDog4'][Math.min(3,state.dogsFought-1)],'dogsenergy')")
  .replace("startFight('Radiation Dog',stats[0],stats[1],'dogspsi','murdock-labs.png')", "startEncounter(['radiationDog1','radiationDog2','radiationDog3','radiationDog4'][Math.min(3,state.dogsFought-1)],'dogspsi')")
  .replace("startFight(`${['First','Second','Third','Fourth'][ordinal]} Radiation Dog · ${ordinal+1} of 4`,stats[0],stats[1],'dogstech','murdock-labs.png')", "startEncounter(['radiationDog1','radiationDog2','radiationDog3','radiationDog4'][ordinal],'dogstech',{name:`${['First','Second','Third','Fourth'][ordinal]} Radiation Dog · ${ordinal+1} of 4`})");

fs.writeFileSync(file, source);
