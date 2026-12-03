'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');
const {Arch, Platform, build} = require('electron-builder');
const {build: launcherConfig, version} = require('./package.json');
const defaults = require('./services.release.json');

const mode=process.argv[2]||'preview';
const signed=mode==='release';
const {WIN_CSC_LINK,WIN_CSC_KEY_PASSWORD,NEXAVERSE_SIGNING_PUBLISHER,NEXAVERSE_DISCORD_INVITE}=process.env;
const updateFeed='https://github.com/GSquadJ3lly/Nexaverse/releases/latest/download/';
const buildSettings=path.join(__dirname,'services.build.json');

async function main(){
  if(mode!=='preview'&&!signed)throw Error('Use preview or release.');
  if(signed&&(!WIN_CSC_LINK||!WIN_CSC_KEY_PASSWORD||!NEXAVERSE_SIGNING_PUBLISHER?.trim())){
    throw Error('A trusted Windows signing certificate, its password and the signing publisher are required.');
  }
  const inviteUrl=NEXAVERSE_DISCORD_INVITE||defaults.discord.inviteUrl;
  if(inviteUrl&&!/^https:\/\/discord\.gg\/[\w-]+\/?$/.test(inviteUrl))throw Error('Invalid public Discord invitation.');
  const services={
    ...defaults,
    discord:{...defaults.discord,inviteUrl},
    updates:{enabled:signed,feedUrl:signed?updateFeed:'',publisherName:signed?NEXAVERSE_SIGNING_PUBLISHER.trim():''},
  };
  await fs.writeFile(buildSettings,JSON.stringify(services,null,2)+'\n',{flag:'wx'});
  try{
    const config={
      ...launcherConfig,
      extraResources:[],
      asarUnpack:[],
      files:[
        ...launcherConfig.files,
        'services.build.json',
        'third_party/**/LICENSE*',
        'third_party/**/NOTICE*',
        'third_party/**/COPYING*',
        'third_party/portheon/licenses/**/*',
        '!assets/audio/**/*',
        '!services.local.json',
      ],
      forceCodeSigning:signed,
      win:{
        ...launcherConfig.win,
        ...(signed?{signtoolOptions:{publisherName:NEXAVERSE_SIGNING_PUBLISHER.trim()}}:{}),
      },
      ...(signed?{publish:[{provider:'generic',url:updateFeed}]}:{}),
    };
    await build({targets:Platform.WINDOWS.createTarget(['nsis'],Arch.x64),config,publish:'never'});
    const asar=await import('@electron/asar');
    const archive=path.join(__dirname,'dist','win-unpacked','resources','app.asar');
    const files=asar.listPackage(archive).map(file=>file.replace(/\\/g,'/'));
    if(!files.includes('/services.build.json')||files.some(file=>/\/services\.local\.json$|\/assets\/audio\/[^/].*|^\/runtime\//i.test(file))){
      throw Error('Unexpected public installer contents.');
    }
    if(signed)await fs.access(path.join(__dirname,'dist','latest.yml'));
    console.log('Built Nexaverse '+version+' ('+mode+').');
  }finally{
    await fs.unlink(buildSettings);
  }
}

main().catch(error=>{console.error(error.message);process.exitCode=1});
