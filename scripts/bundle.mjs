import fs from 'node:fs';
const read = p=>fs.readFileSync(p,'utf8');
const assets='const LOGO = '+JSON.stringify(read('worker/logo.svg'))+';\nconst LIFECYCLE = '+JSON.stringify(read('worker/lifecycle.svg'))+';\n';
const qrDir='worker/vendor/qrcode/';
const modules=fs.readdirSync(qrDir).filter(f=>f.endsWith('.js')).sort().map(f=>JSON.stringify('./'+f.slice(0,-3))+':function(module,exports,require){\n'+read(qrDir+f)+'\n}').join(',\n');
const qrBundle='const QRCode=(()=>{const modules={'+modules+'},cache={};function load(name){if(cache[name])return cache[name].exports;const module={exports:{}};cache[name]=module;modules[name](module,module.exports,load);return module.exports;}return load("./index");})();\n'+read('worker/qr.js')+'\n';
const prefix = assets+'const HTML = '+JSON.stringify(read('worker/page.html'))+';\nconst CSS = '+JSON.stringify(read('worker/style.css'))+';\nconst JS = '+JSON.stringify(qrBundle+read('worker/client.js'))+';\n';
// Keep the Worker portable as one self-contained ESM file. Isolate module helpers.
function standalone(path,names) {
 return 'const {'+names.join(',')+'} = (()=>{\n'+read(path).replace(/^export\s+/gm,'')+
   '\nreturn {'+names.join(',')+'};\n})();\n';
}
const planning=standalone('worker/planning.js',['PLANNING_JURISDICTIONS','PLANNING_DOMAINS','planningReport']);
const planningTools=standalone('worker/planning-tools.js',['simulateEducation','intelligenceBrief']);
const country=standalone('worker/country-config.js',['countryConfiguration','countryList','countryInstitutionPermitted','countryJurisdictionContains']);
const configPreview=standalone('worker/config-preview.js',['configurationPreview']);
const lifeTasks=standalone('worker/life-tasks.js',['deriveLifeTasks']);
const quality=standalone('worker/trust-quality.js',['trustQualityReport']);
fs.writeFileSync('dist/server/index.js',prefix+planning+planningTools+country+configPreview+lifeTasks+quality+read('worker/index.js'));
