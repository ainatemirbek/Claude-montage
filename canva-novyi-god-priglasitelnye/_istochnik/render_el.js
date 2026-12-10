const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();
for(const [h,o,w,hh] of JSON.parse(fs.readFileSync(process.argv[2]))){const p=await b.newPage({viewport:{width:w,height:hh}});await p.goto('file://'+h);await p.screenshot({path:o,omitBackground:true});await p.close()}
await b.close()})();
