'use strict';

// Change only the named settings. F1 may have saved other graphics and key
// bindings, including deliberately empty values, which must be retained.
function mergeMenu(text, changes) {
  const names = new Set(Object.keys(changes));
  for (const [name, value] of Object.entries(changes)) {
    if (!require('./gta6-f1-options.js').validate(name,value))
      throw Error('Invalid runtime menu setting');
  }
  const lines = text.split(/\r?\n/).filter(line => {
    const match = /^\s*([A-Z0-9_]+)\s*=/.exec(line);
    return !match || !names.has(match[1]);
  });
  while (lines.length && lines[lines.length - 1] === '') lines.pop();
  for (const [name, value] of Object.entries(changes)) lines.push(`${name}=${value}`);
  return lines.join('\r\n') + '\r\n';
}

function resolutionMenu(resolution) {
  if (resolution === '720p' || resolution === '720p-native')
    return {VICTORY_MENU_CONSOLE:'series-s',VICTORY_MENU_RES:'1440'};
  if (resolution === '1080p' || resolution === '1440p')
    return {VICTORY_MENU_CONSOLE:'series-x',VICTORY_MENU_RES:resolution==='1080p'?'1080native':'1440'};
  throw Error('Unsupported runtime resolution');
}

function graphicsMenu(patch, settings) {
  const changes={};
  if ('frameLimit' in patch) changes.VICTORY_MENU_FPS=settings.frameLimit;
  if ('frameGeneration' in patch) changes.VICTORY_MENU_FRAMEGEN=settings.frameGeneration==='2x'?'2':'0';
  if ('upscaler' in patch || 'dlssMode' in patch || 'frameGeneration' in patch) {
    const dlss=settings.upscaler==='dlss';
    const fsr=settings.upscaler==='fsr';
    if (dlss && settings.dlssMode==='ultraperformance') throw Error('Ultra Performance is not supported by this GTA runtime.');
    // The mode is also the FSR render scale; only the backend is different.
    changes.VICTORY_MENU_UPSCALER=fsr?'fsr':dlss?'dlss':'off';
    changes.VICTORY_MENU_DLSS=(dlss||fsr)?settings.dlssMode:'off';
    changes.VICTORY_MENU_FG_TYPE=fsr?'fsr':'dlss';
  }
  return changes;
}

module.exports = {mergeMenu,resolutionMenu,graphicsMenu};
