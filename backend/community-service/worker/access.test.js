import assert from 'node:assert/strict';
import test from 'node:test';
import worker from './index.js';

const appId='100000000000000001';
const guildId='100000000000000002';
const userId='100000000000000003';
const env={BUCKET:{},DISCORD_CLIENT_ID:appId,DISCORD_GUILD_ID:guildId};
const request=(path,token)=>new Request('https://community.example.test'+path,{
  headers:token?{Authorization:'Bearer '+token}:{},
});

test('health requires both Discord IDs and storage',async()=>{
  assert.equal((await (await worker.fetch(request('/health'),{})).json()).ready,false);
  assert.equal((await (await worker.fetch(request('/health'),env)).json()).ready,true);
  assert.equal((await worker.fetch(request('/api/awards'),{BUCKET:{}})).status,503);
  assert.equal((await worker.fetch(request('/api/awards'),env)).status,401);
});

test('the intended Discord application and active server membership are required',async t=>{
  const calls=[];
  t.mock.method(globalThis,'fetch',async(url,{headers,redirect})=>{
    assert.equal(redirect,'manual');
    const token=headers.Authorization.slice(7);
    calls.push([token,new URL(url).pathname]);
    if(url.endsWith('/oauth2/@me')){
      return Response.json({application:{id:token==='other-app'?guildId:appId},user:{id:userId}});
    }
    assert.ok(url.endsWith('/users/@me/guilds/'+guildId+'/member'));
    if(token==='not-a-member')return new Response(null,{status:404});
    return Response.json({user:{id:userId},pending:token==='pending'});
  });
  for(const token of ['other-app','not-a-member','pending']){
    assert.equal((await worker.fetch(request('/api/awards',token),env)).status,403);
  }
  assert.equal(calls.filter(([token])=>token==='other-app').length,1);
  const result=await worker.fetch(request('/api/awards','active-member'),env);
  assert.equal(result.status,200);
  assert.deepEqual(await result.json(),{userId,games:{}});
});
