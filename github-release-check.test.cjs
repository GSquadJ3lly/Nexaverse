'use strict';

const assert=require('node:assert/strict');
const test=require('node:test');
const {checkGitHub}=require('./github-release-check.cjs');

const assets=[{name:'Nexaverse-Own-Setup.exe',state:'uploaded'}];
test('the release checker reports previews as manual downloads and ignores drafts or missing assets',async()=>{
  const request=async(url,options)=>{
    assert.equal(url,'https://api.github.com/repos/GSquadJ3lly/Nexaverse/releases?per_page=30');
    assert.equal(options.redirect,'error');
    return Response.json([
      {tag_name:'v99.0.0',draft:true,assets},
      {tag_name:'v98.0.0',assets:[]},
      {tag_name:'v0.2.0-preview.1',prerelease:true,assets},
      {tag_name:'v0.1.99',assets},
    ]);
  };
  const result=await checkGitHub('0.1.98',request);
  assert.equal(result.status,'manual');
  assert.equal(result.releaseTag,'v0.2.0-preview.1');
  assert.match(result.message,/manual download/);
  assert.equal((await checkGitHub('0.2.0',request)).status,'current');
});
