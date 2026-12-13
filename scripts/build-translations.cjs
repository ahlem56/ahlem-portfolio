const fs=require('fs'),ts=require('typescript');
const source=JSON.parse(fs.readFileSync('contents/fr-translations.json','utf8'));
const deferred=new Set();
for(const file of ['pwc','smartcruit','speedygo']){const moduleObject={exports:{}};new Function('module','exports',ts.transpile(fs.readFileSync('contents/projects/'+file+'.ts','utf8'),{module:ts.ModuleKind.CommonJS}))(moduleObject,moduleObject.exports);const project=Object.values(moduleObject.exports)[0];function visit(value){if(typeof value==='string'&&value.length>90&&value!==project.description)deferred.add(value);else if(Array.isArray(value))value.forEach(visit);else if(value&&typeof value==='object')Object.values(value).forEach(visit);}visit(project.caseStudy);}
const page={},projects={};for(const [key,value] of Object.entries(source))(deferred.has(key)?projects:page)[key]=value;
fs.writeFileSync('contents/fr-interface-translations.json',JSON.stringify(page,null,2)+'\n');fs.writeFileSync('contents/fr-project-translations.json',JSON.stringify(projects,null,2)+'\n');
console.log('French catalog:',Object.keys(page).length,'interface entries;',Object.keys(projects).length,'case-study entries loaded on demand.');
