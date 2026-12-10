const fs=require('fs'),path=require('path'),sharp=require('sharp');
(async()=>{
 const source='C:/Users/Ahlem/Desktop/Documents fac/4SE3/Semestre 2/PI/interfaces';
 const out='public/projects/speedygo';fs.mkdirSync(out,{recursive:true});
 const files=[['HomePage.png','HomePage'],['trip.png','trip'],['parcelAi.png','parcel'],['feedback.png','feedback'],['C:/Users/Ahlem/Downloads/complaint-ai.png','complaints'],['C:/Users/Ahlem/Downloads/carpool-recommendations.png','carpool'],['trackingVehicles.png','tracking'],['C:/Users/Ahlem/Downloads/admin-dashboard.png','admin']];const manifest=[];
 for(const [file,id] of files){const input=path.isAbsolute(file)?file:path.join(source,file),m=await sharp(input).metadata();let shapes='';const masks=[];
 const mask=(x,y,w,h,fill,text='Demonstration location')=>{shapes+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/><text x="${x+8}" y="${y+h*.68}" font-family="Arial,sans-serif" font-size="13" fill="#657180">${text}</text>`;masks.push({x,y,w,h});};
 if(id==='parcel'){mask(322,250,431,40,'#e8efff');mask(775,250,431,40,'#e8efff');mask(322,348,431,42,'#e8efff','Phone not displayed');mask(775,348,431,42,'#e8efff','Phone not displayed');}
 if(id==='trip'){mask(515,803,306,36,'#f7f8fa','Demonstration origin');mask(835,803,280,36,'#f7f8fa','Demonstration destination');mask(515,1020,595,35,'#f7f8fa','Demonstration driver');}
 if(id==='feedback'){mask(491,40,570,58,'#474747','');}
 if(id==='tracking'){for(const y of [918,1008,1095])mask(276,y,1050,40,'#ffffff','Demonstration origin → Demonstration destination');mask(0,635,170,25,'#f4f2f2','');}
 let pipeline=sharp(input);if(shapes)pipeline=pipeline.composite([{input:Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${m.width}" height="${m.height}">${shapes}</svg>`)}]);
 await pipeline.webp({lossless:true,effort:6}).toFile(path.join(out,id+'.webp'));manifest.push({file:id+'.webp',width:m.width,height:m.height,permanentPixelMasks:masks});
 }fs.writeFileSync('artifacts/speedygo/asset-review.json',JSON.stringify(manifest,null,2));console.log(manifest);
})().catch(e=>{console.error(e);process.exit(1)});
