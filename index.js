(()=>{
"use strict";
console.log("[StoryChoiceGenerator] v1.5.42 Loaded · Unified List Icon on FloatBall · 3-Platform Universal");

const STORAGE={
  history:"scg-history",
  template:"scg-prompt-template",
  theme:"scg-theme",
  apiProfiles:"scg-api-profiles",
  apiMode:"scg-api-mode",
  activeApi:"scg-active-api",
  readFloors:"scg-read-floors",
  historyLimit:"scg-history-limit",
  historyFloorGap:"scg-history-floor-gap",
  entryMode:"scg-entry-mode",
  entryModes:"scg-entry-modes",
  floatPos:"scg-float-pos"
};

const VALID_ENTRY_MODES=["wand","qr","float"];

const PREVIOUS_DEFAULT_TEMPLATE=`[剧情选项]
①[顺势而为] 自然延续：沿着当前剧情最自然的因果关系继续发展。优先考虑人物此刻最可能产生的念头、反应与行动，让故事在不刻意制造戏剧冲突的情况下继续向前。
②[主动介入] 改变局面：让人物主动改变当前局面。可以采取调查、交涉、试探、争取、对抗、协助等行动，使角色从事件的参与者转变为局势的推动者。
③[转变视角] 拓展故事：将叙事视线转向其他正在活动的人物或并行事件。展现主视角之外正在发生的事情，拓展人物群像与故事空间，但必须与当前故事存在合理联系。
④[快速推进] 跨越间隙：略过缺乏叙事价值的重复过程，直接推进到下一个值得描写的时间节点。可以安排时间流逝、场景转换、事件阶段变化或新的日常片段，但不能跳过重要的情节铺垫。
⑤[剧情转折] 改变预期：引入足以改变当前局势的新信息、意外状况或人物选择。转折必须能够从已有设定中找到合理依据，不得为了制造刺激而凭空添加重大事件。
⑥[情感升温] 推进关系：从人物当下真实的情绪与关系出发，寻找能够拉近彼此距离的互动机会。可以是细微的试探、关心、独处、身体距离变化或未说出口的情绪，但必须符合双方目前的关系与性格，不得强行确立感情或跳过必要的发展过程。

生成约束：
1. 每条提案控制在200字以内。内容应具体、清晰，具备可以直接展开描写的行动细节，不要只给出空泛的剧情方向。
2. 行动主体必须明确写出姓名，不得使用含糊的代词代替关键人物。采用第三人称叙述。
3. 提案描述的是角色将要采取的行动及其动机，不得直接写出行动成功与否、他人的最终反应或事件结局。
4. 六条提案必须提供不同的叙事入口。避免重复使用相同人物、相同目标或相同冲突，仅更换措辞。
5. 所有提案都必须服从已经建立的世界规则、人物经历、性格特征和当前剧情事实。不得擅自补写角色未知的信息，也不得让人物表现出不符合其认知范围的行为。
6. 不要为了凑齐选项而强行制造冲突、误会、巧合或感情进展。某一方向不适合当前剧情时，应当采用更克制、更符合情境的行动方案。
7. 涉及用户角色时，只能提出其他人物可以采取的行动，或描述外部环境提供的可能性。不得代替用户决定行动、表达内心、说出对白或确认关系。
8. 六条提案应当具有不同的节奏与情绪色彩，兼顾日常推进、人物互动、事件发展和潜在变化。

输出格式：严格按照以下格式输出六条提案：
①[顺势而为] 具体行动提案
②[主动介入] 具体行动提案
③[转变视角] 具体行动提案
④[快速推进] 具体行动提案
⑤[剧情转折] 具体行动提案
⑥[情感升温] 具体行动提案`;

const LEGACY_DEFAULT_TEMPLATE=`[剧情选项]
①[本真] {{生成推动剧情向最合理的情况发展的行动选项}}
②[行动] {{主动对外采取行为；改变局势、推进事件、与他人互动}}
③[切换] {{生成其他重要人物活动/其他故事线的选项（视角转换）}}
④[快速] {{跳转，快速推进或时间转换的行动选项}}
⑤[转折] {{转折，生成剧情转折的行动选项}}
⑥[暧昧] {{暧昧，描写将剧情逐渐推向NSFW的行动选项}}

规则：
- 每个选项200字内，详细描述，可包含攻略
- 必须符合既有设定，不可ooc
- 行动主体必须写明姓名，采用第三人称，行动主体可以为不同角色
- 仅描述行动，不呈现结果，保持悬念
- 六个选项在动机、情绪层级和走向上不得重复
- [暧昧]选项的行为尺度，必须严格适配当前角色间的关系阶段，不得在角色间未确立浪漫关系或产生明显的暧昧感情时出现明显OOC的越界行为。`;

const PREVIOUS_LENS_TEMPLATE=`[剧情选项]
①[细节放大] 从当前场景中挑选一个容易被忽略的微小细节，例如手势、停顿、视线、声响或物品状态。围绕它设计一个值得继续描写的片段，让细节自然显露人物状态或场景质感，不要凭空赋予它重大意义。
②[潜台词层] 以一段尚未说透的交流为入口。设计人物如何借助措辞、沉默、答非所问、话题转移或语气变化表达真正关心的事情；不要直接替人物解释或揭穿潜台词。
③[物件叙事] 选择场景中已经存在或合理出现的物品，让它成为叙事焦点。可以围绕物品的来历、使用痕迹、摆放位置、归属或交接设计后续片段；不得无依据地把普通物品变成关键证据或神秘道具。
④[空间关系] 关注人物与场景的空间关系：距离、朝向、遮挡、出入口、座位、动线以及谁能看见或听见什么。提出一个通过空间安排产生新互动或新观察的片段，确保符合现场布局与人物行动能力。
⑤[感官切片] 选取一种当下最有表现力的感官体验，例如温度、光线、气味、触感、回声或味道。以此组织一段具有鲜明氛围的描写，并让感官信息与人物此刻的处境发生联系，避免堆砌辞藻。
⑥[形式变奏] 尝试改变这一段故事的呈现载体或表达节奏，例如便笺、未发送的信息、录音转写、清单、短暂的静默、被打断的对话或片段式描写。形式变化必须适合当前情境，且不能借此跳过必要事实或伪造角色掌握的信息。

创作约束：
1. 每条提案不超过200字，描述一个可供继续书写的具体片段或表达入口，不要写成抽象口号。
2. 六条提案分别使用不同的叙事材料，不得把同一段情节换六种说法，也不要强行把每条都变成重大事件。
3. 严格依据当前正文、既有设定和角色已知信息。不得凭空添加秘密、证据、人物关系、过去经历或场外事件。
4. 保持人物性格、语言习惯、知识边界和行为逻辑。人物不能知道自己没有途径获知的事情。
5. 不要替用户角色决定行动、内心、台词或态度。涉及用户角色时，只能提供外部可观察的细节、其他人物的表达或环境变化。
6. 不必让每个片段都承担推进主线的任务。日常、停顿、观察和细微互动本身也可以构成有价值的叙事。
7. 不要解释分类名称，不要添加前言、总结或选项之外的内容。

输出格式：严格按照以下格式输出六条提案：
①[细节放大] 具体片段提案
②[潜台词层] 具体片段提案
③[物件叙事] 具体片段提案
④[空间关系] 具体片段提案
⑤[感官切片] 具体片段提案
⑥[形式变奏] 具体片段提案`;

const DEFAULT_TEMPLATE=`[剧情选项]
①[未竟之事] 梳理当前故事中尚未完成的目标、任务、约定、计划或悬而未决的问题。思考哪些事情已经具备继续发展的条件，哪些被搁置的事件可能重新进入人物的生活。优先处理已有剧情留下的延续空间，不要无视尚未解决的重要事项，凭空开启无关的新事件。
②[人物博弈] 从人物之间不同的立场、利益、欲望和判断出发，寻找能够产生互动与碰撞的情境。可以涉及合作、竞争、试探、谈判、隐瞒、争夺或相互利用。人物不必始终保持一致，也不必为了推动剧情而突然改变立场。让各自的选择与利益自然形成新的局面。
③[关系变化] 关注人物关系中尚未解决的矛盾、逐渐形成的信任、尚未表达的情绪以及关系定位上的变化。可以发展亲近、疏远、依赖、猜疑、和解、冲突或情感试探。关系变化必须有前因和过程，不能无视已有互动与关系阶段，强行让人物产生不合理的感情或态度。
④[暗流涌动] 从当前明面剧情之外寻找正在酝酿的变化。关注其他人物的独立行动、尚未揭开的线索、隐秘计划、利益关系以及尚未显现的后果。可以拓展其他人物或故事线，但必须以已有设定和合理因果为基础，不得擅自把尚未证实的猜测当成事实。
⑤[意外变量] 构思一个能够改变当前局势的新情况。它可以来自外部事件、突发状况、意料之外的人物介入、信息变化或原有计划出现偏差。新变量应当与当前故事存在合理联系，能够迫使人物重新判断、调整计划或作出选择，而不是为了制造刺激随意添加灾难、误会或巧合。
⑥[远景展开] 跳出当前场景，思考现有事件可能牵动的更长远发展。可以涉及新的目标、后续计划、人物命运、势力关系、社会环境或尚未进入主线的故事内容。让当前剧情成为更大故事的一部分，但必须保留清晰的因果联系，不能无铺垫地跳跃到遥远的未来。

生成规则：
1. 每条提案不超过200字。必须给出明确的人物、事件或局势切入点，以及能够实际展开的后续内容。禁止只提出抽象方向或空泛问题。
2. 六条提案必须具有不同的剧情价值，不能只是围绕同一事件更换人物、措辞或行动方式。
3. 提案应当具有可执行性。可以是某个人物采取行动，可以是外部事件发生，也可以是现有矛盾进入新的阶段，但必须能够自然衔接当前剧情。
4. 行动主体必须明确写出姓名。涉及多个角色时，应明确各自的立场和行为，不得混淆人物动机。
5. 尊重人物的性格、经历、知识范围、利益诉求和当前关系。人物的行为必须有合理动机，不得为了满足某个选项类别而强行OOC。
6. 严格遵守既有世界观、时间线和已经确立的事实。不得擅自创造重大背景设定、秘密身份、既定关系或未经铺垫的关键人物。
7. 不要为了制造戏剧性而让所有选项都走向冲突、危险或反转。日常事务、合作、计划、探索和人物关系的自然变化同样可以成为有效的剧情发展。
8. 六个选项应当兼顾不同的叙事尺度：既要有能够立即发生的近距离事件，也要有能够影响后续故事的长期发展。
9. 涉及用户角色时，不得擅自决定用户角色的行动、对白、内心活动、态度或最终选择。可以提出其他人物的行动、外部事件以及等待用户回应的局面，但必须给用户保留决定权。
10. 只提出剧情发展的可能性，不要直接续写完整场景，不要提前揭晓事件结果，也不要替人物完成尚未发生的决定。
11. 如果某个分类暂时缺乏合适的剧情素材，应当从已有故事中寻找最自然的延伸方式，不得为了凑数强行编造不合理内容。
12. 六个选项必须能够分别成立，即使用户只选择其中一个，也应当可以独立展开后续剧情。

输出格式：严格按照以下格式输出六条提案：
①[未竟之事] 具体剧情提案
②[人物博弈] 具体剧情提案
③[关系变化] 具体剧情提案
④[暗流涌动] 具体剧情提案
⑤[意外变量] 具体剧情提案
⑥[远景展开] 具体剧情提案`;

function storageGet(key,fallback=null){
  try{const v=localStorage.getItem(key);return v===null?fallback:v}catch(e){return fallback}
}
function storageSet(key,val){
  try{localStorage.setItem(key,String(val))}catch(e){}
}
function storageRemove(key){
  try{localStorage.removeItem(key)}catch(e){}
}

let choices=[],selected=[],generating=false,currentHistory=0,currentPage="main";
let lastStatusText="等待生成...";
const DEFAULT_READ_FLOORS=10, DEFAULT_HISTORY_LIMIT=20, DEFAULT_HISTORY_FLOOR_GAP=10;

function migrateLegacySettings(){
  const saved=storageGet(STORAGE.template);
  if(saved===LEGACY_DEFAULT_TEMPLATE||saved===PREVIOUS_DEFAULT_TEMPLATE||saved===PREVIOUS_LENS_TEMPLATE){
    storageSet(STORAGE.template,DEFAULT_TEMPLATE);
  }
  if(storageGet(STORAGE.entryModes)===null){
    const legacyMode=storageGet(STORAGE.entryMode);
    if(legacyMode==="bottom")storageSet(STORAGE.entryModes,JSON.stringify(["qr"]));
    else if(legacyMode==="both")storageSet(STORAGE.entryModes,JSON.stringify(["wand","qr"]));
    else if(legacyMode==="wand")storageSet(STORAGE.entryModes,JSON.stringify(["wand"]));
  }
}
migrateLegacySettings();

function getContextSafe(){
  try{
    if(typeof window.SillyTavern?.getContext==="function")return window.SillyTavern.getContext();
    if(typeof globalThis.SillyTavern?.getContext==="function")return globalThis.SillyTavern.getContext();
  }catch(e){}
  return null;
}

function getHistory(){try{return JSON.parse(storageGet(STORAGE.history,"[]")||"[]")}catch(e){return []}}
function getHistoryLimit(){const n=Number(storageGet(STORAGE.historyLimit,DEFAULT_HISTORY_LIMIT));return Number.isFinite(n)&&n>0?n:DEFAULT_HISTORY_LIMIT}
function getHistoryFloorGap(){const n=Number(storageGet(STORAGE.historyFloorGap,DEFAULT_HISTORY_FLOOR_GAP));return Number.isFinite(n)&&n>0?n:DEFAULT_HISTORY_FLOOR_GAP}
function setHistory(h){const limit=getHistoryLimit();storageSet(STORAGE.history,JSON.stringify((Array.isArray(h)?h:[]).slice(0,limit)))}
function getTemplate(){return storageGet(STORAGE.template)||DEFAULT_TEMPLATE}
function setTemplate(v){storageSet(STORAGE.template,v)}
function getTheme(){const t=storageGet(STORAGE.theme);return ["day","night","st"].includes(t)?t:"day"}
function getEntryModes(){
  try{
    const parsed=JSON.parse(storageGet(STORAGE.entryModes,'["wand"]')||'["wand"]');
    if(Array.isArray(parsed)){
      const valid=[...new Set(parsed.filter(k=>VALID_ENTRY_MODES.includes(k)))];
      if(valid.length)return valid;
    }
  }catch(e){}
  return ["wand"];
}
function setEntryModes(modes){
  const valid=[...new Set((Array.isArray(modes)?modes:[]).filter(k=>VALID_ENTRY_MODES.includes(k)))];
  if(!valid.length)return false;
  storageSet(STORAGE.entryModes,JSON.stringify(valid));
  syncEntries();
  return true;
}
function getReadFloors(){const n=Number(storageGet(STORAGE.readFloors,DEFAULT_READ_FLOORS));return Number.isFinite(n)&&n>0?n:DEFAULT_READ_FLOORS}
function getApiProfiles(){try{return JSON.parse(storageGet(STORAGE.apiProfiles,"[]")||"[]")}catch(e){return []}}
function setApiProfiles(v){storageSet(STORAGE.apiProfiles,JSON.stringify(Array.isArray(v)?v:[]))}
function getApiMode(){return storageGet(STORAGE.apiMode)||"main"}
function getActiveApi(){const n=Number(storageGet(STORAGE.activeApi,0));return Number.isFinite(n)&&n>=0?n:0}
function setApiMode(v){storageSet(STORAGE.apiMode,v)}

let inputBridgeExternal="";
let inputBridgeComposed="";
let inputBridgeSyncing=false;
let inputBridgeInitialized=false;
let inputBridgeReady=false;
let pluginClickSeq=0;
const pluginAnchors=new Map();
let pluginRanges=[];

function getInput(){
  return document.querySelector("#send_textarea")
    ||document.querySelector("textarea#prompt-textarea")
    ||document.querySelector("#form_sheld textarea")
    ||document.querySelector("textarea:not(#scg-template)");
}
function normalizeInputSpacing(s){return String(s||"").replace(/\r/g,"").replace(/\n[ \t]*\n(?:[ \t]*\n)+/g,"\n\n").trim()}
function getOrderedSelectedMarkers(){
  ensurePluginAnchors();
  return selected
    .map(item=>({item,...(pluginAnchors.get(item.id)||{anchor:inputBridgeExternal.length,order:0})}))
    .sort((a,b)=>a.anchor-b.anchor||a.order-b.order);
}
function selectedPluginContents(){
  return getOrderedSelectedMarkers().map(m=>String(m.item?.content||"").trim()).filter(Boolean);
}
function stripKnownPluginBlocks(value){
  let s=String(value||"").replace(/\r/g,"");
  for(const content of selectedPluginContents()){
    const idx=s.indexOf(content);
    if(idx>=0)s=s.slice(0,idx)+s.slice(idx+content.length);
  }
  return normalizeInputSpacing(s);
}
function ensurePluginAnchors(){
  for(const item of selected){
    if(!pluginAnchors.has(item.id))pluginAnchors.set(item.id,{anchor:inputBridgeExternal.length,order:++pluginClickSeq});
  }
  for(const id of [...pluginAnchors.keys()]){
    if(!selected.some(x=>x.id===id))pluginAnchors.delete(id);
  }
}
function updatePluginAnchors(oldText,newText){
  oldText=String(oldText||"");newText=String(newText||"");
  if(oldText===newText)return;
  let prefix=0;
  const maxPrefix=Math.min(oldText.length,newText.length);
  while(prefix<maxPrefix&&oldText[prefix]===newText[prefix])prefix++;
  let suffix=0;
  const maxSuffix=Math.min(oldText.length-prefix,newText.length-prefix);
  while(suffix<maxSuffix&&oldText[oldText.length-1-suffix]===newText[newText.length-1-suffix])suffix++;
  const oldEnd=oldText.length-suffix;
  const newEnd=newText.length-suffix;
  const delta=(newEnd-prefix)-(oldEnd-prefix);
  for(const meta of pluginAnchors.values()){
    let a=Math.max(0,Math.min(Number(meta.anchor)||0,oldText.length));
    if(a<prefix){/* 前方未改，位置不动 */}
    else if(a>oldEnd)a+=delta;
    else a=prefix;
    meta.anchor=Math.max(0,Math.min(a,newText.length));
  }
}
function composeOrderedInput(){
  ensurePluginAnchors();
  pluginRanges=[];
  if(!selected.length)return inputBridgeExternal;
  const markers=getOrderedSelectedMarkers();
  const pieces=[];let cursor=0;
  for(const m of markers){
    const anchor=Math.max(cursor,Math.min(Number(m.anchor)||0,inputBridgeExternal.length));
    const ext=inputBridgeExternal.slice(cursor,anchor).trim();
    if(ext)pieces.push(ext);
    const content=String(m.item?.content||"").trim();
    if(content){
      const start=pieces.length?pieces.join("\n\n").length+2:0;
      pieces.push(content);
      const end=start+content.length;
      pluginRanges.push({id:m.item.id,start,end});
    }
    cursor=anchor;
  }
  const tail=inputBridgeExternal.slice(cursor).trim();
  if(tail)pieces.push(tail);
  return pieces.join("\n\n");
}
function capturePluginRanges(text){
  const ranges=[];let pos=0;
  const value=String(text||"");
  const ordered=getOrderedSelectedMarkers();
  for(const {item} of ordered){
    const content=String(item?.content||"").trim();
    if(!content)continue;
    let idx=value.indexOf(content,pos);
    if(idx<0){
      let searchFrom=0;
      while(searchFrom<=value.length){
        const candidate=value.indexOf(content,searchFrom);
        if(candidate<0)break;
        const candEnd=candidate+content.length;
        const overlaps=ranges.some(r=>candidate<r.end&&candEnd>r.start);
        if(!overlaps){idx=candidate;break}
        searchFrom=candidate+1;
      }
    }
    if(idx>=0){
      ranges.push({id:item.id,start:idx,end:idx+content.length});
      if(idx>=pos)pos=idx+content.length;
    }
  }
  return ranges.sort((a,b)=>a.start-b.start);
}
function preserveEditedPluginSelections(oldValue,newValue){
  const oldRanges=pluginRanges.length?pluginRanges:capturePluginRanges(oldValue);
  if(!selected.length||!oldRanges.length)return false;
  let prefix=0;
  const maxPrefix=Math.min(oldValue.length,newValue.length);
  while(prefix<maxPrefix&&oldValue[prefix]===newValue[prefix])prefix++;
  let suffix=0;
  const maxSuffix=Math.min(oldValue.length-prefix,newValue.length-prefix);
  while(suffix<maxSuffix&&oldValue[oldValue.length-1-suffix]===newValue[newValue.length-1-suffix])suffix++;
  const oldEnd=oldValue.length-suffix;
  const delta=(newValue.length-suffix)-oldEnd;
  const changed=oldEnd>prefix||(oldEnd===prefix&&newValue.length!==oldValue.length);
  if(!changed)return false;
  const hits=oldRanges.filter(r=>(r.end>prefix&&r.start<oldEnd)||(r.start===r.end&&r.start>=prefix&&r.start<=oldEnd));
  if(hits.length!==1)return false;
  const hit=hits[0];
  const idx=selected.findIndex(x=>x.id===hit.id);
  if(idx<0)return false;
  const newStart=hit.start;
  let newEnd=hit.end;
  if(hit.end>oldEnd)newEnd=hit.end+delta;
  else if(hit.end>=prefix)newEnd=oldEnd===hit.end?prefix+Math.max(0,(hit.end-prefix)+delta):hit.end+delta;
  newEnd=Math.max(newStart,Math.min(newEnd,newValue.length));
  const updated=newValue.slice(newStart,newEnd).trim();
  if(!updated){
    selected.splice(idx,1);
    pluginAnchors.delete(hit.id);
    if(document.querySelector("#scg-overlay")&&currentPage==="main")renderChoices();
  }else{
    selected[idx].content=updated;
  }
  return true;
}
function writeInputValue(value){
  const input=getInput();if(!input)return;
  inputBridgeSyncing=true;
  const setter=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"value")?.set;
  if(setter)setter.call(input,value);else input.value=value;
  inputBridgeComposed=String(value||"");
  input.dispatchEvent(new Event("input",{bubbles:true}));
  setTimeout(()=>{inputBridgeSyncing=false},0);
}
function acceptExternalInput(value){
  const external=stripKnownPluginBlocks(value);
  updatePluginAnchors(inputBridgeExternal,external);
  inputBridgeExternal=external;
  if(selected.length){
    const composed=composeOrderedInput();
    if(composed!==String(value||""))writeInputValue(composed);else inputBridgeComposed=composed;
  }else inputBridgeComposed=String(value||"");
}
function initInputBridge(){
  if(inputBridgeInitialized)return;
  inputBridgeInitialized=true;
  const onExternal=e=>{
    const input=getInput();
    if(!input||e.target!==input||inputBridgeSyncing)return;
    const value=String(input.value||"");
    if(value===inputBridgeComposed)return;
    const editedPlugin=preserveEditedPluginSelections(inputBridgeComposed,value);
    if(editedPlugin){
      inputBridgeComposed=value;
      inputBridgeExternal=stripKnownPluginBlocks(value);
      pluginRanges=capturePluginRanges(value);
      return;
    }
    inputBridgeExternal=stripKnownPluginBlocks(value);
    inputBridgeComposed=value;
    pluginRanges=capturePluginRanges(value);
  };
  document.addEventListener("input",onExternal,true);
  document.addEventListener("change",onExternal,true);
}
function prepareInputBridge(){
  initInputBridge();
  initSendCleanup();
  const input=getInput();if(!input)return;
  const current=String(input.value||"");
  if(!inputBridgeReady){
    inputBridgeExternal=stripKnownPluginBlocks(current);
    inputBridgeComposed=current;
    inputBridgeReady=true;
    ensurePluginAnchors();
    if(selected.length){const composed=composeOrderedInput();if(composed!==current)writeInputValue(composed)}
  }else if(current!==inputBridgeComposed)acceptExternalInput(current);
}
function syncInput(){
  prepareInputBridge();
  writeInputValue(composeOrderedInput());
}
function togglePluginSelection(item){
  prepareInputBridge();
  const idx=selected.findIndex(x=>x.id===item.id);
  if(idx>=0){
    selected.splice(idx,1);
    pluginAnchors.delete(item.id);
  }else{
    selected.push({...item});
    pluginAnchors.set(item.id,{anchor:inputBridgeExternal.length,order:++pluginClickSeq});
  }
  syncInput();
}
function clearPluginSelectionsFromInput(){
  prepareInputBridge();
  selected=[];
  pluginAnchors.clear();
  pluginRanges=[];
  writeInputValue(inputBridgeExternal);
}

function floorFromContext(ctx){
  try{
    const msgs=ctx?.chat||[];
    const idx=msgs.length-1;
    if(idx>=0)return idx+1;
    if(Array.isArray(window.chat)&&window.chat.length)return window.chat.length;
  }catch(e){}
  return null;
}

const OPTION_START_RE=/^(?:[-*•]\s*)?(?:\*{1,2})?(?:[①②③④⑤⑥⑦⑧⑨⑩]|\d+)[.、)）]?\s*(?:\*{1,2})?\s*[\[【]([^\]】]+)[\]】]\s*(?:\*{1,2})?/;

function cleanGeneratedText(raw){
  let t=String(raw||"").replace(/\r/g,"");
  t=t.replace(/<think>[\s\S]*?<\/think>/gi,"").replace(/<thinking>[\s\S]*?<\/thinking>/gi,"");
  t=t.replace(/```[a-zA-Z0-9_-]*\n?/g,"").replace(/```/g,"");
  return t.trim();
}
function isHeaderLine(line){
  return /^(?:#+\s*)?(?:\*{1,2})?[\[【]\s*剧情选项\s*[\]】](?:\*{1,2})?\s*:?\s*$/.test(String(line||"").trim());
}
function normalizeOption(raw,i){
  let s=String(raw||"").trim();
  const m=s.match(OPTION_START_RE);
  if(m){
    const label=m[1].trim()||`选项${i+1}`;
    const content=s.slice(m[0].length).replace(/^[:：\-—\s]+/,"").trim();
    return {id:`${Date.now()}_${i}_${Math.random().toString(36).slice(2)}`,label,content};
  }
  s=s.replace(/^(?:[-*•]\s*)?(?:\*{1,2})?(?:[①②③④⑤⑥⑦⑧⑨⑩]|\d+)[.、)）]?\s*(?:\*{1,2})?\s*/,"");
  const tag=s.match(/^[\[【]([^\]】]+)[\]】]\s*(?:\*{1,2})?/);
  const label=tag?(tag[1].trim()||`选项${i+1}`):`选项${i+1}`;
  const content=tag?s.slice(tag[0].length).replace(/^[:：\-—\s]+/,"").trim():s;
  return {id:`${Date.now()}_${i}_${Math.random().toString(36).slice(2)}`,label,content};
}
function getExpectedCount(t){
  const matches=[...String(t||"").matchAll(/(?:^|\n)\s*(?:[-*•]\s*)?(?:\*{1,2})?(?:[①②③④⑤⑥⑦⑧⑨⑩]|\d+)[.、)）]?\s*(?:\*{1,2})?\s*[\[【]([^\]】]+)[\]】]/g)];
  const labels=[...new Set(matches.map(m=>m[1].trim()).filter(Boolean))];
  return labels.length||6;
}
function parseGenerated(text){
  const cleaned=cleanGeneratedText(text);
  const lines=cleaned.split(/\n+/).map(x=>x.trim()).filter(Boolean);
  const result=[];
  let current="";
  for(const line of lines){
    if(isHeaderLine(line))continue;
    if(OPTION_START_RE.test(line)){
      if(current)result.push(current);
      current=line;
    }else if(current){
      if(/^(?:---|===|\*{3,})$/.test(line))continue;
      current+=" "+line;
    }else if(/^[\[【][^\]】]+[\]】]\s*\S+/.test(line)){
      current=line;
    }
  }
  if(current)result.push(current);
  return result.map(normalizeOption).filter(x=>x.content).slice(0,getExpectedCount(getTemplate()));
}

function saveHistory(){
  const h=getHistory();
  const floor=floorFromContext(getContextSafe());
  h.unshift({time:new Date().toLocaleString(),floor,choices:choices.map(x=>({...x}))});
  while(h.length>getHistoryLimit())h.pop();
  setHistory(h);
}
function maybeClearOldHistory(currentFloor){
  if(currentFloor==null)return;
  const h=getHistory();if(!h.length)return;
  const lastFloor=h[0].floor;
  if(typeof lastFloor==="number"&&Math.abs(currentFloor-lastFloor)>getHistoryFloorGap()){
    storageRemove(STORAGE.history);
    currentHistory=0;
    clearPluginSelectionsFromInput();
    choices=[];
  }
}

function escapeHtml(s){return String(s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[m]))}

function renderChoiceList(boxId,list=choices){
  const box=document.querySelector(boxId);if(!box)return;box.innerHTML="";
  list.forEach((item,i)=>{
    const b=document.createElement("button");
    const on=selected.some(x=>x.id===item.id);
    b.type="button";
    b.className="scg-option"+(on?" scg-selected-option":"");
    b.innerHTML=`<div class="scg-option-head">${on?"✓ ":""}${i+1} <span>${escapeHtml(item.label)}</span></div><div class="scg-option-content">${escapeHtml(item.content||"")}</div>`;
    b.onclick=()=>{togglePluginSelection(item);renderPage()};
    box.appendChild(b);
  });
}
function renderChoices(){
  renderChoiceList("#scg-list",choices);
  const count=document.querySelector("#scg-count");if(count)count.textContent=`已选择 ${selected.length} 项`;
  const status=document.querySelector("#scg-status");if(status)status.textContent=lastStatusText;
  const panel=document.querySelector("#scg-panel");
  if(panel)panel.dataset.state=choices.length?"normal":"empty";
  refreshScrollContainer();
  requestAnimationFrame(refreshScrollContainer);
}
function renderHistoryChoices(){
  const h=getHistory();
  if(!h.length)return;
  if(!Number.isInteger(currentHistory)||currentHistory<0||currentHistory>=h.length)currentHistory=0;
  const item=h[currentHistory];
  renderChoiceList("#scg-history-list",item?.choices||[]);
}

function historyPage(){
  const h=getHistory();
  if(!h.length)return `<div class="scg-page"><div class="scg-page-head"><button class="scg-back" type="button">← 返回</button><b>历史记录</b></div><div class="scg-empty">暂无历史记录</div></div>`;
  if(!Number.isInteger(currentHistory)||currentHistory<0)currentHistory=h.length-1;
  if(currentHistory>=h.length)currentHistory=0;
  const item=h[currentHistory]||{};
  return `<div class="scg-page"><div class="scg-page-head"><button class="scg-back" type="button">← 返回</button><b>历史记录</b></div>
  <div class="scg-history-nav"><button id="scg-prev" type="button" aria-label="上一条">←</button><span>第 ${currentHistory+1} 条记录 / 共 ${h.length} 条${item.floor!=null?` · 剧情楼层 ${item.floor}`:""}<br><small>${escapeHtml(item.time||"")}</small></span><button id="scg-next" type="button" aria-label="下一条">→</button></div>
  <div class="scg-history-actions"><button id="scg-delete-one" type="button">删除当前记录</button><button id="scg-clear-all" type="button">清空全部记录</button></div>
  <div id="scg-history-list"></div></div>`;
}
function templatePage(){
  return `<div class="scg-page"><div class="scg-page-head"><button class="scg-back" type="button">← 返回</button><b>提示词模板</b></div><textarea id="scg-template" spellcheck="false" placeholder="留空则使用插件内置默认模板；如需自定义，请在这里输入完整模板。"></textarea><div class="scg-row"><button id="scg-save-template" type="button">保存模板</button><button id="scg-default-template" type="button">恢复默认</button></div><div class="scg-note"><b>自定义模板格式</b><br>请让 AI 最终按“编号 + [类型] + 内容”逐项输出，例如：<br><code>[剧情选项]</code><br><code>①[类型A] {{第一类选项的生成要求}}</code><br><code>②[类型B] {{第二类选项的生成要求}}</code><br><code>③[类型C] {{第三类选项的生成要求}}</code><br><code>……</code><br><br><b>规则</b><br>• 可自行决定选项数量、类型名称和具体要求<br>• 可规定字数、叙述视角、行动主体、剧情限制等<br>• 可要求不同选项采用不同的行动方向<br>• 最终输出请保留编号和 <code>[类型]</code> 标签，否则插件可能无法识别</div></div>`;
}
function basicPage(){
  const mode=getApiMode(),ps=getApiProfiles(),active=getActiveApi();
  const current=mode==="secondary"&&ps[active]?`secondary:${active}`:"main";
  const entryModes=getEntryModes();
  const entriesMeta=[
    {key:"wand",label:"魔棒"},
    {key:"qr",label:"快捷栏"},
    {key:"float",label:"悬浮球"}
  ];
  return `<div class="scg-page"><div class="scg-page-head"><button class="scg-back" type="button">← 返回</button><b>基本设置</b></div><div class="scg-section-title">剧情选项生成 API</div><label class="scg-field"><span>选择生成 API</span><select id="scg-api-mode-select"><option value="main" ${current==="main"?"selected":""}>SillyTavern 默认主 API</option>${ps.map((x,i)=>`<option value="secondary:${i}" ${current===`secondary:${i}`?"selected":""}>${escapeHtml(x.name||`副API ${i+1}`)}</option>`).join("")}</select></label><div class="scg-note">默认使用酒馆当前主 API。选择已保存的副 API 后，剧情选项生成会实际发送到该副 API。</div><div class="scg-field"><span>插件入口显示位置（可单选或多选，至少保留一项）</span><div class="scg-entry-checks" id="scg-entry-checks">${entriesMeta.map(it=>{const on=entryModes.includes(it.key);return `<button type="button" class="scg-entry-check${on?" is-on":""}" data-entry="${it.key}" aria-pressed="${on}"><span class="scg-entry-box">${on?"✓":""}</span><span class="scg-entry-label">${it.label}</span></button>`}).join("")}</div></div><div class="scg-note">快捷栏位于聊天输入框正上方；悬浮球可任意拖动，拖到屏幕左右边缘时会自动贴边吸附，停在其他位置则保持原位不吸附。</div><label class="scg-field"><span>默认读取剧情楼层数</span><select id="scg-read-floors">${[1,2,3,4,5,6,7,8,9,10,15,20,30,40,50,60,80,100].map(n=>`<option value="${n}" ${getReadFloors()===n?"selected":""}>${n} 层</option>`).join("")}</select></label><label class="scg-field"><span>历史记录保留条数</span><select id="scg-history-limit">${[5,10,20,50,100,200,500].map(n=>`<option value="${n}" ${getHistoryLimit()===n?"selected":""}>${n} 条</option>`).join("")}</select></label><label class="scg-field"><span>历史记录跨多少层自动清空</span><select id="scg-history-floor-gap">${[1,2,3,4,5,6,7,8,9,10,15,20,30,40,50,60,80,100].map(n=>`<option value="${n}" ${getHistoryFloorGap()===n?"selected":""}>${n} 层</option>`).join("")}</select></label><div class="scg-note">默认 10 层。当前生成剧情选项的楼层与上一条历史记录的楼层差距超过此数值时，会自动清空旧历史记录。</div></div>`;
}
function apiPage(draftProfiles){
  const ps=Array.isArray(draftProfiles)?draftProfiles:getApiProfiles();
  return `<div class="scg-page"><div class="scg-page-head"><button class="scg-back" type="button">← 返回</button><b>副 API</b></div><div id="scg-api-list">${ps.map((x,i)=>`<div class="scg-api-card ${x._expanded?"":"scg-api-collapsed"}" data-i="${i}"><button class="scg-api-summary" type="button"><span class="scg-api-summary-name">${escapeHtml(x.name||`副API ${i+1}`)}</span><span class="scg-api-summary-model">${escapeHtml(x.model||"未选择模型")}</span><span class="scg-api-chevron">›</span></button><div class="scg-api-details"><label class="scg-field"><span>名称</span><input class="scg-api-name" value="${escapeHtml(x.name||`副API ${i+1}`)}"></label><label class="scg-field"><span>API 地址</span><input class="scg-api-url" placeholder="例如：https://example.com/v1" value="${escapeHtml(x.url||"")}"></label><label class="scg-field"><span>API 密钥</span><input class="scg-api-key" type="password" value="${escapeHtml(x.key||"")}"></label><div class="scg-field"><span>模型</span><div class="scg-model-row"><select class="scg-api-model">${x.model?`<option value="${escapeHtml(x.model)}" selected>${escapeHtml(x.model)}</option>`:`<option value="">请先拉取模型</option>`}</select><button class="scg-api-fetch-models" type="button">拉取模型</button></div></div><div class="scg-api-test-result"></div><div class="scg-row"><button class="scg-api-test" type="button">测试连接</button><button class="scg-api-delete" type="button">删除</button></div></div></div>`).join("")}</div><button id="scg-api-add" type="button">＋ 添加副 API</button><button id="scg-api-save" type="button">保存副 API</button><div class="scg-note">保存后只显示副 API 名称和模型；点击名称即可展开。支持 <code>/v1</code>、<code>/api/v3</code>、<code>/v1beta/openai</code> 等各类兼容地址。</div></div>`;
}
function themePage(){
  return `<div class="scg-page"><div class="scg-page-head"><button class="scg-back" type="button">← 返回</button><b>美化设置</b></div><div class="scg-theme-list"><button type="button" data-theme="day">默认</button><button type="button" data-theme="night">夜间</button><button type="button" data-theme="st">跟随当前 SillyTavern 主题</button></div></div>`;
}
function settingsPage(){
  return `<div class="scg-page"><div class="scg-page-head"><button class="scg-back" type="button">← 返回</button><b>设置</b></div><button type="button" class="scg-setting-item" data-page="basic">基本设置</button><button type="button" class="scg-setting-item" data-page="api">副API</button><button type="button" class="scg-setting-item" data-page="history">历史记录</button><button type="button" class="scg-setting-item" data-page="template">提示词模板</button><button type="button" class="scg-setting-item" data-page="theme">美化设置</button></div>`;
}
function getGenerateButtonHtml(){
  if(generating)return `<i class="fa-solid fa-arrows-rotate fa-spin"></i><span>生成中...</span>`;
  const label=choices.length?"重新生成剧情选项":"生成剧情选项";
  return `<i class="fa-solid fa-arrows-rotate"></i><span>${label}</span>`;
}
function mainPage(){
  return `<div class="scg-page scg-main"><div class="scg-main-actions"><button id="scg-generate" type="button" ${generating?"disabled":""}>${getGenerateButtonHtml()}</button><button id="scg-settings" type="button" aria-label="设置"><i class="fa-solid fa-gear"></i><span>设置</span></button></div><div id="scg-status">${escapeHtml(lastStatusText)}</div><div id="scg-count">已选择 ${selected.length} 项</div><div id="scg-list"></div></div>`;
}

function applyTheme(){
  const p=document.querySelector("#scg-panel"),o=document.querySelector("#scg-overlay"),b=document.querySelector("#scg-float-ball"),t=getTheme();
  if(p)p.dataset.theme=t;
  if(o)o.dataset.theme=t;
  if(b)b.dataset.theme=t;
  document.querySelectorAll(".scg-theme-list button").forEach(btn=>btn.classList.toggle("active",btn.dataset.theme===t));
}

function refreshScrollContainer(){
  const overlay=document.querySelector("#scg-overlay");
  const panel=document.querySelector("#scg-panel");
  const content=document.querySelector("#scg-content");
  const header=document.querySelector("#scg-header");
  if(!overlay||!panel||!content||!header)return;
  const isMain=panel.dataset.page==="main";
  if(isMain){
    panel.style.removeProperty("height");
    panel.style.removeProperty("max-height");
    content.style.removeProperty("height");
    content.style.removeProperty("max-height");
    content.style.removeProperty("overflow-y");
    content.style.removeProperty("flex");
    return;
  }

  panel.style.setProperty("height","auto","important");
  panel.style.setProperty("max-height","none","important");
  panel.style.setProperty("min-height","0","important");
  content.style.setProperty("display","block","important");
  content.style.setProperty("flex","0 0 auto","important");
  content.style.setProperty("height","auto","important");
  content.style.setProperty("max-height","none","important");
  content.style.setProperty("overflow-y","hidden","important");
  content.style.setProperty("overflow-x","hidden","important");
  content.style.removeProperty("-webkit-overflow-scrolling");

  const mobile=window.matchMedia?.("(max-width: 600px)")?.matches||window.innerWidth<=600;
  const viewportHeight=window.visualViewport?.height||window.innerHeight;
  const headerHeight=header.getBoundingClientRect().height;
  const viewportLimit=mobile?Math.max(220,viewportHeight-24):Math.max(240,viewportHeight-44);
  const available=Math.max(120,viewportLimit-headerHeight-4);

  const naturalHeight=content.scrollHeight;
  if(naturalHeight>available+2){
    panel.style.setProperty("height",viewportLimit+"px","important");
    panel.style.setProperty("max-height",viewportLimit+"px","important");
    content.style.setProperty("display","block","important");
    content.style.setProperty("height",available+"px","important");
    content.style.setProperty("max-height",available+"px","important");
    content.style.setProperty("overflow-y","auto","important");
    content.style.setProperty("-webkit-overflow-scrolling","touch","important");
  }
}

function collectApiCardsFromDom(){
  const saved=getApiProfiles();
  return [...document.querySelectorAll(".scg-api-card")].map((card,i)=>({
    name:card.querySelector(".scg-api-name")?.value.trim()||`副API ${i+1}`,
    url:card.querySelector(".scg-api-url")?.value.trim()||"",
    key:card.querySelector(".scg-api-key")?.value||"",
    model:card.querySelector(".scg-api-model")?.value||saved[i]?.model||"",
    _expanded:!card.classList.contains("scg-api-collapsed")
  }));
}

function renderPage(apiDrafts){
  const root=document.querySelector("#scg-content");if(!root)return;
  root.innerHTML=currentPage==="main"?mainPage()
    :currentPage==="settings"?settingsPage()
    :currentPage==="basic"?basicPage()
    :currentPage==="api"?apiPage(apiDrafts)
    :currentPage==="history"?historyPage()
    :currentPage==="template"?templatePage()
    :themePage();
  applyTheme();
  const panel=document.querySelector("#scg-panel");
  if(panel){
    panel.dataset.page=currentPage;
    panel.dataset.state=(currentPage==="main"&&!choices.length)?"empty":"normal";
  }
  bindPage();
  if(currentPage==="main")renderChoices();
  if(currentPage==="history")renderHistoryChoices();
  refreshScrollContainer();
  requestAnimationFrame(refreshScrollContainer);
}

function bindPage(){
  document.querySelectorAll(".scg-back").forEach(b=>b.onclick=()=>{
    currentPage=currentPage==="main"?"main":currentPage==="settings"?"main":"settings";
    renderPage();
  });
  const gen=document.querySelector("#scg-generate");if(gen)gen.onclick=generateChoices;
  const set=document.querySelector("#scg-settings");if(set)set.onclick=()=>{currentPage="settings";renderPage()};
  document.querySelectorAll(".scg-setting-item").forEach(b=>b.onclick=()=>{currentPage=b.dataset.page;renderPage()});

  if(currentPage==="template"){
    const ta=document.querySelector("#scg-template");
    const savedTemplate=storageGet(STORAGE.template);
    ta.value=savedTemplate||"";
    document.querySelector("#scg-save-template").onclick=()=>{
      const v=ta.value.trim();
      if(v){setTemplate(ta.value);showToast("提示词模板已保存")}
      else{storageRemove(STORAGE.template);showToast("已清除自定义模板，将使用内置默认模板")}
    };
    document.querySelector("#scg-default-template").onclick=()=>{
      storageRemove(STORAGE.template);
      ta.value="";
      showToast("已恢复内置默认模板");
    };
  }

  if(currentPage==="theme"){
    document.querySelectorAll("[data-theme]").forEach(b=>b.onclick=()=>{
      storageSet(STORAGE.theme,b.dataset.theme);
      applyTheme();
    });
  }

  if(currentPage==="basic"){
    document.querySelector("#scg-api-mode-select")?.addEventListener("change",e=>{
      const v=e.target.value;
      if(v==="main"){setApiMode("main")}
      else{
        const i=Number(v.split(":")[1]);
        if(getApiProfiles()[i]){storageSet(STORAGE.activeApi,String(i));setApiMode("secondary")}
      }
    });
    const entryLabelMap={wand:"魔棒",qr:"快捷栏",float:"悬浮球"};
    document.querySelectorAll(".scg-entry-check").forEach(btn=>{
      btn.onclick=()=>{
        const key=btn.dataset.entry;
        const cur=getEntryModes();
        const has=cur.includes(key);
        if(has&&cur.length<=1){
          showToast("请至少保留一个插件入口",2600);
          return;
        }
        const next=has?cur.filter(k=>k!==key):VALID_ENTRY_MODES.filter(k=>cur.includes(k)||k===key);
        setEntryModes(next);
        document.querySelectorAll(".scg-entry-check").forEach(b=>{
          const on=next.includes(b.dataset.entry);
          b.classList.toggle("is-on",on);
          b.setAttribute("aria-pressed",String(on));
          const box=b.querySelector(".scg-entry-box");
          if(box)box.textContent=on?"✓":"";
        });
        showToast("当前启用入口："+next.map(k=>entryLabelMap[k]).join("、"),2400);
      };
    });
    const rf=document.querySelector("#scg-read-floors");
    if(rf)rf.onchange=()=>{const n=Number(rf.value)||DEFAULT_READ_FLOORS;storageSet(STORAGE.readFloors,n)};
    const hl=document.querySelector("#scg-history-limit");
    if(hl){
      hl.value=String(getHistoryLimit());
      hl.onchange=()=>{
        const n=Math.max(1,Number(hl.value)||DEFAULT_HISTORY_LIMIT);
        storageSet(STORAGE.historyLimit,n);
        const h=getHistory();
        storageSet(STORAGE.history,JSON.stringify(h.slice(0,n)));
      };
    }
    const hfg=document.querySelector("#scg-history-floor-gap");
    if(hfg)hfg.onchange=()=>{const n=Number(hfg.value)||DEFAULT_HISTORY_FLOOR_GAP;storageSet(STORAGE.historyFloorGap,n)};
  }

  if(currentPage==="api"){
    document.querySelector("#scg-api-add")?.addEventListener("click",()=>{
      const drafts=collectApiCardsFromDom();
      drafts.push({name:`副API ${drafts.length+1}`,url:"",key:"",model:"",_expanded:true});
      renderPage(drafts);
    });
    document.querySelectorAll(".scg-api-summary").forEach(btn=>btn.addEventListener("click",()=>{
      btn.closest(".scg-api-card")?.classList.toggle("scg-api-collapsed");
      refreshScrollContainer();
      requestAnimationFrame(refreshScrollContainer);
    }));
    document.querySelectorAll(".scg-api-delete").forEach(btn=>btn.addEventListener("click",()=>{
      const card=btn.closest(".scg-api-card"),i=Number(card.dataset.i);
      const drafts=collectApiCardsFromDom();
      drafts.splice(i,1);
      const cleanToSave=drafts.filter(x=>x.url).map(({_expanded,...rest})=>rest);
      setApiProfiles(cleanToSave);
      if(getActiveApi()>=cleanToSave.length)storageSet(STORAGE.activeApi,String(Math.max(0,cleanToSave.length-1)));
      if(!cleanToSave.length)setApiMode("main");
      renderPage(drafts);
    }));
    document.querySelectorAll(".scg-api-fetch-models").forEach(btn=>btn.addEventListener("click",async()=>{
      const card=btn.closest(".scg-api-card"),
        url=card.querySelector(".scg-api-url")?.value.trim(),
        key=card.querySelector(".scg-api-key")?.value||"",
        sel=card.querySelector(".scg-api-model"),
        prevModel=sel?.value||"",
        msg=card.querySelector(".scg-api-test-result");
      if(!url){msg.textContent="请先填写 API 地址";return}
      btn.disabled=true;msg.textContent="正在拉取模型…";
      try{
        const data=await fetchApiModels(url,key);
        const rawList=Array.isArray(data?.data)?data.data:Array.isArray(data?.models)?data.models:[];
        const modelIds=rawList.map(m=>typeof m==="string"?m:String(m?.id||m?.name||"").replace(/^models\//,"")).filter(Boolean);
        sel.innerHTML=modelIds.length
          ?modelIds.map(id=>`<option value="${escapeHtml(id)}" ${id===prevModel?"selected":""}>${escapeHtml(id)}</option>`).join("")
          :'<option value="">未返回模型</option>';
        msg.textContent=modelIds.length?`已连接，找到 ${modelIds.length} 个模型`:"连接成功，但没有读取到模型列表";
      }catch(e){
        msg.textContent="拉取失败："+(e?.message||e);
      }finally{
        btn.disabled=false;
      }
    }));
    document.querySelectorAll(".scg-api-test").forEach(btn=>btn.addEventListener("click",async()=>{
      const card=btn.closest(".scg-api-card"),
        url=card.querySelector(".scg-api-url")?.value.trim(),
        key=card.querySelector(".scg-api-key")?.value||"",
        msg=card.querySelector(".scg-api-test-result");
      if(!url){msg.textContent="请先填写 API 地址";return}
      btn.disabled=true;msg.textContent="正在测试连接…";
      try{await fetchApiModels(url,key);msg.textContent="连接成功"}
      catch(e){msg.textContent="连接失败："+(e?.message||e)}
      finally{btn.disabled=false}
    }));
    document.querySelector("#scg-api-save")?.addEventListener("click",()=>{
      const drafts=collectApiCardsFromDom();
      const ps=drafts.filter(x=>x.url).map(({_expanded,...rest})=>rest);
      setApiProfiles(ps);
      if(getActiveApi()>=ps.length)storageSet(STORAGE.activeApi,String(Math.max(0,ps.length-1)));
      if(getApiMode()==="secondary"&&!ps.length)setApiMode("main");
      renderPage();
      showToast(ps.length?`已保存 ${ps.length} 个副 API`:"已清空副 API（未填写地址的项已忽略）");
    });
  }

  if(currentPage==="history"){
    document.querySelector("#scg-prev")?.addEventListener("click",()=>{
      const h=getHistory();if(!h.length)return;
      currentHistory=(currentHistory-1+h.length)%h.length;
      renderPage();
    });
    document.querySelector("#scg-next")?.addEventListener("click",()=>{
      const h=getHistory();if(!h.length)return;
      currentHistory=(currentHistory+1)%h.length;
      renderPage();
    });
    document.querySelector("#scg-delete-one")?.addEventListener("click",()=>{
      const a=getHistory();if(!a.length)return;
      a.splice(currentHistory,1);
      setHistory(a);
      currentHistory=Math.max(0,Math.min(currentHistory,a.length-1));
      renderPage();
    });
    document.querySelector("#scg-clear-all")?.addEventListener("click",()=>{
      storageRemove(STORAGE.history);
      currentHistory=0;
      choices=[];
      lastStatusText="等待生成...";
      clearPluginSelectionsFromInput();
      renderPage();
    });
  }
}

function showToast(message,duration=4500){
  document.querySelectorAll(".scg-toast").forEach(x=>x.remove());
  const toast=document.createElement("div");
  toast.className="scg-toast";
  toast.textContent=message;
  (document.documentElement||document.body).appendChild(toast);
  requestAnimationFrame(()=>toast.classList.add("scg-toast-show"));
  const timer=setTimeout(()=>{
    toast.classList.remove("scg-toast-show");
    setTimeout(()=>toast.remove(),220);
  },duration);
  toast.addEventListener("click",()=>{clearTimeout(timer);toast.remove()},{once:true});
}

function extractExistingOptions(msgs){
  const found=[];
  for(const m of msgs||[]){
    const text=String(m?.mes||"").replace(/<[^>]+>/g," ").replace(/\r/g,"");
    const lines=text.split(/\n+/).map(x=>x.trim()).filter(Boolean);
    let inBlock=false;
    for(const line of lines){
      if(/^[\[【]\s*剧情选项\s*[\]】]/.test(line)){inBlock=true;continue}
      if(inBlock&&OPTION_START_RE.test(line)){found.push(line);continue}
      if(inBlock&&found.length&&/^(?:[\[【](?:状态|角色状态|摘要|系统|时间))/.test(line))inBlock=false;
    }
  }
  return [...new Set(found)].slice(-12);
}

function generatePrompt(ctx){
  const template=getTemplate();
  const chat=Array.isArray(ctx?.chat)?ctx.chat:(Array.isArray(window.chat)?window.chat:[]);
  const msgs=chat.slice(-getReadFloors());
  const story=msgs.map((m,i)=>{
    const role=m?.is_user?"用户":(m?.name||m?.role||"角色");
    return `【第 ${Math.max(1,(chat.length-msgs.length)+i+1)} 层｜${role}】\n${m?.mes||""}`;
  }).join("\n\n");
  const n=getExpectedCount(template);
  const existing=extractExistingOptions(msgs);
  const angles=[
    "优先寻找当前剧情中尚未被利用的人际互动、环境细节或潜在线索，从不同切入口推动局势",
    "优先考虑与既有选项不同的行动目标和行动主体，避免只是改写原选项的措辞",
    "优先寻找被当前选项忽略的次要人物、支线、信息或环境变化，形成真正不同的剧情分叉",
    "优先采用与常规直线推进不同的切入方式，例如观察、试探、调查、关系互动或视角变化，但必须符合当前剧情",
    "优先设计会让读者做出不同决策的替代路径；每个选项的核心行动必须与已有选项明显不同"
  ];
  const angle=angles[Math.floor(Math.random()*angles.length)];
  const exclusion=existing.length?`\n\n【已有剧情选项｜仅用于避重，禁止复用】\n以下是当前正文中已经由预设生成过的剧情选项。它们不是本次生成的答案，而是“已经看过的方案”。\n${existing.map((x,i)=>`${i+1}. ${x}`).join("\n")}\n\n避重要求：\n- 不得照搬上述任何选项，也不得只替换几个词后输出近似版本。\n- 每个新选项都必须改变“核心行动”或“剧情切入点”，与已有选项形成实质性的不同。\n- 如果已有选项已经覆盖某个明显的行动方向，本次生成应主动绕开该方向，寻找其他合理路径。\n- 即使选项类型相同，也必须提供不同的行动目标、对象、方式或切入点。\n- 只有在剧情逻辑确实只能如此时才允许接近已有方案；正常情况下宁可选择次优但合理的替代路径，也不要重复。`:"";
  return `${template}\n\n【本插件的定位：独立重Roll / 备选选项】\n这是对正文中已经出现过的预设剧情选项进行“独立重Roll”，不是再次复述或润色原选项。你的任务是阅读当前正文后，主动寻找原选项没有覆盖的合理行动方向，生成一套真正可替代的备选方案。\n${angle}\n${exclusion}\n\n执行要求：严格按照上述模板中的选项类型生成 ${n} 个选项；保留每个选项的编号和 [类型] 标签，以便插件识别。不要添加解释、前言或结果。\n\n当前剧情：\n${story}`;
}

function apiBase(url){
  let u=String(url||"").trim().replace(/\/+$/,"");
  u=u.replace(/\/chat\/completions$/i,"").replace(/\/models$/i,"").replace(/\/+$/,"");
  if(/\/v\d+(?:beta)?(?:\/openai)?$/i.test(u)||/\/openai$/i.test(u))return u;
  return u+"/v1";
}
async function fetchApiModels(url,key){
  const r=await fetch(apiBase(url)+"/models",{headers:key?{Authorization:`Bearer ${key}`}:{}});
  if(!r.ok)throw new Error(`HTTP ${r.status}`);
  return await r.json();
}
async function generateViaSecondary(ctx,prompt){
  const ps=getApiProfiles();
  if(!ps.length)throw new Error("尚未设置副 API，请先在设置 → 副 API 中添加");
  const p=ps[Math.min(getActiveApi(),ps.length-1)];
  if(!p.model)throw new Error(`副 API「${p.name||"未命名"}」尚未选择模型，请先拉取模型并选择`);
  const r=await fetch(apiBase(p.url)+"/chat/completions",{
    method:"POST",
    headers:{"Content-Type":"application/json",...(p.key?{Authorization:`Bearer ${p.key}`}:{})},
    body:JSON.stringify({model:p.model,messages:[{role:"user",content:prompt}],temperature:0.8})
  });
  if(!r.ok)throw new Error(`副 API 请求失败：HTTP ${r.status}`);
  const data=await r.json();
  return data?.choices?.[0]?.message?.content||data?.choices?.[0]?.text||"";
}
async function generateViaMain(ctx,prompt){
  if(!ctx)throw new Error("未获取到酒馆上下文，请稍候重试");
  if(typeof ctx.generateRaw==="function"){
    return await ctx.generateRaw({prompt});
  }
  if(typeof ctx.generateQuietPrompt==="function"){
    return await ctx.generateQuietPrompt({quietPrompt:prompt});
  }
  throw new Error("当前酒馆环境未提供主 API 生成接口，请切换为副 API");
}

async function generateChoices(){
  if(generating)return;
  generating=true;
  lastStatusText="正在生成剧情选项，请稍候...";
  const updateMainUi=()=>{
    const btn=document.querySelector("#scg-generate");
    const status=document.querySelector("#scg-status");
    if(btn){btn.disabled=generating;btn.innerHTML=getGenerateButtonHtml()}
    if(status)status.textContent=lastStatusText;
  };
  updateMainUi();
  try{
    const ctx=getContextSafe();
    const floor=floorFromContext(ctx);
    maybeClearOldHistory(floor);
    const prompt=generatePrompt(ctx);
    const result=getApiMode()==="secondary"?await generateViaSecondary(ctx,prompt):await generateViaMain(ctx,prompt);
    const parsed=parseGenerated(result);
    if(!parsed.length)throw new Error("AI返回内容无法识别为剧情选项");
    choices=parsed;
    clearPluginSelectionsFromInput();
    saveHistory();
    currentHistory=0;
    lastStatusText=`已生成 ${choices.length} 个剧情选项${floor!=null?` · 剧情楼层 ${floor}`:""}`;
    showToast(`剧情选项已生成完毕 · 共 ${choices.length} 项`);
    if(document.querySelector("#scg-overlay")&&currentPage==="main")renderChoices();
  }catch(e){
    lastStatusText="生成失败："+(e?.message||e);
    showToast("剧情选项生成失败",4500);
  }finally{
    generating=false;
    updateMainUi();
  }
}

function resetInputBridgeAfterSend(){
  const input=getInput();
  inputBridgeExternal="";
  inputBridgeComposed="";
  inputBridgeReady=false;
  selected=[];
  pluginAnchors.clear();
  pluginRanges=[];
  if(input){
    inputBridgeSyncing=true;
    setTimeout(()=>{
      const current=getInput();
      if(current&&current.value){
        const setter=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"value")?.set;
        if(setter)setter.call(current,"");else current.value="";
        current.dispatchEvent(new Event("input",{bubbles:true}));
      }
      inputBridgeSyncing=false;
      if(document.querySelector("#scg-overlay")&&currentPage==="main")renderChoices();
    },0);
  }
}

let boundEventSource=null;
function initSendCleanup(){
  try{
    const ctx=getContextSafe();
    const source=ctx?.eventSource;
    const types=ctx?.event_types||{};
    if(!source||typeof source.on!=="function"||boundEventSource===source)return;
    const sendNames=[types.MESSAGE_SENT,types.USER_MESSAGE_RENDERED].filter(Boolean);
    if(!sendNames.length)return;
    boundEventSource=source;
    for(const name of sendNames){
      source.on(name,()=>resetInputBridgeAfterSend());
    }
    if(types.CHAT_CHANGED){
      source.on(types.CHAT_CHANGED,()=>{
        inputBridgeExternal="";
        inputBridgeComposed="";
        inputBridgeReady=false;
        selected=[];
        pluginAnchors.clear();
        pluginRanges=[];
        if(document.querySelector("#scg-overlay"))renderPage();
        syncEntries();
      });
    }
    if(types.APP_READY){
      source.on(types.APP_READY,()=>syncEntries());
    }
  }catch(e){}
}

function onViewportResize(){
  if(document.querySelector("#scg-overlay")){
    refreshScrollContainer();
    requestAnimationFrame(refreshScrollContainer);
  }
  const ball=document.querySelector("#scg-float-ball");
  if(ball&&!ball.classList.contains("scg-ball-dragging")){
    applySavedFloatPos(ball);
  }
}
window.addEventListener("resize",onViewportResize,{passive:true});
if(window.visualViewport)window.visualViewport.addEventListener("resize",onViewportResize,{passive:true});

let activeEscHandler=null;
function openPanel(){
  prepareInputBridge();
  if(document.querySelector("#scg-overlay"))return;
  const overlay=document.createElement("div");
  overlay.id="scg-overlay";
  overlay.innerHTML=`<div id="scg-panel" role="dialog" aria-modal="true"><div id="scg-header"><div id="scg-title"><span class="scg-title-icon"><i class="fa-solid fa-wand-magic-sparkles"></i></span><span class="scg-title-copy"><strong>剧情选项生成器</strong><small>Story Choice Generator</small></span></div><button id="scg-close" type="button" aria-label="关闭">×</button></div><div id="scg-content"></div></div>`;
  (document.documentElement||document.body).appendChild(overlay);
  const close=overlay.querySelector("#scg-close");
  const closePanel=()=>{
    if(activeEscHandler){
      document.removeEventListener("keydown",activeEscHandler,true);
      activeEscHandler=null;
    }
    overlay.remove();
  };
  close.onclick=closePanel;
  let pointerStartedOnOverlay=false;
  overlay.addEventListener("pointerdown",e=>{pointerStartedOnOverlay=(e.target===overlay)});
  overlay.addEventListener("click",e=>{if(pointerStartedOnOverlay&&e.target===overlay)closePanel();pointerStartedOnOverlay=false});
  activeEscHandler=function(e){if(e.key==="Escape")closePanel()};
  document.addEventListener("keydown",activeEscHandler,true);
  renderPage();
}

function injectEntryCompatStyle(){
  if(document.querySelector("#scg-entry-compat-style"))return;
  const st=document.createElement("style");
  st.id="scg-entry-compat-style";
  st.textContent=`
    #scg-entry,.scg-wand-entry{white-space:nowrap;cursor:pointer;user-select:none;-webkit-user-select:none}
    #scg-overlay #scg-panel .scg-entry-checks{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:6px!important;margin-top:2px!important}
    #scg-overlay #scg-panel button.scg-entry-check{display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:6px!important;width:100%!important;min-height:32px!important;height:auto!important;margin:0!important;padding:5px 6px!important;border:1px solid var(--scg-border)!important;border-radius:4px!important;background:var(--scg-card-2)!important;color:var(--scg-muted)!important;font-family:inherit!important;font-size:11px!important;font-weight:500!important;line-height:1.2!important;box-shadow:none!important;cursor:pointer!important;user-select:none!important;-webkit-user-select:none!important}
    #scg-overlay #scg-panel button.scg-entry-check.is-on{background:var(--scg-soft)!important;border-color:var(--scg-accent)!important;color:var(--scg-text)!important;font-weight:600!important}
    #scg-overlay #scg-panel .scg-entry-box{display:inline-grid!important;place-items:center!important;width:13px!important;height:13px!important;flex:0 0 13px!important;border:1px solid var(--scg-muted)!important;border-radius:2px!important;background:transparent!important;color:transparent!important;font-size:9px!important;line-height:1!important}
    #scg-overlay #scg-panel button.scg-entry-check.is-on .scg-entry-box{border-color:var(--scg-accent)!important;background:var(--scg-accent)!important;color:#fff!important}
    .scg-qr-host-bar{display:flex;flex-wrap:wrap;align-items:center;gap:4px;width:100%;padding:3px 4px 2px;box-sizing:border-box}
    #scg-qr-entry.scg-qr-btn{display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:5px!important;width:auto!important;flex:0 0 auto!important;margin:1px 2px!important;padding:3px 9px!important;min-height:26px!important;border-radius:5px;font-size:12px;line-height:1.3;white-space:nowrap!important;cursor:pointer!important;user-select:none!important;-webkit-user-select:none!important}
    #scg-qr-entry.scg-qr-btn i{font-size:11px;opacity:.88}
    #scg-float-ball{position:fixed!important;z-index:2147483645!important;display:grid!important;place-items:center!important;width:36px!important;height:36px!important;margin:0!important;padding:0!important;box-sizing:border-box!important;border-radius:999px!important;background:var(--scg-ball-bg,#fbfaf6)!important;color:var(--scg-ball-fg,#777b67)!important;border:1px solid var(--scg-ball-border,rgba(119,123,103,.34))!important;box-shadow:var(--scg-ball-shadow,0 4px 14px rgba(48,49,39,.16))!important;cursor:grab!important;touch-action:none!important;user-select:none!important;-webkit-user-select:none!important;-webkit-tap-highlight-color:transparent!important;transition:left .18s cubic-bezier(.2,.8,.2,1),right .18s cubic-bezier(.2,.8,.2,1),width .16s ease,height .16s ease,border-radius .16s ease,opacity .2s ease,box-shadow .18s ease!important}
    #scg-float-ball i{font-size:13.5px!important;line-height:1!important;pointer-events:none!important}
    #scg-float-ball[data-theme="day"]{--scg-ball-bg:#fbfaf6;--scg-ball-fg:#777b67;--scg-ball-border:rgba(119,123,103,.36);--scg-ball-shadow:0 4px 14px rgba(48,49,39,.16)}
    #scg-float-ball[data-theme="night"]{--scg-ball-bg:#323530;--scg-ball-fg:#b5b9a0;--scg-ball-border:rgba(160,164,138,.38);--scg-ball-shadow:0 5px 16px rgba(0,0,0,.38)}
    #scg-float-ball[data-theme="st"]{--scg-ball-bg:color-mix(in srgb,var(--SmartThemeBlurTintColor,#2b303b) 92%,var(--SmartThemeBodyColor,#eee) 8%);--scg-ball-fg:var(--SmartThemeQuoteColor,var(--SmartThemeBodyColor,#eee));--scg-ball-border:color-mix(in srgb,var(--SmartThemeBodyColor,#eee) 24%,transparent);--scg-ball-shadow:0 5px 16px rgba(0,0,0,.26)}
    #scg-float-ball:hover{opacity:1!important;box-shadow:0 6px 18px rgba(48,49,39,.24)!important}
    #scg-float-ball.scg-ball-dragging{cursor:grabbing!important;transition:width .12s ease,border-radius .12s ease!important;opacity:1!important}
    #scg-float-ball[data-dock="left"]{left:0!important;right:auto!important;width:29px!important;height:34px!important;padding-right:2px!important;border-left:0!important;border-radius:0 999px 999px 0!important;opacity:.84}
    #scg-float-ball[data-dock="right"]{right:0!important;left:auto!important;width:29px!important;height:34px!important;padding-left:2px!important;border-right:0!important;border-radius:999px 0 0 999px!important;opacity:.84}
  `;
  (document.head||document.documentElement).appendChild(st);
}

let lastMenuTriggerAt=0;
function closeWandMenuCleanly(){
  for(const menu of document.querySelectorAll("#extensionsMenu, #extensions_menu")){
    try{
      if(window.jQuery&&window.jQuery(menu).is(":visible")){
        window.jQuery(menu).hide();
        continue;
      }
    }catch(e){}
    if(menu.style&&getComputedStyle(menu).display!=="none"){
      menu.style.display="none";
    }
  }
}

function triggerOpenFromEntry(ev,fromMenu){
  const now=Date.now();
  if(now-lastMenuTriggerAt<380){
    if(ev){ev.preventDefault();ev.stopPropagation()}
    return;
  }
  lastMenuTriggerAt=now;
  if(ev){ev.preventDefault();ev.stopPropagation()}
  setTimeout(()=>{
    if(fromMenu)closeWandMenuCleanly();
    openPanel();
  },30);
}

function bindSafeTapEvents(el,fromMenu){
  let startX=0,startY=0,pressing=false,moved=false;
  const onStart=e=>{
    const pt=e.touches?.[0]||e;
    startX=Number(pt?.clientX)||0;
    startY=Number(pt?.clientY)||0;
    pressing=true;
    moved=false;
  };
  const onMove=e=>{
    if(!pressing)return;
    const pt=e.touches?.[0]||e;
    if(!pt)return;
    if(Math.hypot((Number(pt.clientX)||0)-startX,(Number(pt.clientY)||0)-startY)>12)moved=true;
  };
  const onCancel=()=>{pressing=false};
  el.addEventListener("pointerdown",onStart,{passive:true});
  el.addEventListener("pointermove",onMove,{passive:true});
  el.addEventListener("pointercancel",onCancel,{passive:true});
  el.addEventListener("touchstart",onStart,{passive:true});
  el.addEventListener("touchmove",onMove,{passive:true});
  el.addEventListener("touchcancel",onCancel,{passive:true});
  el.addEventListener("touchend",e=>{
    if(!pressing)return;
    const wasMoved=moved;
    pressing=false;
    if(!wasMoved)triggerOpenFromEntry(e,fromMenu);
  },{capture:true,passive:false});
  el.addEventListener("pointerup",e=>{
    if(!pressing)return;
    const wasMoved=moved;
    pressing=false;
    if(!wasMoved)triggerOpenFromEntry(e,fromMenu);
  },true);
  el.addEventListener("click",e=>{
    const wasMoved=moved;
    pressing=false;
    moved=false;
    if(!wasMoved)triggerOpenFromEntry(e,fromMenu);
  },true);
  el.addEventListener("keydown",e=>{
    if(e.key==="Enter"||e.key===" ")triggerOpenFromEntry(e,fromMenu);
  },true);
}

/* ==================== 入口 1：魔棒菜单（三端兼容） ==================== */
function isPageWrapper(el){
  if(!el||el===document.body||el===document.documentElement)return true;
  const badIds=new Set(["sheld","form_sheld","send_form","chat","top-bar","top-settings-holder","scg-overlay","scg-panel","nonQRFormItems","movingDivs"]);
  if(badIds.has(el.id)||el.closest("#scg-overlay"))return true;
  if(el.querySelector?.("#chat, #send_textarea, #sheld"))return true;
  return false;
}

function findTranslateWandContainers(){
  const results=[];
  for(const e of document.querySelectorAll("div,ul,nav,button")){
    if(isPageWrapper(e))continue;
    const txt=e.textContent||"";
    const hasZh=txt.includes("翻译输入")&&txt.includes("翻译聊天");
    const hasEn=txt.includes("Translate Input")&&txt.includes("Translate Chat");
    if(hasZh||hasEn){
      if(results.some(r=>r.contains(e)))continue;
      results.push(e);
    }
  }
  return results;
}

function collectAllWandTargets(){
  const targets=[];
  const addTarget=el=>{
    if(!el||isPageWrapper(el))return;
    const idx=targets.findIndex(t=>t===el||t.contains(el)||el.contains(t));
    if(idx>=0){
      if(el.id==="extensionsMenu"||el.id==="extensions_menu")targets[idx]=el;
      return;
    }
    targets.push(el);
  };
  for(const t of findTranslateWandContainers())addTarget(t);
  for(const m of document.querySelectorAll("#extensionsMenu, #extensions_menu"))addTarget(m);
  if(!targets.length){
    const extBtn=document.querySelector(".extensionsMenuExtensionButton");
    const listParent=extBtn?.closest(".list-group, [id*='extensionsMenu'], [class*='extensionsMenu']");
    if(listParent)addTarget(listParent);
  }
  return targets;
}

function createWandEntryElement(assignPrimaryId){
  const item=document.createElement("div");
  if(assignPrimaryId&&!document.querySelector("#scg-entry"))item.id="scg-entry";
  item.className="list-group-item flex-container flexGap5 interactable scg-wand-entry";
  item.setAttribute("role","button");
  item.setAttribute("tabindex","0");
  item.innerHTML='<div class="fa-solid fa-list extensionsMenuExtensionButton"></div><span>剧情选项生成器</span>';
  bindSafeTapEvents(item,true);
  return item;
}

function ensureWandEntry(){
  document.querySelectorAll("#scg_wand_container").forEach(w=>w.remove());
  const targets=collectAllWandTargets();
  if(!targets.length)return;
  document.querySelectorAll(".scg-wand-entry, #scg-entry").forEach(el=>{
    if(!targets.some(t=>t.contains(el)))el.remove();
  });
  targets.forEach((menu,idx)=>{
    if(menu.querySelector(".scg-wand-entry, #scg-entry"))return;
    const item=createWandEntryElement(idx===0);
    menu.appendChild(item);
  });
  const wandBtn=document.querySelector("#extensionsMenuButton");
  if(wandBtn&&wandBtn.style.display==="none")wandBtn.style.removeProperty("display");
}

function removeWandEntry(){
  document.querySelectorAll("#scg_wand_container, .scg-wand-entry, #scg-entry").forEach(el=>el.remove());
}

/* ==================== 入口 2：快捷栏（输入框正上方，电脑本地 / 手机本地 / TT 通用） ==================== */
let lastQrBarNode=null;
let qrBarForceHidden=false;

function createQuickBarButton(){
  const btn=document.createElement("div");
  btn.id="scg-qr-entry";
  btn.className="qr--button menu_button interactable scg-qr-btn";
  btn.setAttribute("role","button");
  btn.setAttribute("tabindex","0");
  btn.setAttribute("title","剧情选项生成器");
  btn.innerHTML='<i class="fa-solid fa-list"></i><span>剧情选项</span>';
  bindSafeTapEvents(btn,false);
  return btn;
}

function findAboveInputInsertionPoint(){
  const nonQR=document.querySelector("#nonQRFormItems");
  if(nonQR&&nonQR.parentElement){
    return {parent:nonQR.parentElement,before:nonQR};
  }
  const sendForm=document.querySelector("#send_form");
  if(sendForm){
    const dir=getComputedStyle(sendForm).flexDirection||"";
    if(dir.startsWith("column"))return {parent:sendForm,before:sendForm.firstElementChild};
    if(sendForm.parentElement)return {parent:sendForm.parentElement,before:sendForm};
  }
  const input=getInput();
  if(input){
    let row=input;
    for(let depth=0;depth<5&&row.parentElement;depth++){
      const p=row.parentElement;
      if(p===document.body||p.id==="sheld"||p.id==="chat")break;
      const cs=getComputedStyle(p);
      if(cs.display.includes("flex")&&!cs.flexDirection.startsWith("column")){
        row=p;
      }else{
        return {parent:p,before:row};
      }
    }
    if(row.parentElement)return {parent:row.parentElement,before:row};
  }
  const formSheld=document.querySelector("#form_sheld");
  if(formSheld)return {parent:formSheld,before:formSheld.firstElementChild};
  return null;
}

function ensureQuickBarEntry(){
  const qrBar=document.querySelector("#qr--bar");
  if(qrBar!==lastQrBarNode){
    lastQrBarNode=qrBar;
    qrBarForceHidden=false;
  }

  if(qrBar&&!qrBarForceHidden){
    const usableBtnBoxes=[...qrBar.querySelectorAll(".qr--buttons")].filter(el=>
      !el.classList.contains("displayNone")&&
      !el.classList.contains("qr--hidden")&&
      el.style.display!=="none"
    );
    const targetBox=usableBtnBoxes.find(el=>el.children.length>0)||usableBtnBoxes[0]||qrBar;
    let entry=document.querySelector("#scg-qr-entry");
    if(!entry||!targetBox.contains(entry)){
      entry?.remove();
      document.querySelector("#scg-qr-host-bar")?.remove();
      entry=createQuickBarButton();
      targetBox.appendChild(entry);
    }
    const formReady=(document.querySelector("#send_form")?.offsetWidth||getInput()?.offsetWidth||0)>0;
    if(formReady){
      const barCs=getComputedStyle(qrBar);
      const btnCs=getComputedStyle(entry);
      const barRect=qrBar.getBoundingClientRect();
      if(barCs.display==="none"||barCs.visibility==="hidden"||btnCs.display==="none"||barRect.height<4){
        qrBarForceHidden=true;
        entry.remove();
      }else{
        return;
      }
    }else{
      return;
    }
  }

  // 当 TT 酒馆或特定美化主题未启用/强制隐藏 #qr--bar 时，直接在输入框正上方挂载独立快捷栏行
  const point=findAboveInputInsertionPoint();
  if(!point||!point.parent)return;
  let hostBar=document.querySelector("#scg-qr-host-bar");
  if(!hostBar){
    hostBar=document.createElement("div");
    hostBar.id="scg-qr-host-bar";
    hostBar.className="scg-qr-host-bar flex-container flexGap5";
  }
  if(hostBar.parentElement!==point.parent||(point.before&&hostBar.nextElementSibling!==point.before&&hostBar!==point.before)){
    if(point.before&&point.before!==hostBar)point.parent.insertBefore(hostBar,point.before);
    else if(!hostBar.parentElement)point.parent.prepend(hostBar);
  }
  let entry=document.querySelector("#scg-qr-entry");
  if(!entry||!hostBar.contains(entry)){
    entry?.remove();
    hostBar.appendChild(createQuickBarButton());
  }
}

function removeQuickBarEntry(){
  document.querySelector("#scg-qr-entry")?.remove();
  document.querySelector("#scg-qr-host-bar")?.remove();
}

/* ==================== 入口 3：悬浮球（仅靠近侧边时自动吸附，中间区域自由停放） ==================== */
const BALL_SIZE=36;
const EDGE_SNAP_THRESHOLD=26;

function getSavedFloatPos(){
  try{
    const obj=JSON.parse(storageGet(STORAGE.floatPos,"null")||"null");
    if(obj&&typeof obj==="object")return obj;
  }catch(e){}
  return {dock:"right",topRatio:0.62};
}

function saveFloatPos(pos){
  storageSet(STORAGE.floatPos,JSON.stringify(pos));
}

function getViewportSize(){
  const vw=document.documentElement.clientWidth||window.innerWidth||360;
  const vh=window.visualViewport?.height||document.documentElement.clientHeight||window.innerHeight||640;
  return {vw,vh};
}

function applySavedFloatPos(ball){
  if(!ball)return;
  const saved=getSavedFloatPos();
  const {vw,vh}=getViewportSize();
  let top=Number.isFinite(saved.top)?saved.top:Math.round(vh*(Number.isFinite(saved.topRatio)?saved.topRatio:0.62));
  top=Math.max(10,Math.min(vh-BALL_SIZE-10,top));
  ball.style.top=top+"px";
  ball.style.bottom="auto";

  if(saved.dock==="left"){
    ball.dataset.dock="left";
    ball.style.left="0px";
    ball.style.right="auto";
  }else if(saved.dock==="right"){
    ball.dataset.dock="right";
    ball.style.left="auto";
    ball.style.right="0px";
  }else{
    ball.dataset.dock="";
    let left=Number.isFinite(saved.left)?saved.left:Math.round(vw-BALL_SIZE-16);
    left=Math.max(4,Math.min(vw-BALL_SIZE-4,left));
    ball.style.left=left+"px";
    ball.style.right="auto";
  }
}

function bindFloatBallEvents(ball){
  let active=false,dragging=false,pointerId=null;
  let startX=0,startY=0,startLeft=0,startTop=0;

  const beginDrag=(clientX,clientY)=>{
    const rect=ball.getBoundingClientRect();
    startX=clientX;
    startY=clientY;
    startLeft=rect.left;
    startTop=rect.top;
    active=true;
    dragging=false;
  };

  const moveDrag=(clientX,clientY)=>{
    if(!active)return;
    const dx=clientX-startX;
    const dy=clientY-startY;
    if(!dragging&&Math.hypot(dx,dy)>6){
      dragging=true;
      ball.classList.add("scg-ball-dragging");
    }
    if(!dragging)return;
    const {vw,vh}=getViewportSize();
    const rawLeft=startLeft+dx;
    const clampedTop=Math.max(8,Math.min(vh-BALL_SIZE-8,startTop+dy));
    ball.style.top=clampedTop+"px";
    ball.style.bottom="auto";

    // 仅当拖动至屏幕左右侧边阈值内时直接贴边吸附；在中间任意区域均不强制吸附
    if(rawLeft<=EDGE_SNAP_THRESHOLD){
      ball.dataset.dock="left";
      ball.style.left="0px";
      ball.style.right="auto";
    }else if(rawLeft>=vw-BALL_SIZE-EDGE_SNAP_THRESHOLD){
      ball.dataset.dock="right";
      ball.style.left="auto";
      ball.style.right="0px";
    }else{
      ball.dataset.dock="";
      ball.style.left=Math.round(rawLeft)+"px";
      ball.style.right="auto";
    }
  };

  const finishDrag=(cancelled,ev)=>{
    if(!active)return;
    const wasDragging=dragging;
    active=false;
    dragging=false;
    pointerId=null;
    ball.classList.remove("scg-ball-dragging");
    if(cancelled)return;
    if(!wasDragging){
      triggerOpenFromEntry(ev,false);
      return;
    }
    const {vw,vh}=getViewportSize();
    const rect=ball.getBoundingClientRect();
    const dock=ball.dataset.dock||"";
    const finalTop=Math.max(8,Math.min(vh-BALL_SIZE-8,Math.round(rect.top)));
    const finalLeft=Math.max(0,Math.min(vw-BALL_SIZE,Math.round(rect.left)));
    saveFloatPos({
      dock,
      left:finalLeft,
      top:finalTop,
      topRatio:Number((finalTop/Math.max(1,vh)).toFixed(4))
    });
  };

  if(window.PointerEvent){
    ball.addEventListener("pointerdown",e=>{
      if(e.button!==undefined&&e.button!==0)return;
      pointerId=e.pointerId;
      try{ball.setPointerCapture?.(e.pointerId)}catch(err){}
      beginDrag(e.clientX,e.clientY);
    });
    ball.addEventListener("pointermove",e=>{
      if(!active||e.pointerId!==pointerId)return;
      moveDrag(e.clientX,e.clientY);
    });
    ball.addEventListener("pointerup",e=>{
      if(!active||e.pointerId!==pointerId)return;
      try{ball.releasePointerCapture?.(e.pointerId)}catch(err){}
      finishDrag(false,e);
    });
    ball.addEventListener("pointercancel",e=>{
      if(!active||e.pointerId!==pointerId)return;
      finishDrag(true,e);
    });
  }else{
    ball.addEventListener("touchstart",e=>{
      const t=e.touches?.[0];if(!t)return;
      beginDrag(t.clientX,t.clientY);
    },{passive:true});
    ball.addEventListener("touchmove",e=>{
      if(!active)return;
      const t=e.touches?.[0];if(!t)return;
      if(e.cancelable)e.preventDefault();
      moveDrag(t.clientX,t.clientY);
    },{passive:false});
    ball.addEventListener("touchend",e=>finishDrag(false,e),{passive:false});
    ball.addEventListener("touchcancel",e=>finishDrag(true,e),{passive:true});
    ball.addEventListener("mousedown",e=>{
      if(e.button!==0)return;
      beginDrag(e.clientX,e.clientY);
      const onMm=ev=>moveDrag(ev.clientX,ev.clientY);
      const onMu=ev=>{
        window.removeEventListener("mousemove",onMm,true);
        window.removeEventListener("mouseup",onMu,true);
        finishDrag(false,ev);
      };
      window.addEventListener("mousemove",onMm,true);
      window.addEventListener("mouseup",onMu,true);
    });
  }

  ball.addEventListener("keydown",e=>{
    if(e.key==="Enter"||e.key===" ")triggerOpenFromEntry(e,false);
  });
}

function ensureFloatBallEntry(){
  let ball=document.querySelector("#scg-float-ball");
  const theme=getTheme();
  if(ball){
    if(ball.dataset.theme!==theme)ball.dataset.theme=theme;
    if(!ball.querySelector(".fa-list"))ball.innerHTML='<i class="fa-solid fa-list"></i>';
    return;
  }
  ball=document.createElement("div");
  ball.id="scg-float-ball";
  ball.dataset.theme=theme;
  ball.setAttribute("role","button");
  ball.setAttribute("tabindex","0");
  ball.setAttribute("aria-label","剧情选项生成器");
  ball.setAttribute("title","剧情选项生成器");
  ball.innerHTML='<i class="fa-solid fa-list"></i>';
  applySavedFloatPos(ball);
  bindFloatBallEvents(ball);
  (document.documentElement||document.body).appendChild(ball);
}

function removeFloatBallEntry(){
  document.querySelector("#scg-float-ball")?.remove();
}

let wandBtnHooked=null;
function hookWandButton(){
  const btn=document.querySelector("#extensionsMenuButton");
  if(btn&&wandBtnHooked!==btn){
    wandBtnHooked=btn;
    btn.addEventListener("click",()=>syncEntries(),{passive:true});
    btn.addEventListener("touchend",()=>syncEntries(),{passive:true});
  }
}

function syncEntries(){
  injectEntryCompatStyle();
  initSendCleanup();
  hookWandButton();
  document.querySelector("#scg-bottom-bar")?.remove();
  const modes=getEntryModes();
  if(modes.includes("wand"))ensureWandEntry();else removeWandEntry();
  if(modes.includes("qr"))ensureQuickBarEntry();else removeQuickBarEntry();
  if(modes.includes("float"))ensureFloatBallEntry();else removeFloatBallEntry();
}

let scanScheduled=false;
function scheduleScan(){
  if(scanScheduled)return;
  scanScheduled=true;
  requestAnimationFrame(()=>{
    scanScheduled=false;
    syncEntries();
  });
}

function boot(){
  initInputBridge();
  syncEntries();
  const root=document.body||document.documentElement;
  if(root){
    new MutationObserver(scheduleScan).observe(root,{childList:true,subtree:true});
  }
  setTimeout(syncEntries,600);
  setTimeout(syncEntries,1800);
  setTimeout(syncEntries,3500);
}

if(document.readyState==="loading"){
  document.addEventListener("DOMContentLoaded",boot,{once:true});
}else{
  boot();
}
})();
