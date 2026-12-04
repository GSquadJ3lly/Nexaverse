const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
test('a configured feed without explicit enablement only supports a manual GitHub check',async()=>{
 let checks=0;
 const context={
  module:{exports:{}},
  require:name=>{
   if(name==='electron')return {app:{isPackaged:true}};
   if(name==='./package.json')return {version:'0.1.98'};
   if(name==='./services-config.cjs')return {updates:{enabled:false,feedUrl:'https://updates.example.org/',publisherName:'Test Publisher'}};
   if(name==='./github-release-check.cjs')return {checkGitHub:async()=>{checks++;return {status:'manual',releaseTag:'v0.1.99'}}};
   if(name.startsWith('node:'))return require(name);
   assert.fail('The updater dependency must not load');
  },
  setTimeout:()=>assert.fail('The updater must not schedule a check'),
  setInterval:()=>assert.fail('The updater must not schedule checks'),
 };
 vm.runInNewContext(fs.readFileSync(__dirname+'/updates.cjs','utf8'),context);
 const updater=context.module.exports;
 updater.start();
 assert.equal(checks,0);
 assert.equal((await updater.check()).releaseTag,'v0.1.99');
 assert.equal(checks,1);
 await assert.rejects(updater.download());
 await assert.rejects(updater.install());
});
test('a missing updater dependency cannot prevent launcher startup',()=>{
 const context={module:{exports:{}},require:name=>{if(name==='electron')return {app:{isPackaged:true}};if(name==='./package.json')return {version:'0.1.98'};if(name==='./services-config.cjs')return {updates:{enabled:true,feedUrl:'https://updates.example.org/',publisherName:'Test Publisher'}};if(name==='./github-release-check.cjs')return {};if(name.startsWith('node:'))return require(name);throw Error("Cannot find module 'fs-extra'");},setTimeout:()=>{throw Error('failed updater must not schedule a check')},setInterval:()=>{throw Error('failed updater must not schedule checks')}};
 vm.runInNewContext(fs.readFileSync(__dirname+'/updates.cjs','utf8'),context);
 assert.doesNotThrow(()=>context.module.exports.start());
 assert.equal(context.module.exports.status().status,'error');
 assert.match(context.module.exports.status().message,/update service could not start/i);
});

test('a signed release downloads automatically but waits for a safe restart before installing',async()=>{
 const native=new (require('node:events').EventEmitter)();
 let downloads=0,installs=0,ready=false,settings;
 Object.assign(native,{
  verifyUpdateCodeSignature(){},
  setFeedURL(value){assert.equal(value.url,'https://updates.example.org/')},
  async checkForUpdates(){this.emit('update-available',{version:'0.1.99'})},
  async downloadUpdate(){downloads++;this.emit('update-downloaded')},
  quitAndInstall(){installs++},
 });
 const context={
  module:{exports:{}},
  require:name=>{
   if(name==='electron')return {app:{isPackaged:true,getPath:()=>'/local'}};
   if(name==='./package.json')return {version:'0.1.98'};
   if(name==='./services-config.cjs')return {updates:{enabled:true,feedUrl:'https://updates.example.org/',publisherName:'Test Publisher'}};
   if(name==='./github-release-check.cjs')return {};
   if(name==='electron-updater')return {autoUpdater:native};
   if(name==='node:fs')return {writeFileSync:(_,value)=>{settings=JSON.parse(value)}};
   return require(name);
  },
  setTimeout:()=>({unref(){}}),
  setInterval:()=>({unref(){}}),
 };
 vm.runInNewContext(fs.readFileSync(__dirname+'/updates.cjs','utf8'),context);
 const updater=context.module.exports;
 updater.start({canInstall:()=>ready});
 await updater.check();
 assert.deepEqual(settings.publisherName,['Test Publisher']);
 assert.equal(downloads,1);
 assert.equal(installs,0);
 await assert.rejects(updater.install(),/Waiting for/);
 ready=true;
 await updater.install();
 assert.equal(installs,1);
});
