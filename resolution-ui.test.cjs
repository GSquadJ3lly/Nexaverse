const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {parseHTML}=require('linkedom');
const dir=__dirname;
test('GTA VI IPC validates, persists, and blocks settings changes during launch or play',async()=>{
 const handlers={},games=[{id:'gta-vi'}],sessions=new Set(),launchingGames=new Set();let writes=0,notices=0,race=false;
 const context={require,gta6F1Settings:{read:async()=>({fields:[],values:{}})},GTA6Graphics:require('./gta6-graphics-options.js'),handleIpc:(name,fn)=>handlers[name]=fn,gta6:{updateMenu:async()=>{}},gta6Module:require(dir+'/gta6-runtime.cjs'),sessions,launchingGames,edit:async fn=>{if(race)sessions.add('gta-vi');await fn(games);writes++},win:{webContents:{send:()=>notices++}}};
 vm.runInNewContext(fs.readFileSync(dir+'/main.cjs','utf8').split('\n').find(line=>line.includes("handleIpc('gta6-render-resolution'")),context);
 const save=handlers['gta6-render-resolution'];assert.equal(await save(null,'1080p'),'1080p');assert.equal(games[0].gtaRenderResolution,'1080p');assert.equal(writes,1);assert.equal(notices,1);
 for(const value of ['4k','__proto__','',null,{},720,['720p']])await assert.rejects(save(null,value),/Select a supported rendering resolution/);
 sessions.add('gta-vi');await assert.rejects(save(null,'720p'),/Close GTA VI/);sessions.clear();
 launchingGames.add('gta-vi');await assert.rejects(save(null,'720p'),/Close GTA VI/);launchingGames.clear();
 race=true;await assert.rejects(save(null,'720p'),/Close GTA VI/);assert.equal(writes,1);assert.equal(games[0].gtaRenderResolution,'1080p');
});
test('F1 picture selector saves changes, rolls back errors, and disables while running',async()=>{
 const {document}=parseHTML('<html><body><div id="root"></div></body></html>');const root=document.querySelector('#root');
 const field=require('./gta6-f1-options.js').fields.find(item=>item.key==='VICTORY_MENU_RES');
 let saved;
 const block=(tag,cls='',text='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=text;if(tag==='select')Object.defineProperty(el,'value',{value:'',writable:true});return el};
 const settings={read:async()=>({fields:[field],values:{[field.key]:'1440'}}),set:async (key,value)=>{saved=[key,value]}};
 const context={gta6F1Settings:settings,document,block,paragraph:(p,t)=>p.append(block('p','',t)),action:(p,t,f)=>{const e=block('button','pill',t);e.onclick=f;p.append(e);return e},api:{},toast:()=>{}};
 const source=fs.readFileSync(dir+'/app.js','utf8');vm.createContext(context);vm.runInContext(source.slice(source.indexOf('function renderGta6Options(root,game)'),source.indexOf('const renderBeforeGta6=')),context);
 const find=()=>root.querySelector('[aria-label="GTA VI Series X picture"]');
 context.renderGta6Options(root,{id:'gta-vi'});await new Promise(setImmediate);
 const select=find();assert.equal(select.value,'1440');assert.equal(select.options.length,field.choices.length+1);
 select.value='1080native';await select.onchange();assert.deepEqual(saved,[field.key,'1080native']);
 settings.set=async()=>{throw Error('Save failed')};select.value='1440';await select.onchange();assert.equal(select.value,'1080native');assert.equal(select.disabled,false);
 root.replaceChildren();context.renderGta6Options(root,{id:'gta-vi',running:true});await new Promise(setImmediate);assert.equal(find().disabled,true);
});
test('paging drive selector persists selection, applies it on setup, and rolls back errors',async()=>{
 const {document}=parseHTML('<html><body><div id="root"></div></body></html>'),root=document.querySelector('#root');let selected,applied;
 const block=(tag,cls='',text='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=text;if(tag==='select')Object.defineProperty(el,'value',{value:'',writable:true});return el};
 const context={require,gta6F1Settings:{read:async()=>({fields:[],values:{}})},GTA6Graphics:require('./gta6-graphics-options.js'),document,block,paragraph:(p,t,c)=>{const e=block('p',c,t);p.append(e);return e},action:(p,t,f)=>{const e=block('button','pill',t);e.onclick=f;p.append(e);return e},api:{gta6PagefileDrives:async()=>[{drive:'C:',free:100*1073741824,activeMB:15360},{drive:'D:',free:1000*1073741824,activeMB:0}],gta6PagefileDrive:async value=>selected=value,gta6MemorySetup:async value=>{applied=value;return {message:'Restart Windows'}}},toast:()=>{}};
 const source=fs.readFileSync(dir+'/app.js','utf8');vm.createContext(context);vm.runInContext(source.slice(source.indexOf('function renderGta6Options(root,game)'),source.indexOf('const renderBeforeGta6=')),context);
 const game={id:'gta-vi'};context.renderGta6Options(root,game);await new Promise(setImmediate);const drive=root.querySelector('[aria-label="GTA VI paging-file drive"]');assert.equal(drive.options.length,3);assert.equal(drive.value,'auto');drive.value='D:';await drive.onchange();assert.equal(selected,'D:');assert.equal(game.gtaPagefileDrive,'D:');await root.querySelector('button').onclick();assert.equal(applied,'D:');
 context.api.gta6PagefileDrive=async()=>{throw Error('Drive unavailable')};drive.value='C:';await drive.onchange();assert.equal(drive.value,'D:');assert.equal(game.gtaPagefileDrive,'D:');
 root.replaceChildren();context.renderGta6Options(root,{id:'gta-vi',running:true});await new Promise(setImmediate);assert.equal(root.querySelector('[aria-label="GTA VI paging-file drive"]').disabled,true);
});
