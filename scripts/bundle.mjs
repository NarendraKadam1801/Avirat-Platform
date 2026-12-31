import fs from 'node:fs';
const read = p=>fs.readFileSync(p,'utf8');
const prefix = 'const HTML = '+JSON.stringify(read('worker/page.html'))+';\nconst CSS = '+JSON.stringify(read('worker/style.css'))+';\nconst JS = '+JSON.stringify(read('worker/client.js'))+';\n';
fs.writeFileSync('dist/server/index.js',prefix+read('worker/index.js'));
