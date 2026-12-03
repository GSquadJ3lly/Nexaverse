const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
test('a configured feed without explicit enablement cannot contact an update server',async()=>{
 const context={
  module:{exports:{}},
  require:name=>{
   if(name==='electron')return {app:{isPackaged:true}};
   if(name==='./package.json')return {version:'0.1.98'};
   if(name==='./services-config.cjs')return {updates:{enabled:false,feedUrl:'https://updates.example.org/',publisherName:'Test Publisher'}};
   if(name.startsWith('node:'))return require(name);
   assert.fail('The updater dependency must not load');
  },
  setTimeout:()=>assert.fail('The updater must not schedule a check'),
  setInterval:()=>assert.fail('The updater must not schedule checks'),
 };
 vm.runInNewContext(fs.readFileSync(__dirname+'/updates.cjs','utf8'),context);
 const updater=context.module.exports;
 updater.start();
 assert.equal((await updater.check()).status,'disabled');
 await assert.rejects(updater.download());
 await assert.rejects(updater.install());
});
test('a missing updater dependency cannot prevent launcher startup',()=>{
 const context={module:{exports:{}},require:name=>{if(name==='electron')return {app:{isPackaged:true}};if(name==='./package.json')return {version:'0.1.98'};if(name==='./services-config.cjs')return {updates:{enabled:true,feedUrl:'https://updates.example.org/',publisherName:'Test Publisher'}};if(name.startsWith('node:'))return require(name);throw Error("Cannot find module 'fs-extra'");},setTimeout:()=>{throw Error('failed updater must not schedule a check')},setInterval:()=>{throw Error('failed updater must not schedule checks')}};
 vm.runInNewContext(fs.readFileSync(__dirname+'/updates.cjs','utf8'),context);
 assert.doesNotThrow(()=>context.module.exports.start());
 assert.equal(context.module.exports.status().status,'error');
 assert.match(context.module.exports.status().message,/update service could not start/i);
});
