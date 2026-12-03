'use strict';

const fs = require('node:fs');
const path = require('node:path');
const localFile = path.join(__dirname, 'services.local.json');

function readConfig() {
  try {
    return JSON.parse(fs.readFileSync(localFile, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') {
      try {
        return JSON.parse(fs.readFileSync(path.join(__dirname,'services.build.json'),'utf8'));
      } catch (buildError) {
        if(buildError.code==='ENOENT')return {};
      }
    }
    console.error('Could not read services.local.json. Online services are disabled.');
    return {};
  }
}

function httpsUrl(value, {origin = false, invite = false} = {}) {
  if (typeof value !== 'string' || value.length > 2048) return '';
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) return '';
    if (origin && url.pathname !== '/') return '';
    if (invite && (url.hostname !== 'discord.gg' || !/^\/[\w-]+$/.test(url.pathname))) return '';
    return origin ? url.origin : url.href;
  } catch {
    return '';
  }
}

function discordId(value) {
  return typeof value === 'string' && /^\d{17,20}$/.test(value) ? value : '';
}

const local = readConfig();
module.exports = Object.freeze({
  localFile,
  httpsUrl,
  adminDiscordRoleId: discordId(local?.adminDiscordRoleId),
  communityOrigin: httpsUrl(local?.communityOrigin, {origin: true}),
  nba23Origin: httpsUrl(local?.nba23Origin, {origin: true}),
  links: Object.freeze(Object.fromEntries(
    Object.entries(local?.links ?? {}).map(([id, url]) => [id, httpsUrl(url)])
  )),
  discord: Object.freeze({
    clientId: discordId(local?.discord?.clientId),
    guildId: discordId(local?.discord?.guildId),
    inviteUrl: httpsUrl(local?.discord?.inviteUrl, {invite: true}),
  }),
  updates: Object.freeze({
    enabled: local?.updates?.enabled === true,
    feedUrl: httpsUrl(local?.updates?.feedUrl),
    publisherName: typeof local?.updates?.publisherName === 'string' ? local.updates.publisherName.trim() : '',
  }),
});
