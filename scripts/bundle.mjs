import fs from 'node:fs';
const read = p=>fs.readFileSync(p,'utf8');
const assets='const LOGO = '+JSON.stringify(read('worker/logo.svg'))+';\nconst LIFECYCLE = '+JSON.stringify(read('worker/lifecycle.svg'))+';\n';
const qrDir='worker/vendor/qrcode/';
const modules=fs.readdirSync(qrDir).filter(f=>f.endsWith('.js')).sort().map(f=>JSON.stringify('./'+f.slice(0,-3))+':function(module,exports,require){\n'+read(qrDir+f)+'\n}').join(',\n');
const qrBundle='const QRCode=(()=>{const modules={'+modules+'},cache={};function load(name){if(cache[name])return cache[name].exports;const module={exports:{}};cache[name]=module;modules[name](module,module.exports,load);return module.exports;}return load("./index");})();\n'+read('worker/qr.js')+'\n';
const prefix = assets+'const HTML = '+JSON.stringify(read('worker/page.html'))+';\nconst CSS = '+JSON.stringify(read('worker/style.css'))+';\nconst JS = '+JSON.stringify(qrBundle+read('worker/client.js'))+';\n';
// Keep the Worker portable as one self-contained ESM file. Isolate the pure planning module's helpers.
const planning = 'const {PLANNING_JURISDICTIONS,PLANNING_DOMAINS,planningReport} = (()=>{\n' +
  read('worker/planning.js').replace(/^export\s+/gm,'') +
  '\nreturn {PLANNING_JURISDICTIONS,PLANNING_DOMAINS,planningReport};\n})();\n';
fs.writeFileSync('dist/server/index.js',prefix+planning+read('worker/index.js'));
