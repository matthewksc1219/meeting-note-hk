import fs from 'node:fs'; import path from 'node:path';
const root = new URL('..', import.meta.url).pathname;
const bad = /(sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY-----)/;
let hits = 0;
(function walk(d){ for (const e of fs.readdirSync(d,{withFileTypes:true})) {
  if (e.name==='.git'||e.name==='node_modules') continue;
  const p=path.join(d,e.name);
  if (e.isDirectory()) walk(p);
  else if (/\.(html|js|mjs|md|json|yml|txt)$/.test(e.name) && bad.test(fs.readFileSync(p,'utf8'))) { console.log('SECRET?',p); hits++; }
}})(root);
console.log(hits?`secret scan: ${hits} hit(s)`:'secret scan: clean');
process.exit(hits?1:0);
