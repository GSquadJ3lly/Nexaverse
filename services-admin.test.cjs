'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const {create} = require('./services-admin.cjs');

test('saving edits preserves the linked Discord IDs and admin assignment', async t=>{
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'nexaverse-admin-'));
  t.after(()=>fs.rm(dir,{recursive:true,force:true}));
  const file=path.join(dir,'settings.json');
  const discord={clientId:'100000000000000001',guildId:'100000000000000002'};
  const original={discord,adminDiscordRoleId:'100000000000000003',links:{gog:'https://example.test/'}};
  await fs.writeFile(file,JSON.stringify(original));
  const admin=create({file});
  const form={
    communityOrigin:'https://community.example.test/',
    nba23Origin:'',
    inviteUrl:'https://discord.gg/example',
    feedUrl:'',
    publisherName:'',
    updatesEnabled:false,
  };
  await assert.rejects(admin.save({...form,communityOrigin:'https://community.example.test/api'}));
  await assert.rejects(admin.save({...form,updatesEnabled:true}));
  assert.deepEqual(JSON.parse(await fs.readFile(file,'utf8')),original);
  const saved=await admin.save({...form,adminDiscordRoleId:'100000000000000004'});
  assert.equal(saved.communityOrigin,'https://community.example.test');
  assert.deepEqual(saved.discord,{...discord,inviteUrl:form.inviteUrl});
  assert.equal(saved.adminDiscordRoleId,undefined);
  const disk=JSON.parse(await fs.readFile(file,'utf8'));
  assert.equal(disk.adminDiscordRoleId,original.adminDiscordRoleId);
  assert.deepEqual(disk.links,original.links);
  assert.deepEqual(await admin.settings(),saved);
});

test('community health requests send no token and refuse redirects',async ()=>{
  const admin=create({fetchImpl:async(url,options)=>{
    assert.equal(url,'https://community.example.test/health');
    assert.equal(options.headers,undefined);
    assert.equal(options.redirect,'error');
    return Response.json({service:'Nexaverse Community',ready:true});
  }});
  assert.equal(await admin.testCommunity('https://community.example.test'),true);
  await assert.rejects(admin.testCommunity('http://community.example.test'));
});
