const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
const mode=process.argv[2];
if(mode==='pdf'){await p.goto('file://'+process.argv[3]);await p.waitForTimeout(800);
 await p.pdf({path:process.argv[4],width:'1080px',height:'1920px',printBackground:true,margin:{top:0,bottom:0,left:0,right:0}});}
else{for(const [h,o] of JSON.parse(fs.readFileSync(process.argv[3]))){await p.goto('file://'+h);await p.waitForTimeout(400);await p.screenshot({path:o});console.log(o)}}
await b.close()})();
