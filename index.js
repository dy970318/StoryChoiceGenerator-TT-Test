(()=>{
"use strict";
console.log("[NextChapter / StoryChoiceGenerator] v1.5.53 Loaded · Critical Regex Escape Fix, Cross-Chat Floor Isolation & Swipe Sync · 3-Platform Universal");

const STORAGE={
  history:"scg-history",
  template:"scg-prompt-template",
  templateMeta:"scg-template-meta",
  theme:"scg-theme",
  apiProfiles:"scg-api-profiles",
  apiMode:"scg-api-mode",
  activeApi:"scg-active-api",
  readFloors:"scg-read-floors",
  historyLimit:"scg-history-limit",
  historyFloorGap:"scg-history-floor-gap",
  entryMode:"scg-entry-mode",
  entryModes:"scg-entry-modes",
  floatPos:"scg-float-pos",
  displayMode:"scg-display-mode",
  autoGenerate:"scg-auto-generate",
  genTiming:"scg-gen-timing",
  builtinPreset:"scg-builtin-preset"
};

const VALID_ENTRY_MODES=["wand","qr","float","box"];
const VALID_GEN_TIMINGS=["manual","after","sync"];
const VALID_BUILTIN_PRESETS=["plot","user","mix"];
const SCG_SYNC_PROMPT_KEY="scg_next_chapter_sync_inject";
const SCG_SYNC_OPEN_TAG="<scg_choices>";
const SCG_SYNC_CLOSE_TAG="</scg_choices>";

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

const USER_RP_TEMPLATE=`[剧情选项]
①[言语回应] 顺势接话或表态：结合对方刚刚的台词、情绪与潜台词，替 {{user}} 设计当下最自然贴切的开口回应方向（包含说话语气、神态与核心表达意图，给出一两句可直接参考或改写的说话切入点）。
②[主动行动] 采取行动改变局面：以 {{user}} 为行动主体，通过具体的肢体动作、交涉、追问、试探、协助或制止来主动掌握现场节奏，推动当前互动往前走一步。
③[情绪拉扯] 态度层次与分寸感：围绕 {{user}} 与在场角色的关系氛围，提供带有微妙情绪张力的反应（如欲言又止、温柔安抚、保持距离、调侃化解、冷淡回避或默契配合），贴合当前关系阶段不越界。
④[观察试探] 留心细节或旁敲侧击：让 {{user}} 留意环境、物品或对方神情中的破绽与细节，通过观察、提问或小动作试探出更多隐藏信息。
⑤[转换节奏] 转移话题或切换场景：由 {{user}} 主动提出一个合理的提议、借口或日常动作（如递东西、起身离开、改变谈话地点、切入另一件待办事项），自然打破僵局或转入下一幕。
⑥[破格选择] 出人意料的个人举动：在符合 {{user}} 既有设定与现场逻辑的前提下，做出一个跳出常规预期的举动或表态，试探在场角色的不同反应。

生成规则：
1. 每条提案控制在150字以内，内容具体鲜活、有画面感，方便玩家直接点选填入输入框作为 {{user}} 本轮的行动与说话参考。
2. 六条提案均以 {{user}} 为核心行动与表达主体，明确写出 {{user}} 的姓名（或根据上文自然称呼），重点围绕“{{user}} 此刻可以做什么、怎么说、摆出什么态度”提供不同选择。
3. 可以给出贴合情境的说话切入点或简短台词参考，但不要长篇大论把整场戏演完。
4. 严格遵循“只写 {{user}} 的行动、神态与话语，不要提前替对方角色写出反应或揭晓最终结果”，把互动悬念留给下一轮正文。
5. 六条提案在情绪温度、主动程度与互动策略上必须拉开明显差距（如顺应与反客为主、坦率与试探、升温与克制兼备），不得只是同一句话换六种说法。
6. 严格遵守已建立的世界观、现场空间位置与人物关系阶段，不得强行制造脱离情境的浮夸举动或越界亲密行为。

输出格式：严格按照以下格式输出六条提案：
①[言语回应] {{user}}的具体说话/回应参考
②[主动行动] {{user}}的具体行动方案
③[情绪拉扯] {{user}}的情绪互动与姿态选择
④[观察试探] {{user}}的观察或试探举动
⑤[转换节奏] {{user}}切换话题或场景的行动
⑥[破格选择] {{user}}出人意料的合理选择`;

const MIX_PLOT_USER_TEMPLATE=`[剧情选项]
①[言语回应] 扮演{{user}}接话：结合刚刚的对话与气氛，给 {{user}} 提供一个自然贴切的开口回应方向与语气神态参考，只写 {{user}} 说什么、怎么做，不提前写对方的反应。
②[主动行动] 扮演{{user}}破局：以 {{user}} 为主体采取一项具体行动（如靠近、交涉、追问、查看物品、协助或制止），主动改变眼前局势，保留结果悬念。
③[态度试探] 扮演{{user}}拉扯：从 {{user}} 的立场给出带有微妙情绪张力的互动姿态（如顺势拉近距离、故意装傻、克制回避、温柔试探或转换话题），贴合当前关系阶段。
④[剧情延续] 顺势推进事件：不替 {{user}} 强行定调，而是梳理当前尚未完成的事项、人物博弈或现场自然演进的下一步事件，给故事一个扎实合理的推进切入口。
⑤[暗流变量] 外部动向与转折：引入其他在场/场外人物的独立行动、新浮现的线索细节或合理的突发小插曲，打破单一对话僵局，拓展叙事空间。
⑥[关系与远景] 氛围深化或转场：从人物关系的细微变化、场景时间推进或下一阶段计划切入，自然过渡到新的叙事节点。

生成规则：
1. 每条提案控制在180字以内，具体可执行，拒绝空泛口号。
2. 前三条（①～③）固定为「扮演 {{user}} 参考」：以 {{user}} 为行动与说话主体，提供不同态度与策略的行动/台词切入点，不要提前写出其他角色的最终反应。
3. 后三条（④～⑥）固定为「客观剧情推进」：以其他人物行动、外部事件、环境变化或叙事转场为主，不替 {{user}} 擅自决定内心与选择，方便玩家自由组合“自己怎么做 + 外部发生什么”。
4. 所有提案均须明确写出人物姓名，严守既有世界观、人设性格与当前关系分寸，禁止OOC或凭空捏造设定。
5. 六条提案切入点互不重复，且每一条都可以独立点选成立，也可以由玩家“1条{{user}}行动 + 1条外部剧情”混搭多选。

输出格式：严格按照以下格式输出六条提案：
①[言语回应] {{user}}的说话与回应参考
②[主动行动] {{user}}的具体行动方案
③[态度试探] {{user}}的情绪姿态与试探选择
④[剧情延续] 客观事件与人物互动推进提案
⑤[暗流变量] 其他人物动向或合理新变量提案
⑥[关系与远景] 氛围深化或时间场景推进提案`;

const BUILTIN_PRESET_MAP={
  plot:{key:"plot",label:"剧情推进",pillLabel:"剧情推进（默认）",desc:"客观事件与群像走向，不替 user 做决定",template:DEFAULT_TEMPLATE},
  user:{key:"user",label:"扮演 user",pillLabel:"扮演 user",desc:"替 user 提供说话/行动/态度参考",template:USER_RP_TEMPLATE},
  mix:{key:"mix",label:"剧情+扮演混合",pillLabel:"剧情+扮演混合",desc:"前 3 条扮演 user 参考 + 后 3 条客观剧情走向",template:MIX_PLOT_USER_TEMPLATE}
};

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
let choicesFloor=null,inlineCollapsed=true,inlineMountedKey="",inlineHistoryFloor=null,inlineHistoryIdx=0;
let stProseGenPending=false,stProseGenStopped=false,lastAutoGenSignature="",autoGenTimer=null;
let syncArmedForCurrentGen=false,syncExtractedInThisGen=false,streamMaskScheduled=false;
let generatingTemplate=false,lastTplTopic="",lastTplGenStatus="";
let lastPresetScan={checked:false,presetName:"",candidates:[],activeId:"",message:""};
let lastStatusText="等待生成...";
const DEFAULT_READ_FLOORS=10, DEFAULT_HISTORY_LIMIT=20, DEFAULT_HISTORY_FLOOR_GAP=10;

function migrateLegacySettings(){
  const saved=storageGet(STORAGE.template);
  if(saved===LEGACY_DEFAULT_TEMPLATE||saved===PREVIOUS_DEFAULT_TEMPLATE||saved===PREVIOUS_LENS_TEMPLATE||saved===DEFAULT_TEMPLATE){
    storageRemove(STORAGE.template);
    storageRemove(STORAGE.templateMeta);
  }
  if(storageGet(STORAGE.entryModes)===null){
    const legacyMode=storageGet(STORAGE.entryMode);
    if(legacyMode==="bottom")storageSet(STORAGE.entryModes,JSON.stringify(["qr"]));
    else if(legacyMode==="both")storageSet(STORAGE.entryModes,JSON.stringify(["wand","qr"]));
    else if(legacyMode==="wand")storageSet(STORAGE.entryModes,JSON.stringify(["wand"]));
  }
  const legacyDisp=storageGet(STORAGE.displayMode);
  if(legacyDisp){
    if(legacyDisp==="inline"){
      try{
        const cur=JSON.parse(storageGet(STORAGE.entryModes,'["wand"]')||'["wand"]');
        if(Array.isArray(cur)&&!cur.includes("box")){
          cur.push("box");
          storageSet(STORAGE.entryModes,JSON.stringify(cur));
        }
      }catch(e){}
    }
    storageRemove(STORAGE.displayMode);
  }
  if(storageGet(STORAGE.genTiming)===null){
    const legacyAuto=storageGet(STORAGE.autoGenerate);
    if(legacyAuto==="true")storageSet(STORAGE.genTiming,"after");
    else if(legacyAuto==="false")storageSet(STORAGE.genTiming,"manual");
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
function getBuiltinPresetKey(){
  const k=storageGet(STORAGE.builtinPreset,"plot");
  return VALID_BUILTIN_PRESETS.includes(k)?k:"plot";
}
function getActiveBuiltinObj(){
  return BUILTIN_PRESET_MAP[getBuiltinPresetKey()]||BUILTIN_PRESET_MAP.plot;
}
function hasCustomTemplateSaved(){
  return Boolean((storageGet(STORAGE.template)||"").trim());
}
function findMatchingBuiltinKey(txt){
  const norm=String(txt||"").replace(/\r/g,"").trim();
  for(const k of VALID_BUILTIN_PRESETS){
    if(BUILTIN_PRESET_MAP[k].template.replace(/\r/g,"").trim()===norm)return k;
  }
  return null;
}
function resetPresetScanHighlightOnBuiltin(){
  lastPresetScan.activeId="";
  if((lastPresetScan.candidates||[]).length>1){
    lastPresetScan.message=`可点击下方标签重新载入预设${lastPresetScan.presetName?`「${lastPresetScan.presetName}」`:""}条目：`;
  }else{
    lastPresetScan.checked=false;
    lastPresetScan.message="";
  }
}
function selectBuiltinPreset(key){
  const next=VALID_BUILTIN_PRESETS.includes(key)?key:"plot";
  storageSet(STORAGE.builtinPreset,next);
  storageRemove(STORAGE.template);
  storageRemove(STORAGE.templateMeta);
  resetPresetScanHighlightOnBuiltin();
  if(typeof syncPromptInjectionState==="function")syncPromptInjectionState();
  return BUILTIN_PRESET_MAP[next];
}
function getTemplate(){
  const custom=storageGet(STORAGE.template);
  if(custom&&custom.trim())return custom;
  return getActiveBuiltinObj().template;
}
function getTemplateMeta(){
  if(!hasCustomTemplateSaved()){
    const b=getActiveBuiltinObj();
    return {source:"default",label:b.label,presetKey:b.key};
  }
  try{
    const m=JSON.parse(storageGet(STORAGE.templateMeta,"null")||"null");
    if(m&&typeof m==="object"&&m.source)return m;
  }catch(e){}
  return {source:"manual",label:""};
}
function setTemplate(v,meta={source:"manual",label:""}){
  storageSet(STORAGE.template,v);
  storageSet(STORAGE.templateMeta,JSON.stringify(meta||{source:"manual",label:""}));
  if(typeof syncPromptInjectionState==="function")syncPromptInjectionState();
}
function clearCustomTemplate(){
  storageRemove(STORAGE.template);
  storageRemove(STORAGE.templateMeta);
  if(typeof syncPromptInjectionState==="function")syncPromptInjectionState();
}
function formatTemplateSourceLabel(){
  const m=getTemplateMeta();
  if(m.source==="default")return `内置模板 · ${m.label||"剧情推进"}`;
  if(m.source==="preset")return `当前预设条目${m.label?`「${m.label}」`:""}`;
  if(m.source==="ai")return `智能生成模板${m.label?`（${m.label}）`:""}`;
  return "手动自定义模板";
}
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
function hasBoxEntry(){
  return getEntryModes().includes("box");
}
function setEntryModes(modes){
  const prevHadBox=hasBoxEntry();
  const valid=[...new Set((Array.isArray(modes)?modes:[]).filter(k=>VALID_ENTRY_MODES.includes(k)))];
  if(!valid.length)return false;
  storageSet(STORAGE.entryModes,JSON.stringify(valid));
  if(!prevHadBox&&valid.includes("box")){
    const curFloor=floorFromContext(getContextSafe());
    if(getFloorHistoryRecords(curFloor).length>0)inlineCollapsed=false;
  }
  syncEntries();
  syncPromptInjectionState();
  renderInlineBoxContent();
  return true;
}
function getGenTiming(){
  const v=storageGet(STORAGE.genTiming,null);
  if(VALID_GEN_TIMINGS.includes(v))return v;
  return storageGet(STORAGE.autoGenerate,"false")==="true"?"after":"manual";
}
function setGenTiming(mode){
  const next=VALID_GEN_TIMINGS.includes(mode)?mode:"manual";
  storageSet(STORAGE.genTiming,next);
  storageSet(STORAGE.autoGenerate,next==="manual"?"false":"true");
  syncPromptInjectionState();
  renderInlineBoxContent();
  return next;
}
function getAutoGenerate(){
  return getGenTiming()!=="manual";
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
    ||document.querySelector("textarea:not(#scg-template):not([id^='scg-'])");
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
  // 按文本长度从长到短依次剥离，防止较短选项恰好是较长选项的子串时误截断
  const contents=[...selectedPluginContents()].sort((a,b)=>b.length-a.length);
  for(const content of contents){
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
    renderInlineBoxContent();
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

// 带明确编号前缀（①..⑩ / 1. / A.）的方括号选项行，或 〔O1〕 编号标签行
const NUMBERED_BRACKET_OPTION_RE=/^(?:[-*•]\s*)?(?:\*{1,2})?(?:(?:[①②③④⑤⑥⑦⑧⑨⑩]|[ⅠⅡⅢⅣⅤⅥⅦⅧ]|[A-J][.、)）]|\d{1,2}[.、)）]?)\s*(?:\*{1,2})?\s*[\[【〔]([^\]】〕]+)[\]】〕]|[\[【〔]\s*(O\d{1,2})\s*[\]】〕])\s*(?:\*{1,2})?/i;
// 无编号前缀但同一行紧跟正文的 [类型] 正文（不匹配独占一行的 [小标题]）
const INLINE_TAG_OPTION_RE=/^(?:[-*•]\s*)?(?:\*{1,2})?[\[【〔]([^\]】〕]{1,12})[\]】〕](?:\*{1,2})?\s*[:：|｜\-—]?\s*(\S[\s\S]*)$/;
const OPTION_START_RE=/^(?:[-*•]\s*)?(?:\*{1,2})?(?:[①②③④⑤⑥⑦⑧⑨⑩]|[ⅠⅡⅢⅣⅤⅥⅦⅧ]|[A-J][.、)）]|\d{1,2}[.、)）]?)?\s*(?:\*{1,2})?\s*[\[【〔]([^\]】〕]+)[\]】〕]\s*(?:\*{1,2})?/;
const PLAIN_OPTION_START_RE=/^(?:[-*•]\s*)?(?:\*{1,2})?(?:(?:选项|分支|方案|点单笺?)\s*([一二三四五六七八九十\dA-J]+)\s*[:：.、)）|｜]?|([①②③④⑤⑥⑦⑧⑨⑩]|[ⅠⅡⅢⅣⅤⅥⅦⅧ])|[(\（]?([A-J]|\d{1,2})[.、:：)）|｜])\s*(?:\*{1,2})?\s*(.+)$/;
const CN_NUM_MAP={"两":2,"二":2,"三":3,"四":4,"五":5,"六":6,"七":7,"八":8,"九":9,"十":10};
const CIRCLED_NUMS="①②③④⑤⑥⑦⑧⑨⑩";

function parseCnOrDigitCount(tok){
  const s=String(tok||"").trim();
  if(CN_NUM_MAP[s])return CN_NUM_MAP[s];
  if(/^\d+$/.test(s)){
    const n=Number(s);
    if(n>=2&&n<=12)return n;
  }
  return null;
}

function unwrapOuterParens(str){
  const s=String(str||"").trim();
  if((s.startsWith("(")&&s.endsWith(")"))||(s.startsWith("（")&&s.endsWith("）"))){
    let depth=0;
    let balancedThroughout=true;
    for(let idx=0;idx<s.length;idx++){
      const ch=s[idx];
      if(ch==="("||ch==="（")depth++;
      else if(ch===")"||ch==="）")depth--;
      if(depth===0&&idx<s.length-1){
        balancedThroughout=false;
        break;
      }
    }
    const inner=s.slice(1,-1).trim();
    if(balancedThroughout&&inner)return inner;
  }
  return s;
}

function cleanGeneratedText(raw){
  let t=String(raw||"").replace(/\r/g,"");
  t=t.replace(/<think>[\s\S]*?<\/think>/gi,"").replace(/<thinking>[\s\S]*?<\/thinking>/gi,"");
  const xmlWrap=t.match(/<(scg_choices|options|choices|story_options|action_options|plot_options|branches|剧情选项|行动选项)\b[^>]*>([\s\S]*?)<\/\1>/i);
  if(xmlWrap&&xmlWrap[2]?.trim())t=xmlWrap[2];
  t=t.replace(/<summary\b[^>]*>[\s\S]*?<\/summary>/gi,"\n");
  t=t.replace(/<\/?(?:scg_choices|details|options|choices|story_options|action_options|plot_options|branches|剧情选项|行动选项|命运琥珀)\b[^>]*>/gi,"\n");
  // 剥离独立成行的自定义 XML/HTML 包裹标签（防止如 </命运琥珀> 等自定义闭合标签拼入最后一条选项）
  t=t.replace(/(?:^|\n)\s*<\/?[\u4e00-\u9fa5a-zA-Z0-9_:-]{2,24}>\s*(?=\n|$)/g,"\n");
  t=t.replace(/```[a-zA-Z0-9_-]*\n?/g,"").replace(/```/g,"");
  return t.trim();
}
function isHeaderLine(line){
  const s=String(line||"").trim();
  if(/^(?:#+\s*)?(?:\*{1,2})?[\[【〔《]?\s*(?:剧情选项|行动选项|分支选项|剧情分支|选项列表|后续选项|下一步行动选项|下一步剧情走向选项|下一杯|下一杯规则|点单笺|强制输出格式|生成法则)\s*[\]】〕》]?(?:\*{1,2})?\s*[:：]?\s*$/.test(s))return true;
  // 任何无编号且独占一行的 [标题] / 【标题】（非 〔O1〕 类选项编号）均视为段落标题而非选项本体
  if(/^(?:#+\s*)?(?:\*{1,2})?[\[【]([^\]】]{1,20})[\]】](?:\*{1,2})?\s*[:：]?\s*$/.test(s)&&!/^[\[【]\s*O\d{1,2}\s*[\]】]$/i.test(s))return true;
  if(/^#{1,4}\s+/.test(s))return true;
  return false;
}
function isBracketOptionLine(line){
  if(isHeaderLine(line))return false;
  return NUMBERED_BRACKET_OPTION_RE.test(line)||INLINE_TAG_OPTION_RE.test(line);
}
function normalizeOption(raw,i){
  let s=String(raw||"").trim();
  const m=s.match(OPTION_START_RE);
  if(m&&!isHeaderLine(s)){
    const rawTag=m[1].trim();
    const body=unwrapOuterParens(s.slice(m[0].length).replace(/^[:：|｜\-—\s]+/,"").trim());
    if(/^(?:O\d+|0?\d+|[A-J]|选项\s*\d+|分支\s*\d+)$/i.test(rawTag)){
      const tm=body.match(/^(?:\*{1,2})?([^：:|｜—\-*\n“”"'，。！？]{2,12})(?:\*{1,2})?\s*(?:[｜|：:]|——|--)\s*(.+)$/);
      if(tm&&tm[2]?.trim()){
        return {id:`${Date.now()}_${i}_${Math.random().toString(36).slice(2)}`,label:`${rawTag.toUpperCase()}·${tm[1].trim()}`,content:unwrapOuterParens(tm[2].trim())};
      }
      return {id:`${Date.now()}_${i}_${Math.random().toString(36).slice(2)}`,label:`选项 ${rawTag.toUpperCase()}`,content:body};
    }
    const label=rawTag||`选项${i+1}`;
    return {id:`${Date.now()}_${i}_${Math.random().toString(36).slice(2)}`,label,content:body};
  }
  const pm=s.match(PLAIN_OPTION_START_RE);
  if(pm){
    const indexTag=pm[1]||pm[2]||pm[3]||String(i+1);
    const body=unwrapOuterParens(String(pm[4]||"").trim());
    const titleMatch=body.match(/^(?:\*{1,2})?([^：:|｜—\-*\n“”"'，。！？]{2,14})(?:\*{1,2})?\s*(?:[｜|：:]|——|--|[—\-])\s*(.+)$/);
    if(titleMatch&&titleMatch[2]?.trim()){
      const rawTitle=titleMatch[1].trim();
      const label=(/^[A-J]$/i.test(indexTag)&&!rawTitle.toUpperCase().startsWith(indexTag.toUpperCase()))?`${indexTag.toUpperCase()}·${rawTitle}`:rawTitle;
      return {id:`${Date.now()}_${i}_${Math.random().toString(36).slice(2)}`,label,content:unwrapOuterParens(titleMatch[2].trim())};
    }
    const fallbackLabel=/^[A-J]$/i.test(indexTag)?`选项 ${indexTag.toUpperCase()}`:`选项${indexTag}`;
    return {id:`${Date.now()}_${i}_${Math.random().toString(36).slice(2)}`,label:fallbackLabel,content:body};
  }
  s=s.replace(/^(?:[-*•]\s*)?(?:\*{1,2})?(?:[①②③④⑤⑥⑦⑧⑨⑩]|\d+)[.、)）]?\s*(?:\*{1,2})?\s*/,"");
  const tag=s.match(/^[\[【〔]([^\]】〕]+)[\]】〕]\s*(?:\*{1,2})?/);
  const label=tag?(tag[1].trim()||`选项${i+1}`):`选项${i+1}`;
  const content=unwrapOuterParens(tag?s.slice(tag[0].length).replace(/^[:：|｜\-—\s]+/,"").trim():s);
  return {id:`${Date.now()}_${i}_${Math.random().toString(36).slice(2)}`,label,content};
}
function getExpectedCount(t){
  const s=String(t||"");
  const mRange=s.match(/(?:输出|生成|提供|给出|列出|附上|附带|设计)[^\n。；]{0,12}?([2-9])\s*[-~～至到]\s*([3-9]|10)\s*[个条项种张份]/);
  if(mRange)return Number(mRange[2]);

  const explicit=[];
  for(const m of s.matchAll(/(?:输出|生成|提供|给出|列出|附上|附带|设计)[^\n。；]{0,18}?([2-9]|10|[两二三四五六七八九十])\s*[个条项种张份][^\n。；]{0,16}?(?:提案|选项|分支|行动|方向|走向|抉择|点单笺?)/g)){
    const n=parseCnOrDigitCount(m[1]);
    if(n)explicit.push(n);
  }
  if(explicit.length)return explicit[explicit.length-1];

  const oTagNums=[...s.matchAll(/[\[【〔]\s*O(\d{1,2})\s*[\]】〕]/gi)].map(m=>Number(m[1]));
  if(oTagNums.length>=2&&Math.max(...oTagNums)>=2&&Math.max(...oTagNums)<=12)return Math.max(...oTagNums);

  let maxCircled=0;
  for(const ch of s){
    const idx=CIRCLED_NUMS.indexOf(ch);
    if(idx>=0&&idx+1>maxCircled)maxCircled=idx+1;
  }
  if(maxCircled>=2)return maxCircled;

  const numMatches=[...s.matchAll(/(?:^|\n)\s*(?:[-*•]\s*)?(?:\*{1,2})?(\d{1,2})[.、)）]\s*(?:\*{1,2})?\s*[\[【〔][^\]】〕]+[\]】〕]/g)].map(m=>Number(m[1]));
  if(numMatches.length&&Math.max(...numMatches)>=2&&Math.max(...numMatches)<=12)return Math.max(...numMatches);

  const letterMatches=[...s.matchAll(/(?:^|\n)\s*(?:[-*•]\s*)?(?:\*{1,2})?([A-J])[.、)）]\s*\S/g)].map(m=>m[1].toUpperCase().charCodeAt(0)-64);
  if(letterMatches.length>=2&&Math.max(...letterMatches)>=2&&Math.max(...letterMatches)<=10)return Math.max(...letterMatches);

  const bracketLabels=[...new Set([...s.matchAll(/(?:^|\n)\s*(?:[-*•]\s*)?(?:\*{1,2})?(?:[①②③④⑤⑥⑦⑧⑨⑩]|\d{1,2}[.、)）])\s*(?:\*{1,2})?\s*[\[【〔]([^\]】〕]+)[\]】〕]/g)]
    .map(m=>m[1].trim()).filter(x=>x&&!isHeaderLine(`[${x}]`)))];
  if(bracketLabels.length>=2)return bracketLabels.length;

  return 6;
}
function parseGenerated(text){
  const cleaned=cleanGeneratedText(text);
  const lines=cleaned.split(/\n+/).map(x=>x.trim()).filter(Boolean);
  const limit=Math.max(2,getExpectedCount(getTemplate())||6);

  const result=[];
  let current="";
  for(const line of lines){
    if(isHeaderLine(line))continue;
    if(isBracketOptionLine(line)){
      if(current)result.push(current);
      current=line;
    }else if(current){
      if(/^(?:---|===|\*{3,})$/.test(line))continue;
      current+=" "+line;
    }
  }
  if(current)result.push(current);
  const parsedBracketed=result.map(normalizeOption).filter(x=>x.content&&x.content!=="()");
  if(parsedBracketed.length)return parsedBracketed.slice(0,limit);

  const plainResult=[];
  let plainCur="";
  for(const line of lines){
    if(isHeaderLine(line))continue;
    if(PLAIN_OPTION_START_RE.test(line)){
      if(plainCur)plainResult.push(plainCur);
      plainCur=line;
    }else if(plainCur){
      if(/^(?:---|===|\*{3,})$/.test(line))continue;
      plainCur+=" "+line;
    }
  }
  if(plainCur)plainResult.push(plainCur);
  return plainResult.map(normalizeOption).filter(x=>x.content&&x.content!=="()").slice(0,limit);
}

/* ==================== 新功能 1：智能生成提示词模板 ==================== */
function detectRequestedOptionCount(topic){
  const s=String(topic||"");
  const m=s.match(/([2-9]|10|[两二三四五六七八九十])\s*[个条项种]\s*(?:剧情)?(?:选项|分支|提案|方向)?/);
  if(m){
    const n=parseCnOrDigitCount(m[1]);
    if(n)return n;
  }
  return 6;
}

function buildSmartTemplateMetaPrompt(topic){
  const cleanTopic=String(topic||"").trim();
  const count=detectRequestedOptionCount(cleanTopic);
  const countCircles=Array.from({length:count},(_,i)=>CIRCLED_NUMS[i]||`${i+1}.`);
  const asksUserFirst=/(?:第一人称|替我|替用户|主角行动|玩家行动|\{\{user\}\}行动|我能做什么)/.test(cleanTopic);
  const userBoundaryHint=asksUserFirst
    ? "用户希望从玩家/主角视角提供可直接采取的行动或回应方向，请在规则中明确选项围绕主角可执行的行动展开，但不要提前写死行动结果与他人的最终反应。"
    : "在规则中明确：涉及用户角色（{{user}}）时，不得擅自替用户角色决定行动、对白、内心或态度，应通过其他人物的行动、外部事件或等待回应的局面来提供可能性。";

  return `你是一位资深的角色扮演与互动叙事提示词设计师。用户希望为酒馆（SillyTavern）「下一章（剧情选项生成器）」插件定制一套**可长期复用**的剧情选项生成提示词模板。

用户的核心需求 / 风格类型：
「${cleanTopic}」

请你根据用户的这一需求，量身设计一套结构严谨、分类鲜明、可直接投入使用的剧情选项提示词模板（共 ${count} 个选项分类）。

设计要求：
1. **分类高度贴合主题**：设计 ${count} 个互不重叠、极具该题材/风格特色的选项分类标签（每个标签建议 2～4 个字，如 [暗中搜证]、[言语试探]、[醋意暗涌] 等，切勿照抄通用模板，必须紧扣「${cleanTopic}」定制）。每个分类后用 1～2 句话具体说明该分类的切入角度与构思重点。
2. **生成规则完善实用**：列出 6～10 条清晰的生成规则，涵盖：单条字数要求（若用户未指定字数，默认控制在 150～200 字以内）、明确写出行动主体姓名、只写行动切入点与动机而不提前剧透结果、严守人设与世界观不 OOC、各选项核心行动不得重复，以及：${userBoundaryHint}
3. **插件兼容的输出格式（极其重要）**：模板末尾必须包含「输出格式」段落，要求 AI 严格按“编号 + [类型] + 具体提案”逐条输出，编号依次使用 ${countCircles.join("、")}，以便插件自动解析。
4. **纯净输出**：请直接以 \`[剧情选项]\` 作为第一行开始输出完整提示词模板正文，不要输出任何寒暄、解释、前言、总结或 Markdown 代码块围栏（不要加 \`\`\`）。

参考结构骨架（仅参考结构，内容请完全围绕「${cleanTopic}」重新创作）：
[剧情选项]
${countCircles.map((c,i)=>`${c}[定制分类${i+1}] 该分类的具体构思指引……`).join("\n")}

生成规则：
1. ……
2. ……

输出格式：严格按照以下格式输出${count}条提案：
${countCircles.map((c,i)=>`${c}[定制分类${i+1}] 具体剧情提案`).join("\n")}`;
}

function cleanSmartTemplateOutput(raw){
  let t=String(raw||"").replace(/\r/g,"");
  t=t.replace(/<think>[\s\S]*?<\/think>/gi,"").replace(/<thinking>[\s\S]*?<\/thinking>/gi,"");
  t=t.replace(/^```[a-zA-Z0-9_-]*\s*/,"").replace(/\s*```$/,"").trim();
  const headerIdx=t.search(/[\[【]\s*剧情选项\s*[\]】]/);
  if(headerIdx>0&&headerIdx<260)t=t.slice(headerIdx).trim();
  return t;
}

async function generateSmartTemplate(){
  if(generatingTemplate)return;
  const topicInput=document.querySelector("#scg-tpl-topic");
  const ta=document.querySelector("#scg-template");
  let topic=(topicInput?.value||"").trim();

  // 兼容用户在未保存自定义模板时，直接在大文本框里输入一句简短类型描述并点击“生成提示词”的习惯；
  // 若大文本框内容等于已保存的自定义模板，则绝不误当成主题词覆盖。
  if(!topic&&ta){
    const rawTa=ta.value.trim();
    const savedTa=getTemplate().trim();
    const looksLikeShortTopic=rawTa.length>0&&rawTa!==savedTa&&!findMatchingBuiltinKey(rawTa)&&rawTa.length<=160&&![...rawTa.matchAll(new RegExp(NUMBERED_BRACKET_OPTION_RE.source,"gim"))].slice(1).length&&!/生成规则|输出格式|<options|<branches/i.test(rawTa);
    if(looksLikeShortTopic){
      topic=rawTa;
      if(topicInput)topicInput.value=topic;
    }
  }

  if(!topic){
    showToast("请先输入想要的提示词类型（如：悬疑探案、恋爱拉扯、日常慢热）",3200);
    topicInput?.focus();
    return;
  }

  lastTplTopic=topic;
  generatingTemplate=true;
  lastTplGenStatus=`正在为你构思「${topic}」专属提示词模板，请稍候…`;

  const syncTplGenUi=()=>{
    const btn=document.querySelector("#scg-gen-template");
    const st=document.querySelector("#scg-tpl-gen-status");
    const src=document.querySelector("#scg-tpl-source-text");
    if(btn){
      btn.disabled=generatingTemplate;
      btn.innerHTML=generatingTemplate
        ?`<i class="fa-solid fa-arrows-rotate fa-spin"></i><span>生成中…</span>`
        :`<i class="fa-solid fa-feather-pointed"></i><span>生成提示词</span>`;
    }
    if(st){
      st.hidden=!lastTplGenStatus;
      st.textContent=lastTplGenStatus;
    }
    if(src)src.textContent=formatTemplateSourceLabel();
    refreshBuiltinTplPillsDom();
    refreshScrollContainer();
    requestAnimationFrame(refreshScrollContainer);
  };
  syncTplGenUi();

  try{
    const ctx=getContextSafe();
    const metaPrompt=buildSmartTemplateMetaPrompt(topic);
    const raw=getApiMode()==="secondary"?await generateViaSecondary(ctx,metaPrompt):await generateViaMain(ctx,metaPrompt);
    const cleaned=cleanSmartTemplateOutput(raw);
    if(!cleaned||cleaned.length<40)throw new Error("模型返回的模板内容为空或过短");
    const shortLabel=topic.length>16?topic.slice(0,16)+"…":topic;
    setTemplate(cleaned,{source:"ai",label:shortLabel});
    lastTplGenStatus=`已智能生成并保存「${shortLabel}」提示词模板，可直接在下方微调或直接使用。`;
    const liveTa=document.querySelector("#scg-template");
    if(liveTa)liveTa.value=cleaned;
    showToast(`提示词模板已生成并应用`);
  }catch(e){
    lastTplGenStatus="生成提示词失败："+(e?.message||e);
    showToast("智能生成提示词失败",4000);
  }finally{
    generatingTemplate=false;
    syncPromptInjectionState();
    syncTplGenUi();
  }
}

/* ==================== 新功能 2：读取当前预设中的剧情选项条目 ==================== */
const PRESET_PROHIB_RE=/(?:严禁|禁止|不要|不得|切勿|无需|不许|不必)[^\n。；]{0,20}(?:输出|生成|提供|附带|添加|列出|给出)[^\n。；]{0,16}(?:剧情选项|行动选项|分支选项|选项|ABCD|分支)/i;
const PRESET_DEDICATED_TITLE_RE=/(?:剧情|行动|故事|分支|互动|文末|末尾|结尾|后续|事件|抉择|可选|重roll|reroll)\s*(?:选项|分支|提案|点单笺?)|(?:选项|分支)\s*[0-9一二三四五六七八九十]*|(?:选项|分支)\s*(?:生成|模块|组件|系统|栏|列表|提示|规则|要求|格式)|点单笺|下一杯|命运琥珀|^(?:[\s\W_0-9]*)(?:选项|剧情选项|行动选项|分支选项|剧情分支|行动分支|story\s*choices?|story\s*options?|action\s*choices?|action\s*options?|plot\s*options?|plot\s*choices?|choices?|options?)(?:[\s\W_0-9()（）【】\[\]—\-]*)$/i;
const PRESET_BUNDLED_TITLE_RE=/状态栏|面板|好感|衣着|小剧场|记忆|摘要|总结|正文|全局|流程|骨架|总控|编排|顺序|格式|规范|status/i;
const PRESET_CHOICE_VAR_NAME_RE=/^(?:[\s\W_0-9]*)(?:(?:剧情|行动|故事|分支|互动|文末|末尾|结尾|后续|抉择)?(?:选项|分支|提案|点单笺?)|下一杯|options?|choices?|branches|story_?options?|action_?options?|plot_?options?)(?:[\s\W_0-9]*)$/i;
const PRESET_PROSE_DIRECTION_RE=/剧情走向|故事走向|叙事走向|感情走向|发展走向|剧情节奏|叙事节奏|推进节奏|感情线|事业.*线|成长线|主线|支线|文风|文笔|笔触|修辞|描写|人设|世界观|叙事视角|第一人称|第二人称|第三人称|字数|篇幅|防抢话|防神转折/i;

function parseStSetVarMacros(raw){
  const text=String(raw||"");
  const list=[];
  let i=0;
  const n=text.length;
  while(i<n){
    const idx=text.indexOf("{{",i);
    if(idx<0)break;
    const headMatch=text.slice(idx).match(/^\{\{\s*(set(?:global)?var|add(?:global)?var)\s*::\s*([^:}]+?)\s*::/i);
    if(!headMatch){
      i=idx+2;
      continue;
    }
    const macroType=headMatch[1].toLowerCase();
    const varName=headMatch[2].trim();
    const valStart=idx+headMatch[0].length;
    let depth=1;
    let j=valStart;
    while(j<n-1&&depth>0){
      const two=text.slice(j,j+2);
      if(two==="{{"){
        depth++;
        j+=2;
      }else if(two==="}}"){
        depth--;
        if(depth===0)break;
        j+=2;
      }else{
        j++;
      }
    }
    if(depth===0){
      list.push({
        type:macroType,
        varName,
        value:text.slice(valStart,j),
        start:idx,
        end:j+2
      });
      i=j+2;
    }else{
      i=valStart;
    }
  }
  return list;
}

function extractTextOutsideSetVars(raw,setVars){
  if(!setVars.length)return String(raw||"");
  const pieces=[];
  let last=0;
  for(const sv of setVars){
    pieces.push(raw.slice(last,sv.start));
    last=sv.end;
  }
  pieces.push(raw.slice(last));
  return pieces.join("");
}

function stripEjsAndSimpleMacros(raw){
  let s=String(raw||"").replace(/\r/g,"");
  s=s.replace(/\{\{\/\/[\s\S]*?\}\}/g,"");
  s=s.replace(/\{\{(?:inc|dec|flush)(?:global)?var::[^}]*\}\}/gi,"");
  s=s.replace(/\{\{trim\}\}/gi,"");
  if(s.includes("<%")&&s.includes("%>")){
    const parts=s.split(/<%[-_=]?\s*\}?\s*else(?:\s+if\s*\([^)]*\))?\s*\{?\s*[-_]?%>/);
    if(parts.length>1){
      const kept=[];
      for(const p of parts){
        const pc=p.replace(/<%[\s\S]*?%>/g,"").trim();
        if(!pc)continue;
        const isProhib=PRESET_PROHIB_RE.test(pc)&&pc.length<140;
        if(!isProhib)kept.push(pc);
      }
      if(kept.length)s=kept.join("\n");
    }
    s=s.replace(/<%[\s\S]*?%>/g,"");
  }
  return s.replace(/\n[ \t]*\n(?:[ \t]*\n)+/g,"\n\n").trim();
}

function cleanPresetEjsAndMacros(raw){
  let s=String(raw||"").replace(/\r/g,"");
  s=s.replace(/\{\{\/\/[\s\S]*?\}\}/g,"");
  const setVars=parseStSetVarMacros(s);
  if(setVars.length){
    const outside=stripEjsAndSimpleMacros(extractTextOutsideSetVars(s,setVars));
    // 关键区分：
    // 情况 A（魔法小狗类预设）：setvar 只是顶部一句简短指针（如 {{setvar::剧情选项::根据<命运琥珀>生成...}}），真正的 500 字规则全写在 setvar 外面！此时直接丢弃顶部的短指针宏，完整保留外部正文。
    // 情况 B（拉刻西斯类预设）：外部为空（或只有 {{trim}}），真正的 700 字规则全部包在 setvar 的 value 里面！此时解包提取 setvar 内部的多行正文。
    const pieces=[];
    let last=0;
    for(const sv of setVars){
      pieces.push(s.slice(last,sv.start));
      const val=stripEjsAndSimpleMacros(sv.value);
      const isShortPointerOrFlag=outside.length>=80&&val.length<120&&val.split("\n").length<=2;
      if(!isShortPointerOrFlag&&(val.length>24||val.includes("\n"))){
        pieces.push("\n"+val+"\n");
      }
      last=sv.end;
    }
    pieces.push(s.slice(last));
    s=pieces.join("");
  }
  return stripEjsAndSimpleMacros(s);
}

function extractPresetChoiceSubBlock(text){
  const xmlMatch=text.match(/(<(?:options|choices|story_options|action_options|plot_options|branches|剧情选项|行动选项)\b[^>]*>[\s\S]*?<\/(?:options|choices|story_options|action_options|plot_options|branches|剧情选项|行动选项)>)/i);
  if(xmlMatch){
    let block=xmlMatch[1].trim();
    const before=text.slice(0,xmlMatch.index).trimEnd();
    const after=text.slice(xmlMatch.index+xmlMatch[0].length).trim();
    const lastPara=before?before.split(/\n\s*\n/).pop().trim():"";
    if(lastPara&&lastPara.length<360&&/选项|分支|提案|点单|下一杯|规则|格式|choice|option/i.test(lastPara)&&!/<status|状态栏|好感度/i.test(lastPara)){
      block=lastPara+"\n\n"+block;
    }
    if(after&&/^(?:生成)?规则\s*[:：]/.test(after)&&!/<(?:status|状态|summary|小剧场)\b/i.test(after)){
      const ruleSection=after.split(/\n\s*\n(?=\[|<)/)[0].trim();
      if(ruleSection&&ruleSection.length<1200)block=block+"\n"+ruleSection;
    }
    return block;
  }
  const mdMatch=text.match(/(?:^|\n)(#{1,4}\s*[^\n]*(?:剧情选项|行动选项|分支选项|末尾选项|后续选项|互动选项|故事选项|行动建议|剧情分支|选项格式|选项要求)[^\n]*\n[\s\S]*?)(?=\n#{1,4}\s+[^\n]*|\n<(?:status|状态|thinking|cot|summary|theatre|小剧场)\b|$)/i);
  if(mdMatch&&mdMatch[1].trim().length>=25)return mdMatch[1].trim();

  const brMatch=text.match(/(?:^|\n)([\[【《]\s*(?:剧情选项|行动选项|分支选项|末尾选项|后续选项|互动选项|选项模块|剧情分支|下一杯规则)\s*[\]】》][\s\S]*?)(?=\n[\[【《]\s*(?:状态|角色状态|好感|记忆|摘要|小剧场|思维链|正文|系统)\s*[\]】》]|\n<(?:status|状态|summary|小剧场)\b|$)/i);
  if(brMatch&&brMatch[1].trim().length>=25)return brMatch[1].trim();

  return null;
}

function isPureLayoutSkeleton(rawContent,cleaned){
  const raw=String(rawContent||"");
  const getVars=[...raw.matchAll(/\{\{\s*get(?:global)?var\s*::\s*([^}]+?)\s*\}\}/gi)];
  const strippedNoGetVar=cleaned
    .replace(/\{\{\s*get(?:global)?var\s*::[^}]*\}\}/gi,"")
    .replace(/<\/?[a-zA-Z0-9_-]+>/g,"")
    .replace(/\.\.\./g,"")
    .trim();
  if(getVars.length>=4){
    const hasOwnOptionItems=/(?:^|\n)\s*(?:[-*•]\s*)?(?:\*{1,2})?(?:[①②③④⑤⑥⑦⑧⑨⑩]|[\[【〔]O\d+[\]】〕]|[A-H][.、)）]\s*\S|选项[一二三四五六1-6])/.test(strippedNoGetVar);
    const hasOwnOptionXml=/<(?:options|choices|story_options|action_options|plot_options|branches|剧情选项|行动选项)\b/i.test(raw);
    if(!hasOwnOptionItems&&!hasOwnOptionXml)return true;
  }
  return false;
}

function evaluateCandidateBody(name,cleaned,meta){
  if(!cleaned||cleaned.length<16)return null;
  if(/思维链|\bcot\b|thinking|破限|jailbreak/i.test(name)&&!/选项|分支|点单|下一杯|choice|option/i.test(name))return null;
  if(/(?:禁止|关闭|禁用|取消|不输出)\s*(?:剧情|文末|末尾|行动)?(?:选项|分支)/i.test(name))return null;
  if(/<thinking>/i.test(cleaned)&&/(?:挑选|选出|选择)[^\n。]{0,12}(?:一个|一条|最佳)[^\n。]{0,15}(?:写入正文|展开)/.test(cleaned))return null;

  const textForMatch=cleaned.replace(/\{\{\s*get(?:global)?var\s*::[^}]*\}\}/gi,"");
  const isProseDirection=PRESET_PROSE_DIRECTION_RE.test(name)||(meta.varName&&PRESET_PROSE_DIRECTION_RE.test(meta.varName));

  // 选项列表结构特征（新增支持 〔O1〕..〔O4〕 龟甲括号格式）
  const xmlTag=/<(?:options|choices|story_options|action_options|plot_options|branches|剧情选项|行动选项)\b/i.test(textForMatch);
  const bracketItems=(textForMatch.match(/(?:^|\n)\s*(?:[-*•]\s*)?(?:[①②③④⑤⑥⑦⑧⑨⑩]|[A-J][.、)）]|\d{1,2}[.、)）])?\s*(?:\*{1,2})?\s*[\[【〔][^\]】〕]{1,14}[\]】〕]\s*\S/g)||[]).length>=2;
  const oCodeItems=(textForMatch.match(/[\[【〔]\s*O\d+\s*[\]】〕]/gi)||[]).length>=2;
  const circledItems=(textForMatch.match(/(?:^|\n)\s*(?:[-*•]\s*)?(?:\*{1,2})?[①②③④⑤⑥⑦⑧⑨⑩]\s*\S/g)||[]).length>=2;
  const letterOrNamedItems=(textForMatch.match(/(?:^|\n)\s*(?:[-*•]\s*)?(?:\*{1,2})?(?:[A-H][.、)）]\s*\S|选项\s*[一二三四五六1-6A-F]\s*[:：.、)）])/g)||[]).length>=2;
  const hasOptionListStructure=xmlTag||bracketItems||oCodeItems||circledItems||letterOrNamedItems;

  const hasPostProseGenInstruction=
    /(?:正文|回复|故事|章节|叙事|输出)(?:的)?(?:结束|之后|最?末尾|最?结尾|最后|完毕|后)[^\n。；]{0,24}(?:给出|输出|生成|提供|列出|附带|附上)[^\n。；]{0,22}(?:选项|分支|提案|点单笺|行动)/i.test(textForMatch)
    ||/(?:给出|输出|生成|提供|列出|附带|附上)\s*(?:[2-9]|10|[两二三四五六七八九十])\s*[个条项种张份][^\n。；]{0,18}(?:剧情选项|行动选项|剧情走向选项|分支选项|剧情分支|行动分支|行动提案|剧情提案|下一步[^\n，。]{0,8}选项|点单笺|可供[^\n，。]{0,8}选择)/i.test(textForMatch)
    ||/供\s*(?:\{\{user\}\}|<user>|玩家|用户|读者|夜客|你)\s*(?:选择|抉择|挑|点单|参考)/i.test(textForMatch);

  if(PRESET_PROHIB_RE.test(textForMatch)&&!hasOptionListStructure)return null;

  if(!hasOptionListStructure&&!hasPostProseGenInstruction)return null;

  if(isProseDirection&&!(xmlTag||bracketItems||oCodeItems||hasPostProseGenInstruction))return null;

  const titleDedicated=!isProseDirection&&PRESET_DEDICATED_TITLE_RE.test(name);
  const titleHasOption=!isProseDirection&&/选项|分支|提案|点单|下一杯|choices?|options?|branches/i.test(name);
  const varDedicated=!isProseDirection&&Boolean(meta.varName&&PRESET_CHOICE_VAR_NAME_RE.test(meta.varName));
  const choiceKw=/剧情选项|行动选项|剧情走向选项|分支选项|末尾选项|文末选项|结尾选项|后续选项|互动选项|故事选项|剧情分支|行动分支|行动提案|剧情提案|下一步行动|点单笺|下一杯规则|命运琥珀|story\s*options?|story\s*choices?|plot\s*options?|action\s*choices?/i.test(textForMatch);
  const hasUnrelated=(!varDedicated&&!titleDedicated&&PRESET_BUNDLED_TITLE_RE.test(name))||/<status>|好感度\s*[:：]|衣着\s*[:：]|当前地点\s*[:：]/i.test(textForMatch);

  let score=0;
  if(varDedicated)score+=85;
  if(titleDedicated)score+=60;
  else if(titleHasOption)score+=25;
  if(choiceKw)score+=25;
  if(xmlTag)score+=40;
  if(bracketItems||oCodeItems)score+=40;
  else if(circledItems||letterOrNamedItems)score+=30;
  if(hasPostProseGenInstruction)score+=35;

  if(textForMatch.length<35&&!(hasOptionListStructure||hasPostProseGenInstruction))return null;
  if(score<55)return null;

  let extractedContent=cleaned.replace(/\{\{\s*get(?:global)?var\s*::[^}]*\}\}/gi,"").trim();
  // 注意：只在确实混杂了状态栏/好感度等其他模块，或条目名并非专门选项模块且超长时才截子块；
  // 绝不把魔法小狗这类专门选项条目外层的“生成法则”误截掉！
  let isSubBlock=Boolean(meta.fromSetVar&&meta.totalSetVars>1);
  if(hasUnrelated||(!titleDedicated&&!varDedicated&&extractedContent.length>1400)){
    const sub=extractPresetChoiceSubBlock(extractedContent);
    if(sub&&sub.length>=60){
      extractedContent=sub;
      isSubBlock=true;
    }else if(!titleDedicated&&!varDedicated&&extractedContent.length>1800){
      return null;
    }
  }

  if(meta.inOrder)score+=18;
  if(meta.enabled)score+=22;
  if(!isSubBlock&&(titleDedicated||varDedicated))score+=15;

  const displayName=meta.varName&&!name.includes(meta.varName)
    ?`${name}（变量：${meta.varName}）`
    :(name||meta.varName||"未命名预设条目");

  return {
    id:meta.id,
    name:displayName,
    enabled:Boolean(meta.enabled),
    inOrder:Boolean(meta.inOrder),
    isSubBlock,
    score,
    content:extractedContent
  };
}

function analyzePresetEntryForChoices(entry){
  if(!entry||entry.marker)return [];
  const raw=String(entry.content||"");
  const entryName=String(entry.name||entry.identifier||"").trim();
  const baseId=String(entry.identifier||entryName);
  const results=[];

  const setVars=parseStSetVarMacros(raw);
  const outsideRaw=extractTextOutsideSetVars(raw,setVars);
  const outsideCleaned=stripEjsAndSimpleMacros(outsideRaw);

  // 核心分支判断：
  // 1) 如果 setvar 外部本身就写有完整的规则正文（如《魔法小狗的梦境》：顶部一句短 setvar 指针 + 下方 500 字 # <命运琥珀> 完整规则），
  //    应当直接把整个条目（自动剥离顶部短指针宏后）作为完整候选评估！这样既不会把 500 字规则丢掉只剩一句指针，也不会因为两个条目的短指针文字一样而在去重时把第 2 个条目吞掉！
  if(setVars.length&&outsideCleaned.length>=80){
    const fullCleaned=cleanPresetEjsAndMacros(raw);
    if(!isPureLayoutSkeleton(raw,fullCleaned)){
      const choiceVar=setVars.find(sv=>PRESET_CHOICE_VAR_NAME_RE.test(sv.varName));
      const cand=evaluateCandidateBody(entryName,fullCleaned,{
        id:baseId,
        varName:choiceVar?choiceVar.varName:"",
        fromSetVar:false,
        totalSetVars:0,
        inOrder:entry.inOrder,
        enabled:entry.enabled
      });
      if(cand)return [cand];
    }
  }

  // 2) 如果外部没有大段正文，说明真正的提示词包在 {{setvar::行动选项::...}} 内部（如《拉刻西斯》或多变量打包条目），逐个解包 setvar 评估
  if(setVars.length){
    for(let idx=0;idx<setVars.length;idx++){
      const sv=setVars[idx];
      const innerCleaned=cleanPresetEjsAndMacros(sv.value);
      if(innerCleaned.length<30)continue;
      const cand=evaluateCandidateBody(entryName,innerCleaned,{
        id:`${baseId}::var::${sv.varName||idx}`,
        varName:sv.varName,
        fromSetVar:true,
        totalSetVars:setVars.length,
        inOrder:entry.inOrder,
        enabled:entry.enabled
      });
      if(cand)results.push(cand);
    }
    if(results.length)return results;
  }

  // 3) 常规无 setvar 预设条目评估（先排除纯排版调度骨架）
  const cleaned=cleanPresetEjsAndMacros(raw);
  if(isPureLayoutSkeleton(raw,cleaned))return [];

  const cand=evaluateCandidateBody(entryName,cleaned,{
    id:baseId,
    varName:"",
    fromSetVar:false,
    totalSetVars:0,
    inOrder:entry.inOrder,
    enabled:entry.enabled
  });
  if(cand)results.push(cand);
  return results;
}

async function collectActivePresetData(){
  const ctx=getContextSafe();
  let presetName="";
  let oai=ctx?.chatCompletionSettings||window.oai_settings||null;

  try{
    const pm=ctx?.getPresetManager?.("openai")||ctx?.getPresetManager?.();
    const selName=pm?.getSelectedPresetName?.();
    if(selName)presetName=String(selName).trim();
    if((!oai||!Array.isArray(oai.prompts)||!oai.prompts.length)&&pm){
      const pObj=selName?pm.getCompletionPresetByName?.(selName):pm.getSelectedPreset?.();
      if(pObj&&Array.isArray(pObj.prompts))oai=pObj;
    }
  }catch(e){}

  if(!presetName){
    const domSel=document.querySelector("#settings_preset_openai option:checked");
    if(domSel?.textContent)presetName=domSel.textContent.trim();
    else if(typeof oai?.preset_settings_openai==="string")presetName=oai.preset_settings_openai.trim();
  }

  if(!oai||!Array.isArray(oai.prompts)||!oai.prompts.length){
    try{
      const dynImport=new Function("p","return import(p)");
      const mod=await dynImport("/scripts/openai.js");
      if(mod?.oai_settings&&Array.isArray(mod.oai_settings.prompts)){
        oai=mod.oai_settings;
        if(!presetName&&typeof oai.preset_settings_openai==="string")presetName=oai.preset_settings_openai.trim();
      }
    }catch(e){}
  }

  const rawEntries=[];
  if(oai&&Array.isArray(oai.prompts)&&oai.prompts.length){
    const validIds=new Set(oai.prompts.map(p=>String(p?.identifier||p?.name||"")).filter(Boolean));
    const orderMap=new Map();
    // 1. 先从当前预设内存对象的 prompt_order 读取基准顺序与启用状态（优先全局 100001，防止误中预设内残留的旧角色测试小桶）
    if(Array.isArray(oai.prompt_order)){
      let bucket=oai.prompt_order.find(x=>Number(x?.character_id)===100001&&Array.isArray(x?.order)&&x.order.length);
      if(!bucket)bucket=oai.prompt_order.find(x=>Number(x?.character_id)===100000&&Array.isArray(x?.order)&&x.order.length);
      if(!bucket){
        const charId=Number(ctx?.characterId);
        if(Number.isFinite(charId))bucket=oai.prompt_order.find(x=>Number(x?.character_id)===charId&&Array.isArray(x?.order)&&x.order.length);
      }
      if(!bucket){
        bucket=[...oai.prompt_order].filter(x=>Array.isArray(x?.order)).sort((a,b)=>b.order.length-a.order.length)[0];
      }
      if(bucket?.order){
        for(const item of bucket.order){
          const id=String(item?.identifier||"");
          if(id&&validIds.has(id))orderMap.set(id,{inOrder:true,enabled:Boolean(item.enabled)});
        }
      }
    }
    // 2. 仅当界面 DOM #prompt_manager_list 已渲染且确实属于当前预设时，用 DOM 上的实时开关状态覆盖
    const domItems=[...document.querySelectorAll("#prompt_manager_list [data-pm-identifier]")];
    if(domItems.length){
      const matchedDom=domItems.filter(li=>validIds.has(String(li.getAttribute("data-pm-identifier")||"")));
      if(matchedDom.length>=Math.min(3,validIds.size)&&matchedDom.length>=domItems.length*0.5){
        matchedDom.forEach(li=>{
          const id=String(li.getAttribute("data-pm-identifier")||"");
          const disabled=li.classList.contains("completion_prompt_manager_prompt_disabled")
            ||(Boolean(li.querySelector(".fa-toggle-off"))&&!li.querySelector(".fa-toggle-on"));
          orderMap.set(id,{inOrder:true,enabled:!disabled});
        });
      }
    }

    for(const p of oai.prompts){
      if(!p||p.marker)continue;
      const id=String(p.identifier||p.name||"");
      const meta=orderMap.get(id);
      const inOrder=meta?true:(!orderMap.size);
      const enabled=meta?meta.enabled:(orderMap.size?false:p.enabled!==false);
      rawEntries.push({
        identifier:id,
        name:p.name||id,
        content:p.content||"",
        marker:Boolean(p.marker),
        inOrder,
        enabled
      });
    }
  }

  if(!rawEntries.length){
    const inst=ctx?.powerUserSettings?.instruct||window.instruct_preset;
    if(inst&&typeof inst==="object"){
      if(!presetName&&inst.name)presetName=String(inst.name);
      for(const [k,label] of [["system_prompt","Instruct 系统提示词"],["input_suffix","Instruct 输入后缀"],["last_output_sequence","Instruct 末尾序列"]]){
        if(typeof inst[k]==="string"&&inst[k].trim()){
          rawEntries.push({identifier:k,name:label,content:inst[k],marker:false,inOrder:true,enabled:true});
        }
      }
    }
  }

  return {presetName,rawEntries};
}

async function extractChoicePromptFromCurrentPreset(){
  const btn=document.querySelector("#scg-extract-preset");
  if(btn)btn.disabled=true;
  try{
    const {presetName,rawEntries}=await collectActivePresetData();
    if(!rawEntries.length){
      lastPresetScan={
        checked:true,
        presetName,
        candidates:[],
        activeId:"",
        message:"未能读取到当前预设条目（请确认酒馆已加载对话补全预设），已保留原有模板。"
      };
      showToast("未读取到当前预设条目",3400);
      renderPresetScanResult();
      return;
    }

    const candidates=rawEntries
      .flatMap(analyzePresetEntryForChoices)
      .filter(Boolean)
      .sort((a,b)=>b.score-a.score);

    const unique=[];
    const seenContent=new Set();
    for(const c of candidates){
      const key=c.content.replace(/\s+/g," ");
      if(seenContent.has(key))continue;
      seenContent.add(key);
      unique.push(c);
    }

    if(!unique.length){
      lastPresetScan={
        checked:true,
        presetName,
        candidates:[],
        activeId:"",
        message:`当前预设${presetName?`「${presetName}」`:""}中未提取到剧情选项相关条目（已保留原有模板不变）。`
      };
      showToast("当前预设中未提取到剧情选项条目",3500);
      renderPresetScanResult();
      return;
    }

    const best=unique[0];
    applyExtractedPresetCandidate(best,presetName,unique,true);
  }catch(e){
    lastPresetScan={
      checked:true,
      presetName:"",
      candidates:[],
      activeId:"",
      message:"读取预设失败："+(e?.message||e)
    };
    showToast("读取当前预设失败",3500);
    renderPresetScanResult();
  }finally{
    if(btn)btn.disabled=false;
  }
}

function applyExtractedPresetCandidate(cand,presetName,allCandidates,announceToast=true){
  if(!cand)return;
  setTemplate(cand.content,{source:"preset",label:cand.name});
  const ta=document.querySelector("#scg-template");
  if(ta)ta.value=cand.content;
  const src=document.querySelector("#scg-tpl-source-text");
  if(src)src.textContent=formatTemplateSourceLabel();
  refreshBuiltinTplPillsDom();

  const extraNote=cand.isSubBlock?"（已自动解包提取选项模块）":(!cand.enabled?"（预设内当前未启用）":"");
  const multiNote=allCandidates.length>1?` · 共检测到 ${allCandidates.length} 个相关条目，可点击下方标签切换`:"";
  lastPresetScan={
    checked:true,
    presetName:presetName||"",
    candidates:allCandidates,
    activeId:cand.id,
    message:`已提取预设${presetName?`「${presetName}」`:""}条目：「${cand.name}」${extraNote}${multiNote}`
  };
  renderPresetScanResult();
  if(announceToast){
    showToast(allCandidates.length>1
      ?`已提取「${cand.name}」（共找到 ${allCandidates.length} 个相关条目）`
      :`已提取当前预设条目：「${cand.name}」`,3600);
  }
}

function renderPresetScanResult(){
  const box=document.querySelector("#scg-preset-result");
  if(!box)return;
  if(!lastPresetScan.checked){
    box.hidden=true;
    box.innerHTML="";
    return;
  }
  box.hidden=false;
  const cands=lastPresetScan.candidates||[];
  const chipsHtml=cands.length>1
    ?`<div class="scg-preset-candidates">${cands.map((c,idx)=>`<button type="button" class="scg-preset-chip${c.id===lastPresetScan.activeId?" is-active":""}" data-cand-idx="${idx}"><span>${escapeHtml(c.name)}</span><small>${c.enabled?"已启用":"未启用"}</small></button>`).join("")}</div>`
    :"";
  box.innerHTML=`<div>${escapeHtml(lastPresetScan.message)}</div>${chipsHtml}`;
  box.querySelectorAll(".scg-preset-chip").forEach(chip=>{
    chip.onclick=()=>{
      const idx=Number(chip.dataset.candIdx);
      const picked=cands[idx];
      if(picked)applyExtractedPresetCandidate(picked,lastPresetScan.presetName,cands,true);
    };
  });
  refreshScrollContainer();
  requestAnimationFrame(refreshScrollContainer);
}

function getCurrentChatKey(ctx){
  try{
    const c=ctx||getContextSafe();
    const raw=c?.chatId||c?.groupId||(c?.characterId!=null?`char_${c.characterId}`:"")||(window.this_chid!=null?`chid_${window.this_chid}`:"");
    return String(raw||"").trim();
  }catch(e){
    return "";
  }
}
function getCurrentSwipeKey(ctx,floor){
  try{
    const chat=Array.isArray(ctx?.chat)?ctx.chat:(Array.isArray(window.chat)?window.chat:[]);
    const idx=(typeof floor==="number"&&floor>=1)?floor-1:chat.length-1;
    const msg=chat[idx];
    if(msg&&Number.isInteger(msg.swipe_id))return msg.swipe_id;
  }catch(e){}
  return null;
}
function getFloorHistoryRecords(floor,preferCurrentSwipe=true){
  const h=getHistory();
  if(floor==null){
    return choices.length?[{time:"",floor:null,choices}]:[];
  }
  const ctx=getContextSafe();
  const curChatKey=getCurrentChatKey(ctx);
  const allFloor=h.filter(r=>{
    if(!r||r.floor!==floor||!Array.isArray(r.choices)||!r.choices.length)return false;
    if(r.chatKey&&curChatKey&&r.chatKey!==curChatKey)return false;
    return true;
  });
  if(!preferCurrentSwipe||!allFloor.length)return allFloor;
  const curSwipe=getCurrentSwipeKey(ctx,floor);
  if(curSwipe==null)return allFloor;
  // 若当前楼层记录带有 swipeId，优先展示属于当前这一个 Swipe 分支的选项记录；若当前 Swipe 尚未单独生成过，则返回空以便用户按需为新 Swipe 生成（旧记录仍在全局历史中完整保留，切回原 Swipe 自动恢复！）
  const hasAnySwipeTagged=allFloor.some(r=>Number.isInteger(r.swipeId));
  if(!hasAnySwipeTagged)return allFloor;
  return allFloor.filter(r=>r.swipeId===curSwipe||r.swipeId==null);
}
function saveHistory(explicitFloor){
  const ctx=getContextSafe();
  const h=getHistory();
  const floor=explicitFloor!==undefined?explicitFloor:floorFromContext(ctx);
  const swipeId=getCurrentSwipeKey(ctx,floor);
  const chatKey=getCurrentChatKey(ctx);
  h.unshift({time:new Date().toLocaleString(),chatKey,floor,swipeId,choices:choices.map(x=>({...x}))});
  while(h.length>getHistoryLimit())h.pop();
  setHistory(h);
}
function pruneOrphanedTopFloorHistory(){
  const ctx=getContextSafe();
  const currentMaxFloor=floorFromContext(ctx);
  if(typeof currentMaxFloor!=="number")return;
  const curChatKey=getCurrentChatKey(ctx);
  const h=getHistory();
  if(!h.length)return;
  // 当用户在当前聊天删除了最新楼层（导致总楼层数变小）时，仅归档属于当前聊天的悬空高楼层记录，绝不误伤其他角色卡的高楼层历史记录！
  let changed=false;
  for(const item of h){
    const sameChat=!item?.chatKey||!curChatKey||item.chatKey===curChatKey;
    if(sameChat&&typeof item?.floor==="number"&&item.floor>currentMaxFloor){
      item.floor=null;
      item.time=(item.time||"")+(/（已删楼层）/.test(item.time||"")?"":"（已删楼层）");
      changed=true;
    }
  }
  if(changed)setHistory(h);
  if(typeof choicesFloor==="number"&&choicesFloor>currentMaxFloor){
    const latestHere=getFloorHistoryRecords(currentMaxFloor,true)[0];
    if(latestHere){
      choices=latestHere.choices.map(x=>({...x}));
      choicesFloor=currentMaxFloor;
    }else{
      choices=[];
      choicesFloor=null;
    }
  }
}
function maybeClearOldHistory(currentFloor){
  if(currentFloor==null)return;
  const h=getHistory();if(!h.length)return;
  const curChatKey=getCurrentChatKey(getContextSafe());
  const refRec=curChatKey?h.find(r=>!r?.chatKey||r.chatKey===curChatKey):h[0];
  const lastFloor=refRec?.floor;
  if(typeof lastFloor==="number"&&Math.abs(currentFloor-lastFloor)>getHistoryFloorGap()){
    const remaining=curChatKey?h.filter(r=>r?.chatKey&&r.chatKey!==curChatKey):[];
    if(remaining.length)setHistory(remaining);
    else storageRemove(STORAGE.history);
    currentHistory=0;
    inlineHistoryIdx=0;
    clearPluginSelectionsFromInput();
    choices=[];
    choicesFloor=null;
  }
}

function escapeHtml(s){return String(s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[m]))}

function renderChoiceList(boxId,list=choices){
  const box=typeof boxId==="string"?document.querySelector(boxId):boxId;
  if(!box)return;
  box.innerHTML="";
  list.forEach((item,i)=>{
    const b=document.createElement("button");
    const on=selected.some(x=>x.id===item.id);
    b.type="button";
    b.className="scg-option"+(on?" scg-selected-option":"");
    b.innerHTML=`<div class="scg-option-head">${on?"✓ ":""}${i+1} <span>${escapeHtml(item.label)}</span></div><div class="scg-option-content">${escapeHtml(item.content||"")}</div>`;
    b.onclick=()=>{
      togglePluginSelection(item);
      if(document.querySelector("#scg-overlay"))renderPage();
      renderInlineBoxContent();
    };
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
function refreshBuiltinTplPillsDom(){
  const isCustom=hasCustomTemplateSaved();
  const activeKey=getBuiltinPresetKey();
  document.querySelectorAll("#scg-builtin-tpl-checks [data-builtin-tpl]").forEach(btn=>{
    const key=btn.dataset.builtinTpl;
    const isActive=!isCustom&&key===activeKey;
    const isBaseSelected=isCustom&&key===activeKey;
    btn.classList.toggle("is-on",isActive);
    btn.classList.toggle("is-base",isBaseSelected);
    btn.setAttribute("aria-pressed",String(isActive));
    const dot=btn.querySelector(".scg-builtin-dot");
    if(dot)dot.textContent=isActive?"✓":"";
  });
}

function templatePage(){
  const genBtnHtml=generatingTemplate
    ?`<i class="fa-solid fa-arrows-rotate fa-spin"></i><span>生成中…</span>`
    :`<i class="fa-solid fa-feather-pointed"></i><span>生成提示词</span>`;
  const isCustom=hasCustomTemplateSaved();
  const activeKey=getBuiltinPresetKey();
  const presetItems=VALID_BUILTIN_PRESETS.map(k=>BUILTIN_PRESET_MAP[k]);
  return `<div class="scg-page"><div class="scg-page-head"><button class="scg-back" type="button">← 返回</button><b>提示词模板</b></div>
  <div class="scg-field scg-builtin-tpl-field">
    <span>内置默认模板（点击切换并载入下方编辑框）</span>
    <div class="scg-builtin-tpl-checks" id="scg-builtin-tpl-checks">${presetItems.map(it=>{
      const on=!isCustom&&activeKey===it.key;
      const base=isCustom&&activeKey===it.key;
      return `<button type="button" class="scg-builtin-pill${on?" is-on":""}${base?" is-base":""}" data-builtin-tpl="${it.key}" aria-pressed="${on}" title="${escapeHtml(it.desc)}"><span class="scg-builtin-dot">${on?"✓":""}</span><span class="scg-builtin-label">${escapeHtml(it.pillLabel)}</span></button>`;
    }).join("")}</div>
  </div>
  <div class="scg-tpl-source"><span class="scg-tpl-source-badge">当前生效：<strong id="scg-tpl-source-text">${escapeHtml(formatTemplateSourceLabel())}</strong></span></div>
  <textarea id="scg-template" spellcheck="false" placeholder="在此直接查看、修改或粘贴自定义提示词模板，修改后点击「保存模板」即可生效…"></textarea>
  <div class="scg-row scg-tpl-action-row"><button id="scg-save-template" class="scg-btn-primary" type="button">保存模板</button><button id="scg-default-template" type="button">恢复默认</button><button id="scg-clear-template-input" type="button">清空输入框</button></div>
  <div class="scg-tpl-tools scg-tpl-tools-bottom">
    <div class="scg-preset-box">
      <span class="scg-sub-label">读取当前预设</span>
      <button id="scg-extract-preset" type="button"><i class="fa-solid fa-file-import"></i><span>读取当前预设的剧情选项条目</span></button>
      <div id="scg-preset-result" class="scg-preset-result" ${lastPresetScan.checked?"":"hidden"}></div>
    </div>
    <div class="scg-field" style="margin:0!important">
      <span>智能生成提示词（输入想要的题材、风格或数量要求）</span>
      <div class="scg-tpl-gen-row">
        <input id="scg-tpl-topic" type="text" value="${escapeHtml(lastTplTopic)}" placeholder="如：恋爱暧昧拉扯、悬疑探案、日常慢热、4条主角行动…">
        <button id="scg-gen-template" type="button" ${generatingTemplate?"disabled":""}>${genBtnHtml}</button>
      </div>
      <div id="scg-tpl-gen-status" class="scg-tpl-gen-status" ${lastTplGenStatus?"":"hidden"}>${escapeHtml(lastTplGenStatus)}</div>
    </div>
  </div>
  <div class="scg-note"><b>说明</b><br>• 点击上方三套<b>内置默认模板</b>可直接切换生成侧重点，并把完整提示词载入编辑框；你可以在此基础上随意改字并点<b>「保存模板」</b>。<br>• <b>「恢复默认」</b>会放弃自定义修改，重置回上方当前选中的内置模板原文；<b>「清空输入框」</b>仅清空编辑框便于重新手写或粘贴（未点保存前不会覆盖已生效模板）。</div></div>`;
}
function basicPage(){
  const mode=getApiMode(),ps=getApiProfiles(),active=getActiveApi();
  const current=mode==="secondary"&&ps[active]?`secondary:${active}`:"main";
  const entryModes=getEntryModes();
  const boxOn=entryModes.includes("box");
  const genTiming=getGenTiming();
  const entriesMeta=[
    {key:"wand",label:"魔棒"},
    {key:"qr",label:"快捷栏"},
    {key:"float",label:"悬浮球"},
    {key:"box",label:"选项盒"}
  ];
  return `<div class="scg-page"><div class="scg-page-head"><button class="scg-back" type="button">← 返回</button><b>基本设置</b></div>
  <div class="scg-section-title">剧情选项生成 API</div>
  <label class="scg-field"><span>选择生成 API</span><select id="scg-api-mode-select"><option value="main" ${current==="main"?"selected":""}>SillyTavern 默认主 API</option>${ps.map((x,i)=>`<option value="secondary:${i}" ${current===`secondary:${i}`?"selected":""}>${escapeHtml(x.name||`副API ${i+1}`)}</option>`).join("")}</select></label>
  <div class="scg-note">默认使用酒馆当前主 API。选择已保存的副 API 后，剧情选项生成与智能提示词生成均会发送到该副 API。</div>
  <div class="scg-section-title">插件入口与选项盒</div>
  <div class="scg-field"><span>插件入口显示位置（可单选或多选，至少保留一项）</span><div class="scg-entry-checks" id="scg-entry-checks">${entriesMeta.map(it=>{const on=entryModes.includes(it.key);return `<button type="button" class="scg-entry-check${on?" is-on":""}" data-entry="${it.key}" aria-pressed="${on}"><span class="scg-entry-box">${on?"✓":""}</span><span class="scg-entry-label">${it.label}</span></button>`}).join("")}</div></div>
  <div class="scg-note">快捷栏位于聊天输入框正上方；悬浮球拖到左右边缘自动贴边吸附；选项盒内嵌在最新一层 AI 回复底部（支持只勾选「选项盒」，可通过盒内右上角齿轮进入设置）。</div>
  <div id="scg-autogen-wrap" ${boxOn?"":"hidden"}>
    <div class="scg-field"><span>选项生成时机（仅在启用选项盒时生效）</span><div class="scg-trio-checks" id="scg-autogen-checks">
      <button type="button" class="scg-entry-check${genTiming==="manual"?" is-on":""}" data-timing="manual" aria-pressed="${genTiming==="manual"}"><span class="scg-entry-box">${genTiming==="manual"?"✓":""}</span><span class="scg-entry-label">手动按需生成</span></button>
      <button type="button" class="scg-entry-check${genTiming==="after"?" is-on":""}" data-timing="after" aria-pressed="${genTiming==="after"}"><span class="scg-entry-box">${genTiming==="after"?"✓":""}</span><span class="scg-entry-label">正文后自动生成（可走副API）</span></button>
      <button type="button" class="scg-entry-check${genTiming==="sync"?" is-on":""}" data-timing="sync" aria-pressed="${genTiming==="sync"}"><span class="scg-entry-box">${genTiming==="sync"?"✓":""}</span><span class="scg-entry-label">随正文同步直出（0等待 · 走主API）</span></button>
    </div></div>
    <div class="scg-note">• <b>手动按需生成</b>：默认省额度模式，仅在你点击生成/重Roll时才调用 API。<br>• <b>正文后自动生成</b>：正文落笔后自动发起独立请求生成选项，支持走便宜快速的<b>副 API</b>。<br>• <b>随正文同步直出（0等待）</b>：在主模型生成正文时同请求顺带输出选项，正文结束瞬间自动剥离进选项盒并清理聊天记录，<b>不污染正文存档</b>（重Roll单刷时仍可走副 API）。</div>
  </div>
  <div class="scg-section-title">读取与历史记录</div>
  <label class="scg-field"><span>默认读取剧情楼层数</span><select id="scg-read-floors">${[1,2,3,4,5,6,7,8,9,10,15,20,30,40,50,60,80,100].map(n=>`<option value="${n}" ${getReadFloors()===n?"selected":""}>${n} 层</option>`).join("")}</select></label>
  <label class="scg-field"><span>历史记录保留条数</span><select id="scg-history-limit">${[5,10,20,50,100,200,500].map(n=>`<option value="${n}" ${getHistoryLimit()===n?"selected":""}>${n} 条</option>`).join("")}</select></label>
  <label class="scg-field"><span>历史记录跨多少层自动清空</span><select id="scg-history-floor-gap">${[1,2,3,4,5,6,7,8,9,10,15,20,30,40,50,60,80,100].map(n=>`<option value="${n}" ${getHistoryFloorGap()===n?"selected":""}>${n} 层</option>`).join("")}</select></label>
  <div class="scg-note">默认 10 层。当前生成剧情选项的楼层与上一条历史记录的楼层差距超过此数值时，会自动清空旧历史记录。</div></div>`;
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
  const p=document.querySelector("#scg-panel"),o=document.querySelector("#scg-overlay"),b=document.querySelector("#scg-float-ball"),ib=document.querySelector("#scg-inline-box"),t=getTheme();
  if(p)p.dataset.theme=t;
  if(o)o.dataset.theme=t;
  if(b)b.dataset.theme=t;
  if(ib)ib.dataset.theme=t;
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
    const topicInput=document.querySelector("#scg-tpl-topic");
    const srcText=document.querySelector("#scg-tpl-source-text");
    // 直接在编辑框内展示当前生效的完整提示词（无论是内置默认模板还是用户自定义模板），方便用户直接查阅或在其基础上微调！
    ta.value=getTemplate();

    document.querySelectorAll("#scg-builtin-tpl-checks [data-builtin-tpl]").forEach(btn=>{
      btn.onclick=()=>{
        const targetKey=btn.dataset.builtinTpl;
        const targetObj=BUILTIN_PRESET_MAP[targetKey];
        if(!targetObj)return;
        const curText=(ta.value||"").trim();
        const isCurrentBuiltin=Boolean(findMatchingBuiltinKey(curText));
        if(curText&&!isCurrentBuiltin){
          const ok=window.confirm(`当前编辑框内有自定义提示词内容，切换为内置「${targetObj.label}」模板将覆盖编辑框并切换生效模板，确定继续吗？`);
          if(!ok)return;
        }
        const applied=selectBuiltinPreset(targetKey);
        ta.value=applied.template;
        if(srcText)srcText.textContent=formatTemplateSourceLabel();
        refreshBuiltinTplPillsDom();
        renderPresetScanResult();
        showToast(`已切换为内置模板：${applied.label}`,2400);
      };
    });

    if(topicInput){
      topicInput.addEventListener("input",()=>{lastTplTopic=topicInput.value});
      topicInput.addEventListener("keydown",e=>{
        if(e.key==="Enter"){e.preventDefault();generateSmartTemplate()}
      });
    }
    document.querySelector("#scg-gen-template")?.addEventListener("click",generateSmartTemplate);
    document.querySelector("#scg-extract-preset")?.addEventListener("click",extractChoicePromptFromCurrentPreset);
    if(lastPresetScan.checked)renderPresetScanResult();

    document.querySelector("#scg-save-template").onclick=()=>{
      const v=ta.value.trim();
      if(!v){
        showToast("提示词内容为空，如需重置回内置默认模板请点击「恢复默认」",3200);
        ta.focus();
        return;
      }
      const matchedBuiltin=findMatchingBuiltinKey(v);
      if(matchedBuiltin){
        const applied=selectBuiltinPreset(matchedBuiltin);
        ta.value=applied.template;
        if(srcText)srcText.textContent=formatTemplateSourceLabel();
        refreshBuiltinTplPillsDom();
        renderPresetScanResult();
        showToast(`已保存并启用内置模板：${applied.label}`,2400);
        return;
      }
      const prevMeta=getTemplateMeta();
      const keepMeta=(prevMeta.source==="preset"||prevMeta.source==="ai")&&String(storageGet(STORAGE.template)||"").replace(/\r/g,"")===ta.value.replace(/\r/g,"");
      setTemplate(ta.value,keepMeta?prevMeta:{source:"manual",label:""});
      if(srcText)srcText.textContent=formatTemplateSourceLabel();
      refreshBuiltinTplPillsDom();
      showToast("自定义提示词模板已保存并生效");
    };
    document.querySelector("#scg-default-template").onclick=()=>{
      clearCustomTemplate();
      const activeBuilt=getActiveBuiltinObj();
      ta.value=activeBuilt.template;
      resetPresetScanHighlightOnBuiltin();
      if(srcText)srcText.textContent=formatTemplateSourceLabel();
      refreshBuiltinTplPillsDom();
      renderPresetScanResult();
      showToast(`已恢复内置默认模板（${activeBuilt.label}）`,2500);
    };
    document.querySelector("#scg-clear-template-input").onclick=()=>{
      ta.value="";
      ta.focus();
      showToast("已清空编辑框（未点击保存前不会影响当前生效模板）",2400);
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
    const entryLabelMap={wand:"魔棒",qr:"快捷栏",float:"悬浮球",box:"选项盒"};
    document.querySelectorAll("#scg-entry-checks .scg-entry-check").forEach(btn=>{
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
        document.querySelectorAll("#scg-entry-checks .scg-entry-check").forEach(b=>{
          const on=next.includes(b.dataset.entry);
          b.classList.toggle("is-on",on);
          b.setAttribute("aria-pressed",String(on));
          const box=b.querySelector(".scg-entry-box");
          if(box)box.textContent=on?"✓":"";
        });
        const autoWrap=document.querySelector("#scg-autogen-wrap");
        if(autoWrap)autoWrap.hidden=!next.includes("box");
        refreshScrollContainer();
        requestAnimationFrame(refreshScrollContainer);
        showToast("当前启用入口："+next.map(k=>entryLabelMap[k]).join("、"),2400);
      };
    });
    document.querySelectorAll("#scg-autogen-checks [data-timing]").forEach(btn=>{
      btn.onclick=()=>{
        const next=setGenTiming(btn.dataset.timing);
        document.querySelectorAll("#scg-autogen-checks [data-timing]").forEach(b=>{
          const on=b.dataset.timing===next;
          b.classList.toggle("is-on",on);
          b.setAttribute("aria-pressed",String(on));
          const box=b.querySelector(".scg-entry-box");
          if(box)box.textContent=on?"✓":"";
        });
        const tipMap={
          manual:"已切换为：手动按需生成（省额度）",
          after:"已开启：正文完成后自动请求生成选项",
          sync:"已开启：随正文同请求同步直出（0等待 · 自动剥离入盒）"
        };
        showToast(tipMap[next]||"设置已更新",2800);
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
      const removed=a[currentHistory];
      a.splice(currentHistory,1);
      setHistory(a);
      currentHistory=Math.max(0,Math.min(currentHistory,a.length-1));
      // 若删除的恰好是主界面当前展示的那批选项，自动回退到最新剩余记录或清空
      if(removed&&Array.isArray(removed.choices)&&choices.length&&removed.choices[0]?.id===choices[0]?.id){
        if(a[0]?.choices?.length){
          choices=a[0].choices.map(x=>({...x}));
          choicesFloor=a[0].floor??null;
          lastStatusText=`已载入历史选项（共 ${choices.length} 项）`;
        }else{
          choices=[];
          choicesFloor=null;
          lastStatusText="等待生成...";
        }
      }
      renderPage();
      renderInlineBoxContent();
    });
    document.querySelector("#scg-clear-all")?.addEventListener("click",()=>{
      storageRemove(STORAGE.history);
      currentHistory=0;
      inlineHistoryIdx=0;
      choices=[];
      choicesFloor=null;
      lastStatusText="等待生成...";
      clearPluginSelectionsFromInput();
      renderPage();
      renderInlineBoxContent();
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
    const raw=String(m?.mes||"").replace(/\r/g,"");
    const xmlBlocks=[...raw.matchAll(/<(?:options|choices|story_options|action_options|plot_options|branches)\b[^>]*>([\s\S]*?)<\/(?:options|choices|story_options|action_options|plot_options|branches)>/gi)];
    for(const xb of xmlBlocks){
      const inner=xb[1].replace(/<summary\b[^>]*>[\s\S]*?<\/summary>/gi,"\n").replace(/<\/?details\b[^>]*>/gi,"\n");
      for(const line of inner.split(/\n+/).map(x=>x.trim()).filter(Boolean)){
        if(OPTION_START_RE.test(line)||PLAIN_OPTION_START_RE.test(line))found.push(line);
      }
    }
    const text=raw.replace(/<summary\b[^>]*>[\s\S]*?<\/summary>/gi," ").replace(/<[^>]+>/g," ");
    const lines=text.split(/\n+/).map(x=>x.trim()).filter(Boolean);
    let inBlock=false;
    for(const line of lines){
      if(/^[\[【]\s*(?:剧情选项|行动选项|分支选项|下一杯)\s*[\]】]/.test(line)){inBlock=true;continue}
      if(inBlock&&(OPTION_START_RE.test(line)||PLAIN_OPTION_START_RE.test(line))){found.push(line);continue}
      if(inBlock&&found.length&&/^(?:[\[【](?:状态|角色状态|摘要|系统|时间))/.test(line))inBlock=false;
    }
  }
  return [...new Set(found)].slice(-12);
}

function resolveTemplateMacros(tpl,ctx){
  const userName=String(ctx?.name1||window.name1||"用户");
  const charName=String(ctx?.name2||window.name2||"角色");
  return String(tpl||"")
    .replace(/\{\{\s*user\s*\}\}/gi,userName)
    .replace(/\{\{\s*char\s*\}\}/gi,charName)
    .replace(/<user>/gi,userName)
    .replace(/<char>/gi,charName);
}

function generatePrompt(ctx){
  const rawTemplate=getTemplate();
  const template=resolveTemplateMacros(rawTemplate,ctx);
  const chat=Array.isArray(ctx?.chat)?ctx.chat:(Array.isArray(window.chat)?window.chat:[]);
  const msgs=chat.slice(-getReadFloors());
  const story=msgs.map((m,i)=>{
    const role=m?.is_user?"用户":(m?.name||m?.role||"角色");
    return `【第 ${Math.max(1,(chat.length-msgs.length)+i+1)} 层｜${role}】\n${m?.mes||""}`;
  }).join("\n\n");
  const n=getExpectedCount(rawTemplate);
  const hasOTagFormat=/[\[【〔]\s*O\d+\s*[\]】〕]/i.test(rawTemplate);
  // 仅当模板中存在至少 2 行带编号/圆圈/字母前缀的 [类型] 选项定义行时才判定为方括号标签格式，避免被正文说明里的【注意事项】误触发
  const hasBracketFormat=(rawTemplate.match(/(?:^|\n)\s*(?:[-*•]\s*)?(?:\*{1,2})?(?:[①②③④⑤⑥⑦⑧⑨⑩]|[ⅠⅡⅢⅣⅤⅥⅦⅧ]|\d{1,2}[.、)）]|[A-J][.、)）])\s*(?:\*{1,2})?\s*[\[【][^\]】]{1,14}[\]】]/g)||[]).length>=2;
  const hasLetterFormat=/(?:^|\n)\s*(?:[-*•]\s*)?(?:\*{1,2})?[A-J][.、)）]\s*\S/.test(rawTemplate)||/A-F\s*的编号/.test(rawTemplate);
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
  const formatExecHint=hasOTagFormat
    ?`严格按照上述模板的生成法则与输出格式生成 ${n} 个具体选项（以 〔O1〕～〔O${n}〕 逐条开头，将示例中的空括号替换为真实的选项描述文本，不要留空）。`
    :hasBracketFormat
      ?`严格按照上述模板中的选项要求生成 ${n} 个选项；保留每个选项的编号和 [类型] 标签，以便插件识别。`
      :hasLetterFormat
        ?`严格遵循上述模板的规则与 A～${String.fromCharCode(64+Math.min(10,n))} 编号格式生成 ${n} 个选项（每条独占一行，如“A. 简短签名｜具体行动描述”），直接输出选项列表，以便插件逐条识别。`
        :`严格遵循上述模板的内容方向与约束生成 ${n} 个选项；每条请统一按“①[简短类型] 具体选项内容”的格式逐行输出，以便插件识别。`;
  return `${template}\n\n【本插件的定位：独立重Roll / 备选选项】\n当前楼层正文已经结束。本次任务不是续写故事正文，而是基于上述规则独立生成剧情选项列表（若正文中已有预设生成的选项，则进行差异化重Roll）。\n${angle}\n${exclusion}\n\n执行要求：${formatExecHint}严禁续写正文、状态栏或小剧场，不要添加解释、前言或行动结果。\n\n当前剧情：\n${story}`;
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
function extractMessageTextFromApiData(data){
  const msg=data?.choices?.[0]?.message;
  const mc=msg?.content;
  if(typeof mc==="string"&&mc.trim())return mc;
  if(Array.isArray(mc)){
    const joined=mc.map(part=>{
      if(typeof part==="string")return part;
      if(part?.type==="thinking"||part?.type==="reasoning")return "";
      return part?.text||part?.content||"";
    }).join("");
    if(joined.trim())return joined;
  }
  return data?.choices?.[0]?.text||"";
}
async function generateViaSecondary(ctx,prompt){
  const ps=getApiProfiles();
  if(!ps.length)throw new Error("尚未设置副 API，请先在设置 → 副 API 中添加");
  const p=ps[Math.min(getActiveApi(),ps.length-1)];
  if(!p.model)throw new Error(`副 API「${p.name||"未命名"}」尚未选择模型，请先拉取模型并选择`);
  const endpoint=apiBase(p.url)+"/chat/completions";
  const headers={"Content-Type":"application/json",...(p.key?{Authorization:`Bearer ${p.key}`}:{})};
  let r=await fetch(endpoint,{
    method:"POST",
    headers,
    body:JSON.stringify({model:p.model,messages:[{role:"user",content:prompt}],temperature:0.8})
  });
  // 兼容部分推理模型（如 o1/o3/gpt-5 等）不支持自定义 temperature 参数返回 HTTP 400 的情况
  if(r.status===400){
    const errTxt=await r.text().catch(()=>"");
    if(/temperature/i.test(errTxt)){
      r=await fetch(endpoint,{
        method:"POST",
        headers,
        body:JSON.stringify({model:p.model,messages:[{role:"user",content:prompt}]})
      });
    }else{
      throw new Error(`副 API 请求失败：HTTP 400${errTxt?` (${errTxt.slice(0,80)})`:""}`);
    }
  }
  if(!r.ok)throw new Error(`副 API 请求失败：HTTP ${r.status}`);
  const data=await r.json();
  return extractMessageTextFromApiData(data);
}
async function generateViaMain(ctx,prompt){
  if(!ctx)throw new Error("未获取到酒馆上下文，请稍候重试");
  // 发起插件自身的静默主 API 请求前，临时清空同步注入提示词，结束后立即恢复，防止嵌套重复注入
  clearSyncExtensionPrompt(ctx);
  try{
    if(typeof ctx.generateRaw==="function"){
      return await ctx.generateRaw({prompt});
    }
    if(typeof ctx.generateQuietPrompt==="function"){
      return await ctx.generateQuietPrompt({quietPrompt:prompt});
    }
    throw new Error("当前酒馆环境未提供主 API 生成接口，请切换为副 API");
  }finally{
    syncPromptInjectionState();
  }
}

/* ==================== 第 3 档：随正文同请求同步直出（0 等待 · 自动剥离不污染正文） ==================== */
function isSyncDirectActive(){
  return hasBoxEntry()&&getGenTiming()==="sync";
}

function buildSameRequestSyncPrompt(ctx){
  const rawTemplate=getTemplate();
  const resolved=resolveTemplateMacros(rawTemplate,ctx);
  const n=getExpectedCount(rawTemplate);
  const hasOTagFormat=/[\[【〔]\s*O\d+\s*[\]】〕]/i.test(rawTemplate);
  const hasBracketFormat=(rawTemplate.match(/(?:^|\n)\s*(?:[-*•]\s*)?(?:\*{1,2})?(?:[①②③④⑤⑥⑦⑧⑨⑩]|[ⅠⅡⅢⅣⅤⅥⅦⅧ]|\d{1,2}[.、)）]|[A-J][.、)）])\s*(?:\*{1,2})?\s*[\[【][^\]】]{1,14}[\]】]/g)||[]).length>=2;
  const hasLetterFormat=/(?:^|\n)\s*(?:[-*•]\s*)?(?:\*{1,2})?[A-J][.、)）]\s*\S/.test(rawTemplate)||/A-F\s*的编号/.test(rawTemplate);
  const formatLine=hasOTagFormat
    ?`在 <scg_choices> 与 </scg_choices> 之间严格按 〔O1〕～〔O${n}〕 逐行输出 ${n} 个具体选项（将空括号替换为真实描述）。`
    :hasBracketFormat
      ?`在 <scg_choices> 与 </scg_choices> 之间严格按上述模板的编号与 [类型] 标签逐行输出 ${n} 个选项。`
      :hasLetterFormat
        ?`在 <scg_choices> 与 </scg_choices> 之间严格按 A～${String.fromCharCode(64+Math.min(10,n))} 编号逐行输出 ${n} 个选项（如“A. 简短签名｜具体行动描述”）。`
        :`在 <scg_choices> 与 </scg_choices> 之间统一按“①[简短类型] 具体选项内容”格式逐行输出 ${n} 个选项。`;

  return `[下一章 · 文末隐藏选项同步生成指令]
请先完全按照原有的角色设定、文风规范与预设格式正常完成本轮全部故事正文（以及预设原本要求的任何状态栏或模块），不得压缩或删减正文字数与细节。
在本轮原本的所有输出内容彻底结束后的**最末尾**，请紧接着换行附上一段仅供前端插件自动剥离解析的隐藏选项块，严格使用 <scg_choices> 与 </scg_choices> 标签闭合包裹：

选项构思参考规范：
${resolved}

同步输出约束：
1. 必须将生成的 ${n} 条选项完整包裹在最末尾的 <scg_choices>...</scg_choices> 标签内，标签外不得残留任何选项说明或前言。
2. ${formatLine}
3. 若上文预设已自带文末选项模块，则 <scg_choices> 内必须提供与上文原选项切入点截然不同的差异化备选方案，禁止重复。`;
}

function resolveSetExtensionPromptFn(ctx){
  if(typeof ctx?.setExtensionPrompt==="function")return ctx.setExtensionPrompt.bind(ctx);
  if(typeof window.setExtensionPrompt==="function")return window.setExtensionPrompt;
  return null;
}

function clearSyncExtensionPrompt(ctxArg){
  try{
    const ctx=ctxArg||getContextSafe();
    const fn=resolveSetExtensionPromptFn(ctx);
    if(fn){
      // position=1 (IN_CHAT), depth=0, scan=false, role=0 (SYSTEM)
      fn(SCG_SYNC_PROMPT_KEY,"",1,0,false,0);
    }
  }catch(e){}
}

function syncPromptInjectionState(){
  try{
    const ctx=getContextSafe();
    const fn=resolveSetExtensionPromptFn(ctx);
    if(!fn)return false;
    if(isSyncDirectActive()&&!generating&&!generatingTemplate){
      const promptText=buildSameRequestSyncPrompt(ctx);
      // 注入到聊天末尾 depth=0 系统层，确保主模型在写完本轮正文后紧接着输出 <scg_choices>
      fn(SCG_SYNC_PROMPT_KEY,promptText,1,0,false,0);
      return true;
    }else{
      fn(SCG_SYNC_PROMPT_KEY,"",1,0,false,0);
      return false;
    }
  }catch(e){
    return false;
  }
}

// 兼容部分未暴露 setExtensionPrompt 或自定义组装 messages 数组的酒馆分支（CHAT_COMPLETION_PROMPT_READY 兜底）
function injectIntoPromptReadyPayload(eventData){
  try{
    if(!isSyncDirectActive()||generating||generatingTemplate)return;
    if(!eventData||eventData.dryRun)return;
    const chatArr=eventData.chat;
    if(!Array.isArray(chatArr)||!chatArr.length)return;
    const alreadyInjected=chatArr.some(m=>
      (typeof m?.content==="string"&&m.content.includes("<scg_choices>"))
      ||(Array.isArray(m?.content)&&m.content.some(p=>typeof p?.text==="string"&&p.text.includes("<scg_choices>")))
    );
    if(alreadyInjected)return;
    const ctx=getContextSafe();
    const sysMsg={role:"system",content:buildSameRequestSyncPrompt(ctx)};
    // 若预设末尾带有 assistant 预填（Prefill），必须插在末尾 assistant 预填之前，严禁破坏预填结构或引发 Claude/Gemini 校验报错！
    let insertIdx=chatArr.length;
    while(insertIdx>0&&chatArr[insertIdx-1]?.role==="assistant")insertIdx--;
    chatArr.splice(insertIdx,0,sysMsg);
  }catch(e){}
}

function maskStreamingScgTagInDom(){
  if(!stProseGenPending)return;
  const latestMes=findLatestAiMessageElement();
  if(!latestMes)return;
  const mesText=latestMes.querySelector(".mes_text");
  if(!mesText)return;
  const fullTxt=mesText.textContent||"";
  // 同时拦截完整 <scg_choices 以及流式半截到达的 <scg_ 前缀，避免真流式末尾瞬间闪现半截标签
  const partialRe=/<scg_(?:choices\b[^>]*>[\s\S]*|[a-z_]*$)/i;
  if(!partialRe.test(fullTxt))return;

  const walker=document.createTreeWalker(mesText,NodeFilter.SHOW_TEXT,null);
  let node;
  let hidingRest=false;
  while((node=walker.nextNode())){
    const val=node.nodeValue||"";
    if(hidingRest){
      if(val)node.nodeValue="";
      continue;
    }
    const m=val.match(/<scg_(?:choices\b|[a-z_]*$)/i);
    if(m&&m.index!=null){
      // 若模型在 <scg_choices> 外多套了一层 ```xml 代码块围栏，一并截掉末尾围栏前缀
      node.nodeValue=val.slice(0,m.index).replace(/```[a-zA-Z]*\s*$/,"");
      hidingRest=true;
    }
  }
  renderInlineBoxContent();
}

function scheduleStreamMask(){
  if(streamMaskScheduled)return;
  streamMaskScheduled=true;
  requestAnimationFrame(()=>{
    streamMaskScheduled=false;
    maskStreamingScgTagInDom();
  });
}

function stripAndExtractSyncChoicesFromLatestMessage(allowUnclosed=false){
  const ctx=getContextSafe();
  const chat=Array.isArray(ctx?.chat)?ctx.chat:(Array.isArray(window.chat)?window.chat:[]);
  if(!chat.length)return {foundTag:false,parsed:[]};
  const msgIdx=chat.length-1;
  const lastMsg=chat[msgIdx];
  if(!lastMsg||lastMsg.is_user||lastMsg.is_system)return {foundTag:false,parsed:[]};

  const raw=String(lastMsg.mes||"");
  // 同时清理个别模型在 <scg_choices> 外层擅自包裹的 ```xml ... ``` 代码块围栏，绝不在正文底部留下空代码块残骸！
  const closedFenceRe=/(?:```[a-zA-Z0-9_-]*\s*)?<scg_choices\b[^>]*>([\s\S]*?)<\/scg_choices>(?:\s*```)?/gi;
  const matches=[...raw.matchAll(closedFenceRe)];
  let extractedRaw="";
  let cleanedMes=raw;
  let foundTag=false;

  if(matches.length){
    foundTag=true;
    extractedRaw=matches.map(m=>m[1]||"").join("\n");
    cleanedMes=raw.replace(closedFenceRe,"").replace(/\n{3,}/g,"\n\n").trimEnd();
  }else if(allowUnclosed){
    const openMatch=raw.match(/(?:```[a-zA-Z0-9_-]*\s*)?<scg_choices\b[^>]*>([\s\S]*)$/i);
    if(openMatch){
      foundTag=true;
      extractedRaw=(openMatch[1]||"").replace(/\s*```\s*$/,"");
      cleanedMes=raw.slice(0,openMatch.index).replace(/\n{3,}/g,"\n\n").trimEnd();
    }
  }

  if(!foundTag)return {foundTag:false,parsed:[]};

  // 1) 干净剥离聊天记录中的 <scg_choices> 块（同步清理 swipes 数组对应项，保证切换 swipe 或存档绝对不残留标签）
  if(cleanedMes!==raw){
    lastMsg.mes=cleanedMes;
    const swId=lastMsg.swipe_id;
    if(Array.isArray(lastMsg.swipes)&&Number.isInteger(swId)&&typeof lastMsg.swipes[swId]==="string"){
      lastMsg.swipes[swId]=cleanedMes;
    }
    // 2) 重新渲染当前楼层 DOM，使画面正文干净无痕，并持久化保存干净的聊天记录
    rerenderSingleChatMessageDom(ctx,msgIdx,cleanedMes);
    try{
      if(typeof ctx?.saveChatConditional==="function")ctx.saveChatConditional();
      else if(typeof ctx?.saveChat==="function")ctx.saveChat();
    }catch(e){}
  }

  const parsed=extractedRaw.trim()?parseGenerated(extractedRaw):[];
  return {foundTag:true,parsed,floor:msgIdx+1,cleanedMes};
}

function rerenderSingleChatMessageDom(ctx,msgIdx,cleanedMes){
  try{
    if(typeof ctx?.updateMessageBlock==="function"){
      ctx.updateMessageBlock(msgIdx,ctx.chat[msgIdx],{rerenderMessage:true});
      ensureInlineOptionBox();
      return;
    }
    if(typeof window.updateMessageBlock==="function"&&ctx?.chat?.[msgIdx]){
      window.updateMessageBlock(msgIdx,ctx.chat[msgIdx],{rerenderMessage:true});
      ensureInlineOptionBox();
      return;
    }
  }catch(e){}

  // DOM 安全兜底更新（针对未暴露 updateMessageBlock 的定制端或 TT 环境）
  try{
    const mesEl=document.querySelector(`#chat .mes[mesid="${msgIdx}"]`)||findLatestAiMessageElement();
    const mesText=mesEl?.querySelector(".mes_text");
    if(mesText){
      if(typeof ctx?.messageFormatting==="function"){
        mesText.innerHTML=ctx.messageFormatting(
          cleanedMes,
          ctx.chat?.[msgIdx]?.name||ctx.name2||"",
          Boolean(ctx.chat?.[msgIdx]?.is_system),
          Boolean(ctx.chat?.[msgIdx]?.is_user),
          msgIdx
        );
      }else{
        // 移除残余 <scg_choices> DOM 节点及纯文本尾巴
        mesText.querySelectorAll("scg_choices").forEach(n=>n.remove());
        mesText.innerHTML=mesText.innerHTML
          .replace(/<scg_choices\b[^>]*>[\s\S]*?<\/scg_choices>/gi,"")
          .replace(/&lt;scg_choices\b[\s\S]*?&lt;\/scg_choices&gt;/gi,"")
          .replace(/<scg_choices\b[^>]*>[\s\S]*$/i,"")
          .replace(/&lt;scg_choices\b[\s\S]*$/i,"");
      }
    }
  }catch(e){}
  ensureInlineOptionBox();
}

function applySyncExtractedChoices(parsed,floor){
  if(!Array.isArray(parsed)||!parsed.length)return false;
  maybeClearOldHistory(floor);
  choices=parsed;
  choicesFloor=floor;
  clearPluginSelectionsFromInput();
  saveHistory(floor);
  currentHistory=0;
  inlineHistoryFloor=floor;
  inlineHistoryIdx=0;
  if(hasBoxEntry())inlineCollapsed=false;
  lastStatusText=`已同步直出 ${choices.length} 个剧情选项${floor!=null?` · 剧情楼层 ${floor}`:""}`;
  if(document.querySelector("#scg-overlay")&&currentPage==="main")renderChoices();
  syncEntries();
  renderInlineBoxContent();
  showToast(`下一章：已同步生成 ${choices.length} 个剧情选项`,3000);
  return true;
}

async function generateChoices(opts={}){
  const isAuto=Boolean(opts&&opts.auto);
  const fromInline=Boolean(opts&&opts.fromInline);
  if(generating)return;
  generating=true;
  if(fromInline)inlineCollapsed=false;
  lastStatusText=isAuto?"AI 正文已完成，正在自动生成剧情选项...":"正在生成剧情选项，请稍候...";
  const updateMainUi=()=>{
    const btn=document.querySelector("#scg-generate");
    const status=document.querySelector("#scg-status");
    if(btn){btn.disabled=generating;btn.innerHTML=getGenerateButtonHtml()}
    if(status)status.textContent=lastStatusText;
    renderInlineBoxContent();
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
    choicesFloor=floor;
    clearPluginSelectionsFromInput();
    saveHistory(floor);
    currentHistory=0;
    inlineHistoryFloor=floor;
    inlineHistoryIdx=0;
    if(hasBoxEntry())inlineCollapsed=false;
    lastStatusText=`已生成 ${choices.length} 个剧情选项${floor!=null?` · 剧情楼层 ${floor}`:""}`;
    showToast(`下一章：已${isAuto?"自动":""}生成 ${choices.length} 个剧情选项`,3600);
    if(document.querySelector("#scg-overlay")&&currentPage==="main")renderChoices();
  }catch(e){
    lastStatusText="生成失败："+(e?.message||e);
    if(fromInline||isAuto)inlineCollapsed=false;
    showToast("下一章：剧情选项生成失败",4500);
  }finally{
    generating=false;
    syncPromptInjectionState();
    updateMainUi();
  }
}

function resetInputBridgeAfterSend(){
  const hadPluginSelection=selected.length>0;
  const prevComposed=inputBridgeComposed;
  const prevSelectedContents=selectedPluginContents();
  inputBridgeExternal="";
  inputBridgeComposed="";
  inputBridgeReady=false;
  selected=[];
  pluginAnchors.clear();
  pluginRanges=[];
  if(hadPluginSelection){
    setTimeout(()=>{
      const current=getInput();
      if(current&&current.value){
        const curVal=String(current.value);
        let nextVal="";
        if(curVal!==prevComposed){
          let s=curVal.replace(/\r/g,"");
          for(const c of [...prevSelectedContents].sort((a,b)=>b.length-a.length)){
            const idx=s.indexOf(c);
            if(idx>=0)s=s.slice(0,idx)+s.slice(idx+c.length);
          }
          nextVal=normalizeInputSpacing(s);
        }
        if(nextVal!==curVal){
          inputBridgeSyncing=true;
          const setter=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"value")?.set;
          if(setter)setter.call(current,nextVal);else current.value=nextVal;
          current.dispatchEvent(new Event("input",{bubbles:true}));
          inputBridgeSyncing=false;
        }
      }
      if(document.querySelector("#scg-overlay")&&currentPage==="main")renderChoices();
      renderInlineBoxContent();
    },0);
  }else{
    if(document.querySelector("#scg-overlay")&&currentPage==="main")renderChoices();
    renderInlineBoxContent();
  }
}

function handleProseGenerationFinished(allowFallbackTimer=true){
  // 确保外部插件的 quiet/dryRun 请求结束后立即恢复同步直出提示词挂载状态
  if(!generating&&!generatingTemplate)syncPromptInjectionState();
  // 无论当前处于哪一档，只要最新消息里带有闭合或残留的 <scg_choices>，立刻剥离干净，绝不污染正文存档！
  const syncRes=stripAndExtractSyncChoicesFromLatestMessage(true);
  if(syncRes.foundTag&&syncRes.parsed.length&&!syncExtractedInThisGen){
    syncExtractedInThisGen=true;
    stProseGenPending=false;
    syncArmedForCurrentGen=false;
    if(autoGenTimer){clearTimeout(autoGenTimer);autoGenTimer=null}
    const ctx=getContextSafe();
    const chat=Array.isArray(ctx?.chat)?ctx.chat:(Array.isArray(window.chat)?window.chat:[]);
    const lastMsg=chat[chat.length-1];
    const rawMes=String(lastMsg?.mes||"").trim();
    lastAutoGenSignature=`${chat.length}:${lastMsg?.swipe_id??0}:${rawMes.length}:${rawMes.slice(-48)}`;
    applySyncExtractedChoices(syncRes.parsed,syncRes.floor);
    return;
  }

  if(!allowFallbackTimer||!stProseGenPending||stProseGenStopped)return;
  if(autoGenTimer)clearTimeout(autoGenTimer);
  autoGenTimer=setTimeout(()=>{
    autoGenTimer=null;
    // 再做一次兜底剥离检查（防止 GENERATION_ENDED 先于 CHARACTER_MESSAGE_RENDERED 到达的情况）
    const lateSync=stripAndExtractSyncChoicesFromLatestMessage(true);
    if(lateSync.foundTag&&lateSync.parsed.length&&!syncExtractedInThisGen){
      syncExtractedInThisGen=true;
      stProseGenPending=false;
      syncArmedForCurrentGen=false;
      applySyncExtractedChoices(lateSync.parsed,lateSync.floor);
      return;
    }
    if(!stProseGenPending||stProseGenStopped)return;
    const wasSyncArmed=syncArmedForCurrentGen;
    stProseGenPending=false;
    syncArmedForCurrentGen=false;
    syncEntries();

    const timing=getGenTiming();
    if(!hasBoxEntry()||timing==="manual"||generating||generatingTemplate){
      renderInlineBoxContent();
      return;
    }
    // 情况 1：timing === "after"（第 2 档：正文后自动请求生成，可走副 API）
    // 情况 2：timing === "sync"（第 3 档：若主模型/防截断预设未遵循 <scg_choices> 标签输出，自动无感兜底补发一次请求，确保选项盒不会落空）
    if(timing==="after"||(timing==="sync"&&wasSyncArmed&&!syncExtractedInThisGen)){
      const ctx=getContextSafe();
      const chat=Array.isArray(ctx?.chat)?ctx.chat:(Array.isArray(window.chat)?window.chat:[]);
      if(!chat.length){renderInlineBoxContent();return}
      const lastMsg=chat[chat.length-1];
      if(!lastMsg||lastMsg.is_user||lastMsg.is_system){renderInlineBoxContent();return}
      const rawMes=String(lastMsg.mes||"").trim();
      if(rawMes.length<8){renderInlineBoxContent();return}
      const sig=`${chat.length}:${lastMsg.swipe_id??0}:${rawMes.length}:${rawMes.slice(-48)}`;
      if(sig===lastAutoGenSignature){renderInlineBoxContent();return}
      lastAutoGenSignature=sig;
      generateChoices({auto:true});
    }else{
      renderInlineBoxContent();
    }
  },260);
}

let boundEventSource=null;
let presetSelectHooked=null;
function hookPresetSelector(){
  const sel=document.querySelector("#settings_preset_openai");
  if(sel&&presetSelectHooked!==sel){
    presetSelectHooked=sel;
    sel.addEventListener("change",()=>{
      lastPresetScan={checked:false,presetName:"",candidates:[],activeId:"",message:""};
      if(document.querySelector("#scg-overlay")&&currentPage==="template")renderPresetScanResult();
    });
  }
}

function initSendCleanup(){
  hookPresetSelector();
  syncPromptInjectionState();
  try{
    const ctx=getContextSafe();
    const source=ctx?.eventSource;
    const types=ctx?.event_types||{};
    if(!source||typeof source.on!=="function"||boundEventSource===source)return;
    const sendNames=[types.MESSAGE_SENT,types.USER_MESSAGE_RENDERED].filter(Boolean);
    if(!sendNames.length)return;
    boundEventSource=source;
    for(const name of sendNames){
      source.on(name,()=>{
        resetInputBridgeAfterSend();
        syncPromptInjectionState();
      });
    }
    if(types.CHAT_CHANGED){
      source.on(types.CHAT_CHANGED,()=>{
        if(autoGenTimer){clearTimeout(autoGenTimer);autoGenTimer=null}
        stProseGenPending=false;
        stProseGenStopped=false;
        syncArmedForCurrentGen=false;
        syncExtractedInThisGen=false;
        lastAutoGenSignature="";
        inlineMountedKey="";
        inlineHistoryFloor=null;
        inlineHistoryIdx=0;
        inlineCollapsed=true;
        inputBridgeExternal="";
        inputBridgeComposed="";
        inputBridgeReady=false;
        choices=[];
        choicesFloor=null;
        lastStatusText="等待生成...";
        selected=[];
        pluginAnchors.clear();
        pluginRanges=[];
        hydrateChoicesForCurrentFloor();
        if(document.querySelector("#scg-overlay"))renderPage();
        syncPromptInjectionState();
        syncEntries();
        renderInlineBoxContent();
      });
    }
    if(types.CHAT_COMPLETION_PROMPT_READY){
      source.on(types.CHAT_COMPLETION_PROMPT_READY,(eventData)=>{
        injectIntoPromptReadyPayload(eventData);
      });
    }
    if(types.GENERATION_STARTED){
      source.on(types.GENERATION_STARTED,(type,_opt,dryRun)=>{
        if(dryRun||type==="quiet"||type==="impersonate"){
          clearSyncExtensionPrompt();
          return;
        }
        if(generating||generatingTemplate)return;
        if(autoGenTimer){clearTimeout(autoGenTimer);autoGenTimer=null}
        stProseGenPending=true;
        stProseGenStopped=false;
        syncExtractedInThisGen=false;
        syncArmedForCurrentGen=isSyncDirectActive();
        syncPromptInjectionState();
        renderInlineBoxContent();
      });
    }
    if(types.STREAM_TOKEN_RECEIVED){
      source.on(types.STREAM_TOKEN_RECEIVED,()=>{
        if(stProseGenPending&&syncArmedForCurrentGen)scheduleStreamMask();
      });
    }
    if(types.GENERATION_STOPPED){
      source.on(types.GENERATION_STOPPED,()=>{
        if(autoGenTimer){clearTimeout(autoGenTimer);autoGenTimer=null}
        stProseGenPending=false;
        stProseGenStopped=true;
        // 若用户中途点击“停止生成”时已经吐出了一半 <scg_choices>，同样干净剥离残留标签不污染正文！
        const partial=stripAndExtractSyncChoicesFromLatestMessage(true);
        if(partial.foundTag&&partial.parsed.length&&!syncExtractedInThisGen){
          syncExtractedInThisGen=true;
          applySyncExtractedChoices(partial.parsed,partial.floor);
        }
        syncArmedForCurrentGen=false;
        syncPromptInjectionState();
        renderInlineBoxContent();
      });
    }
    if(types.MESSAGE_RECEIVED){
      source.on(types.MESSAGE_RECEIVED,()=>{
        // 在 MESSAGE_RECEIVED 阶段第一时间提前从 mes 原文中剥离 <scg_choices>，让后续渲染出来的正文天然干净无闪烁！
        const early=stripAndExtractSyncChoicesFromLatestMessage(false);
        if(early.foundTag&&early.parsed.length&&!syncExtractedInThisGen){
          syncExtractedInThisGen=true;
          stProseGenPending=false;
          syncArmedForCurrentGen=false;
          if(autoGenTimer){clearTimeout(autoGenTimer);autoGenTimer=null}
          applySyncExtractedChoices(early.parsed,early.floor);
        }
      });
    }
    for(const endEv of [types.CHARACTER_MESSAGE_RENDERED,types.GENERATION_ENDED].filter(Boolean)){
      source.on(endEv,()=>handleProseGenerationFinished(true));
    }
    if(types.MESSAGE_DELETED){
      source.on(types.MESSAGE_DELETED,()=>{
        pruneOrphanedTopFloorHistory();
        inlineHistoryIdx=0;
        syncEntries();
        renderInlineBoxContent();
        if(document.querySelector("#scg-overlay"))renderPage();
      });
    }
    if(types.MESSAGE_SWIPED){
      source.on(types.MESSAGE_SWIPED,()=>{
        // 左右切换已有 Swipe 分支时：自动切回该 Swipe 对应的选项记录；若新 Swipe 尚未生成过选项，则同步重置避免主弹窗残留旧分支选项
        inlineHistoryIdx=0;
        const curFloor=floorFromContext(getContextSafe());
        const swipeRecs=getFloorHistoryRecords(curFloor,true);
        if(swipeRecs.length){
          choices=swipeRecs[0].choices.map(x=>({...x}));
          choicesFloor=curFloor;
          lastStatusText=`已载入本分支 ${choices.length} 个剧情选项${curFloor!=null?` · 剧情楼层 ${curFloor}`:""}`;
          inlineCollapsed=false;
        }else{
          choices=[];
          choicesFloor=null;
          lastStatusText="等待生成...";
          if(!generating&&!stProseGenPending)inlineCollapsed=true;
        }
        syncEntries();
        renderInlineBoxContent();
        if(document.querySelector("#scg-overlay")&&currentPage==="main")renderChoices();
      });
    }
    if(types.OAI_PRESET_CHANGED_AFTER){
      source.on(types.OAI_PRESET_CHANGED_AFTER,()=>{
        lastPresetScan={checked:false,presetName:"",candidates:[],activeId:"",message:""};
        if(document.querySelector("#scg-overlay")&&currentPage==="template")renderPresetScanResult();
      });
    }
    if(types.APP_READY){
      source.on(types.APP_READY,()=>{
        if(!choices.length)hydrateChoicesForCurrentFloor();
        syncPromptInjectionState();
        syncEntries();
        renderInlineBoxContent();
      });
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
function openPanel(targetPage){
  prepareInputBridge();
  if(typeof targetPage==="string"&&targetPage)currentPage=targetPage;
  const existingOverlay=document.querySelector("#scg-overlay");
  if(existingOverlay){
    renderPage();
    return;
  }
  const overlay=document.createElement("div");
  overlay.id="scg-overlay";
  overlay.innerHTML=`<div id="scg-panel" role="dialog" aria-modal="true"><div id="scg-header"><div id="scg-title"><span class="scg-title-icon"><i class="fa-solid fa-feather-pointed"></i></span><span class="scg-title-copy"><strong>下一章</strong><small>剧情选项生成器 · Next Chapter</small></span></div><button id="scg-close" type="button" aria-label="关闭">×</button></div><div id="scg-content"></div></div>`;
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

/* ==================== 入口 4：楼层末尾内嵌折叠「选项盒」（带本层专属历史记录切换） ==================== */
function findLatestAiMessageElement(){
  const list=document.querySelectorAll("#chat .mes");
  for(let i=list.length-1;i>=0;i--){
    const el=list[i];
    if(el.getAttribute("is_user")==="true"||el.classList.contains("is_user"))continue;
    if(el.getAttribute("is_system")==="true"||el.classList.contains("is_system"))continue;
    if(el.id==="chat_empty_placeholder")continue;
    return el;
  }
  return null;
}

function createInlineBoxSkeleton(){
  const box=document.createElement("div");
  box.id="scg-inline-box";
  box.className="scg-inline-box is-collapsed";
  box.dataset.theme=getTheme();
  box.innerHTML=`
    <div class="scg-ibox-bar">
      <button type="button" class="scg-ibox-toggle" aria-expanded="false">
        <i class="fa-solid fa-chevron-right scg-ibox-arrow"></i>
        <i class="fa-solid fa-feather-pointed scg-ibox-brand"></i>
        <strong class="scg-ibox-title">下一章</strong>
        <span class="scg-ibox-meta">待生成</span>
        <span class="scg-ibox-picked" hidden></span>
      </button>
      <div class="scg-ibox-actions">
        <button type="button" class="scg-ibox-gen" title="生成/重Roll本层剧情选项"></button>
        <button type="button" class="scg-ibox-icon scg-ibox-settings" title="设置（可查看其他楼层历史记录）" aria-label="设置"><i class="fa-solid fa-gear"></i></button>
      </div>
    </div>
    <div class="scg-ibox-body">
      <div class="scg-ibox-status"></div>
      <div id="scg-ibox-list" class="scg-ibox-list"></div>
      <div class="scg-ibox-foot" hidden>
        <button type="button" class="scg-ibox-nav scg-ibox-prev" aria-label="本层上一条记录">←</button>
        <span class="scg-ibox-foot-info"></span>
        <button type="button" class="scg-ibox-nav scg-ibox-next" aria-label="本层下一条记录">→</button>
      </div>
    </div>
  `;
  box.querySelector(".scg-ibox-toggle").onclick=e=>{
    e.preventDefault();
    e.stopPropagation();
    prepareInputBridge();
    inlineCollapsed=!inlineCollapsed;
    renderInlineBoxContent();
  };
  box.querySelector(".scg-ibox-gen").onclick=e=>{
    e.preventDefault();
    e.stopPropagation();
    prepareInputBridge();
    generateChoices({fromInline:true});
  };
  box.querySelector(".scg-ibox-settings").onclick=e=>{
    e.preventDefault();
    e.stopPropagation();
    openPanel("settings");
  };
  box.querySelector(".scg-ibox-prev").onclick=e=>{
    e.preventDefault();
    e.stopPropagation();
    const curFloor=floorFromContext(getContextSafe());
    const recs=getFloorHistoryRecords(curFloor);
    if(recs.length<=1)return;
    inlineHistoryFloor=curFloor;
    inlineHistoryIdx=(inlineHistoryIdx-1+recs.length)%recs.length;
    renderInlineBoxContent();
  };
  box.querySelector(".scg-ibox-next").onclick=e=>{
    e.preventDefault();
    e.stopPropagation();
    const curFloor=floorFromContext(getContextSafe());
    const recs=getFloorHistoryRecords(curFloor);
    if(recs.length<=1)return;
    inlineHistoryFloor=curFloor;
    inlineHistoryIdx=(inlineHistoryIdx+1)%recs.length;
    renderInlineBoxContent();
  };
  return box;
}

function renderInlineBoxContent(){
  const box=document.querySelector("#scg-inline-box");
  if(!box)return;
  const theme=getTheme();
  if(box.dataset.theme!==theme)box.dataset.theme=theme;
  box.classList.toggle("is-collapsed",Boolean(inlineCollapsed));

  const toggleBtn=box.querySelector(".scg-ibox-toggle");
  if(toggleBtn)toggleBtn.setAttribute("aria-expanded",String(!inlineCollapsed));

  const ctx=getContextSafe();
  const currentFloor=floorFromContext(ctx);
  if(inlineHistoryFloor!==currentFloor){
    inlineHistoryFloor=currentFloor;
    inlineHistoryIdx=0;
  }
  const floorRecords=getFloorHistoryRecords(currentFloor);
  if(!Number.isInteger(inlineHistoryIdx)||inlineHistoryIdx<0||inlineHistoryIdx>=floorRecords.length){
    inlineHistoryIdx=0;
  }
  const activeRecord=floorRecords[inlineHistoryIdx]||null;
  const activeChoices=activeRecord?.choices||[];
  const timing=getGenTiming();

  const metaEl=box.querySelector(".scg-ibox-meta");
  if(metaEl){
    if(generating){
      metaEl.textContent="生成中…";
    }else if(stProseGenPending&&hasBoxEntry()&&timing==="sync"){
      metaEl.textContent="随正文同步生成中…";
    }else if(stProseGenPending&&hasBoxEntry()&&timing==="after"){
      metaEl.textContent="等待正文完成…";
    }else if(floorRecords.length>1){
      metaEl.textContent=`${activeChoices.length} 个选项 · ${inlineHistoryIdx+1}/${floorRecords.length}`;
    }else if(floorRecords.length===1){
      metaEl.textContent=`${activeChoices.length} 个选项`;
    }else{
      metaEl.textContent="待生成";
    }
  }

  const pickedEl=box.querySelector(".scg-ibox-picked");
  if(pickedEl){
    if(selected.length>0){
      pickedEl.hidden=false;
      pickedEl.textContent=`已选 ${selected.length}`;
    }else{
      pickedEl.hidden=true;
      pickedEl.textContent="";
    }
  }

  const genBtn=box.querySelector(".scg-ibox-gen");
  if(genBtn){
    genBtn.disabled=generating;
    if(generating){
      genBtn.innerHTML=`<i class="fa-solid fa-arrows-rotate fa-spin"></i><span>生成中</span>`;
    }else{
      const lbl=floorRecords.length>0?"重Roll":"生成";
      genBtn.innerHTML=`<i class="fa-solid fa-arrows-rotate"></i><span>${lbl}</span>`;
    }
  }

  const statusEl=box.querySelector(".scg-ibox-status");
  if(statusEl){
    if(generating||/^生成失败/.test(lastStatusText)){
      statusEl.textContent=lastStatusText;
      statusEl.hidden=false;
    }else if(!floorRecords.length){
      statusEl.textContent=timing==="sync"
        ?"已开启「随正文同步直出」：下一轮 AI 回复完成瞬间将零等待直出选项（当前楼层也可点右上角「生成」立即获取）"
        :timing==="after"
          ?"本层尚未生成选项（点击右上角「生成」立即获取，或待下一轮 AI 回复后自动生成）"
          :"本层尚未生成选项，点击右上角「生成」即可按需获取分支灵感";
      statusEl.hidden=false;
    }else{
      statusEl.textContent="";
      statusEl.hidden=true;
    }
  }

  const listEl=box.querySelector("#scg-ibox-list");
  if(listEl&&!inlineCollapsed){
    renderChoiceList(listEl,activeChoices);
  }

  const footEl=box.querySelector(".scg-ibox-foot");
  if(footEl){
    if(floorRecords.length>0&&!inlineCollapsed){
      footEl.hidden=false;
      const prevBtn=footEl.querySelector(".scg-ibox-prev");
      const nextBtn=footEl.querySelector(".scg-ibox-next");
      const infoEl=footEl.querySelector(".scg-ibox-foot-info");
      const multi=floorRecords.length>1;
      if(prevBtn)prevBtn.disabled=!multi;
      if(nextBtn)nextBtn.disabled=!multi;
      if(infoEl)infoEl.textContent=`本层历史记录 ${inlineHistoryIdx+1} / ${floorRecords.length}`;
    }else{
      footEl.hidden=true;
    }
  }
}

function ensureInlineOptionBox(){
  if(!hasBoxEntry()){
    removeInlineOptionBox();
    return;
  }
  const latestMes=findLatestAiMessageElement();
  const chatRoot=document.querySelector("#chat");
  const modes=getEntryModes();
  const boxOnlyMode=modes.length===1&&modes[0]==="box";

  if(!latestMes){
    if(boxOnlyMode&&chatRoot){
      let box=document.querySelector("#scg-inline-box");
      if(!box){
        box=createInlineBoxSkeleton();
        chatRoot.appendChild(box);
        renderInlineBoxContent();
      }else if(box.parentElement!==chatRoot){
        chatRoot.appendChild(box);
        renderInlineBoxContent();
      }
      return;
    }
    removeInlineOptionBox();
    return;
  }

  const mesIdAttr=latestMes.getAttribute("mesid")||String([...document.querySelectorAll("#chat .mes")].indexOf(latestMes));
  const ctx=getContextSafe();
  const chatId=String(ctx?.chatId||"default");
  const nextMountKey=`${chatId}::${mesIdAttr}`;

  const mesText=latestMes.querySelector(".mes_text");
  const mesBlock=latestMes.querySelector(".mes_block")||latestMes;
  const targetParent=mesText?.parentElement||mesBlock;

  let box=document.querySelector("#scg-inline-box");
  let createdOrMoved=false;
  if(!box){
    box=createInlineBoxSkeleton();
    createdOrMoved=true;
  }

  if(inlineMountedKey!==nextMountKey){
    const currentFloor=floorFromContext(ctx);
    const hasChoicesForThisFloor=getFloorHistoryRecords(currentFloor).length>0;
    if(inlineMountedKey!==""&&!hasChoicesForThisFloor&&!generating){
      inlineCollapsed=true;
    }
    inlineMountedKey=nextMountKey;
    createdOrMoved=true;
  }

  if(mesText&&mesText.parentElement===targetParent){
    if(box.previousElementSibling!==mesText){
      mesText.insertAdjacentElement("afterend",box);
      createdOrMoved=true;
    }
  }else if(box.parentElement!==targetParent){
    targetParent.appendChild(box);
    createdOrMoved=true;
  }

  if(createdOrMoved){
    renderInlineBoxContent();
  }
}

function removeInlineOptionBox(){
  document.querySelectorAll("#scg-inline-box").forEach(el=>el.remove());
}

function injectEntryCompatStyle(){
  if(document.querySelector("#scg-entry-compat-style"))return;
  const st=document.createElement("style");
  st.id="scg-entry-compat-style";
  st.textContent=`
    scg_choices{display:none!important}
    #scg-entry,.scg-wand-entry{white-space:nowrap;cursor:pointer;user-select:none;-webkit-user-select:none}
    #scg-overlay #scg-panel #scg-autogen-wrap[hidden]{display:none!important}
    #scg-overlay #scg-panel .scg-entry-checks{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:6px!important;margin-top:2px!important}
    #scg-overlay #scg-panel .scg-duo-checks{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:6px!important;margin-top:2px!important}
    #scg-overlay #scg-panel .scg-trio-checks{display:flex!important;flex-direction:column!important;gap:6px!important;margin-top:2px!important}
    #scg-overlay #scg-panel .scg-trio-checks button.scg-entry-check{justify-content:flex-start!important;padding:6px 10px!important;text-align:left!important}
    #scg-overlay #scg-panel button.scg-entry-check{display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:5px!important;width:100%!important;min-height:32px!important;height:auto!important;margin:0!important;padding:5px 4px!important;border:1px solid var(--scg-border)!important;border-radius:4px!important;background:var(--scg-card-2)!important;color:var(--scg-muted)!important;font-family:inherit!important;font-size:11px!important;font-weight:500!important;line-height:1.2!important;box-shadow:none!important;cursor:pointer!important;user-select:none!important;-webkit-user-select:none!important}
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
    #scg-overlay #scg-panel .scg-tpl-tools{display:flex!important;flex-direction:column!important;gap:7px!important;margin:0 0 9px!important}
    #scg-overlay #scg-panel .scg-tpl-gen-row{display:flex!important;align-items:stretch!important;gap:6px!important}
    #scg-overlay #scg-panel .scg-tpl-gen-row input#scg-tpl-topic{flex:1 1 auto!important;min-width:0!important;width:auto!important}
    #scg-overlay #scg-panel button#scg-gen-template{display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:5px!important;flex:0 0 auto!important;width:auto!important;min-height:30px!important;height:30px!important;margin:0!important;padding:0 10px!important;border:0!important;border-radius:4px!important;background:var(--scg-accent)!important;color:#fff!important;font-size:10.5px!important;font-weight:600!important;white-space:nowrap!important}
    #scg-overlay #scg-panel button#scg-extract-preset{display:flex!important;align-items:center!important;justify-content:center!important;gap:6px!important;width:100%!important;min-height:32px!important;margin:0!important;padding:6px 10px!important;border:1px solid var(--scg-border)!important;border-radius:4px!important;background:var(--scg-card)!important;color:var(--scg-text)!important;font-size:10.5px!important;font-weight:550!important}
    #scg-overlay #scg-panel button#scg-extract-preset i{color:var(--scg-accent)!important;font-size:11px!important}
    #scg-overlay #scg-panel .scg-tpl-gen-status,#scg-overlay #scg-panel .scg-preset-result{margin:4px 1px 0!important;font-size:9.5px!important;line-height:1.5!important;color:var(--scg-muted)!important}
    #scg-overlay #scg-panel .scg-preset-result[hidden],#scg-overlay #scg-panel .scg-tpl-gen-status[hidden]{display:none!important}
    #scg-overlay #scg-panel .scg-preset-box{padding:7px 8px!important;border:1px solid var(--scg-border)!important;border-radius:4px!important;background:var(--scg-card)!important}
    #scg-overlay #scg-panel .scg-preset-candidates{display:flex!important;flex-wrap:wrap!important;gap:5px!important;margin-top:5px!important}
    #scg-overlay #scg-panel button.scg-preset-chip{display:inline-flex!important;align-items:center!important;gap:4px!important;width:auto!important;min-height:24px!important;margin:0!important;padding:3px 8px!important;border:1px solid var(--scg-border)!important;border-radius:999px!important;background:var(--scg-card-2)!important;color:var(--scg-text)!important;font-size:9.5px!important;line-height:1.25!important;max-width:100%!important}
    #scg-overlay #scg-panel button.scg-preset-chip span{overflow:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important}
    #scg-overlay #scg-panel button.scg-preset-chip small{opacity:.72!important;font-size:8.5px!important;flex:0 0 auto!important}
    #scg-overlay #scg-panel button.scg-preset-chip.is-active{border-color:var(--scg-accent)!important;background:var(--scg-soft)!important;font-weight:600!important}
    #scg-overlay #scg-panel .scg-tpl-source{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:6px!important;margin:0 1px 5px!important;font-size:9.5px!important;line-height:1.4!important;color:var(--scg-muted)!important}
    #scg-overlay #scg-panel .scg-tpl-source strong{color:var(--scg-text)!important;font-weight:600!important}
    #scg-history-list{display:flex;flex-direction:column;gap:0;margin-top:8px;border-top:1px solid var(--scg-border)}
    #scg-history-list button.scg-option{position:relative;display:block;width:100%;min-height:0;margin:0;padding:12px 36px 12px 5px;border:0!important;border-bottom:1px solid var(--scg-border)!important;border-radius:0!important;text-align:left;white-space:normal;background:transparent!important;box-shadow:none!important}
    #scg-history-list button.scg-option::before{display:none!important;content:none!important}
    #scg-history-list button.scg-option::after{content:'';position:absolute;right:5px;top:50%;width:14px;height:14px;transform:translateY(-50%);border:1px solid var(--scg-muted);border-radius:2px;background:transparent}
    #scg-history-list button.scg-option.scg-selected-option{outline:0!important;border-color:var(--scg-border)!important;background:var(--scg-soft)!important;box-shadow:none!important}
    #scg-history-list button.scg-option.scg-selected-option::after{content:'✓'!important;display:grid!important;place-items:center!important;color:#fff!important;border:0!important;background:var(--scg-accent)!important;font-size:9px!important}
    /* 楼层末尾内嵌折叠选项盒 */
    .mes.editing #scg-inline-box{display:none!important}
    #scg-inline-box{display:block!important;width:100%!important;margin:12px 0 4px!important;padding:0!important;box-sizing:border-box!important;border-radius:7px!important;border:1px solid var(--scg-border)!important;background:var(--scg-bg)!important;color:var(--scg-text)!important;font-family:ui-sans-serif,"Noto Sans SC","Source Han Sans SC","PingFang SC","Microsoft YaHei",sans-serif!important;font-size:12px!important;font-style:normal!important;line-height:1.45!important;text-align:left!important;overflow:hidden!important;transition:border-color .22s ease,box-shadow .22s ease!important}
    #scg-inline-box *{box-sizing:border-box!important}
    #scg-inline-box[data-theme="day"]{--scg-bg:#f6f5f0;--scg-card:#fbfaf6;--scg-card-2:#efeee7;--scg-text:#34362f;--scg-muted:#858679;--scg-border:#dfded5;--scg-soft:#e9e9df;--scg-hover:#f0efe8;--scg-accent:#777b67;--scg-accent-2:#929582}
    #scg-inline-box[data-theme="night"]{--scg-bg:#292b28;--scg-card:#323530;--scg-card-2:#393c36;--scg-text:#e7e6de;--scg-muted:#a5a69b;--scg-border:#4a4d44;--scg-soft:#41453b;--scg-hover:#393d36;--scg-accent:#a0a48a;--scg-accent-2:#b2b59f}
    #scg-inline-box[data-theme="st"]{--scg-bg:color-mix(in srgb,var(--SmartThemeBlurTintColor,#2b303b) 94%,var(--SmartThemeBodyColor,#eee) 6%);--scg-card:color-mix(in srgb,var(--SmartThemeBlurTintColor,#2b303b) 88%,var(--SmartThemeBodyColor,#eee) 8%);--scg-card-2:color-mix(in srgb,var(--SmartThemeBlurTintColor,#2b303b) 84%,var(--SmartThemeBodyColor,#eee) 12%);--scg-text:var(--SmartThemeBodyColor,#eee);--scg-muted:color-mix(in srgb,var(--SmartThemeBodyColor,#eee) 60%,transparent);--scg-border:color-mix(in srgb,var(--SmartThemeBodyColor,#eee) 16%,transparent);--scg-soft:color-mix(in srgb,var(--SmartThemeQuoteColor,#8a9a86) 16%,transparent);--scg-hover:color-mix(in srgb,var(--SmartThemeQuoteColor,#8a9a86) 10%,transparent);--scg-accent:var(--SmartThemeQuoteColor,#777b67)}
    #scg-inline-box .scg-ibox-bar{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:6px!important;min-height:38px!important;padding:5px 9px!important;background:var(--scg-card)!important}
    #scg-inline-box button{font-family:inherit!important;cursor:pointer!important;box-shadow:none!important;transform:none!important}
    #scg-inline-box button.scg-ibox-toggle{display:inline-flex!important;align-items:center!important;gap:6px!important;flex:1 1 auto!important;min-width:0!important;width:auto!important;min-height:28px!important;margin:0!important;padding:2px 4px!important;border:0!important;background:transparent!important;color:var(--scg-text)!important;text-align:left!important}
    #scg-inline-box .scg-ibox-arrow{font-size:10px!important;color:var(--scg-muted)!important;transition:transform .16s ease!important;flex:0 0 auto!important}
    #scg-inline-box:not(.is-collapsed) .scg-ibox-arrow{transform:rotate(90deg)!important}
    #scg-inline-box .scg-ibox-brand{font-size:11.5px!important;color:var(--scg-accent)!important;flex:0 0 auto!important;margin-left:1px!important}
    #scg-inline-box .scg-ibox-title{font-size:12.5px!important;font-weight:650!important;letter-spacing:.02em!important;color:var(--scg-text)!important;white-space:nowrap!important;flex:0 0 auto!important}
    #scg-inline-box .scg-ibox-meta{font-size:10.5px!important;color:var(--scg-muted)!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
    #scg-inline-box .scg-ibox-picked{display:inline-flex!important;align-items:center!important;height:19px!important;padding:0 7px!important;border-radius:999px!important;background:var(--scg-soft)!important;color:var(--scg-accent)!important;font-size:10px!important;font-weight:600!important;white-space:nowrap!important;flex:0 0 auto!important}
    #scg-inline-box .scg-ibox-picked[hidden]{display:none!important}
    #scg-inline-box .scg-ibox-actions{display:inline-flex!important;align-items:center!important;gap:5px!important;flex:0 0 auto!important}
    #scg-inline-box button.scg-ibox-gen{display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:5px!important;width:auto!important;height:26px!important;min-height:26px!important;margin:0!important;padding:0 9px!important;border:0!important;border-radius:4px!important;background:var(--scg-accent)!important;color:#fff!important;font-size:11px!important;font-weight:600!important;white-space:nowrap!important}
    #scg-inline-box button.scg-ibox-gen:disabled{opacity:.6!important;cursor:wait!important}
    #scg-inline-box button.scg-ibox-icon{display:inline-grid!important;place-items:center!important;width:26px!important;height:26px!important;min-width:26px!important;min-height:26px!important;margin:0!important;padding:0!important;border:1px solid var(--scg-border)!important;border-radius:4px!important;background:var(--scg-bg)!important;color:var(--scg-muted)!important;font-size:11px!important}
    #scg-inline-box button.scg-ibox-icon:hover{color:var(--scg-text)!important;border-color:var(--scg-accent)!important;background:var(--scg-hover)!important}
    #scg-inline-box.is-collapsed .scg-ibox-body{display:none!important}
    #scg-inline-box .scg-ibox-body{display:block!important;padding:6px 12px 9px!important;border-top:1px solid var(--scg-border)!important;background:var(--scg-bg)!important}
    #scg-inline-box .scg-ibox-status{margin:3px 2px 5px!important;font-size:10.5px!important;line-height:1.45!important;color:var(--scg-muted)!important}
    #scg-inline-box .scg-ibox-status[hidden]{display:none!important}
    #scg-inline-box #scg-ibox-list{display:flex!important;flex-direction:column!important;gap:0!important;margin-top:2px!important}
    #scg-inline-box #scg-ibox-list:not(:empty){border-top:1px solid var(--scg-border)!important}
    #scg-inline-box #scg-ibox-list button.scg-option{position:relative!important;display:block!important;width:100%!important;min-height:0!important;margin:0!important;padding:11px 34px 11px 5px!important;border:0!important;border-bottom:1px solid var(--scg-border)!important;border-radius:0!important;text-align:left!important;white-space:normal!important;background:transparent!important;color:var(--scg-text)!important}
    #scg-inline-box #scg-ibox-list button.scg-option:hover{background:var(--scg-hover)!important}
    #scg-inline-box #scg-ibox-list button.scg-option::before{display:none!important;content:none!important}
    #scg-inline-box #scg-ibox-list button.scg-option::after{content:''!important;position:absolute!important;right:5px!important;top:50%!important;width:14px!important;height:14px!important;transform:translateY(-50%)!important;border:1px solid var(--scg-muted)!important;border-radius:2px!important;background:transparent!important}
    #scg-inline-box #scg-ibox-list button.scg-option.scg-selected-option{outline:0!important;background:var(--scg-soft)!important}
    #scg-inline-box #scg-ibox-list button.scg-option.scg-selected-option::after{content:'✓'!important;display:grid!important;place-items:center!important;color:#fff!important;border:0!important;background:var(--scg-accent)!important;font-size:9px!important}
    #scg-inline-box .scg-option-head{margin:0 0 3px!important;font-size:12px!important;font-weight:650!important;line-height:1.35!important;color:var(--scg-text)!important}
    #scg-inline-box .scg-option-content{font-size:11.3px!important;font-weight:400!important;line-height:1.54!important;white-space:pre-wrap!important;word-break:break-word!important;color:var(--scg-muted)!important}
    #scg-inline-box .scg-ibox-foot{display:grid!important;grid-template-columns:30px 1fr 30px!important;align-items:center!important;gap:6px!important;margin-top:8px!important;padding-top:2px!important}
    #scg-inline-box .scg-ibox-foot[hidden]{display:none!important}
    #scg-inline-box button.scg-ibox-nav{display:inline-grid!important;place-items:center!important;width:30px!important;height:25px!important;min-width:30px!important;min-height:25px!important;margin:0!important;padding:0!important;border:1px solid var(--scg-border)!important;border-radius:4px!important;background:var(--scg-card)!important;color:var(--scg-text)!important;font-size:11.5px!important;line-height:1!important}
    #scg-inline-box button.scg-ibox-nav:hover:not(:disabled){border-color:var(--scg-accent)!important;background:var(--scg-hover)!important}
    #scg-inline-box button.scg-ibox-nav:disabled{opacity:.36!important;cursor:default!important}
    #scg-inline-box .scg-ibox-foot-info{text-align:center!important;font-size:10.5px!important;color:var(--scg-muted)!important;letter-spacing:.02em!important;user-select:none!important;-webkit-user-select:none!important}
    @media(max-width:420px){#scg-overlay #scg-panel .scg-tpl-gen-row{flex-direction:column!important}#scg-overlay #scg-panel button#scg-gen-template{width:100%!important;min-height:31px!important;height:31px!important}#scg-inline-box .scg-ibox-bar{padding:5px 7px!important;gap:4px!important}#scg-inline-box .scg-ibox-body{padding:5px 9px 8px!important}}
    @media(max-width:390px){#scg-overlay #scg-panel .scg-entry-checks{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
    /* v1.5.52 — 高清防模糊（阻断酒馆全局 text-shadow / text-stroke / 合成层重采样污染）与三套内置模板切换样式 */
    #scg-overlay{isolation:auto!important}
    #scg-overlay,#scg-overlay #scg-panel,#scg-overlay #scg-panel *,#scg-inline-box,#scg-inline-box *,#scg-float-ball,#scg-float-ball *,.scg-toast,#scg-qr-entry,#scg-qr-entry *{text-shadow:none!important;-webkit-text-stroke:0!important;-webkit-font-smoothing:antialiased!important;-moz-osx-font-smoothing:grayscale!important;filter:none!important}
    #scg-overlay #scg-panel .scg-builtin-tpl-field{margin:0 0 8px!important;padding:8px 9px!important}
    #scg-overlay #scg-panel .scg-builtin-tpl-checks{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:6px!important;margin-top:4px!important}
    #scg-overlay #scg-panel button.scg-builtin-pill{display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:4px!important;width:100%!important;min-height:32px!important;height:auto!important;margin:0!important;padding:5px 4px!important;border:1px solid var(--scg-border)!important;border-radius:5px!important;background:var(--scg-card-2)!important;color:var(--scg-text)!important;font-family:inherit!important;font-size:11px!important;font-weight:550!important;line-height:1.25!important;box-shadow:none!important;cursor:pointer!important;white-space:nowrap!important}
    #scg-overlay #scg-panel button.scg-builtin-pill:hover{border-color:var(--scg-accent)!important;background:var(--scg-hover)!important}
    #scg-overlay #scg-panel button.scg-builtin-pill.is-base{border-color:color-mix(in srgb,var(--scg-accent) 45%,var(--scg-border))!important}
    #scg-overlay #scg-panel button.scg-builtin-pill.is-on{background:var(--scg-accent)!important;border-color:var(--scg-accent)!important;color:#fff!important;font-weight:650!important}
    #scg-overlay #scg-panel .scg-builtin-dot{display:inline-grid!important;place-items:center!important;width:13px!important;height:13px!important;flex:0 0 13px!important;border-radius:999px!important;border:1px solid var(--scg-muted)!important;background:transparent!important;color:transparent!important;font-size:9px!important;line-height:1!important}
    #scg-overlay #scg-panel button.scg-builtin-pill.is-on .scg-builtin-dot{border-color:rgba(255,255,255,.85)!important;background:rgba(255,255,255,.2)!important;color:#fff!important}
    #scg-overlay #scg-panel .scg-tpl-source{margin:0 0 6px!important}
    #scg-overlay #scg-panel .scg-tpl-source-badge{display:inline-flex!important;align-items:center!important;gap:3px!important;padding:3px 8px!important;border-radius:4px!important;background:var(--scg-soft)!important;color:var(--scg-muted)!important;font-size:10.5px!important;line-height:1.35!important}
    #scg-overlay #scg-panel .scg-tpl-action-row{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:6px!important;margin:7px 0 10px!important;flex-direction:row!important}
    #scg-overlay #scg-panel .scg-tpl-action-row button{width:100%!important;min-height:32px!important;padding:5px 6px!important;font-size:11px!important;white-space:nowrap!important}
    #scg-overlay #scg-panel .scg-tpl-action-row button.scg-btn-primary{background:var(--scg-accent)!important;border-color:var(--scg-accent)!important;color:#fff!important;font-weight:600!important}
    #scg-overlay #scg-panel .scg-tpl-tools-bottom{margin:0 0 9px!important;gap:8px!important}
    #scg-overlay #scg-panel .scg-sub-label{display:block!important;margin:0 0 5px!important;font-size:10px!important;font-weight:600!important;color:var(--scg-muted)!important;line-height:1.35!important}
    @media(max-width:380px){#scg-overlay #scg-panel .scg-builtin-tpl-checks{grid-template-columns:1fr!important}#scg-overlay #scg-panel button.scg-builtin-pill{justify-content:flex-start!important;padding:6px 10px!important}}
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
    openPanel("main");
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

/* ==================== 入口 1：魔棒菜单（三端兼容 · 羽毛笔图标 +「下一章」） ==================== */
function isPageWrapper(el){
  if(!el||el===document.body||el===document.documentElement)return true;
  const badIds=new Set(["sheld","form_sheld","send_form","chat","top-bar","top-settings-holder","scg-overlay","scg-panel","nonQRFormItems","movingDivs"]);
  if(badIds.has(el.id)||el.closest("#scg-overlay, #top-settings-holder"))return true;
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
  item.innerHTML='<div class="fa-solid fa-feather-pointed extensionsMenuExtensionButton"></div><span>下一章</span>';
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

/* ==================== 入口 2：快捷栏（输入框正上方 · 羽毛笔图标 +「下一章」） ==================== */
function createQuickBarButton(){
  const btn=document.createElement("div");
  btn.id="scg-qr-entry";
  btn.className="qr--button menu_button interactable scg-qr-btn";
  btn.setAttribute("role","button");
  btn.setAttribute("tabindex","0");
  btn.setAttribute("title","下一章 · 剧情选项生成器");
  btn.innerHTML='<i class="fa-solid fa-feather-pointed"></i><span>下一章</span>';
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

function isNativeQrBarUsable(qrBar){
  if(!qrBar)return false;
  if(qrBar.classList.contains("displayNone")||qrBar.classList.contains("qr--hidden")||qrBar.style.display==="none")return false;
  const barCs=getComputedStyle(qrBar);
  if(barCs.display==="none"||barCs.visibility==="hidden")return false;
  return true;
}

function ensureQuickBarEntry(){
  const qrBar=document.querySelector("#qr--bar");
  const formReady=(document.querySelector("#send_form")?.offsetWidth||getInput()?.offsetWidth||0)>0;

  if(isNativeQrBarUsable(qrBar)){
    const usableBtnBoxes=[...qrBar.querySelectorAll(".qr--buttons")].filter(el=>
      !el.classList.contains("displayNone")&&
      !el.classList.contains("qr--hidden")&&
      el.style.display!=="none"&&
      getComputedStyle(el).display!=="none"
    );
    const targetBox=usableBtnBoxes.find(el=>el.children.length>0)||usableBtnBoxes[0]||qrBar;
    let entry=document.querySelector("#scg-qr-entry");
    if(!entry||!targetBox.contains(entry)){
      entry?.remove();
      entry=createQuickBarButton();
      targetBox.appendChild(entry);
    }
    if(!formReady)return;
    const btnCs=getComputedStyle(entry);
    const barRect=qrBar.getBoundingClientRect();
    if(btnCs.display!=="none"&&barRect.height>=4){
      document.querySelector("#scg-qr-host-bar")?.remove();
      return;
    }
    entry.remove();
  }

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

/* ==================== 入口 3：悬浮球（羽毛笔图标 · 靠近侧边自动吸附） ==================== */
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

  ball.addEventListener("click",e=>{
    e.preventDefault();
    e.stopPropagation();
  },true);
  ball.addEventListener("keydown",e=>{
    if(e.key==="Enter"||e.key===" ")triggerOpenFromEntry(e,false);
  });
}

function ensureFloatBallEntry(){
  let ball=document.querySelector("#scg-float-ball");
  const theme=getTheme();
  if(ball){
    if(ball.dataset.theme!==theme)ball.dataset.theme=theme;
    if(!ball.querySelector(".fa-feather-pointed"))ball.innerHTML='<i class="fa-solid fa-feather-pointed"></i>';
    return;
  }
  ball=document.createElement("div");
  ball.id="scg-float-ball";
  ball.dataset.theme=theme;
  ball.setAttribute("role","button");
  ball.setAttribute("tabindex","0");
  ball.setAttribute("aria-label","下一章 · 剧情选项生成器");
  ball.setAttribute("title","下一章 · 剧情选项生成器");
  ball.innerHTML='<i class="fa-solid fa-feather-pointed"></i>';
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
  if(modes.includes("box"))ensureInlineOptionBox();else removeInlineOptionBox();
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

function hydrateChoicesForCurrentFloor(){
  try{
    const ctx=getContextSafe();
    const curFloor=floorFromContext(ctx);
    if(curFloor==null)return;
    const recs=getFloorHistoryRecords(curFloor,true);
    if(recs.length&&Array.isArray(recs[0].choices)&&recs[0].choices.length){
      choices=recs[0].choices.map(x=>({...x}));
      choicesFloor=curFloor;
      lastStatusText=`已载入本层 ${choices.length} 个剧情选项 · 剧情楼层 ${curFloor}`;
    }
  }catch(e){}
}

function boot(){
  initInputBridge();
  hydrateChoicesForCurrentFloor();
  syncPromptInjectionState();
  syncEntries();
  const root=document.body||document.documentElement;
  if(root){
    new MutationObserver(mutations=>{
      if(stProseGenPending&&syncArmedForCurrentGen)scheduleStreamMask();
      const hasExternal=mutations.some(m=>{
        const t=m.target;
        if(!t||t.nodeType!==1)return true;
        if(t.closest?.("#scg-overlay, #scg-inline-box, #scg-float-ball, #scg-qr-host-bar, .scg-toast"))return false;
        return true;
      });
      if(hasExternal)scheduleScan();
    }).observe(root,{childList:true,subtree:true});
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
