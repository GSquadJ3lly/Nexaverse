'use strict';

const repository='GSquadJ3lly/Nexaverse';
const releasesUrl='https://github.com/'+repository+'/releases';
const feedUrl=releasesUrl+'/latest/download/';
const apiUrl='https://api.github.com/repos/'+repository+'/releases?per_page=30';
const tagPattern=/^v(\d+)\.(\d+)\.(\d+)(?:-preview\.(\d+))?$/;

function versionParts(tag) {
  const match=tagPattern.exec(tag);
  if(!match)return null;
  const parts=match.slice(1,4).map(Number);
  if(parts.some(part=>!Number.isSafeInteger(part)))return null;
  return parts;
}

function compare(a,b) {
  for(let i=0;i<3;i++){
    if(a[i]!==b[i])return a[i]-b[i];
  }
  return 0;
}

async function checkGitHub(version, request=fetch) {
  const installed=versionParts('v'+version);
  const response=await request(apiUrl,{
    headers:{Accept:'application/vnd.github+json','User-Agent':'Nexaverse-Launcher'},
    redirect:'error',signal:AbortSignal.timeout(6000),
  });
  if(!response.ok)throw Error('GitHub release check failed.');
  const releases=await response.json();
  if(!Array.isArray(releases))throw Error('Invalid GitHub release response.');
  const available=releases.flatMap(release=>{
    if(release.draft||typeof release.tag_name!=='string'||!Array.isArray(release.assets)
      ||!release.assets.some(asset=>asset.name==='Nexaverse-Own-Setup.exe'&&asset.state==='uploaded'))return [];
    const parts=versionParts(release.tag_name);
    if(!parts)return [];
    return [{tag:release.tag_name,parts,preview:release.prerelease===true||release.tag_name.includes('-')}];
  }).sort((a,b)=>compare(b.parts,a.parts)||Number(a.preview)-Number(b.preview));

  const newest=available[0];
  if(!newest)return {status:'no-release',message:'GitHub has no published Windows installers yet.'};
  if(!installed||compare(newest.parts,installed)>0){
    return {status:'manual',releaseTag:newest.tag,
      message:newest.preview?'New GitHub preview '+newest.tag+' is available as a manual download.':'GitHub release '+newest.tag+' is available. Automatic installation requires a signed installation.'};
  }
  return {status:'current',releaseTag:newest.tag,
    message:'No newer version on GitHub. Latest Windows download: '+newest.tag+'.'};
}

module.exports={checkGitHub,releasesUrl,feedUrl};
