'use strict';

const fs = require('node:fs/promises');
const {randomUUID} = require('node:crypto');
const {localFile, httpsUrl} = require('./services-config.cjs');

function urlField(value, label, options) {
  if (typeof value !== 'string') throw Error('Invalid '+label+'.');
  if (!value.trim()) return '';
  const url = httpsUrl(value.trim(), options);
  if (!url) throw Error('Enter a valid HTTPS address for '+label+'.');
  return url;
}

function view(config) {
  return {
    communityOrigin: config.communityOrigin||'',
    nba23Origin: config.nba23Origin||'',
    discord: {
      clientId:config.discord?.clientId||'',
      guildId:config.discord?.guildId||'',
      inviteUrl:config.discord?.inviteUrl||'',
    },
    updates: {
      enabled:config.updates?.enabled===true,
      feedUrl:config.updates?.feedUrl||'',
      publisherName:config.updates?.publisherName||'',
    },
  };
}

function create({file=localFile, fetchImpl=fetch}={}) {
  let queue = Promise.resolve();
  const read=async()=>JSON.parse(await fs.readFile(file,'utf8'));
  const settings=async()=>view(await read());

  async function save(form) {
    if (!form || typeof form !== 'object') throw Error('Invalid settings.');
    const communityOrigin = urlField(form.communityOrigin, 'the Community API', {origin: true});
    const nba23Origin = urlField(form.nba23Origin, 'the NBA 2K23 API', {origin: true});
    const inviteUrl = urlField(form.inviteUrl, 'the Discord invitation', {invite: true});
    const feedUrl = urlField(form.feedUrl, 'the update feed');
    if (typeof form.publisherName !== 'string' || form.publisherName.length > 256) throw Error('Invalid publisher name.');
    const publisherName = form.publisherName.trim();
    const enabled = form.updatesEnabled === true;
    if (enabled && (!feedUrl || !publisherName)) throw Error('Set an HTTPS update feed and the signing publisher name.');

    const job=queue.then(async () => {
      const current = await read();
      const next = {
        ...current,
        communityOrigin,
        nba23Origin,
        discord: {...current.discord, inviteUrl},
        updates: {...current.updates, enabled, feedUrl, publisherName},
      };
      const temporary = file+'.'+randomUUID()+'.tmp';
      try {
        await fs.writeFile(temporary, JSON.stringify(next, null, 2)+'\n', {flag: 'wx'});
        await fs.rename(temporary, file);
      } finally {
        await fs.unlink(temporary).catch(error=>{if(error.code!=='ENOENT')throw error});
      }
      return view(next);
    });
    queue=job.catch(()=>{});
    return job;
  }

  async function testCommunity(value) {
    const origin=urlField(value, 'the Community API', {origin: true});
    if (!origin) throw Error('Enter the Community API address first.');
    try {
      const response=await fetchImpl(origin+'/health',{
        redirect:'error',signal:AbortSignal.timeout(6000),
      });
      if (!response.ok) return false;
      const result=await response.json();
      return result.service==='Nexaverse Community'&&result.ready===true;
    } catch {
      return false;
    }
  }
  return {settings,save,testCommunity};
}

module.exports = {create};
