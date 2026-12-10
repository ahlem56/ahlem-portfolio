// Deterministic privacy masks, not generated/reconstructed interface images.
const fs=require('fs'),path=require('path'),sharp=require('sharp');
(async()=>{
 const parent='C:/Users/Ahlem/Desktop/Documents fac';
 const stage=fs.readdirSync(parent).find(name=>name.startsWith('Stage 4'));
 const source=path.join(parent,stage,'InterfacesSmartCruit'),out=path.join(process.cwd(),'public/projects/smartcruit');
 fs.mkdirSync(out,{recursive:true});
 const files=[['login.png','login'],['joboffers.png','jobs'],['AI.png','matching'],['candidatures.png','candidates'],['dashboardEmployer.png','employer'],['chat.png','chat'],['dashboardAdmin.png','admin']];
 const manifest=[];
 for(const [name,id]of files){
  const input=path.join(source,name),meta=await sharp(input).metadata();let shapes='';const redactions=[];
  const rect=(x,y,w,h,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
  const text=(x,y,value,size=12)=>`<text x="${x}" y="${y}" font-family="Arial,sans-serif" font-size="${size}" fill="#526071">${value}</text>`;
  if(id==='login'){
   shapes=rect(868,180,280,29,'#e8efff')+text(872,200,'demo.candidate@example.com',13);
   redactions.push('Personal email replaced with a reserved example.com demonstration address.');
  }
  if(id==='candidates'){
   shapes=rect(300,529,238,433,'#ffffff')+rect(540,529,114,433,'#ffffff');
   for(const y of [606,763,918])shapes+=text(312,y,'candidate@example.com',12)+text(548,y,'Not displayed',11);
   for(const y of [676,827])shapes+=`<path d="M300 ${y}H654" stroke="#edf2fb"/>`;
   redactions.push('All visible candidate email and telephone cells replaced; original pixels removed.');
  }
  if(id==='matching'){
   shapes=rect(0,1051,190,23,'#b0b0b0');
   redactions.push('Local development URL removed from the capture status area.');
  }
  let pipeline=sharp(input);
  if(shapes)pipeline=pipeline.composite([{input:Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${meta.width}" height="${meta.height}">${shapes}</svg>`)}]);
  await pipeline.webp({lossless:true,effort:6}).toFile(path.join(out,id+'.webp'));
  manifest.push({file:id+'.webp',original:name,width:meta.width,height:meta.height,redactions});
 }
 fs.mkdirSync('artifacts/smartcruit',{recursive:true});fs.writeFileSync('artifacts/smartcruit/asset-review.json',JSON.stringify(manifest,null,2));
 console.log('Prepared seven reviewed screenshots; personal contacts removed.');
})().catch(e=>{console.error(e);process.exit(1)});
