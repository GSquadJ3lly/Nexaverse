(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.GTA6F1=api})(globalThis,()=>{
 const on=[['1','On'],['','Off']], off=[['','Off'],['1','On']], stages=[['2','2'],['1','1'],['0','Off']];
 const fields=[
  // Preload is consumed by `victory play` before the next normal launcher
  // start.  It deliberately is not a self-restart action: the runtime cannot
  // reliably recreate an Electron-owned launch after it exits.
  ['VICTORY_MENU_PRELOAD','Preload shaders next launch',[['0','Off'],['1','On']]],
  ['VICTORY_MENU_WARMUP','First-run warm-up restart',[['1','On'],['0','Off']]],
  ['VICTORY_MENU_UPSCALER','Upscaler',[['dlss','NVIDIA DLSS'],['fsr','Game FSR'],['off','Off (native)']]],
  ['VICTORY_MENU_DLSS','Upscale quality',[['quality','Quality'],['balanced','Balanced'],['performance','Performance'],['dlaa','DLAA'],['off','Off']]],
  ['VICTORY_MENU_FRAMEGEN','Frame generation',[['0','Off'],['2','2×'],['3','3×'],['4','4×'],['5','5×'],['6','6×']]],
  ['VICTORY_MENU_FPS','Frame rate cap',[['1000','None'],['120','120'],['60','60'],['30','30']]],
  ['VICTORY_FPS_LINE','FPS at the top',[['1','On'],['0','Off']]],
  ['VICTORY_PANEL','Stats panel (F3)',[['0','Off'],['1','On']]],
  ['VICTORY_FULLSCREEN','Fullscreen (no border)',off],['VICTORY_MOUSE_CAPTURE','Mouse capture',off],['VICTORY_IME_ENGLISH','English keyboard',off],
  ['VICTORY_MENU_CONSOLE','Console',[['series-x','Series X'],['series-s','Series S']]],
  ['VICTORY_MENU_RES','Series X picture',[['1440','2560 × 1440'],['1080native','1920 × 1080 native'],['1080to1440','1080p to 1440p'],['4k','3840 × 2160'],['wide','5120 × 1440'],['ultrawide','3440 × 1440']]],
  ['VICTORY_HDR','HDR10 (Windows HDR on)',off],['VICTORY_HDR_WHITE','HDR paper white (nits)',[['','203'],['120','120'],['160','160'],['250','250'],['300','300']]],
  ['VICTORY_UI_LETTERBOX','Interface on a wide picture',[['','16:9 in the middle'],['0','Stretched'],['16x9','16:9 in the middle']]],
  ['VICTORY_DLSS_PRESET','DLSS model',[['','Default'],['k','K'],['j','J'],['m','M'],['l','L']]],
  ['VICTORY_DLSS_RR','Ray reconstruction (loads only)',off],
  ['VICTORY_AMBIENT','Light estimate',[['0.8','0.8'],['1','1'],['1.5','1.5'],['0.5','0.5'],['','Off']]],
  ['VICTORY_AMBIENT_SPECULAR','Reflection estimate',on],['VICTORY_AMBIENT_AIR','Fog cap',[['1.5','1.5'],['1','1'],['2','2'],['','None']]],
  ['VICTORY_BVH_BUILDER','Ray tracing (slow, broken)',off],['VICTORY_RT_NATIVE','Ray tracing native (untested)',off],
  ['VICTORY_REFLEX','Reflex (untested)',[['','Off'],['on','On'],['boost','On + boost']]],
  ['VICTORY_WATER_LIGHT','Water light',[['','On'],['0','Off']]],
  ['VICTORY_LEAVE_OUT','Heat haze and decal defrag',[['02384a60fda6f2d0,731a39171b568298','Left out'],['','Run (slower, smears)']]],
  ['VICTORY_EARLY_DEPTH','Early depth test',on],['VICTORY_WC_NO_BACK','Skip big copy-backs',on],['VICTORY_SOFT_VIEWS','Soft views (no cut freezes)',[['copies','On'],['','Off']]],
  ['VICTORY_TEXTURE_NO_WAIT','Texture no wait',on],['VICTORY_RELAY','Relay (speed, triangles)',stages],['VICTORY_CARD_STEPS','Card steps',stages],['VICTORY_INDIRECT_BATCH','Indirect batch',stages],
  ['VICTORY_CARD_BUFFERS_MIN_KB','Card compares from (KB)',[['64','64'],['1024','1024']]],['VICTORY_PORT_CONSTANTS','Constants heap in place',off]
 ].map(([key,label,choices])=>({key,label,choices}));
 const bindings=[
  ['MENU','Menu (Start)','1B'],['VIEW','View (Back)','09'],['A','A','0D'],['B','B','08'],['X','X','58'],['Y','Y','59'],
  ['DPAD_UP','D-pad up','26'],['DPAD_DOWN','D-pad down','28'],['DPAD_LEFT','D-pad left','25'],['DPAD_RIGHT','D-pad right','27'],
  ['LB','Left bumper','51'],['RB','Right bumper','45'],['LS','Left stick press','46'],['RS','Right stick press','48'],
  ['LT','Left trigger','5A'],['RT','Right trigger','43'],['LS_UP','Left stick up','57'],['LS_DOWN','Left stick down','53'],
  ['LS_LEFT','Left stick left','41'],['LS_RIGHT','Left stick right','44'],['RS_UP','Right stick up','49'],['RS_DOWN','Right stick down','4B'],
  ['RS_LEFT','Right stick left','4A'],['RS_RIGHT','Right stick right','4C']
 ].map(([key,label,code])=>({key:'VICTORY_KEY_'+key,label,defaultValue:'0x'+code}));
 function usable(code){return Number.isInteger(code)&&code>=8&&code<=254&&!(code>=16&&code<=18)&&code!==0x70&&code!==0x72}
 function validate(key,value){
  const item=fields.find(f=>f.key===key);if(item)return typeof value==='string'&&item.choices.some(c=>c[0]===value);
  if(!bindings.some(b=>b.key===key)||typeof value!=='string')return false;
  if(value==='')return true;
  if(/^[a-z0-9]$/i.test(value))return true;
  const match=/^0x([0-9a-f]{1,2})$/i.exec(value);return !!match&&usable(parseInt(match[1],16));
 }
 return {fields,bindings,validate,usable};
});
