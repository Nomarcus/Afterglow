import assert from 'node:assert/strict';
import { readFileSync as read, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { Script, runInNewContext } from 'node:vm';

const text = path => read(path, 'utf8');
const game = text('www/index.html');
const app = 'ios/App/App';
const project = text('ios/App/App.xcodeproj/project.pbxproj');
const config = JSON.parse(text('capacitor.config.json'));

test('iPhone and iPad package, privacy manifest, local resources and app icon', () => {
  assert.equal(config.appId, 'se.mpai.afterglow');
  assert.equal(JSON.parse(text(app + '/capacitor.config.json')).appId, config.appId);
  for (const setting of ['PRODUCT_BUNDLE_IDENTIFIER = '+config.appId+';', 'TARGETED_DEVICE_FAMILY = "1,2";']) {
    assert.equal(project.split(setting).length-1, 2, setting);
  }
  assert.match(project, /PrivacyInfo\.xcprivacy in Resources \*\//);
  assert.match(text(app + '/PrivacyInfo.xcprivacy'), /NSPrivacyTracking<\/key>\s*<false\/>/);
  const icon = read(app + '/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png');
  assert.deepEqual(icon, read('store/app-icon-1024.png'));
  assert.deepEqual([icon.readUInt32BE(16), icon.readUInt32BE(20), icon[25]], [1024,1024,2]);
  assert.match(game, /safe-area-inset-top/);
  assert.match(game, /safe-area-inset-bottom/);
  assert.match(game, /id="openPrivacy"/);
  assert.match(game, /id="privacy-title"/);
  assert.doesNotMatch(game, /\b(?:fetch|XMLHttpRequest|sendBeacon|WebSocket)\s*\(|https?:\/\//);
  const assets = ['index.html','NOTICES.txt', ...Array.from(game.matchAll(/(?:<script src="|url\()([^")]+)/g), match => match[1])];
  for (const asset of assets) {
    assert.deepEqual(read(app + '/public/' + asset), read('www/' + asset), asset);
    if (asset.endsWith('.js')) new Script(text('www/'+asset), {filename:asset});
  }
  const scripts = [...game.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(scripts.length);
  for (const [,script] of scripts) new Script(script);
});

test('iPhone and iPad screenshot sets are RGB PNGs at the specified dimensions', () => {
  for (const [family,w,h,kind=''] of [['6.3',1206,2622],['6.9',1320,2868],['13',2064,2752,'-ipad']]) {
    const dir = 'store/screenshots/'+family+'-inch'+kind+'-'+w+'x'+h;
    const files = readdirSync(dir).filter(name=>name.endsWith('.png'));
    assert.equal(files.length,6);
    for (const file of files) {
      const png=read(dir+'/'+file);
      assert.equal(png.readUInt32BE(0),0x89504e47);
      assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20),png[25]],[w,h,2],file);
    }
  }
});

test('tutorial, 35 playable level scripts, song mapping and Nightmare gate', () => {
  // Exercise the shipped level generator without requiring WebGL or Web Audio.
  const source = game.slice(game.indexOf('const GDEF='), game.indexOf('let GPROG='));
  const rng = game.match(/^function rng\(seed\).*$/m)[0];
  const {levels,locked,clear} = runInNewContext(
    rng+'\n'+source+'\nconst GPROG={}; ({levels:GLEVELS,locked:nmLocked,clear:()=>{GPROG.Afterglow={done:1}}})',
    {}, {timeout:3000});
  assert.equal(levels.length,36);
  assert.equal(levels[0].name, 'Tutorial');
  assert.equal(levels[30].name, 'Afterglow');
  const songs = new Set([...game.slice(game.indexOf('const SONGS='), game.indexOf('{const SW=')).matchAll(/{name:'([^']+)'/g)].map(m=>m[1]));
  for (const [i,level] of levels.entries()) {
    assert.ok(songs.has(level.base),level.base);
    assert.ok(level.bpm>0 && level.script.length>0);
    for (const [kind,bars] of level.script) assert.ok(kind && Number.isInteger(bars) && bars>0,level.name);
    assert.equal(locked(i),i>30,level.name);
  }
  clear();
  for (let i=31; i<=35; i++) assert.equal(locked(i),false);
});

test('handedness matches the game input and tutorial instructions', () => {
  const role = game.match(/^function gRole\(e\).*$/m)[0];
  const cards = game.slice(game.indexOf('const GCARD='), game.indexOf('function gCard('));
  const card = game.slice(game.indexOf('function gCard('), game.indexOf('const P4='));
  for (const lefty of [true,false]) {
    const message = {style:{}};
    const noop = () => {};
    const box = {querySelector:()=>message,classList:{add:noop,remove:noop}};
    const context = {SET:{lefty},innerWidth:390,document:{body:box},$:()=>box,E:{bar:2},setTimeout:noop,clearTimeout:noop};
    const controls = runInNewContext(role+'\n'+cards+card+'\n({gCard,gRole})',context,{timeout:1000});
    assert.equal(controls.gRole({pointerType:'touch',clientX:lefty?40:350}),'main');
    assert.equal(controls.gRole({pointerType:'touch',clientX:lefty?350:40}),'aux');
    controls.gCard('steer');
    assert.ok(message.textContent.includes(lefty?'LEFT thumb':'RIGHT thumb'));
    controls.gCard('dash');
    assert.ok(message.textContent.includes(lefty?'RIGHT thumb':'LEFT thumb'));
    controls.gCard('split');
    assert.ok(message.textContent.includes((lefty?'RIGHT':'LEFT')+' thumb steers the left ball'));
  }
});

test('three stars per adventure level and 15 hand-built challenges', () => {
  const source = game.slice(game.indexOf('const GDEF='), game.indexOf('let GPROG='));
  const rng = game.match(/^function rng\(seed\).*$/m)[0];
  const {levels,challenges,diffs,worlds,bosses} = runInNewContext(
    rng+'\n'+source+'\n({levels:GLEVELS,challenges:CLEVELS,diffs:CDIFF,worlds:CWORLDS,bosses:GBOSS})', {}, {timeout:3000});
  const songs = new Set([...game.slice(game.indexOf('const SONGS='), game.indexOf('{const SW=')).matchAll(/{name:'([^']+)'/g)].map(m=>m[1]));
  for (const level of levels.slice(1)) {
    const holders = level.script.filter(([kind,bars]) => (kind==='fork'||kind==='launch'||kind==='cannon') && bars>=2).length;
    assert.ok(holders>=3, level.name+' has '+holders+' star sections');
    assert.ok(level.script.some(([kind]) => ['crack','color','maze','doors'].includes(kind)), level.name+' has no path choice');
    assert.ok(level.script.filter(q=>q[4]).length>=4, level.name+' has too few events');
    assert.ok(level.idea, level.name+' has no idea');
  }
  assert.deepEqual([...bosses].map(i=>levels[i].boss), [1,1,1,1]);
  assert.equal(challenges.length, 15);
  for (const world of worlds) assert.equal(challenges.filter(c=>c.w===world).length, 3, world);
  for (const c of challenges) {
    assert.ok(songs.has(c.base), c.base);
    assert.ok(diffs[c.label], c.label);
    assert.ok(c.bpm>0 && c.script.length>0);
    for (const [kind,bars] of c.script) assert.ok(kind && Number.isInteger(bars) && bars>0, c.name);
    assert.ok(c.script.filter(([kind]) => kind==='fork'||kind==='launch').length>=3, c.name+' coins');
  }
});
