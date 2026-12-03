'use strict';

function renderLocalAdmin(root, settings) {
  const form=document.createElement('form');
  form.className='local-admin-form';

  function section(title) {
    const group=document.createElement('section');
    group.className='sony-settings-section';
    const heading=document.createElement('h3');
    heading.textContent=title;
    group.append(heading);
    form.append(group);
    return group;
  }

  function field(group, label, value, {type='text', readOnly=false}={}) {
    const row=document.createElement('label');
    row.className='local-admin-field';
    const title=document.createElement('span');
    title.textContent=label;
    const input=document.createElement('input');
    input.type=type;
    input.value=value;
    input.readOnly=readOnly;
    input.autocomplete='off';
    row.append(title, input);
    group.append(row);
    return input;
  }

  function button(parent, text, handler) {
    const item=document.createElement('button');
    item.type='button';
    item.className='pill';
    item.textContent=text;
    item.onclick=handler;
    parent.append(item);
    return item;
  }

  const community=section('Community and NBA 2K23');
  const communityOrigin=field(community,'Community API',settings.communityOrigin,{type:'url'});
  const nba23Origin=field(community,'NBA 2K23 API',settings.nba23Origin,{type:'url'});
  const health=document.createElement('p');
  health.setAttribute('role','status');
  const check=button(community,'Test Community connection',async()=>{
    check.disabled=true;
    health.textContent='Checking connection…';
    try {
      health.textContent=await window.localAdmin.testCommunity(communityOrigin.value)
        ?'Community API is ready.' : 'The Community API is unavailable or not ready.';
    } catch (error) {
      health.textContent=localAdminError(error);
    } finally {check.disabled=false}
  });
  community.append(health);

  const discord=section('Discord');
  field(discord,'Application ID',settings.discord.clientId,{readOnly:true});
  field(discord,'Server ID',settings.discord.guildId,{readOnly:true});
  const inviteUrl=field(discord,'Server invitation',settings.discord.inviteUrl,{type:'url'});

  const updates=section('Updates for packaged releases');
  const feedUrl=field(updates,'Update feed',settings.updates.feedUrl,{type:'url'});
  const publisherName=field(updates,'Signing publisher',settings.updates.publisherName);
  const toggleLabel=document.createElement('label');
  toggleLabel.className='local-admin-toggle';
  const enabled=document.createElement('input');
  enabled.type='checkbox';
  enabled.checked=settings.updates.enabled;
  toggleLabel.append(enabled,document.createTextNode('Enable signed updates'));
  updates.append(toggleLabel);

  const controls=document.createElement('div');
  controls.className='local-admin-actions';
  const save=button(controls,'Save settings',null);
  save.type='submit';
  const restart=button(controls,'Restart launcher',async()=>{
    try {await window.consoleLauncher.windowAction('restart')}
    catch(error) {status.textContent=localAdminError(error)}
  });
  restart.hidden=true;
  const status=document.createElement('p');
  status.setAttribute('role','status');
  form.append(controls,status);
  form.onsubmit=async event=>{
    event.preventDefault();
    save.disabled=true;
    restart.hidden=true;
    try {
      await window.localAdmin.save({
        communityOrigin:communityOrigin.value,
        nba23Origin:nba23Origin.value,
        inviteUrl:inviteUrl.value,
        feedUrl:feedUrl.value,
        publisherName:publisherName.value,
        updatesEnabled:enabled.checked,
      });
      status.textContent='Settings saved. Restart the launcher to apply them.';
      restart.hidden=false;
    } catch(error) {
      status.textContent=localAdminError(error);
    } finally {save.disabled=false}
  };
  root.append(form);
}

function localAdminError(error) {
  return String(error?.message||'Could not finish the request.')
    .replace(/^Error invoking remote method '[^']+': (Error: )?/, '');
}
