'use strict';
const $ = id => document.getElementById(id);
let sequences = [], moves = [];
const kids = (el, tag) => el ? Array.from(el.children).filter(c => c.tagName === tag) : [];
const child = (el, tag) => kids(el, tag)[0];
const val = (el, tag) => child(el, tag)?.textContent.trim() || '';
function frame(el, tag) { const s = val(el, tag); return /^\d+$/.test(s) && Number.isSafeInteger(Number(s)) ? Number(s) : null; }
function parseTracks(seq, kind) {
  const media = child(child(seq, 'media'), kind);
  return kids(media, 'track').map((el, index) => {
    const t = {index, locked: val(el,'locked').toUpperCase()==='TRUE', enabled: val(el,'enabled').toUpperCase()!=='FALSE', unsafe:false, clips:[]};
    for (const node of Array.from(el.children)) {
      if (!['clipitem','transitionitem','generatoritem','gap','gapitem'].includes(node.tagName)) continue;
      const start=frame(node,'start'), end=frame(node,'end');
      if(start===null || end===null || end<=start) { t.unsafe=true; continue; }
      const id=node.getAttribute('id') || '';
      const linked=kids(node,'link').some(l => !id || val(l,'linkclipref')!==id);
      const nested=!!child(node,'sequence');
      t.clips.push({key:`${index}:${t.clips.length}`,name:val(node,'name')||node.tagName,start,end,original:index,track:index,blocked:node.tagName!=='clipitem'||linked||nested||val(node,'enabled').toUpperCase()==='FALSE'});
      if(node.tagName==='transitionitem') t.unsafe=true;
    }
    return t;
  });
}
const overlaps=(a,b)=>a.start<b.end && b.start<a.end;
function buildPlan(tracks, low, high) {
  const eligible=t=>t && !t.locked && t.enabled && !t.unsafe;
  const clips=tracks.flatMap(t=>t.clips.map(c=>({...c})));
  const targets=tracks.filter(t=>t.index>=low && t.index<=high && eligible(t)).map(t=>t.index);
  let counter=0;
  const candidates=clips.filter(c=>!c.blocked && targets.includes(c.original)).sort((a,b)=>a.start-b.start||a.original-b.original||a.end-b.end);
  for(const c of candidates) {
    const n=targets.length; if(n<2) break;
    const preferred=counter++%n;
    for(let i=0;i<n;i++) {
      const dest=targets[(preferred+i)%n];
      if(dest===c.track) continue;
      const a=Math.min(dest,c.track), b=Math.max(dest,c.track);
      // Do not cross locked/disabled/ambiguous lanes or any overlapping occupied lane.
      if(tracks.slice(a,b+1).some(t=>!eligible(t))) continue;
      if(clips.some(other=>other.key!==c.key && other.track>=a && other.track<=b && overlaps(c,other))) continue;
      // Also reject overlap with original occupants: suggestions can be followed individually.
      if(clips.some(other=>other.key!==c.key && other.original>=a && other.original<=b && overlaps(c,other))) continue;
      c.track=dest; break;
    }
  }
  return clips;
}
function render(id,tracks,clips,kind,changed) {
  const host=$(id); host.replaceChildren();
  const end=Math.max(1,...clips.map(c=>c.end));
  const order=kind==='video'?[...tracks].reverse():tracks;
  for(const t of order){
    const lane=document.createElement('div');lane.className='lane';
    const label=document.createElement('span');label.textContent=(kind==='video'?'V':'A')+(t.index+1)+(t.locked?' 🔒':'');
    const rail=document.createElement('div');rail.className='rail';
    for(const c of clips.filter(c=>(changed?c.track:c.original)===t.index)){
      const el=document.createElement('div');el.className='clip'+(c.blocked?' block':changed&&c.track!==c.original?' changed':'');
      el.style.left=100*c.start/end+'%';el.style.width=100*(c.end-c.start)/end+'%';el.textContent=c.name;el.title=`${c.name} — frames ${c.start}–${c.end}`;rail.append(el);
    }
    lane.append(label,rail);host.append(lane);
  }
}
function clearPlan(){moves=[];$('download').disabled=true;$('moves').replaceChildren();$('before').replaceChildren();$('after').replaceChildren();$('summary').textContent='No plan yet.';}
$('file').addEventListener('change',async()=>{
  clearPlan(); sequences=[];$('sequence').replaceChildren();$('sequence').disabled=true;$('plan').disabled=true;
  const f=$('file').files[0]; if(!f)return;
  try{
    if(f.size>50*1024*1024)throw Error('XML exceeds the 50 MB limit. Export a smaller sequence.');
    const doc=new DOMParser().parseFromString(await f.text(),'application/xml');
    if(doc.querySelector('parsererror')||doc.documentElement.tagName!=='xmeml')throw Error('Expected a valid xmeml / Final Cut Pro XML file.');
    sequences=Array.from(doc.getElementsByTagName('sequence')).filter(s=>child(s,'media') && !s.parentElement.closest('clipitem'));
    if(!sequences.length)throw Error('No top-level sequences with media found.');
    sequences.forEach((s,i)=>{const option=document.createElement('option');option.value=i;option.textContent=val(s,'name')||`Sequence ${i+1}`;$('sequence').append(option);});
    $('sequence').disabled=false;$('plan').disabled=false;$('status').textContent=`Loaded ${sequences.length} sequence(s). Nothing has been modified.`;
  }catch(err){$('status').textContent=err.message;}
});
for(const id of ['sequence','kind','first','last'])$(id).addEventListener('change',clearPlan);
$('plan').addEventListener('click',()=>{
  clearPlan();const kind=$('kind').value, seq=sequences[Number($('sequence').value)];if(!seq)return;
  const tracks=parseTracks(seq,kind), first=Number($('first').value),last=Number($('last').value);
  if(!Number.isInteger(first)||!Number.isInteger(last)||first<1||last<=first||last>tracks.length){$('summary').textContent=`Choose at least two existing ${kind} tracks (1–${tracks.length}).`;return;}
  const clips=buildPlan(tracks,first-1,last-1), prefix=kind==='video'?'V':'A';
  moves=clips.filter(c=>c.track!==c.original).map(c=>[c.name,c.start,c.end,prefix+(c.original+1),prefix+(c.track+1)]).sort((a,b)=>a[1]-b[1]);
  $('summary').textContent=`${clips.length} readable timeline items; ${moves.length} suggested moves. Uncertain, linked, disabled or transition-bearing lanes are handled conservatively. Timing is unchanged in the plan.`;
  render('before',tracks,clips,kind,false);render('after',tracks,clips,kind,true);
  for(const move of moves){const tr=document.createElement('tr');for(const v of move){const td=document.createElement('td');td.textContent=v;tr.append(td);}$('moves').append(tr);}
  $('download').disabled=!moves.length;
});
function csvCell(v){let s=String(v);if(/^[\s]*[=+\-@]/.test(s)||/^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';}
$('download').addEventListener('click',()=>{if(!moves.length)return;const csv=[['Clip','Start frame','End frame','From track','To track'],...moves].map(r=>r.map(csvCell).join(',')).join('\r\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='trackstagger-moves.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
