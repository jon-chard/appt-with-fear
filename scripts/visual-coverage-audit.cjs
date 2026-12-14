#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const gamePath = path.join(root, 'app/assets/js/game.js');
const imageDir = path.join(root, 'app/assets/images');

class ClassList { add() {} remove() {} toggle() {} contains() { return false; } }
class Element {
  constructor() { this.classList = new ClassList(); this.style = {}; this.html = ''; }
  set innerHTML(value) { this.html = value; }
  get innerHTML() { return this.html; }
  querySelector() { return new Element(); }
  querySelectorAll() { return []; }
  setAttribute() {}
  focus() {}
  get offsetWidth() { return 100; }
}

function loadAuditData(source) {
  const elements = {};
  const document = {
    querySelector(selector) { return elements[selector] ??= new Element(); },
    querySelectorAll() { return []; },
    addEventListener() {}
  };
  const context = {
    console: { log() {} }, document, location: { search: '?debug=1' }, URLSearchParams,
    localStorage: { getItem() { return null; }, setItem() {} },
    setTimeout(handler) { handler(); return 1; }, structuredClone, Math, window: {}
  };
  vm.createContext(context);
  const instrumented = source.replace(
    /render\(\);\n\}\)\(\);\s*$/,
    'window.__VISUAL_AUDIT_SCENES=SCENES;window.__VISUAL_AUDIT_COMBAT_ART=COMBAT_ART;window.__VISUAL_AUDIT_ENCOUNTERS=ENCOUNTERS;render();\n})();'
  );
  vm.runInContext(instrumented, context);
  if (!context.window.__VISUAL_AUDIT_SCENES) throw new Error('Could not inspect SCENES');
  return { scenes: context.window.__VISUAL_AUDIT_SCENES, combatArt: context.window.__VISUAL_AUDIT_COMBAT_ART, encounters: context.window.__VISUAL_AUDIT_ENCOUNTERS };
}

function loadFightArt(source, encounters) {
  const fights = new Map();
  const pattern = /if\(id==='([^']+)'\)\{[^}]*?startEncounter\('([^']+)'/g;
  let match;
  while ((match = pattern.exec(source))) {
    const encounter = encounters[match[2]];
    if (!encounter) continue;
    // Later action wrappers intercept earlier ones, so the last definition is effective.
    fights.set(match[1], { action: match[1], opponent: encounter.name, art: encounter.art });
  }
  return [...fights.values()];
}

const source = fs.readFileSync(gamePath, 'utf8');
const { scenes, combatArt, encounters } = loadAuditData(source);
const fights = loadFightArt(source, encounters);
for (const fight of fights) fight.art = combatArt[fight.opponent] || fight.art;
const assets = new Set(fs.readdirSync(imageDir).filter(file => file.endsWith('.png')));
const artUsage = new Map();
for (const [id, scene] of Object.entries(scenes)) {
  const list = artUsage.get(scene.art) || [];
  list.push({ id, chapter: scene.chapter, title: scene.title });
  artUsage.set(scene.art, list);
}

const groups = [
  {
    priority: 1, name: 'Grand Theatre and the Serpent', desired: 'A non-spoiler theatre exterior/backstage establishing image',
    scene: s => /theatre|backstage|dressing room/i.test(`${s.chapter} ${s.title}`) && s.art === 'wisneyland-midway.png',
    fight: () => false,
    note: 'The confrontation now has dedicated Serpent art, but the approach and search still show Wisneyland.'
  },
  {
    priority: 1, name: 'Devastator at Titan Central Library', desired: 'Library interior wrecked by the stone Devastator',
    scene: s => /library|devastator/i.test(`${s.chapter} ${s.title}`) && s.art === 'clark-street-opening.png',
    fight: f => /devastator/i.test(`${f.action} ${f.opponent}`),
    note: 'Every power reaches this set-piece, yet its principal scenes and fights use the morning street.'
  },
  {
    priority: 1, name: 'The Reincarnation at Cockney Cemetery', desired: 'Moonlit cemetery and risen skeletal villain',
    scene: s => /cemetery|reincarnation|grave opens|grave rises/i.test(`${s.chapter} ${s.title}`) && s.art === 'clark-street-opening.png',
    fight: f => /reincarnation/i.test(`${f.action} ${f.opponent}`),
    note: 'A visually distinctive four-power encounter currently uses Clark Street.'
  },
  {
    priority: 1, name: 'Presidential assassination sequence', desired: 'Crowded cavalcade plus Regent Hotel rooftop confrontation',
    scene: s => /president|cavalcade|regent hotel|7th avenue|seventh avenue/i.test(`${s.chapter} ${s.title}`) && ['clark-street-opening.png', 'radd-square.png'].includes(s.art),
    fight: f => /assassin|decoy/i.test(`${f.action} ${f.opponent}`),
    note: 'The street and rooftop sequence is currently represented by Clark Street or Radd Square.'
  },
  {
    priority: 1, name: 'Egyptian museum and the Mummy', desired: 'Museum vaults with Mustapha Kareem transforming into the Mummy',
    scene: s => /egypt|museum|mummy|sarcophagus|mustapha/i.test(`${s.chapter} ${s.title}`) && !/crimewatch/i.test(s.chapter) && s.art === 'clark-street-opening.png',
    fight: f => /mummy/i.test(`${f.action} ${f.opponent}`),
    note: 'The museum branch has many scenes but no matching illustration.'
  },
  {
    priority: 2, name: 'Titan Stadium and the Creature of Carnage', desired: 'Collapsing football stand and creature beneath the girders',
    scene: s => /creature of carnage|ilya karpov|beneath titan stadium/i.test(`${s.chapter} ${s.title}`) && ['clark-street-opening.png', 'radd-square.png'].includes(s.art),
    fight: f => /carnage|karpov/i.test(`${f.action} ${f.opponent}`),
    note: 'The Radd Square fountain image is a closer action substitute, but it is still the wrong location.'
  },
  {
    priority: 2, name: 'Tireless Butler exhibition', desired: 'Futuristic home-appliance exhibition with rampaging Android',
    scene: s => /exhibition|tireless butler|whirl.s court|android/i.test(`${s.chapter} ${s.title}`) && ['clark-street-opening.png', 'murdock-labs.png'].includes(s.art),
    fight: f => /android|tireless butler/i.test(`${f.action} ${f.opponent}`),
    note: 'Several powers show either Clark Street or a nuclear laboratory during the exhibition.'
  },
  {
    priority: 2, name: 'Mantrapper warehouse', desired: 'Trap-filled industrial warehouse and Mantrapper confrontation',
    scene: s => /mantrapper|warehouse/i.test(`${s.chapter} ${s.title}`) && s.art === 'psi-bakery.png',
    fight: f => /mantrapper/i.test(`${f.action} ${f.opponent}`),
    note: 'The bakery is narratively adjacent, but the warehouse fight needs its own visual.'
  },
  {
    priority: 2, name: 'Schuter Mall and Dr Macabre', desired: 'Department-store drugstore with Macabre and his creatures',
    scene: s => /macabre|four-armed|tiger man|three monsters|altered henchmen/i.test(`${s.chapter} ${s.title} ${s.text}`) && s.art === 'clark-street-opening.png',
    fight: f => /macabre/i.test(`${f.action} ${f.opponent}`),
    note: 'This recurring branch has no mall or monster artwork.'
  },
  {
    priority: 3, name: 'Dr Crayfish and the Smoke', desired: 'Rainy suburban study with a human-shaped cloud escaping',
    scene: s => /crayfish|smoke|brown cloud|brown wisp/i.test(`${s.chapter} ${s.title}`) && s.art === 'clark-street-opening.png',
    fight: f => /smoke/i.test(`${f.action} ${f.opponent}`),
    note: 'A long investigative sequence repeatedly falls back to Clark Street.'
  },
  {
    priority: 3, name: 'Macro Brain at Titan Army Base', desired: 'Helicopter assault over the army base and command-office showdown',
    scene: s => /macro brain|army base|colonel saunders/i.test(`${s.chapter} ${s.title}`) && s.art === 'clark-street-opening.png',
    fight: f => /macro/i.test(`${f.action} ${f.opponent}`),
    note: 'The army-base set-piece is currently visually generic.'
  }
];

const findings = groups.map(group => {
  const sceneMatches = Object.entries(scenes)
    .filter(([, scene]) => group.scene(scene))
    .map(([id, scene]) => ({ id, chapter: scene.chapter, title: scene.title, art: scene.art }));
  const fightMatches = fights.filter(group.fight).filter(fight => !combatArt[fight.opponent] || fight.art !== combatArt[fight.opponent]);
  return { ...group, sceneMatches, fightMatches, affected: sceneMatches.length + fightMatches.length };
}).filter(group => group.affected);

const missing = [];
for (const [id, scene] of Object.entries(scenes)) if (!assets.has(scene.art)) missing.push(`scene:${id}:${scene.art}`);
for (const fight of fights) if (!assets.has(fight.art)) missing.push(`fight:${fight.action}:${fight.art}`);

const dedicatedContracts = {
  'fight-bronski': 'chainsaw-bronski.png',
  'fight-strength-bronski': 'chainsaw-bronski.png',
  'fight-strength-serpent': 'serpent-theatre.png',
  'fight-tech-serpent': 'serpent-theatre.png',
  'fight-psi-serpent': 'serpent-theatre.png',
  'fight-energy-serpent': 'serpent-theatre.png',
  'fight-strength-devastator': 'devastator-library.png',
  'fight-psi-devastator': 'devastator-library.png',
  'fight-strength-reincarnation': 'reincarnation-cemetery.png',
  'fight-psi-reincarnation': 'reincarnation-cemetery.png',
  'fight-energy-reincarnation': 'reincarnation-cemetery.png',
  'fight-strength-assassin': 'regent-rooftop.png',
  'fight-tech-assassin': 'regent-rooftop.png',
  'fight-psi-assassin': 'regent-rooftop.png',
  'fight-energy-assassin': 'regent-rooftop.png',
  'fight-strength-decoy': 'president-cavalcade.png',
  'fight-tech-decoy': 'president-cavalcade.png',
  'fight-psi-decoy': 'president-cavalcade.png',
  'fight-energy-decoy': 'president-cavalcade.png',
  'fight-strength-mummy': 'mummy-vault.png',
  'fight-strength-carnage': 'stadium-carnage.png',
  'fight-karpov': 'stadium-carnage.png',
  'fight-psi-android': 'tireless-butler.png',
  'fight-mantrapper': 'mantrapper-warehouse.png',
  'fight-strength-mantrapper': 'mantrapper-warehouse.png',
  'fight-tech-mantrapper': 'mantrapper-warehouse.png'
};
const fightMap = Object.fromEntries(fights.map(fight => [fight.action, fight.art]));
const contractErrors = Object.entries(dedicatedContracts)
  .filter(([action, art]) => fightMap[action] !== art)
  .map(([action, art]) => `${action} should use ${art}, found ${fightMap[action] || 'no mapping'}`);

const sceneContracts = [
  ['grand-theatre.png', (id, s) => /theatre|backstage|dressing room/i.test(`${s.chapter} ${s.title}`) && !/serpent|room-three(?:-fight)?$/i.test(id)],
  ['devastator-library.png', (id, s) => /library|devastator/i.test(`${s.chapter} ${s.title}`)],
  ['reincarnation-cemetery.png', (id, s) => /cemetery|reincarnation|grave opens|grave rises/i.test(`${s.chapter} ${s.title}`)],
  ['regent-rooftop.png', (id, s) => /regent hotel|rooftop|roof|assassin/i.test(`${s.chapter} ${s.title}`) && /president|assassin|regent|shot|rifle/i.test(`${s.chapter} ${s.title} ${s.text}`)],
  ['president-cavalcade.png', (id, s) => /president|cavalcade|7th avenue|seventh avenue/i.test(`${s.chapter} ${s.title}`) && !/regent hotel|rooftop|roof|assassin/i.test(`${s.chapter} ${s.title}`)],
  ['mummy-vault.png', (id, s) => /mummy|mustapha|museum vault/i.test(`${s.chapter} ${s.title}`)],
  ['natural-history-museum.png', (id, s) => /natural history museum|dinosaurs|mammals|stuffed animals/i.test(`${s.chapter} ${s.title}`)],
  ['egyptian-museum.png', (id, s) => /egypt|sarcophagus|figurehead|abdul aziz|museum security screens|museum gallery/i.test(`${s.chapter} ${s.title}`) && !/mummy|mustapha|museum vault/i.test(`${s.chapter} ${s.title}`)],
  ['stadium-carnage.png', (id, s) => /creature of carnage|ilya karpov|beneath titan stadium/i.test(`${s.chapter} ${s.title}`)],
  ['tireless-butler.png', (id, s) => /exhibition|tireless butler|whirl.s court|android/i.test(`${s.chapter} ${s.title}`)],
  ['mantrapper-warehouse.png', (id, s) => /warehouse|industrial district|mantrapper.?s workshop/i.test(`${s.chapter} ${s.title}`)],
  ['tiger-cat-evidence.png', id => ['psi-tiger-police', 'tiger-tech-win', 'strength-tiger-win'].includes(id)],
  ['scarlet-prankster-fight.png', id => id === 'shared-scarlet-fight'],
  ['peter-laboratories-dogs.png', (id, s) => /Peter Laboratories/i.test(s.chapter || '')],
  ['schuter-mall-macabre.png', (id, s) => /macabre|four-armed|tiger man|three monsters|altered henchmen/i.test(`${s.chapter} ${s.title} ${s.text}`)],
  ['smoke-crayfish.png', (id, s) => /crayfish|the smoke|brown cloud|brown wisp/i.test(`${s.chapter} ${s.title}`)],
  ['macro-brain-army.png', (id, s) => /macro brain|army base|colonel saunders/i.test(`${s.chapter} ${s.title}`)]
];
for (const [expected, matches] of sceneContracts) {
  for (const [id, scene] of Object.entries(scenes)) {
    if (matches(id, scene) && scene.art !== expected) contractErrors.push(`${id} should use ${expected}, found ${scene.art}`);
  }
}

const phaseContracts = {
  'schuter-drugstore-search.png': ['psi-poisoner-drugstore', 'strength-poisoner-drugstore', 'tech-poisoner-drugstore', 'energy-poisoner-drugstore'],
  'schuter-mall-establishing.png': ['strength-mall', 'tech-mall', 'energy-mall', 'psi-mall'],
  'titan-city-evening-crossroads.png': ['psi-after-pool', 'strength-pool-fail', 'tech-after-pool', 'energy-after-pool'],
  'titan-stadium-game.png': ['strength-football', 'tech-football', 'energy-football', 'psi-football-entry'],
  'titan-stadium-collapse.png': ['football-collapse'],
  'stadium-carnage.png': ['football-creature']
};
for (const [expected, ids] of Object.entries(phaseContracts)) {
  for (const id of ids) {
    const actual = scenes[id]?.art;
    if (actual !== expected) contractErrors.push(`${id} should use ${expected}, found ${actual || 'no scene'}`);
  }
}
for (const id of [...phaseContracts['titan-city-evening-crossroads.png'], ...phaseContracts['titan-stadium-game.png'], ...phaseContracts['titan-stadium-collapse.png']]) {
  if (scenes[id]?.art === 'stadium-carnage.png') contractErrors.push(`${id} reveals the Creature of Carnage before its narrative beat`);
}
for (const id of [...phaseContracts['schuter-drugstore-search.png'], ...phaseContracts['schuter-mall-establishing.png']]) {
  if (scenes[id]?.art === 'schuter-mall-macabre.png') contractErrors.push(`${id} reveals Dr Macabre before his narrative beat`);
}

const sortedUsage = [...artUsage.entries()]
  .map(([art, uses]) => ({ art, scenes: uses.length }))
  .sort((a, b) => b.scenes - a.scenes);

const summary = {
  sceneDefinitions: Object.keys(scenes).length,
  combatMappings: fights.length,
  imageAssets: assets.size,
  referencedImages: artUsage.size,
  genericClarkStreetScenes: artUsage.get('clark-street-opening.png')?.length || 0,
  prioritizedFindings: findings.reduce((sum, group) => sum + group.affected, 0),
  missingAssets: missing.length,
  contractErrors: contractErrors.length
};

if (process.argv.includes('--json')) {
  console.log(JSON.stringify({ summary, findings, usage: sortedUsage, missing, contractErrors }, null, 2));
} else {
  console.log(`Visual audit: ${summary.sceneDefinitions} scenes, ${summary.combatMappings} combat mappings, ${summary.imageAssets} image assets.`);
  console.log(`Generic Clark Street reuse: ${summary.genericClarkStreetScenes} scenes.`);
  for (const group of findings) console.log(`P${group.priority} ${group.name}: ${group.affected} affected mappings`);
  console.log(`Missing assets: ${missing.length}; dedicated-art contract errors: ${contractErrors.length}.`);
}

if (process.argv.includes('--gate') && (missing.length || contractErrors.length || summary.prioritizedFindings)) {
  if (summary.prioritizedFindings) console.error(`ERROR: ${summary.prioritizedFindings} audited visual mismatches remain`);
  for (const error of [...missing, ...contractErrors]) console.error(`ERROR: ${error}`);
  process.exit(1);
}

