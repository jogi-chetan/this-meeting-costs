import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import '@fontsource/ibm-plex-mono/latin-500.css';
import '@fontsource/ibm-plex-mono/latin-600.css';
import './styles/main.css';
import { calculateCost, MAX_COUNT, MAX_GROUPS, MAX_RATE, MeetingTimer, money, parseGroup, summarize, timeLabel, type Group, type Mode, type ValidGroup } from './lib/model';
import { countries, makePreset, presets, roles, suggestedRate, type Country, type Preset } from './lib/rates';
import { receiptPng, receiptText, type Receipt } from './lib/receipt';
import { meterQuip } from './lib/voice';
let persona=0;
const officeNames=['Michael Scott','Dwight Schrute','Jim Halpert','Stanley Hudson'];
const officeLines=[
['I called this meeting to improve our meeting culture.','Someone put morale on the agenda.','We need a committee about the agenda.','This is a very expensive team-building exercise.','We are now a conference with no keynote.','I am declaring this meeting a department.'],
['Attendance recorded. Efficiency pending.','One minute. Zero measurable victories.','I prepared a spreadsheet about this spreadsheet.','The agenda has failed its performance review.','I am filing a report against the calendar.','The conference room is now a permanent assignment.'],
['And here we are. Again.','That could have been a notification.','I wonder if anyone would notice if I left.','This is a podcast with mandatory attendance.','I have aged visibly since the invite.','The calendar has won.'],
['I was promised a quick meeting.','That is one minute I will not get back.','I could have finished my crossword.','My lunch is becoming a historical event.','This meeting is interfering with my retirement.','I live here now.']
];
import { shareCaption, shareCardPng, shareTargets, shareSummary, type ShareSummary, type ShareTarget } from './lib/share';
import { initWall } from './lib/wall';

function el<T extends HTMLElement = HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error('Missing element: ' + id);
  return node as T;
}
const button = (id: string) => el<HTMLButtonElement>(id);
const input = (id: string) => el<HTMLInputElement>(id);
const select = (id: string) => el<HTMLSelectElement>(id);
const set = (id: string, text: string) => { el(id).textContent = text; };
const timer = new MeetingTimer();
let next = 0;
const nextId = () => ++next;
let mode: Mode = 'detailed';
let country: Country = 'US';
let preset: Preset | 'Custom' = 'Engineering';
let detailed = makePreset('Engineering', country, nextId);
let quick: Group = { id: nextId(), designation: 'Attendees', count: '6', rate: String(countries[country].quick) };
let duration = '30';
let overrides: Partial<Record<Country, Record<string, number>>> = {};
const key = 'this-meeting-costs:office-experiment:v1';
let frozen: { groups: ValidGroup[]; currency: string; locale: string; profile: string } | null = null;
let finalReceipt: Receipt | null = null;
let currentShare: ShareSummary | null = null;
let shareFile: File | null = null;
let sharePreviewUrl: string | null = null;
const colors = ['#ad7328', '#687058', '#9b8262', '#44584b', '#8c8d79', '#b29472'];
const knownCountry = (c: unknown): c is Country => typeof c === 'string' && Object.hasOwn(countries, c);
const isPreset = (p: unknown): p is Preset | 'Custom' => typeof p === 'string' && (p === 'Custom' || Object.hasOwn(presets, p));
const groupKey = (designation: string) => designation.trim().toLowerCase();
function rateFor(designation: string, profile = country) {
  return overrides[profile]?.[groupKey(designation)] ?? suggestedRate(designation,profile);
}
function storePreferences() {
  try {
    localStorage.setItem(key, JSON.stringify({ mode, country, preset, detailed, quick, duration, overrides }));
  } catch { /* private mode / storage refusal: the calculator still works */ }
}
function restore() {
  try {
    const raw = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (!raw || typeof raw !== 'object' || !knownCountry(raw.country)) return;
    country = raw.country;
    mode = raw.mode === 'quick' ? 'quick' : 'detailed';
    preset = isPreset(raw.preset) ? raw.preset : 'Custom';
    function readGroup(g: unknown): Group | null {
      if (!g || typeof g !== 'object') return null;
      const obj = g as Record<string,unknown>;
      if (typeof obj.designation !== 'string' || typeof obj.count !== 'string' || typeof obj.rate !== 'string') return null;
      return { id: nextId(), designation: obj.designation.slice(0,60), count: obj.count.slice(0,12), rate: obj.rate.slice(0,12) };
    }
    if (Array.isArray(raw.detailed) && raw.detailed.length && raw.detailed.length <= MAX_GROUPS) {
      const safe = (raw.detailed as unknown[]).map(readGroup);
      if (safe.every((g): g is Group => g !== null)) detailed = safe;
    } else detailed = makePreset('Engineering',country,nextId);
    const q = readGroup(raw.quick);
    if (q) quick = { ...q, designation:'Attendees' };
    else quick = {id:nextId(), designation:'Attendees', count:'6',rate:String(countries[country].quick)};
    if (typeof raw.duration === 'string') duration = raw.duration.slice(0,8);
    if (raw.overrides && typeof raw.overrides === 'object') {
      for (const c of Object.keys(countries) as Country[]) {
        const rates = raw.overrides[c];
        if (!rates || typeof rates !== 'object') continue;
        const clean: Record<string,number> = Object.create(null);
        for (const [name,val] of Object.entries(rates).slice(0,150)) {
          if (name.length <= 60 && typeof val === 'number' && Number.isFinite(val) && val >= 0 && val <= MAX_RATE) clean[name] = val;
        }
        overrides[c] = clean;
      }
    }
  } catch { /* Ignore unavailable or malformed saved data. */ }
}
restore();

function options() {
  for (const [code, profile] of Object.entries(countries)) select('country').add(new Option(profile.name + ' · ' + profile.currency,code));
  for (const r of roles) {
    const option = document.createElement('option'); option.value = r.name; option.label=r.function;
    el('designations').append(option);
  }
}
function groups(): Group[] { return mode === 'quick' ? [quick] : detailed; }
function validGroups(): ValidGroup[] | null {
  const parsed = groups().map(parseGroup);
  return parsed.every((g): g is ValidGroup => g !== null) && parsed.length > 0 ? parsed : null;
}
function fmt(n: number) { const p = countries[country]; return money(n,p.currency,p.locale); }
function durationValue() {
  const v = Number(duration);
  return /^\d+$/.test(duration.trim()) && Number.isInteger(v) && v>=1 && v<=1440 ? v : null;
}

function renderRoleList() {
  const container = el('role-list');
  container.replaceChildren();
  detailed.forEach((g,i) => {
    const row = document.createElement('div');
    row.className = 'role-row'; row.dataset.id = String(g.id);
    const createField = (field: 'designation'|'count'|'rate', label: string) => {
      const fieldEl = document.createElement('input');
      fieldEl.id = 'group-' + g.id + '-' + field;
      fieldEl.dataset.field = field;
      fieldEl.setAttribute('aria-label', label + ' for group ' + (i+1));
      fieldEl.value = g[field]; fieldEl.required = true;
      if (field === 'designation') {
        fieldEl.type='text'; fieldEl.maxLength=60; fieldEl.setAttribute('list','designations'); fieldEl.placeholder='Choose or type role'; fieldEl.autocomplete='off';
      } else {
        fieldEl.type='number'; fieldEl.inputMode=field==='count'?'numeric':'decimal';
        fieldEl.min=field==='count'?'1':'0'; fieldEl.max=field==='count'?String(MAX_COUNT):String(MAX_RATE);
        fieldEl.step=field==='count'?'1':'.01';
      }
      const wrapper=document.createElement('div'); wrapper.className='role-field role-field-'+field;
      if(field!=='designation'){
        const mobileLabel=document.createElement('span');mobileLabel.className='mobile-field-label';
        mobileLabel.textContent=field==='count'?'People':'Cost / hr ('+countries[country].currency+')';
        mobileLabel.setAttribute('aria-hidden','true');wrapper.append(mobileLabel);
      }
      wrapper.append(fieldEl);row.append(wrapper);
    };
    createField('designation','Designation');createField('count','People');createField('rate','Hourly rate ('+countries[country].currency+')');
    const remove = document.createElement('button');
    remove.type='button'; remove.className='remove'; remove.dataset.remove=String(g.id);
    remove.setAttribute('aria-label','Remove '+(g.designation || 'designation')+' group '+(i+1));
    remove.textContent='×'; row.append(remove);
    container.append(row);
  });
}
function syncControls() {
  select('country').value=country;
  select('preset').value=preset;
  input('duration').value=duration;
  input('quick-count').value=quick.count;
  input('quick-rate').value=quick.rate;
  set('rate-unit','('+countries[country].currency+')');
  set('quick-currency',countries[country].currency);
  set('display-currency',countries[country].currency);
  button('mode-quick').setAttribute('aria-pressed',String(mode==='quick'));
  button('mode-detailed').setAttribute('aria-pressed',String(mode==='detailed'));
  el('quick-panel').hidden=mode!=='quick';
  el('detailed-panel').hidden=mode!=='detailed';
  el('preset-field').hidden=mode!=='detailed';
  renderRoleList();
}
function updateValidation() {
  const parsed = validGroups();
  for (const g of detailed) {
    for (const field of ['designation','count','rate'] as const) {
      const f = input('group-'+g.id+'-'+field);
      const bad = mode==='detailed' && !parseGroup({...g, designation:field==='designation'?g.designation:'valid',count:field==='count'?g.count:'1',rate:field==='rate'?g.rate:'0'});
      f.setAttribute('aria-invalid',String(bad));
    }
  }
  const quickCountBad = mode==='quick' && !parseGroup({...quick,rate:'0'});
  const quickRateBad = mode==='quick' && !parseGroup({...quick,count:'1'});
  input('quick-count').setAttribute('aria-invalid',String(quickCountBad));
  input('quick-rate').setAttribute('aria-invalid',String(quickRateBad));
  input('duration').setAttribute('aria-invalid',String(durationValue()===null));
  el('validation').hidden = Boolean(parsed);
  set('validation','Enter a designation, whole-number attendee count (1–1000) and a non-negative rate with at most two decimal places.');
  return parsed;
}
function renderBreakdown(gs: ValidGroup[], plannedMinutes: number) {
  const bar=el('breakdown'), legend=el('breakdown-legend');
  bar.replaceChildren(); legend.replaceChildren();
  const total=summarize(gs).hourly;
  gs.forEach((g,i) => {
    if (total>0 && g.count*g.rate>0) {
      const segment=document.createElement('span');
      segment.style.flexGrow=String(g.count*g.rate/total);
      segment.style.background=colors[i%colors.length]!;
      segment.setAttribute('aria-hidden','true');bar.append(segment);
    }
    const item=document.createElement('div');item.className='legend-item';
    const swatch=document.createElement('i');swatch.style.background=colors[i%colors.length]!;swatch.setAttribute('aria-hidden','true');
    const label=document.createElement('span');label.textContent=g.designation+' · '+fmt(calculateCost(g.count*g.rate,plannedMinutes*60000));
    item.append(swatch,label);legend.append(item);
  });
}
function updateSummary() {
  const gs = updateValidation();
  const s=summarize(gs ?? []);
  const people=gs ? String(s.attendees) : '—';
  set('attendee-count',people+(s.attendees===1?' person':' people'));
  set('hourly',gs?fmt(s.hourly):'—');
  set('average',gs?fmt(s.average):'—');
  set('minute-cost',gs?fmt(s.minute):'—');
  set('meter-context',gs?`${s.attendees} ${s.attendees===1?'attendee':'attendees'} · ${fmt(s.hourly)}/hr`:'Complete setup to start');
  const minutes=durationValue();
  set('estimated-cost',gs&&minutes!==null?fmt(calculateCost(s.hourly,minutes*60_000)):'—');
  set('person-hours',gs&&minutes!==null?`${(s.attendees*minutes/60).toLocaleString('en-US',{maximumFractionDigits:2})} person-hours`:'');
  renderBreakdown(gs && minutes!==null?gs:[],minutes??0);
  updateState();
  tick();
  storePreferences();
}
function updateState() {
  const state=timer.status, locked=state!=='ready';
  el('meter-status').dataset.state=state;
  set('status-text',({ready:'STANDBY',running:'METER ON',paused:'PAUSED',ended:'COMPLETE'})[state]);
  set('start-label',state==='running'?'Pause meter':state==='paused'?'Resume meter':state==='ended'?'Meeting ended':'Start meter');
  el('start').querySelector('.play-icon')?.classList.toggle('pause',state==='running');
  button('start').disabled=state==='ended'||(state==='ready'&&!validGroups());
  button('end').disabled=state==='ready'||state==='ended';
  for(const id of ['mode-quick','mode-detailed','country','preset','quick-count','quick-rate','duration']) {
    (el(id) as HTMLButtonElement|HTMLInputElement|HTMLSelectElement).disabled=locked;
  }
  button('add-role').disabled=locked||detailed.length>=MAX_GROUPS;
  for(const control of el('role-list').querySelectorAll<HTMLInputElement|HTMLButtonElement>('input,button')) {
    control.disabled=locked||(control instanceof HTMLButtonElement&&detailed.length<=1);
  }
  el('lock-hint').hidden=!locked;
}
function tick() {
  const ms=timer.elapsed();
  const gs=frozen?.groups ?? validGroups();
  const s=summarize(gs??[]);
  const cost=gs?fmt(calculateCost(s.hourly,ms)):'—';
  const display=el('live-cost');
  if(display.textContent!==cost) display.textContent=cost;
  display.classList.toggle('compact',cost.length>10);
  display.classList.toggle('extra-compact',cost.length>15);
  set('elapsed',timeLabel(ms));
  const quip=el('meter-quip'); const m=ms/60000; const line=timer.status==='running' ? officeLines[persona]![m>=120?5:m>=60?4:m>=30?3:m>=5?2:m>=1?1:0]! : meterQuip(timer.status,ms);
  if(quip.textContent!==line) quip.textContent=line;
}
function custom() { preset='Custom';select('preset').value=preset; }
function changeMode(value:Mode) { if(timer.status!=='ready')return; mode=value;syncControls();updateSummary(); }
button('mode-quick').addEventListener('click',()=>changeMode('quick'));
button('mode-detailed').addEventListener('click',()=>changeMode('detailed'));
select('country').addEventListener('change',()=>{
  const value=select('country').value;
  if (!knownCountry(value)||value===country) return;
  country=value;
  quick.rate=String(countries[country].quick);
  detailed=detailed.map(g=>({...g,rate:String(rateFor(g.designation)??'')}));
  syncControls();updateSummary();
});
select('preset').addEventListener('change',()=>{
  const p=select('preset').value;
  if (!isPreset(p))return;
  preset=p;
  detailed=p==='Custom'?[{id:nextId(),designation:'',count:'1',rate:''}]:makePreset(p,country,nextId,rateFor);
  renderRoleList();updateSummary();
});
input('quick-count').addEventListener('input',()=>{quick.count=input('quick-count').value;updateSummary();});
input('quick-rate').addEventListener('input',()=>{quick.rate=input('quick-rate').value;updateSummary();});
input('duration').addEventListener('input',()=>{duration=input('duration').value;updateSummary();});
el('role-list').addEventListener('input',e=>{
  const target=e.target;
  if (!(target instanceof HTMLInputElement)||timer.status!=='ready') return;
  const g=detailed.find(x=>String(x.id)===target.closest('.role-row')?.getAttribute('data-id'));
  const field=target.dataset.field;
  if(!g||!(field==='designation'||field==='count'||field==='rate'))return;
  const prev=g[field]; g[field]=target.value;
  if(field==='designation'&&prev!==g.designation){
    const defaultRate=rateFor(g.designation);
    if(defaultRate!==undefined){
      g.rate=String(defaultRate);input('group-'+g.id+'-rate').value=g.rate;
    } else if(rateFor(prev)!==undefined){
      g.rate='';input('group-'+g.id+'-rate').value='';
    }
    const remove=target.closest('.role-row')?.querySelector('button');
    remove?.setAttribute('aria-label','Remove '+(g.designation||'designation')+' group '+(detailed.indexOf(g)+1));
  }
  custom();updateSummary();
});
el('role-list').addEventListener('change',e=>{
  const target=e.target;
  if(!(target instanceof HTMLInputElement)||target.dataset.field!=='rate')return;
  const g=detailed.find(x=>String(x.id)===target.closest('.role-row')?.getAttribute('data-id'));
  if(g){
    const parsed=parseGroup(g);
    if(parsed){ const bucket=(overrides[country] ??= Object.create(null)); bucket[groupKey(g.designation)]=parsed.rate;storePreferences(); }
  }
});
el('role-list').addEventListener('click',e=>{
  const target=e.target;
  if(!(target instanceof HTMLButtonElement)||!target.dataset.remove||detailed.length<=1||timer.status!=='ready')return;
  const i=detailed.findIndex(x=>String(x.id)===target.dataset.remove);
  detailed=detailed.filter(x=>String(x.id)!==target.dataset.remove);
  custom();renderRoleList();updateSummary();
  const nextGroup=detailed[Math.min(i,detailed.length-1)];
  if(nextGroup) input('group-'+nextGroup.id+'-designation').focus(); else button('add-role').focus();
});
button('add-role').addEventListener('click',()=>{
  if(timer.status!=='ready'||detailed.length>=MAX_GROUPS)return;
  const g={id:nextId(),designation:'',count:'1',rate:''};
  detailed.push(g);custom();renderRoleList();updateSummary();input('group-'+g.id+'-designation').focus();
});
button('start').addEventListener('click',()=>{
  if(timer.status==='ready'){
    const gs=validGroups();
    if(!gs)return;
    const p=countries[country];
    frozen={groups:gs.map(g=>({...g})),currency:p.currency,locale:p.locale,profile:p.name};
    if(document.activeElement instanceof HTMLElement) document.activeElement.blur();
    timer.start();
  } else if(timer.status==='running')timer.pause(); else if(timer.status==='paused')timer.start();
  updateState();tick();button('start').focus();
});
function showReceipt(r:Receipt) {
  const cur=(n:number)=>money(n,r.currency,r.locale), s=summarize(r.groups);
  set('receipt-profile',r.profile+' / '+r.currency);
  set('receipt-duration',timeLabel(r.elapsedMs));
  set('receipt-people',s.attendees+(s.attendees===1?' person':' people'));
  set('receipt-total',cur(calculateCost(s.hourly,r.elapsedMs)));
  const list=el('receipt-items');list.replaceChildren();
  for(const g of r.groups){
    const li=document.createElement('li'),label=document.createElement('span'),rate=document.createElement('small'),value=document.createElement('strong');
    label.textContent=g.count+' × '+g.designation;rate.textContent=cur(g.rate)+' / hr per person';
    value.textContent=cur(calculateCost(g.count*g.rate,r.elapsedMs));li.append(label,rate,value);list.append(li);
  }
  el('receipt-section').hidden=false;el('receipt-heading').focus();
  void prepareShare(r);
}
button('end').addEventListener('click',()=>{
  if(!frozen||!(timer.status==='running'||timer.status==='paused'))return;
  timer.end();finalReceipt={...frozen,elapsedMs:timer.elapsed()};updateState();tick();showReceipt(finalReceipt);
});
button('reset').addEventListener('click',()=>{
  timer.reset();frozen=null;finalReceipt=null;clearShare();el('receipt-section').hidden=true;set('copy-status','');updateSummary();button('start').focus();
});
button('copy').addEventListener('click',async()=>{
  if(!finalReceipt)return;
  const value=receiptText(finalReceipt);
  try { await navigator.clipboard.writeText(value);set('copy-status','Receipt copied.'); }
  catch {
    const field=document.createElement('textarea');field.value=value;field.setAttribute('aria-label','Receipt text');el('receipt-section').append(field);field.select();field.focus();
    try { if(document.execCommand('copy')) {field.remove();set('copy-status','Receipt copied.');button('copy').focus();return;} } catch { /* leave selected for manual copy */ }
    set('copy-status','Copy the selected receipt text manually.');
    field.addEventListener('blur',()=>field.remove(),{once:true});
  }
});
button('download').addEventListener('click',async()=>{
  if(!finalReceipt)return;
  button('download').disabled=true;
  try{
    const blob=await receiptPng(finalReceipt),url=URL.createObjectURL(blob);
    const a=document.createElement('a');a.href=url;a.download='this-meeting-costs-receipt.png';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),60_000);set('copy-status','Receipt image prepared.');
  } catch {set('copy-status','Could not generate the image. You can copy the receipt instead.');}
  finally{button('download').disabled=false;}
});
const imageButtons = ['share-card', 'copy-image', 'download-card', ...Object.keys(shareTargets).map(t => 'share-'+t)];
function resetShareOpen() {
  const link = el<HTMLAnchorElement>('share-open');
  link.hidden = true; link.removeAttribute('href');
}
function showShareOpen(target: ShareTarget) {
  const link = el<HTMLAnchorElement>('share-open');
  link.href = shareTargets[target].url;
  link.textContent = 'Open ' + shareTargets[target].label + ' ↗';
  link.hidden = false;
}
function clearShare() {
  currentShare=null;shareFile=null;
  if(sharePreviewUrl) URL.revokeObjectURL(sharePreviewUrl);
  sharePreviewUrl=null;
  const img=el<HTMLImageElement>('share-preview');img.hidden=true;img.removeAttribute('src');img.alt='';
  el('share-card-placeholder').hidden=false;set('share-card-placeholder','Preparing your share card…');
  for(const id of imageButtons) button(id).disabled=true;
  resetShareOpen();
  set('share-status','');
}
async function prepareShare(r: Receipt) {
  clearShare();
  const summary=shareSummary(r,window.location.href);
  currentShare=summary;
  try {
    const image=await shareCardPng(summary);
    if(currentShare!==summary) return;
    shareFile=new File([image],'this-meeting-costs-share.png',{type:'image/png'});
    sharePreviewUrl=URL.createObjectURL(shareFile);
    const img=el<HTMLImageElement>('share-preview');
    img.alt=`This meeting cost an estimated ${summary.cost} (${summary.currency}) in ${summary.duration}, ${summary.attendees} attendees. Hope we aligned.`;
    img.src=sharePreviewUrl;img.hidden=false;
    el('share-card-placeholder').hidden=true;
    for(const id of imageButtons) button(id).disabled=false;
  } catch {
    if(currentShare===summary) {
      set('share-card-placeholder','Image unavailable. You can still copy the caption or full receipt.');
      set('share-status','Could not generate the share card.');
    }
  }
}
function downloadShareCard() {
  if(!shareFile||!sharePreviewUrl)return;
  const a=document.createElement('a');a.href=sharePreviewUrl;a.download=shareFile.name;a.click();
}
button('download-card').addEventListener('click',()=>{
  downloadShareCard();set('share-status','Share card prepared for download.');
});
async function copyCard(file: File): Promise<boolean> {
  try {
    if (!navigator.clipboard?.write || typeof ClipboardItem === 'undefined') return false;
    await navigator.clipboard.write([new ClipboardItem({'image/png':file})]);
    return true;
  } catch { return false; }
}
async function shareImage(target?: ShareTarget, copyOnly = false) {
  const file = shareFile;
  if (!file) return;
  resetShareOpen();set('share-status','');
  if (!copyOnly) {
    try {
      // Prepared before the click to preserve direct user activation.
      if (navigator.share && navigator.canShare?.({files:[file]})) {
        await navigator.share({files:[file]});
        if (shareFile===file) set('share-status','Share menu closed. Your device handles the rest.');
        return;
      }
    } catch (error) {
      if (shareFile!==file || (error instanceof DOMException && error.name==='AbortError')) return;
      // A device may reject file sharing even after canShare reports true.
    }
  }
  // Start clipboard write while this document still has focus. Open a blank
  // tab during the same click to avoid popup blocking after the await.
  const copying = copyCard(file);
  let popup: Window | null = null;
  if (target && !copyOnly) {
    try { popup = window.open('about:blank', '_blank'); if (popup) popup.opener = null; } catch { /* manual link remains */ }
  }
  const copied = await copying;
  if (shareFile !== file) { popup?.close(); return; }
  let opened = false;
  if (popup && target) {
    try { popup.location.replace(shareTargets[target].url); opened = true; } catch { popup.close(); }
  }
  if (shareFile!==file) return;
  const destination = target ? shareTargets[target].label : 'your social app';
  if (copied) {
    set('share-status',copyOnly?'Receipt image copied. Paste it into a post or chat.':
      'Receipt image copied. '+(opened ? 'Paste it into '+destination+' (Ctrl+V or Cmd+V).' : 'Open '+destination+' and paste it, or download the card to attach it.'));
  } else {
    downloadShareCard();
    set('share-status','Receipt image prepared for download. Attach the PNG in '+destination+'.');
  }
  if(target) showShareOpen(target);
}
button('share-card').addEventListener('click',()=>void shareImage());
button('copy-image').addEventListener('click',()=>void shareImage(undefined,true));
for (const target of Object.keys(shareTargets) as ShareTarget[]) {
  button('share-'+target).addEventListener('click',()=>void shareImage(target));
}
button('copy-caption').addEventListener('click',async()=>{
  if(!currentShare)return;
  const value=shareCaption(currentShare);
  try {await navigator.clipboard.writeText(value);set('share-status','Caption copied. Paste it into your post.');}
  catch {
    const field=document.createElement('textarea');field.value=value;field.setAttribute('aria-label','Share caption');el('share-status').before(field);field.focus();field.select();
    try {if(document.execCommand('copy')){field.remove();set('share-status','Caption copied. Paste it into your post.');button('copy-caption').focus();return;}} catch { /* manual copy */ }
    set('share-status','Copy the selected caption manually.');
    field.addEventListener('blur',()=>field.remove(),{once:true});
  }
});
for(const card of document.querySelectorAll<HTMLButtonElement>('.cast-card')) card.addEventListener('click',()=>{persona=Number(card.dataset.persona);for(const other of document.querySelectorAll<HTMLButtonElement>('.cast-card')) other.setAttribute('aria-pressed',String(other===card));set('talking-head-label',officeNames[persona]!.toUpperCase()+' / TALKING HEAD');tick();});
options();syncControls();updateSummary();
initWall(() => timer.status === 'running');
setInterval(()=>{if(timer.status==='running')tick();},100);
document.addEventListener('visibilitychange',tick);
