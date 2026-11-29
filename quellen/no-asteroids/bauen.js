'use strict';
// Baut NoAsteroids-Cheat.asarpatch.json aus nacheat.js (Menü) + den Suchmustern unten.
// Aufruf: node quellen/no-asteroids/bauen.js  → Datei landet daneben. Die lädst du im Admin-Bereich als
// „Spiel-Patch (ASAR)“ hoch. Spielcode ist darin keiner – nur Suchmuster und das eigene Menü.
const fs = require('fs');
const path = require('path');

const VERSION = '1.3.0';
const menue = fs.readFileSync(path.join(__dirname, 'nacheat.js'), 'utf8');
if (menue.includes('</script')) throw new Error('nacheat.js darf kein </script enthalten');

// Namen im (verkleinerten) Spielcode ändern sich mit jedem Spiel-Update – deshalb werden sie per Muster gesucht.
const variablen = {
  skills: 'buySkill\\(e,t\\)\\{let n=([\\w$]+)\\.find\\(',
  toolUps: 'buyToolUp\\(e,t\\)\\{let n=([\\w$]+)\\.find\\(',
  chargeUps: 'buyChargeUp\\(e,t\\)\\{let n=([\\w$]+)\\[e\\]',
  gunUps: 'buyGunUp\\(e,t\\)\\{let n=([\\w$]+)\\[e\\]',
  droneUps: 'buyDroneUp\\(e,t,n\\)\\{let r=this\\.state,i=([\\w$]+)\\[e\\]',
  drones: 'buyDrone\\(e\\)\\{let t=this\\.state;[\\w$]+\\(([\\w$]+)\\[e\\]',
  tools: 'sellTool\\(e\\)\\{let t=([\\w$]+)\\.find\\(',
  mats: 'sellAll\\(\\)\\{this\\.sellCargo\\(\\[\\.\\.\\.([\\w$]+)\\.map\\(',
  modules: 'callStrike\\(e\\)\\{let t=([\\w$]+)\\.strike,',
  cleanCfg: 'lay\\(e,t,n,r,i,a,o\\)\\{if\\(n>\\(i\\?([\\w$]+)\\.wand\\.reach',
  washCfg: 'let t=([\\w$]+)\\.spot\\+\\1\\.spread\\*f',
  matName: '[,;]([\\w$]+)=e=>[\\w$]+\\.get\\(e\\)\\?\\.\\(\\)\\?\\?[\\w$]+\\(`mat\\.',
};
const api = Object.keys(variablen).map((k) => (k === 'matName' ? 'matName:t=>{{matName}}(t)' : `${k}:()=>{{${k}}}`)).join(',');

const spec = {
  format: 1,
  typ: 'asar-patch',
  name: 'No Asteroids – Cheat-Menü',
  version: VERSION,
  asar: 'resources/app.asar',
  exe: 'No Asteroids.exe',
  marker: 'NA-CHEAT',
  dateien: [
    {
      pfad: 'build/web/index.html',
      ersetzungen: [{ name: 'Menü einbauen', suche: '<head>', regex: false, pflicht: true, ersatz: `<head>\n<script>/* NA-CHEAT ${VERSION} */\n${menue}\n</script>` }],
    },
    {
      pfadAus: { datei: 'build/web/index.html', suche: 'src="/?assets/(index-[^"/]+\\.js)"', vorlage: 'build/web/assets/$1' },
      variablen,
      ersetzungen: [
        { name: 'Spielobjekt', regex: true, pflicht: true, suche: '([\\w$]+)=class\\{ctx;phase=`boot`;state;', ersatz: `$1=class{__naHook=(globalThis.__naGame=this,globalThis.__naApi={${api}},0);ctx;phase=\`boot\`;state;` },
        { name: 'Kaufen', regex: true, pflicht: true, suche: 'spend\\(e,t=!0\\)\\{(?=let n=this\\.otherActing;)', ersatz: 'spend(e,t=!0){if(globalThis.__naFree&&globalThis.__naFree(this))return!0;' },
        { name: 'Schiffswaffen', regex: true, pflicht: true, suche: 'shipCarveIn\\(([\\w$]+),([\\w$]+),([\\w$]+),([\\w$]+),([\\w$]+),([\\w$]+),([\\w$]+),([\\w$]+)\\)\\{', ersatz: 'shipCarveIn($1,$2,$3,$4,$5,$6,$7,$8){if(globalThis.__naBlast){let k_=globalThis.__naBlast($1&&$1.id);$5*=k_.r;$6*=k_.p}' },
        { name: 'Drohnenanzahl', regex: true, pflicht: true, suche: 'count:1\\+([\\w$]+)\\(`swarm`\\)', ersatz: 'count:(globalThis.__naDrones?globalThis.__naDrones(e,1+$1(`swarm`)):1+$1(`swarm`))' },
        { name: 'Erzpreise', regex: true, pflicht: true, suche: 'function ([\\w$]+)\\(e,t\\)\\{return Math\\.round\\(([\\w$]+)\\[t\\]\\*([\\w$]+)\\(e,t\\)\\)\\}', ersatz: 'function $1(e,t){return Math.round($2[t]*$3(e,t)*(globalThis.__naMul?globalThis.__naMul(t):1))}' },
      ],
    },
  ],
};
const ziel = path.join(__dirname, 'NoAsteroids-Cheat.asarpatch.json');
fs.writeFileSync(ziel, JSON.stringify(spec, null, 1) + '\n');
console.log(`geschrieben: ${ziel}`);
