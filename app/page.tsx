import {DetailHub} from './detail-hub';
import {SEROUS_LAYERS,PERITONEUM_KEYS} from './mj-serous';
import {flushSync} from 'react-dom';
import {registerAtlasTools} from './agent-tools';
import {Fragment,Suspense,lazy,useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {PronounceButton} from './pronunciation/PronounceButton';
import {Activity,ArrowUpRight,Play,Maximize2,ChevronRight,EyeOff,BookOpen,ClipboardCheck,GraduationCap,Focus,Tag,Info,Layers3,LayoutGrid,Pause,RotateCcw,RotateCw,Search,Target,Undo2,X} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Badge} from '@/components/ui/badge';
import {Switch} from '@/components/ui/switch';
import {Sheet,SheetContent,SheetTitle,SheetDescription} from '@/components/ui/sheet';
import {Combobox,ComboboxInput,ComboboxContent,ComboboxList,ComboboxItem,ComboboxEmpty} from '@/components/ui/combobox';
import AnatomyScene,{type AnatomyLoadStatus} from './scene';
import {fetchModelBuffer} from './model-download';
import MicroAtlasScene,{MICRO_ATLASES,type MicroAtlasId} from './micro-atlas';
import MotionPullControl from './motion-pull-control';
import MotionAnatomyPanel,{UPPER_ACTION_ANATOMY} from './motion-anatomy';
import {DEFAULT_VISIBLE,SYSTEMS,EXPLANATIONS,explanation,type Atlas,type Part,type OutlineRef,type Concept,type SceneState,type SystemId,type View} from './anatomy';
import {ANATOMY_REGIONS,regionById,type RegionId} from './mj-regions';
import {flowTargetFor} from '../lib/pathways/card-map';
import ActiveFilters,{type FilterChip} from './active-filters';
import {selectOnly,withCameraFocus} from './selection-state';
import {SelectionToolbar} from './selection-toolbar';
import {TeachingBar,TeachingLegend} from './teaching-panel';
import {BloodFlowPanel,BloodFlowControls,isFlowOrgan,useBloodFlow} from './blood-flow/panel';
import './blood-flow/blood-flow.css';
import {modeById,resolveGroups,teachingContext,teachingScene} from './teaching-modes';
import paokaoCards from './mj-paokao.json';
/** The bone or cartilage a landmark patch lies on (the `parent` of its data card), by name. */
const landmarkHostName=(p:{id:string})=>(paokaoCards as Record<string,{parent?:string}>)[p.id]?.parent;
import type {TeachingModeId,TeachingUi} from './teaching-modes';
import {EMPTY_HISTORY,applyTool,contextTool,fadeTool,hideTool,isolateTool,pickTool,record,redoStep,showAllTool,toolForKey,undoStep} from './selection-tools';
import type {ToolFields,ToolHistory,ToolId} from './selection-tools';
import {isVesselEnd,vesselBase,vesselUnit} from './mj-vessel-unit';
import {markUnit} from './mj-mark-unit';
import {readHoverLabels,writeHoverLabels} from './hover-labels';
import {resolveDissection} from './mj-dissection';
import {structureProfile,brainCardIndex,withBrainCard,type BrainCardLite} from './mj-structure-info';
import {resolveLungLabels,lungHilumRoot,lungContextIds,lungImpressors,lungLinkTarget} from './mj-lung-labels';
import {scopeOf,SCOPE_LABEL} from './mj-scope';
import {LUNG_CATEGORIES,LUNG_CATEGORY,lungCategoryOf,type LungCategoryKey} from './mj-lung-categories';
import {buildSearchIndex,type SearchEntry,type SearchSource} from './mj-search';
import SearchPanel from './search-panel';
import WelcomeTour from './welcome-tour';
import {tourForced,tourSeen} from './welcome-tour-steps';
import {normalizeAtlasSystems} from './mj-system-classifier';
import {anatomicalRegion,anatomicalSide,partsInRegion,topRegionParts} from './mj-part-regions';
import {StageChrome,type StageMode} from './stage/stage-chrome';
import type {WhatIfAction} from './stage/whatif-actions';
import {REGION_BAR,regionDef,buildRegionIndex,regionMembers,regionVisible,regionDirection,regionZoom,regionNerveFilter,quizHrefFor,type RegionKey} from './mj-region-bar';
import {resolveArmCollision} from './mj-arm-collision';
import {HAND_PRESETS} from './mj-hand-presets';
import {buildUpperLimbMotion,constrainPose,MOTION_LIMITS,NEUTRAL_POSE,type MotionPose,type Side} from './mj-motion';
import BodyControls from './biomechanics-v2/body-controls';
import {DIGIT_KEYS} from './biomechanics-v2/digits';
import {makeBodyRig,buildBodyMotion,BODY_NEUTRAL,type BodyRegion,type BodyPose} from './biomechanics-v2/body-motion';
import {JOINT_TYPES} from './mj-joints';
import {matchesMuscleLayer,MUSCLE_LAYER_REGIONS,MUSCLE_LAYER_SOURCE,layerOrders,layerMembers,partsForLayerMuscles,layerRegionsFor,layerRegionLabel,layerGroupLabel,LAYER_GROUP_OF,type MuscleLayer} from './mj-muscle-layers';
import SPACE_RANGES from './space-ranges.json';
import SPACE_SHAPE_DATA from './space-shapes.json';
import {SPACE_SHAPES,SHAPE_COLORS} from './mj-space-shapes';
import type {SpaceItem} from './mj-spaces';
import {SPACES,SPACE_ROLES,resolveSpace,spacesForGroups,spaceRoleItems,spaceRoleText,type SpaceDef,type SpaceGroup,type SpaceHit,type SpaceItemHit,type SpaceRole} from './mj-spaces';
import {anatomyDepth,matchesDepth,type TissueDepth} from './mj-depth';
import {buildOwners} from './mj-owners';
import {partVisibility} from './mj-part-visibility';
import {augmentAtlasWithFacial} from './mj-facial-atlas';
import {matchesHeartLayer} from './mj-heart-layers';
import {matchesSex} from './mj-sex';
import {serousLayerKey} from './mj-serous';
import {FACIAL_MUSCLE_LAYERS,matchesFacialMuscleLayer,type FacialMuscleLayer} from './mj-facial-layers';
const LowerLimbFlow=lazy(()=>import('../components/FlowAnimation/LowerLimbFlow'));
const UpperLimbFlow=lazy(()=>import('../components/FlowAnimation/UpperLimbFlow'));
type TopRegion='whole'|'upper'|'lower'|'head'|'organs'|'chest'|'back'|'abdomen'|'pelvis'|'gluteal';
/** regions focused by the region-bar membership (the limbs keep their own views and joint motion) */
const GENERIC_REGIONS:TopRegion[]=['head','chest','back','abdomen','pelvis','gluteal'];
type UpperMotionAction='shoulderFlexion'|'shoulderAbduction'|'elbowFlexion'|'forearmRotation'|'wristExtension';
const UPPER_MOTION_ACTIONS:{id:UpperMotionAction;label:string}[]=[
 {id:'shoulderFlexion',label:'肩前舉'},
 {id:'shoulderAbduction',label:'肩外展'},
 {id:'elbowFlexion',label:'屈肘'},
 {id:'forearmRotation',label:'旋前／旋後'},
 {id:'wristExtension',label:'腕屈／伸'},
];
const UPPER_MOTION_KEY:Record<UpperMotionAction,keyof MotionPose>={
 shoulderFlexion:'shoulderFlexion',
 shoulderAbduction:'shoulderAbduction',
 elbowFlexion:'elbowFlexion',
 forearmRotation:'forearmRotation',
 wristExtension:'wristFlexion',
};
const UPPER_MOTION_CONTROLS:{key:keyof MotionPose;label:string;action:UpperMotionAction}[]=[
 {key:'shoulderFlexion',label:'肩屈曲（＋）／伸展（－）',action:'shoulderFlexion'},
 {key:'shoulderAbduction',label:'肩外展',action:'shoulderAbduction'},
 {key:'shoulderRotation',label:'肩內旋（＋）／外旋（－）',action:'shoulderAbduction'},
 {key:'elbowFlexion',label:'肘屈曲（＋）／伸展（－）',action:'elbowFlexion'},
 {key:'forearmRotation',label:'前臂旋前（＋）／旋後（－）',action:'forearmRotation'},
 {key:'wristFlexion',label:'腕屈曲（＋）／伸展（－）',action:'wristExtension'},
 {key:'wristDeviation',label:'腕尺偏（＋）／橈偏（－）',action:'wristExtension'},
];
// Fingers: no sliders, only the gesture presets (HAND_PRESETS); the joints of the digits are moved together and eased in over half a second.
const REGIONAL_VISIBLE:SystemId[]=['skeletal','muscular','arterial','venous','nervous','connective','tendon'];
const ORGAN_SYSTEM_IDS:SystemId[]=['cardiac','serous','sensory','respiratory','digestive','urinary','lymphatic','endocrine','reproductive'];
// The three pericardial layers belong to the heart: they start hidden here and are shown in the heart detail mode (心).
/** The breast (schematic model from the Human Reference Atlas) is hidden when the page opens; picking it from the search, "全部顯示" or the part list brings it back. */
const BREAST_HIDDEN_AT_START=/^(?:Left|Right) (?:mammary gland|adipose tissue of breast|lactiferous ducts|lactiferous sinuses|areola|nipple|suspensory ligament of breast)$/;
const initial:SceneState={hiddenSerous:SEROUS_LAYERS.slice(2).map(l=>l.key),tissueMotion:true,explode:0,visible:DEFAULT_VISIBLE,selected:[],hiddenParts:[],depthFilter:'all',isolate:false,view:'three-quarter',rotate:false,reset:0};
/** One thin green line at the very bottom of the screen: no card, no text. It fades out when everything has
 * loaded. If a package failed it turns amber and becomes a (text-free) button that retries only the missing pieces. */
import FoxLoader,{FoxCornerSwitch} from './fox-loader';
function LoadBar({progress,failed,unavailable,busy,onRetry}:{progress:number;failed:string[];unavailable:string[];busy:boolean;onRetry:()=>void}){
 const [gone,setGone]=useState(false);
 const trouble=failed.length>0||unavailable.length>0;
 useEffect(()=>{if(progress<100||trouble){setGone(false);return;}const t=window.setTimeout(()=>setGone(true),1400);return()=>window.clearTimeout(t);},[progress,trouble]);
 if(gone)return null;
 const done=progress>=100&&!trouble;
 // The bar only shows progress; a failure gets words and its own button (P2-16): a bare amber line told nobody what was missing or that it could be pressed.
 return <>
  <div className={`load-bar${done?' done':''}${trouble?' failed':''}`} data-testid="load-bar" role="progressbar" aria-label="載入進度" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><i style={{transform:`scaleX(${Math.max(.02,progress/100)})`}}/></div>
  {trouble&&<div className="load-fail glass" role="alert">
   <p>部分模型沒有載入　<Button variant="ghost" size="sm" onClick={unavailable.length>0?()=>location.reload():onRetry} disabled={busy}>{busy?'重試中…':'重試'}</Button></p>
  </div>}
 </>;
}

export default function Home({initialRegion='whole'}:{initialRegion?:'whole'|'upper'|'lower'}){
 const detailTitle=useRef<HTMLHeadingElement>(null);
 const [hoverLabels,setHoverLabels]=useState(readHoverLabels);
 const toggleHoverLabels=()=>setHoverLabels(v=>{writeHoverLabels(!v);return !v;});
 const [forcedTour]=useState(()=>tourForced()),[welcome,setWelcome]=useState(()=>tourForced()||!tourSeen());
 const [atlas,setAtlas]=useState<Atlas|null>(null),[state,setState]=useState(initial),[progress,setProgress]=useState(0),[error,setError]=useState(''),[panel,setPanel]=useState<'layers'|'search'|null>(null),[details,setDetails]=useState(false),[about,setAbout]=useState(false),[chosen,setChosen]=useState<Concept|null>(null),[externalNerve,setExternalNerve]=useState<string|null>(null);
 const [loadStatus,setLoadStatus]=useState<AnatomyLoadStatus|null>(null),[retryNonce,setRetryNonce]=useState(0);
 const breastIds=useMemo(()=>atlas?atlas.parts.filter(p=>BREAST_HIDDEN_AT_START.test(p.name)).map(p=>p.id):[],[atlas]);
 useEffect(()=>{if(breastIds.length)setState(s=>({...s,hiddenParts:Array.from(new Set([...(s.hiddenParts??[]),...breastIds]))}));},[breastIds]);
 // Motion warnings (a pose the model cannot show) are advice, not a failure: they never show the fatal error box with its reload button (P3-10).
 const [notice,setNotice]=useState('');
 // Structures the viewer draws that are not atlas concepts (external nerves, joint ligaments, brain, neck vessels): loaded when search first opens.
 type Extra={n:string;s:SystemId;k:'nerve'|'joint'|'brain'|'vessel'|'heart'|'organ';/** the detail mode an organ-mode structure opens (k 'organ') */o?:string;raw?:string;/** the brain model's category (cerebellum) */g?:string;/** Chinese name carried by the index (heart detail structures) */z?:string};
 const [extras,setExtras]=useState<Extra[]>([]),[externalSystem,setExternalSystem]=useState<SystemId>('nervous');
 const [fadeOther,setFadeOther]=useState(false);
 const [flowOpen,setFlowOpen]=useState<null|{limb:'upper'|'lower';mode?:number;step?:number;highlight?:string[]}>(null);
 const [region,setRegion]=useState<RegionId>('whole-body'),[dissectionStage,setDissectionStage]=useState(0),[studySide,setStudySide]=useState<'both'|Side>('both');
 const [topRegion,setTopRegion]=useState<TopRegion>('whole'),[rightTool,setRightTool]=useState<'view'|'dissection'|'depth'|null>(null),[microAtlas,setMicroAtlas]=useState<MicroAtlasId|null>(null);
 const [regionSub,setRegionSub]=useState<string|undefined>(undefined),[regionPrev,setRegionPrev]=useState<null|{prev:SceneState;topRegion:TopRegion;studySide:'both'|Side;rightTool:typeof rightTool;motionEnabled:boolean}>(null);
 const [jointInfoOpen,setJointInfoOpen]=useState(false),[motionSide,setMotionSide]=useState<Side>('right'),[motionPose,setMotionPose]=useState<MotionPose>(NEUTRAL_POSE),[motionEdit,setMotionEdit]=useState(false),[motionBlock,setMotionBlock]=useState(''),[motionEnabled,setMotionEnabled]=useState(false),[organsOpen,setOrgansOpen]=useState(false),[organRowsOpen,setOrganRowsOpen]=useState<string[]>([]);
 const [mobileMotionOpen,setMobileMotionOpen]=useState(false);
 const [motionAction,setMotionAction]=useState<UpperMotionAction>('shoulderFlexion');
 const motionPoseRef=useRef<MotionPose>(NEUTRAL_POSE);motionPoseRef.current=motionPose;
 const motionTargetRef=useRef<MotionPose>(NEUTRAL_POSE),smoothMotionFrame=useRef<number|null>(null);
 const motionInputSide=useRef<'both'|Side>('both');
 useEffect(()=>{if(state.bodyMotion)setTopRegion(state.bodyMotion.region==='head'?'head':state.bodyMotion.region==='spine'?'whole':'lower');},[state.bodyMotion?.region]);
 useEffect(()=>{
  const abort=new AbortController();setProgress(0);setError('');setAtlas(null);setLoadStatus(null);setChosen(null);setExternalNerve(null);setDetails(false);setState({...initial,visible:DEFAULT_VISIBLE});
  const readJson=async(path:string)=>JSON.parse(new TextDecoder().decode(await fetchModelBuffer(`${import.meta.env.BASE_URL}models/${path}`,0,false,abort.signal)));
  // The 解剖重點 panel is off: the extracted lecture-note fragments were cut mid-sentence and often unrelated to the structure.
  void (async()=>{
   let data:Atlas;
   try{data=normalizeAtlasSystems(JSON.parse(new TextDecoder().decode(await fetchModelBuffer(`${import.meta.env.BASE_URL}models/atlas-stream.json.gz`,0,true,abort.signal))) as Atlas);}catch(e){if(abort.signal.aborted)throw e;data=normalizeAtlasSystems(await readJson('atlas.json') as Atlas);}
   return augmentAtlasWithFacial(data,abort.signal);
  })().then(data=>{if(!abort.signal.aborted)setAtlas(data);}).catch(e=>{if(!abort.signal.aborted)setError('模型沒有載入，請重新整理頁面。');});
  return()=>abort.abort();
 },[]);
 useEffect(()=>{if(extras.length)return;const abort=new AbortController();void fetchModelBuffer(`${import.meta.env.BASE_URL}models/search-extras.json.gz`,0,true,abort.signal).then(b=>{if(!abort.signal.aborted)setExtras(JSON.parse(new TextDecoder().decode(b)) as Extra[]);}).catch(e=>{if(!abort.signal.aborted){console.warn('Search index extras unavailable',e);setExtrasFailed(true);}});return()=>abort.abort();},[extras.length]);
 // Esc closes the topmost layer: an open panel, then the about sheet, then the structure card.
 const escRef=useRef({panel,details,about});escRef.current={panel,details,about};
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key==='/'&&!(e.target instanceof HTMLInputElement)&&!(e.target instanceof HTMLTextAreaElement)){e.preventDefault();setPanel('search');setDetails(false);}
  if(e.key==='Escape'){const u=escRef.current;if(u.panel)setPanel(null);else if(u.about)setAbout(false);else if(u.details){setDetails(false);setExternalNerve(null);}else runToolRef.current('clear');}};
  // capture phase: the card and the search popup stop Escape from bubbling to the window
  window.addEventListener('keydown',key,true);return()=>window.removeEventListener('keydown',key,true);},[]);
 const parts=useMemo(()=>new Map(atlas?.parts.map(p=>[p.id,p])),[atlas]);
 const extraOf=(c:Concept)=>c.id.startsWith('extra:')?extras.find(x=>c.id===`extra:${x.k}:${x.raw??x.n}`):undefined;
 const profileForConcept=(c:Concept)=>{const x=extraOf(c);if(x)return structureProfile(x.n,x.s);const p=c.elements.map(id=>parts.get(id)).find(Boolean);return p?structureProfile(c.name,p.system,p):undefined;};
 const profileForPart=(id:string)=>{const p=parts.get(id);return p?structureProfile(p.name,p.system,p):undefined;};
 const counts=useMemo(()=>Object.fromEntries(SYSTEMS.map(s=>[s.id,atlas?.parts.filter(p=>p.system===s.id&&matchesSex(p,state.sex)).length??0])),[atlas,state.sex]);
 // the reproductive row carries the sex switch, so it stays listed in the neutral view even though none of its parts are drawn there
 const activeSystems=SYSTEMS.filter(s=>counts[s.id]>0||(s.id==='reproductive'&&!!atlas?.parts.some(p=>p.system==='reproductive')));
 const organSystems=activeSystems.filter(s=>ORGAN_SYSTEM_IDS.includes(s.id));
 const primarySystems=(()=>{const list=activeSystems.filter(s=>!ORGAN_SYSTEM_IDS.includes(s.id)),t=list.find(s=>s.id==='tendon');if(!t)return list;const rest=list.filter(s=>s!==t),i=rest.findIndex(s=>s.id==='muscular');rest.splice(i<0?rest.length:i+1,0,t);return rest;})();
 const serousRow=(l:typeof SEROUS_LAYERS[number])=>{const off=(state.hiddenSerous??[]).includes(l.key);return <label key={l.key} className="organ-sub-row"><span className="bn-stack"><span className="bn-en">{l.en}</span><small className="bn-zh">{l.zh}</small></span><Switch checked={state.visible.includes('serous')&&!off} onCheckedChange={()=>setState(v=>{const hidden=v.hiddenSerous??[];const vis=v.visible.includes('serous');const nowOff=hidden.includes(l.key);if(!vis)return{...v,visible:[...v.visible,'serous'],hiddenSerous:SEROUS_LAYERS.map(x=>x.key).filter(k=>k!==l.key)};return{...v,hiddenSerous:nowOff?hidden.filter(k=>k!==l.key):[...hidden,l.key]}})} aria-label={l.en}/></label>;};
 // Organs, top to bottom: heart, respiratory, digestive, urinary, reproductive, endocrine, lymphatic, sensory organs. The serous membranes belong to their organ: pleura to Respiratory, the three pericardial layers to the heart.
 const ORGAN_ORDER:SystemId[]=['cardiac','respiratory','digestive','urinary','reproductive','endocrine','lymphatic','sensory'];
 const ORGAN_LABEL:Partial<Record<SystemId,string>>={cardiac:'Cardiac'};
 const SEROUS_OF:Partial<Record<SystemId,typeof SEROUS_LAYERS[number][]>>={respiratory:SEROUS_LAYERS.slice(0,2),cardiac:SEROUS_LAYERS.slice(2,5)};
 const serousCount=(keys:string[])=>atlas?.parts.filter(p=>p.system==='serous'&&keys.includes(serousLayerKey(p.name))).length??0;
 const setSerousGroup=(v:SceneState,keys:string[],on:boolean):SceneState=>{const all=SEROUS_LAYERS.map(x=>x.key) as string[],serousOn=v.visible.includes('serous');let hidden=serousOn?[...(v.hiddenSerous??[])]:[...all];hidden=on?hidden.filter(k=>!keys.includes(k)):[...new Set([...hidden,...keys])];return{...v,hiddenSerous:hidden,visible:on&&!serousOn?[...v.visible,'serous']:v.visible};};
 // Respiratory has two layers: 1 = lobes, trachea, main bronchi and hilum; 2 = the pleura laid over the lungs. Switching Respiratory on shows layer 1; ＋ adds the pleura, － takes it away.
 const PLEURA_KEYS=SEROUS_LAYERS.slice(0,2).map(l=>l.key) as string[];
 const lungLayer=state.visible.includes('serous')&&PLEURA_KEYS.some(k=>!(state.hiddenSerous??[]).includes(k))?2:1;
 // The eye (#/organ/eye) and the brain use their own pages on the shared detail template and the inner-ear atlas stays hidden until it is finished (see ROADMAP.md).
 const MICRO_ATLAS_ENTRY:Record<MicroAtlasId,boolean>={brain:false,eye:false,ear:false};
 useEffect(()=>{if(microAtlas&&!MICRO_ATLAS_ENTRY[microAtlas])setMicroAtlas(null);},[microAtlas]);// eslint-disable-line react-hooks/exhaustive-deps
 // Thorax focus view (肺 button): the respiratory system, the pleura (off until layer 2) and the rib cage drawn see-through, camera on the front of the chest; 返回 restores what was shown before.
 const THORAX_BONE=/^(?:left |right )?(?:\d+(?:st|nd|rd|th) )?rib\b|\brib\b|costal cartilage|sternum|manubrium|xiphoid|thoracic vertebra|^(?:left |right )?clavicle$/i;
 const [hubOpen,setHubOpen]=useState(false);
 const [lungView,setLungView]=useState<null|{prev:SceneState;topRegion:TopRegion;studySide:'both'|Side;rightTool:typeof rightTool;motionEnabled:boolean}>(null),[lungSide,setLungSide]=useState<'both'|Side>('both');
 // What the thorax view shows: layer 1 = lobes, trachea, main bronchi, hilum (epiglottis, nasal and pharyngeal pieces stay out; the lobe surface marks are included but drawn in the lobe colour, so they only show when selected); the segmental bronchial tree and the pulmonary arteries and veins are switched on with their own toggles.
 const LUNG_CORE=/^(?:upper|middle|lower) lobe of (?:right |left )?lung$|^trachea$|\bmain bronchus\b|^hilum of (?:left|right) lung$/i,LUNG_BRONCHI=/bronchial tree/i,PULM_VESSEL=/\bsegmental (?:artery|vein)\b|\blingular (?:artery|vein)\b|\bpulmonary (?:artery|vein)\b|^pulmonary trunk$/i;
 const [lungInner,setLungInner]=useState({bronchi:false,vessels:false,touched:false}),[lungLabels,setLungLabels]=useState(false);
 // Name labels (medial view of one lung): the parts they point to are kept in the focus set even when they belong to systems that are otherwise off (hilum vessels, pulmonary ligament).
 // The colours of the grooves do not depend on the name labels: the rows of one lung (or of both) are resolved whenever the lung view is open, and the labels are drawn only when their switch is on.
 const lungTintRows=useMemo(()=>lungView&&atlas?(lungSide==='both'?[...resolveLungLabels(atlas,'left'),...resolveLungLabels(atlas,'right')]:resolveLungLabels(atlas,lungSide)):[],[lungView,atlas,lungSide]);
 const lungLabelRows=lungLabels&&lungSide!=='both'?lungTintRows:[];
 // Medial view (内側面正視): the camera turns to the mediastinal face of the chosen lung only when its button is pressed, and what stands in front of it is drawn faint. Impressing structures (顯示造成壓跡的結構): the aorta, venae cavae, oesophagus … in the colour of the groove they make.
 const [lungMedial,setLungMedial]=useState(false),[lungImpress,setLungImpress]=useState(false);
 const lungImpressGroups=useMemo(()=>lungView&&lungImpress&&atlas?lungImpressors(atlas,lungSide==='both'?['left','right']:[lungSide]):[],[lungView,lungImpress,atlas,lungSide]);
 // Category colours (分類上色): a master switch and one switch per category; a coloured category tints its model parts and its labels.
 const [lungTintOn,setLungTintOn]=useState(true),[lungCatsOn,setLungCatsOn]=useState<Record<string,boolean>>(()=>Object.fromEntries(LUNG_CATEGORIES.map(c=>[c.key,true])));
 const catActive=(k:string|null)=>!!k&&lungTintOn&&lungCatsOn[k]!==false;
 // The liver has segmental arteries and veins of the same names: only vessels whose centre lies in the chest count as pulmonary.
 const inChest=(p:{bounds:number[][]})=>{const cy=(p.bounds[0][1]+p.bounds[1][1])/2,cx=(p.bounds[0][0]+p.bounds[1][0])/2;return cy>1.17&&cy<1.45&&Math.abs(cx)<.15;};
 const lungViewIds=(side:'both'|Side,inner:{bronchi:boolean;vessels:boolean})=>{if(!atlas)return{lung:[] as string[],bone:[] as string[],core:[] as string[]};const ok=(p:(typeof atlas.parts)[number])=>side==='both'||anatomicalSide(p)===side||anatomicalSide(p)==='midline',onSide=(p:(typeof atlas.parts)[number])=>side==='both'||(side==='left'?p.bounds[0][0]>-.012:p.bounds[1][0]<.012);const core=atlas.parts.filter(p=>p.system==='respiratory'&&LUNG_CORE.test(p.name)&&ok(p)).map(p=>p.id),marks=atlas.parts.filter(p=>p.system==='respiratory'&&(p as {kind?:string}).kind==='surface'&&onSide(p)).map(p=>p.id);return{core,lung:[...core,...marks,...atlas.parts.filter(p=>(ok(p)&&p.system==='serous'&&/pleura/i.test(p.name))||(p.system==='respiratory'&&inner.bronchi&&LUNG_BRONCHI.test(p.name)&&onSide(p))||(inner.vessels&&(p.system==='arterial'||p.system==='venous')&&PULM_VESSEL.test(p.name)&&inChest(p)&&onSide(p))).map(p=>p.id)],bone:atlas.parts.filter(p=>p.system==='skeletal'&&THORAX_BONE.test(p.name)&&ok(p)).map(p=>p.id)};};
 // The see-through rib cage follows the Skeleton switch of the left panel (and the 胸廓參照 switch of the Lungs panel, which is the same switch): a lung-view change never switches it back on by itself.
 const lungParts=(side:'both'|Side,inner:{bronchi:boolean;vessels:boolean},labels=lungLabels,medial=lungMedial,impress=lungImpress,skeleton=true)=>{const {lung,bone}=lungViewIds(side,inner),extra=labels&&side!=='both'&&atlas?resolveLungLabels(atlas,side).flatMap(r=>r.ids):[],
  // faint context: what stands in front of the mediastinal face (medial view) and the impressing structures; they are drawn see-through, the impressing ones in the colour of their groove
  faint=atlas?[...new Set([...(medial&&side!=='both'?lungContextIds(atlas,side):[]),...(impress?lungImpressors(atlas,side==='both'?['left','right']:[side]).flatMap(g=>g.ids):[])])]:[];
  return{visible:[...(skeleton?['skeletal']:[]),'respiratory','serous',...(inner.vessels||extra.length||faint.length?['arterial','venous']:[]),...(extra.length?['connective']:[]),...(faint.length?['cardiac','digestive','lymphatic']:[])] as SystemId[],focusParts:[...new Set([...lung,...extra,...bone,...faint])],fadedParts:[...new Set([...bone,...faint])]};};
 // Frames the lung view. `aim` false only changes what is shown (the camera stays where it is); `medial` turns the camera to the mediastinal face of the chosen lung and fades what stands in front of it.
 const aimLungView=(side:'both'|Side,first:boolean,inner=lungInner,labels=lungLabels,o:{medial?:boolean;impress?:boolean;aim?:boolean;keep?:boolean}={})=>{
  const medialOn=!!o.medial&&(side as string)!=='both',impress=o.impress??lungImpress,aim=o.aim??true,{core,bone}=lungViewIds(side,inner),all=SEROUS_LAYERS.map(l=>l.key) as string[];
  const lobes=atlas?atlas.parts.filter(p=>core.includes(p.id)&&/lobe of/i.test(p.name)).map(p=>p.id):[];
  const range=medialOn&&atlas&&side!=='both'?(()=>{const ps=atlas.parts.filter(p=>lobes.includes(p.id)),lo=[1,1,1].map((_,k)=>Math.min(...ps.map(p=>p.bounds[0][k]))),hi=[1,1,1].map((_,k)=>Math.max(...ps.map(p=>p.bounds[1][k])));return{c:lo.map((v,k)=>(v+hi[k])/2) as [number,number,number],r:.07,dir:[side==='left'?-1:1,0,0] as [number,number,number]};})():undefined;
  setState(s=>({...s,...lungParts(side,inner,labels,medialOn,impress,s.visible.includes('skeletal')),hiddenSerous:first?all:s.hiddenSerous,hiddenParts:labels&&side!=='both'&&atlas?(()=>{const keep=new Set(resolveLungLabels(atlas,side).flatMap(r=>r.ids));return atlas.parts.filter(p=>p.system==='connective'&&!keep.has(p.id)).map(p=>p.id);})():[],...(o.keep?{}:{selected:[],isolate:false}),explode:0,rotate:false,bodyMotion:undefined,partTransforms:undefined,nerveFilter:regionNerveFilter('chest','lung'),cameraFocusNerve:undefined,spaceRange:undefined,
   ...(aim?{cameraFocusRange:range,cameraFocusParts:medialOn?lobes:[...core,...bone],cameraFocusDir:regionDirection('chest','lung'),cameraFocusNonce:(s.cameraFocusNonce??0)+1,cameraFocusScale:medialOn?1.05:.7}:{})}));
 };
 // The medial-view button: first press saves the camera and turns it to the mediastinal face; a second press (or 還原) flies back to the saved view and shows the lung view as before.
 const toggleLungMedial=()=>{
  if(lungSide==='both'||!atlas)return;
  if(!lungMedial){setLungMedial(true);setState(s=>({...s,cameraSaveNonce:(s.cameraSaveNonce??0)+1}));aimLungView(lungSide,false,lungInner,lungLabels,{medial:true,keep:true});}
  else{setLungMedial(false);aimLungView(lungSide,false,lungInner,lungLabels,{medial:false,aim:false,keep:true});setState(s=>({...s,cameraFocusRange:undefined,cameraBackNonce:(s.cameraBackNonce??0)+1}));}
 };
 const setLungImpressing=(on:boolean)=>{setLungImpress(on);aimLungView(lungSide,false,lungInner,lungLabels,{medial:lungMedial,impress:on,aim:false,keep:true});};
 // Bronchial tree / pulmonary vessel toggles; moving the opacity slider down switches both on once (unless the person already chose), because the inside is what the see-through lung is for.
 const setLungInnerParts=(next:{bronchi:boolean;vessels:boolean;touched:boolean})=>{setLungInner(next);setState(s=>({...s,...lungParts(lungSide,next,lungLabels,lungMedial,lungImpress,s.visible.includes('skeletal'))}));};
 // The 肺 button is 胸腔 → 肺與胸膜: the same view (and the same focus logic) as choosing it in the region bar. 返回 / ← restores what was shown before.
 const snapshot=()=>regionPrev??{prev:flow.without(state),topRegion,studySide,rightTool,motionEnabled};
 const enterLungView=()=>{if(!atlas||lungView)return;const snap=snapshot();setRegionPrev(snap);setLungView(snap);setMicroAtlas(null);setMotionEdit(false);setMotionEnabled(false);setDetails(false);setPanel(null);setChosen(null);setExternalNerve(null);setSpaceId(null);setSpaceItem(null);setTopRegion('chest');setRegionSub('lung');setStudySide('both');setRightTool(null);setLungSide('both');const inner={bronchi:false,vessels:false,touched:false};setLungInner(inner);setLungLabels(false);setLungMedial(false);setLungImpress(false);aimLungView('both',true,inner,false,{impress:false});};
 const exitLungView=()=>{const v=lungView;if(!v)return;setLungView(null);setLungMedial(false);setLungImpress(false);setRegionPrev(null);setRegionSub(undefined);setTopRegion(v.topRegion);setStudySide(v.studySide);setRightTool(v.rightTool);setMotionEnabled(v.motionEnabled);setState(s=>({...v.prev,reset:v.prev.cameraFocusParts?s.reset:s.reset+1,cameraFocusNonce:v.prev.cameraFocusParts?(s.cameraFocusNonce??0)+1:v.prev.cameraFocusNonce}));};
 const toggleOrganRow=(id:SystemId)=>setState(v=>{const keys=(SEROUS_OF[id]??[]).map(l=>l.key) as string[],on=v.visible.includes(id);const base:SceneState={...v,isolate:false,selected:[],visible:on?v.visible.filter(x=>x!==id):[...v.visible,id]};return keys.length?setSerousGroup(base,keys,!on&&id!=='respiratory'):base;});
 const organPieceCount=organSystems.reduce((sum,s)=>sum+(counts[s.id]??0),0);
 const anyOrganVisible=organSystems.some(s=>state.visible.includes(s.id));
 const allOrgansVisible=organSystems.length>0&&organSystems.every(s=>state.visible.includes(s.id));
 const toggleOrgans=()=>{setDetails(false);setState(s=>{const hasAll=organSystems.every(x=>s.visible.includes(x.id));const without=s.visible.filter(id=>!ORGAN_SYSTEM_IDS.includes(id));return{...s,selected:[],isolate:false,visible:hasAll?without:[...without,...organSystems.map(x=>x.id)]};});};
 const [selView,setSelView]=useState<{drawn:boolean;inView:boolean}|null>(null);
 const selectedParts=state.selected.map(id=>parts.get(id)).filter(p=>!!p),selected=selectedParts[0],inspectedSystem:SystemId|undefined=externalNerve?externalSystem:selected?.system,system=SYSTEMS.find(s=>s.id===inspectedSystem);
 // the structures listed on the card: a vessel's end piece is part of the vessel, not a second entry (app/mj-vessel-unit.ts)
 const memberParts=selectedParts.filter(p=>!(isVesselEnd(p.id)&&selectedParts.some(q=>q.id===vesselBase(p.id))));

 // The Quiz button always opens the body-part chooser (#/quiz), from every page.
 const quizHref=quizHrefFor(topRegion as RegionKey,regionSub);
 const hiddenSet=new Set(state.hiddenParts??[]);
 // Counting ~2,300 parts is skipped while only the pose changes (a motion drag re-renders this page every frame).
 const owners=useMemo(()=>atlas?buildOwners(atlas.parts):null,[atlas]);
 const visibleCount=useMemo(()=>{if(!atlas||!owners)return 0;const v=partVisibility(owners,state);return atlas.parts.filter(p=>!v.hidden.has(p.id)&&((v.selection.has(p.id)&&v.visible.has(p.system))||(v.refMuscles.has(p.id)&&v.visible.has('muscular'))||v.base(p))).length;
 },[atlas,owners,state.hiddenParts,state.selected,state.depthFilter,state.muscleRegion,state.muscleLayer,state.faceMuscleLayer,state.heartOpen,state.sex,state.hiddenSerous,state.isolate,state.focusParts,state.visible]);
 // Search index: built once in idle slices after the atlas is ready (and again when the extra names arrive), then queried per keystroke by the search panel.
 const [searchIndex,setSearchIndex]=useState<SearchEntry[]|null>(null),searchFast=useRef(false),searchKick=useRef<(()=>void)|null>(null),fullIndexReady=useRef(false);
 // The first search index comes from a small file of names (search-names.json.gz, with search-extras) that is fetched at once: the search works while the atlas is still being processed. The index built from the whole atlas replaces it when ready.
 const [searchNames,setSearchNames]=useState<{i:string;n:string;p:string[];e:string;z?:string}[]|null>(null),[namesFailed,setNamesFailed]=useState(false),[extrasFailed,setExtrasFailed]=useState(false);
 useEffect(()=>{const abort=new AbortController();void fetchModelBuffer(`${import.meta.env.BASE_URL}models/search-names.json.gz`,0,true,abort.signal).then(b=>{if(!abort.signal.aborted)setSearchNames(JSON.parse(new TextDecoder().decode(b)));}).catch(e=>{if(!abort.signal.aborted){console.warn('Search names unavailable',e);setNamesFailed(true);}});return()=>abort.abort();},[]);
 useEffect(()=>{
  if(!searchNames||!(extras.length||extrasFailed)||fullIndexReady.current)return;
  const sources:SearchSource[]=searchNames.map(c=>({concept:{id:c.i,name:c.n,elements:c.p},english:c.e,chinese:c.z}));
  for(const x of extras){const profile=structureProfile(x.n,x.s);sources.push({concept:{id:`extra:${x.k}:${x.raw??x.n}`,name:x.n,elements:[] as string[]},english:profile.english??x.n,chinese:x.z??profile.chinese,kind:x.k,group:x.g,organ:x.o});}
  for(const d of SPACES){const re=new RegExp(`^(?:left |right )?${d.part}$`,'i');if(searchNames.some(q=>re.test(q.n)))continue;sources.push({concept:{id:`space:${d.id}`,name:d.en,elements:[] as string[]},english:d.en,chinese:d.zh,kind:'space'});}
  setSearchIndex(prev=>fullIndexReady.current?prev:buildSearchIndex(sources));
 },[searchNames,extras,extrasFailed]);
 useEffect(()=>{
  // the index built from the whole atlas is the fallback for a names file that did not load (the names index above answers the same and costs the busy page nothing)
  if(!atlas||!namesFailed)return;
  let cancelled=false;const sources:SearchSource[]=[],queue:(()=>void)[]=[];
  const concepts=atlas.concepts;
  for(let i=0;i<concepts.length;i+=150)queue.push(()=>{for(const c of concepts.slice(i,i+150)){const p=c.elements.map(id=>parts.get(id)).find(Boolean),profile=p?structureProfile(c.name,p.system,p):undefined;sources.push({concept:c,english:profile?.english??c.name,chinese:profile?.chinese});}});
  for(let i=0;i<extras.length;i+=150)queue.push(()=>{for(const x of extras.slice(i,i+150)){const profile=structureProfile(x.n,x.s);sources.push({concept:{id:`extra:${x.k}:${x.raw??x.n}`,name:x.n,elements:[] as string[]},english:profile.english??x.n,chinese:x.z??profile.chinese,kind:x.k,group:x.g,organ:x.o});}});
  // spaces that have no mesh of their own in the atlas (femoral triangle, adductor canal, popliteal fossa) are found by search too; they open in the dissection panel
  queue.push(()=>{for(const d of SPACES){const re=new RegExp(`^(?:left |right )?${d.part}$`,'i');if(atlas.parts.some(q=>re.test(q.name)&&q.system!=='muscular'))continue;sources.push({concept:{id:`space:${d.id}`,name:d.en,elements:[] as string[]},english:d.en,chinese:d.zh,kind:'space'});}});
  const idle=(fn:()=>void)=>'requestIdleCallback' in window?(window as unknown as {requestIdleCallback:(f:()=>void,o?:{timeout:number})=>number}).requestIdleCallback(fn,{timeout:400}):setTimeout(fn,16);
  // The index is built in the idle gaps of the page. Once someone opens the search, the rest is built at once (a job per turn of the browser, no waiting for an idle gap), so the first search does not wait for a busy page to become idle.
  let finished=false;fullIndexReady.current=false;
  const step=()=>{if(cancelled||finished)return;const job=queue.shift();if(job){job();if(searchFast.current)setTimeout(step,0);else idle(step);}else{finished=true;fullIndexReady.current=true;setSearchIndex(buildSearchIndex(sources));}};
  searchKick.current=()=>{searchFast.current=true;setTimeout(step,0);};
  idle(step);
  return()=>{cancelled=true;searchKick.current=null;};
 },[atlas,parts,extras,namesFailed]);
 // Anything picked from search, a list or a related-structure chip is brought into view: its system is switched on, it is un-hidden and every filter that would keep it out of the scene is lifted.
 const revealState=(s:SceneState,ids:string[]):SceneState=>{const picked=ids.map(id=>parts.get(id)).filter((p):p is NonNullable<typeof p>=>!!p);return{...s,hiddenParts:(s.hiddenParts??[]).filter(x=>!ids.includes(x)),visible:[...new Set([...s.visible,...picked.map(p=>p.system),...picked.flatMap(p=>{const o=owners?.organ.get(p.id);return o?[o]:[];})])],muscleLayer:picked.some(p=>p.system==='muscular')?'all':s.muscleLayer,depthFilter:'all',focusParts:s.focusParts?[...new Set([...s.focusParts,...ids])]:s.focusParts,cameraFocusNerve:undefined};};
 // A special region (axillary fossa, carpal tunnel …) found by search or opened from a card is shown the way the dissection panel shows it: its boundaries and contents highlighted near the region, nothing drawn for the space itself.
 const spaceOfParts=(ids:string[])=>{const p=ids.length?parts.get(ids[0]):undefined;return p?SPACES.find(d=>new RegExp(`^(?:left |right )?${d.part}$`,'i').test(p.name)&&p.system!=='muscular'):undefined;};
 // In the 頭部 tab the scene is clipped at the clavicles: a structure picked from search below that line would be flown to but not drawn, so the view goes back to 全身 first.
 const leaveHeadFor=(ids:string[])=>{if(topRegion!=='head')return;if(ids.some(id=>{const p=parts.get(id);return p&&anatomicalRegion(p)!=='head-neck';}))selectTop('whole');};
 // On a phone the right workspace (dissection panel with the region's boundaries and contents) is hidden until its button is pressed: a special region picked from search opens it (P2-13).
 const showWorkspaceOnPhone=()=>{if(typeof window!=='undefined'&&window.matchMedia?.('(max-width:767px)').matches)setMobileMotionOpen(true);};
 // A special region entered from a search (laryngeal ventricle, ischioanal fossa …) stays on screen with its labels and fading until something clears it: choosing any other structure from the search leaves it first.
 const leaveSpace=()=>{setSpaceId(null);setSpaceItem(null);setSpaceRoofOn(false);setSpaceSurround(false);};
 const choose=(c:Concept)=>{if(c.id.startsWith('space:')){const d=SPACES.find(x=>c.id===`space:${x.id}`);if(d){setRightTool('dissection');setPanel(null);setDetails(false);showWorkspaceOnPhone();pickSpaceRef.current(d);return;}}const sp=spaceOfParts(c.elements);if(!sp)leaveSpace();const x=extraOf(c);if(x){chooseExtra(x);return;}if(sp){setRightTool('dissection');setPanel(null);setDetails(false);showWorkspaceOnPhone();pickSpaceRef.current(sp);return;}setExternalNerve(null);setChosen(c);setState(s=>selectOnly(s,c.elements));setDetails(true);setPanel(null);};
 // The search panel is memoised; it gets one stable callback so typing or dragging a joint never re-renders it through a new onChoose.
 const closePanel=useCallback(()=>setPanel(null),[]);
 const chooseRef=useRef(choose);chooseRef.current=choose;
 // A structure picked from the first (names-only) index before the atlas is ready is selected as soon as the atlas arrives; the panel says so meanwhile.
 const atlasRef=useRef<Atlas|null>(null);atlasRef.current=atlas;const pendingPick=useRef<Concept|null>(null),[waitingFor,setWaitingFor]=useState('');
 const chooseStable=useCallback((c:Concept)=>{if(!atlasRef.current){pendingPick.current=c;setWaitingFor(c.name.replace(/\.[lr](\.\d+)?$/i,''));return;}chooseRef.current(c);},[]);
 useEffect(()=>{if(atlas&&pendingPick.current){const c=pendingPick.current;pendingPick.current=null;setWaitingFor('');chooseRef.current(c);}},[atlas]);
 useEffect(()=>{if(!atlas)return;return registerAtlasTools(atlas,c=>flushSync(()=>choose(c)));},[atlas]);
 const [layerPicked,setLayerPicked]=useState<string|null>(null);
 // A space picked in the dissection panel (e.g. the quadrangular space): its boundary structures and contents are highlighted, everything else of the region is faded.
 const [spaceId,setSpaceId]=useState<string|null>(null),[spaceItem,setSpaceItem]=useState<string|null>(null),[spaceRoofOn,setSpaceRoofOn]=useState(false),[spaceSurround,setSpaceSurround]=useState(false);
 const pickLayerMuscles=(key:string,names:string[],order:number)=>{
  if(layerPicked===key){setLayerPicked(null);setChosen(null);setDetails(false);setState(s=>({...s,selected:[],isolate:false}));return;}
  const region=state.muscleRegion;if(!region||!atlas)return;
  const ids=partsForLayerMuscles(atlas.parts,region,names).map(p=>p.id);if(!ids.length)return;
  setLayerPicked(key);setExternalNerve(null);
  if(ids.length===1){const p=parts.get(ids[0])!;setChosen({id:p.conceptId,name:p.name,elements:ids});setDetails(true);}else{setChosen(null);setDetails(false);}
  // shallower layers of the region that cover the muscle are peeled away so it can be seen
  setState(s=>selectOnly(s,ids));
 };
 // A vessel and its end piece (connectors and tapers, `…-END`) are picked together; the card is the vessel's (app/mj-vessel-unit.ts).
 const choosePart=(picked:string)=>{const ids=markUnit(picked,parts,state.sex)??vesselUnit(picked,x=>parts.has(x)),id=ids[0],p=parts.get(id);if(!p)return;const sp=spaceOfParts([id]);if(sp){setRightTool('dissection');setPanel(null);showWorkspaceOnPhone();pickSpaceRef.current(sp);return;}setExternalNerve(null);setChosen({id:p.conceptId,name:p.name,elements:ids});setState(s=>selectOnly(s,ids));setDetails(true);setPanel(null);};
 // The Focus button of the info card is the only thing that moves the camera to a structure: it brings the structure into view (system on, un-hidden, filters lifted, head view left) and frames it, leaving the other layers as they are.
 const focusSelected=()=>{if(externalNerve){const name=externalNerve,sys=externalSystem;setState(s=>withCameraFocus({...s,hiddenNerves:(s.hiddenNerves??[]).filter(n=>n!==name),visible:s.visible.includes(sys)?s.visible:[...s.visible,sys]},{nerve:name}));return;}const ids=state.selected;if(!ids.length)return;leaveHeadFor(ids);setState(s=>withCameraFocus({...revealState(s,ids),selected:ids},{parts:ids}));};
 // A tap on empty background clears the current selection and closes the card (P3-06); panels, layers and the picked special region stay.
 const clearSelection=()=>{if(!state.selected.length&&!externalNerve&&!details)return;setChosen(null);setDetails(false);setExternalNerve(null);setLayerPicked(null);setState(s=>({...s,selected:[],isolate:false}));};
 const chooseExtra=(x:Extra)=>{
  // A brain structure opens the brain detail mode on that structure; nerves, joint tissues and neck vessels are highlighted and framed in the scene by mesh name.
  if(x.k==='brain'){window.location.hash=`#/organ/brain?select=${encodeURIComponent(x.n)}`;return;}
  // A heart detail structure (crista terminalis, fossa ovalis …) has no mesh in the main atlas: it opens the heart detail mode on that structure.
  if(x.k==='heart'){window.location.hash=`#/organ/heart?select=${encodeURIComponent(x.n)}`;return;}
  // A structure that only an organ detail mode draws (a part of the stomach, the lens of the eye …) opens that mode (the ear mode also selects the structure).
  if(x.k==='organ'&&x.o){window.location.hash=x.o==='ear'?`#/organ/ear?select=${encodeURIComponent(x.n)}`:`#/organ/${x.o}`;return;}
  setExternalSystem(x.s);setExternalNerve(x.raw??x.n);setChosen(null);
  setState(s=>selectOnly(s,[]));setDetails(true);setPanel(null);
 };
 const chooseNerve=(name:string,system:SystemId='nervous')=>{setExternalSystem(system);setExternalNerve(name);setChosen(null);setState(s=>selectOnly(s,[]));setDetails(true);setPanel(null);};
 const setMuscleLayer=(muscleLayer:MuscleLayer)=>setState(s=>({...s,muscleLayer,selected:[],isolate:false}));const setMuscleRegion=(muscleRegion:string|undefined)=>setState(s=>({...s,muscleRegion,muscleLayer:'all',selected:[],isolate:false}));
 const setFaceMuscleLayer=(faceMuscleLayer:FacialMuscleLayer)=>setState(s=>({...s,faceMuscleLayer,selected:[],isolate:false}));
 const setDepth=(depth:TissueDepth)=>setState(s=>({...s,depthFilter:depth,selected:[],isolate:false}));
 const hideSelected=()=>runTool('hide');
 // Selection toolbar: hide / fade / isolate / context / aim / dissect, with undo and redo of the display edits (never of the camera or the selection).
 const stateRef=useRef(state);stateRef.current=state;
 const toolHist=useRef<ToolHistory>(EMPTY_HISTORY);const[,setToolTick]=useState(0);
 const commitTool=(next:(f:ToolFields)=>ToolFields,extra?:Partial<SceneState>)=>{const before=pickTool(stateRef.current),after=next(before);toolHist.current=record(toolHist.current,before,after);setToolTick(n=>n+1);const merged={...applyTool(stateRef.current,after),...extra};stateRef.current=merged;setState(merged);};
 const stepTool=(dir:'undo'|'redo')=>{const now=pickTool(stateRef.current),r=dir==='undo'?undoStep(toolHist.current,now):redoStep(toolHist.current,now);if(!r)return;toolHist.current=r.history;setToolTick(n=>n+1);const merged=applyTool(stateRef.current,r.fields);stateRef.current=merged;setState(merged);};
 const runTool=(id:ToolId)=>{const ids=stateRef.current.selected;
  if(id==='undo'||id==='redo')return stepTool(id);
  if(id==='showAll')return commitTool(showAllTool);
  if(id==='clear')return clearSelection();
  if(id==='cut'){if(canCut)dissect(dissectionStage+1);return;}
  if(!ids.length)return;
  if(id==='focus')return focusSelected();
  if(id==='hide'){commitTool(f=>hideTool(f,ids),{selected:[]});setChosen(null);setDetails(false);return;}
  if(id==='fade')return commitTool(f=>fadeTool(f,ids));
  if(id==='isolate')return commitTool(isolateTool,{explode:0});
  if(id==='context'&&atlas)return commitTool(f=>contextTool(f,ids,atlas.parts.map(p=>p.id)));};
 const runToolRef=useRef(runTool);runToolRef.current=runTool;
 // Teaching modes (head view): one button recolours the whole head-neck view by system; legend and 3D colours share one table. Leaving restores what was shown before.
 const [teach,setTeach]=useState<TeachingUi|null>(null);const teachSnap=useRef<Pick<SceneState,'visible'|'focusParts'|'fadedParts'|'lungTint'|'selected'|'noJointExtras'>|null>(null);
 const headParts=useMemo(()=>{if(!atlas)return[];const ids=new Set(topRegionParts(atlas.parts,'head')??[]);return atlas.parts.filter(p=>ids.has(p.id));},[atlas]);
 const teachGroups=useMemo(()=>teach?resolveGroups(modeById(teach.mode),headParts,anatomicalSide,landmarkHostName):[],[teach?.mode,headParts]);
 const teachCtx=useMemo(()=>teach?teachingContext(modeById(teach.mode),teachGroups,headParts):null,[teach?.mode,teachGroups,headParts]);
 useEffect(()=>{if(!teach||!teachCtx)return;const scene=teachingScene(teach,teachGroups,teachCtx);setState(s=>({...s,...scene,isolate:false,depthFilter:'all'}));},[teach,teachGroups,teachCtx]);
 const leaveTeaching=()=>{const snap=teachSnap.current;teachSnap.current=null;setTeach(null);if(snap)setState(s=>({...s,...snap}));};
 const pickTeaching=(id:TeachingModeId|null)=>{if(!id)return leaveTeaching();if(!teach){const s=flow.without(stateRef.current);teachSnap.current={visible:s.visible,focusParts:s.focusParts,fadedParts:s.fadedParts,lungTint:s.lungTint,selected:s.selected,noJointExtras:s.noJointExtras};setChosen(null);setDetails(false);}setTeach(t=>({mode:id,off:[],left:t?.left??true,right:t?.right??true}));};
 useEffect(()=>{if(teach&&topRegion!=='head'){teachSnap.current=null;setTeach(null);setState(s=>({...s,noJointExtras:undefined}));}},[topRegion,teach]);
 useEffect(()=>{const key=(e:KeyboardEvent)=>{const t=e.target;if(t instanceof HTMLInputElement||t instanceof HTMLTextAreaElement||t instanceof HTMLSelectElement||(t instanceof HTMLElement&&t.isContentEditable))return;const id=toolForKey(e);if(!id||id==='clear')return;if(escRef.current.panel)return;e.preventDefault();runToolRef.current(id);};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[]);
 const restoreHidden=()=>setState(s=>({...s,hiddenParts:[],hiddenNerves:[]}));
 const hideNerve=()=>{if(!externalNerve)return;const name=externalNerve;setState(s=>({...s,hiddenNerves:[...new Set([...(s.hiddenNerves??[]),name])],isolate:false}));setExternalNerve(null);setDetails(false);};
 const restorePart=(id:string)=>setState(s=>({...s,hiddenParts:(s.hiddenParts??[]).filter(x=>x!==id)}));

 const toggle=(id:SystemId)=>{setDetails(false);setState(s=>({...s,selected:[],isolate:false,visible:s.visible.includes(id)?s.visible.filter(x=>x!==id):[...s.visible,id]}));};
 const reset=()=>{stopMotionAnimation();flow.stop();setMicroAtlas(null);setLungView(null);setLungMedial(false);setLungImpress(false);setRegionPrev(null);setRegionSub(undefined);setFadeOther(false);setSpaceId(null);setSpaceItem(null);setLayerPicked(null);setError('');setNotice('');setAbout(false);setMobileMotionOpen(false);setState(s=>({...initial,visible:DEFAULT_VISIBLE,reset:s.reset+1}));setTopRegion('whole');setStudySide('both');setRightTool(null);setChosen(null);setExternalNerve(null);setDetails(false);setPanel(null);setRegion('whole-body');setDissectionStage(0);setMotionPose(NEUTRAL_POSE);motionPoseRef.current=NEUTRAL_POSE;motionTargetRef.current=NEUTRAL_POSE;setMotionEdit(false);setMotionEnabled(false);};
 const openPanel=(next:'layers'|'search')=>{setDetails(false);if(next==='search')searchKick.current?.();setPanel(p=>p===next?null:next);};
 const currentRegion=regionById(region);
 const canCut=!!atlas&&region!=='whole-body'&&!!currentRegion&&dissectionStage<currentRegion.stages.length-1;
 const profileBase=externalNerve?structureProfile(extras.find(x=>(x.raw??x.n)===externalNerve)?.n??externalNerve,externalSystem):chosen&&selected?structureProfile(chosen.name,selected.system,selected):null;
 // The brain information cards (our own texts) also fill the main atlas card of a structure with the same name; loaded once, the first time a card is open.
 const [brainCards,setBrainCards]=useState<Map<string,BrainCardLite>|null>(null);
 useEffect(()=>{if(!profileBase||brainCards)return;const abort=new AbortController();void fetch(`${import.meta.env.BASE_URL}models/brain/neuro-cards.json`,{signal:abort.signal}).then(r=>r.ok?(r.json() as Promise<{cards:BrainCardLite[]}>):Promise.reject(new Error('cards'))).then(d=>{if(!abort.signal.aborted)setBrainCards(brainCardIndex(d.cards));}).catch(()=>{});return()=>abort.abort();},[!!profileBase,brainCards]);
 const profile=useMemo(()=>profileBase&&brainCards?withBrainCard(profileBase,brainCards):profileBase,[profileBase,brainCards]);
 // A lung structure takes the colour and the letter of its category on the data card (top bar, category tag); names in its fields open that structure.
 // Scope (範圍): 摘要 when the structure is named in the summary the atlas must cover, otherwise 延伸.
 const scope=profile?scopeOf(externalNerve??chosen?.name??profile.english,externalNerve?[]:chosen?.elements??[]):null;
 const lungCat=profile?.lungCategory?LUNG_CATEGORY[profile.lungCategory as LungCategoryKey]:undefined;
 // A field that only names one structure ("Impressed by: Left subclavian artery") shows just the button, not the same words twice.
 const lungLinkOnly=(f:{valueEn:string;links?:string[]})=>{if(!atlas||f.links?.length!==1)return false;const t=lungLinkTarget(atlas,f.links[0],lungSide==='both'?undefined:lungSide);return !!t&&structureProfile(t.name,t.system as SystemId,t).english.toLowerCase()===f.valueEn.toLowerCase();};
 const openLungLink=(name:string)=>{if(!atlas)return;const t=lungLinkTarget(atlas,name,lungSide==='both'?(chosen&&/\bleft\b/i.test(chosen.name)?'left':chosen&&/\bright\b/i.test(chosen.name)?'right':undefined):lungSide);if(!t)return;if(lungView&&!state.focusParts?.includes(t.id)){setLungImpress(true);setState(v=>({...v,...lungParts(lungSide,lungInner,lungLabels,lungMedial,true,v.visible.includes('skeletal'))}));}choosePart(t.id);};
 // Only a real Foundational Model of Anatomy id of a BodyParts3D structure is shown as a reference (and links to the BodyParts3D database); structures this project built itself (PK-, HRAF-, SERO- …) have no such id and show nothing.
 // 資訊卡的「播放走向」：只有右側結構（或沒有左右之分的神經叢）且在對照表（lib/pathways/card-map.ts）裡的才顯示
 const flowTarget=flowTargetFor(externalNerve??chosen?.name);
 const atlasReference=!externalNerve&&chosen&&/^FMA[0-9]+$/.test(chosen.id)&&chosen.elements.length>0&&chosen.elements.every(id=>/^(?:FJ[0-9]|BP3S-FMA)/.test(id))?chosen.id:null;
 const filterSide=(ids:string[],side:'both'|Side)=>{if(side==='both')return ids;return ids.filter(id=>{const p=parts.get(id);if(!p)return false;const sd=anatomicalSide(p);return sd===side||sd==='midline'||(p.system==='integumentary'&&p.name==='Skin');});};
 const motionFocusIds=(side:'both'|Side)=>{
  if(!atlas)return[];
  const order:RegionId[]=['shoulder','arm','forearm','hand'];
  const start=region==='whole-body'?0:Math.max(0,order.indexOf(region));
  const ids=new Set<string>();
  for(const rid of order.slice(start)){for(const id of filterSide(resolveDissection(atlas,rid,0).partIds,side))ids.add(id);}
  return [...ids];
 };
 const dissect=(nextStage:number)=>{stopMotionAnimation();if(!atlas||region==='whole-body')return;setMotionEdit(false);const resolved=resolveDissection(atlas,region,nextStage),ids=filterSide(resolved.partIds,studySide);setDissectionStage(resolved.stage);setChosen(null);setDetails(false);setPanel(null);setState(s=>({...s,focusParts:ids,selected:[],isolate:false,explode:0,rotate:false,bodyMotion:undefined,partTransforms:undefined}));};
 const focusSide=(side:'both'|Side)=>{stopMotionAnimation();if(!atlas)return;if(side==='both'&&topRegion==='upper'&&region==='whole-body'){selectTop('upper');return;}setMotionEdit(false);setStudySide(side);if(side!=='both')setMotionSide(side);if(region==='whole-body'){if(side==='both'){setState(s=>({...s,focusParts:undefined,cameraFocusParts:undefined,selected:[],bodyMotion:undefined,partTransforms:undefined}));return;}const ids=motionFocusIds(side);setState(s=>({...s,focusParts:ids,cameraFocusParts:ids,cameraFocusNonce:(s.cameraFocusNonce??0)+1,selected:[],isolate:false,explode:0}));return;}const resolved=resolveDissection(atlas,region,dissectionStage),ids=filterSide(resolved.partIds,side);setState(s=>({...s,focusParts:ids,cameraFocusParts:ids,cameraFocusNonce:(s.cameraFocusNonce??0)+1,selected:[],isolate:false,explode:0}));};
 const changeRegion=(next:RegionId)=>{stopMotionAnimation();motionTargetRef.current=NEUTRAL_POSE;motionPoseRef.current=NEUTRAL_POSE;setRegion(next);setDissectionStage(0);setChosen(null);setDetails(false);setMotionEdit(false);setState(s=>({...s,bodyMotion:undefined,partTransforms:undefined}));setMotionPose(NEUTRAL_POSE);if(!atlas||next==='whole-body'){setStudySide('both');setState(s=>({...s,focusParts:undefined,cameraFocusParts:undefined,selected:[],isolate:false,explode:0,rotate:false,visible:DEFAULT_VISIBLE,bodyMotion:undefined,partTransforms:undefined}));return;}const resolved=resolveDissection(atlas,next,0),ids=filterSide(resolved.partIds,studySide);setState(s=>({...s,focusParts:ids,cameraFocusParts:ids,cameraFocusNonce:(s.cameraFocusNonce??0)+1,cameraFocusScale:1,selected:[],isolate:false,explode:0,rotate:false,visible:REGIONAL_VISIBLE,bodyMotion:undefined,partTransforms:undefined}));};
 const buildShownMotion=(pose:MotionPose,shownSide:'both'|Side)=>{const sides:Side[]=shownSide==='both'?['left','right']:[shownSide];const builds=sides.map(side=>buildUpperLimbMotion(atlas!,side,pose));return{transforms:Object.assign({},...builds.map(b=>b.transforms)),warnings:builds.flatMap(b=>b.warnings)};};
 const commitMotionPose=(pose:MotionPose,side:'both'|Side)=>{if(!atlas||!motionEnabled)return;motionPoseRef.current=pose;setMotionEdit(true);const built=buildShownMotion(pose,side);if(built.warnings.length)setNotice(built.warnings.join(' '));else setNotice('');setState(s=>({...s,bodyMotion:undefined,partTransforms:built.transforms,rotate:false}));};
 // Direct manipulation follows the latest input once per animation frame.
 // A smoothing loop previously rewrote the slider with older angles, kept
 // moving after release, and captured the wrong side during a side switch.
 // Direct manipulation: each input only records the latest requested pose. Once per animation frame the pose is resolved against the joint limits and
 // the collision envelope, and the page state is updated in a single batch (pose readout, notice and bone transforms together).
 const requestedPose=useRef<{pose:MotionPose;side:'both'|Side}|null>(null);
 const applyMotionPose=(pose:MotionPose,side:'both'|Side=studySide)=>{if(!atlas||!motionEnabled)return;requestedPose.current={pose,side};motionTargetRef.current=constrainPose(pose);motionInputSide.current=side;if(smoothMotionFrame.current!==null)return;smoothMotionFrame.current=requestAnimationFrame(()=>{smoothMotionFrame.current=null;const request=requestedPose.current;requestedPose.current=null;if(!request||!atlas)return;let target=constrainPose(request.pose),block='';for(const arm of request.side==='both'?(['left','right'] as Side[]):[request.side]){const r=resolveArmCollision(atlas,arm,target);target=r.pose;if(r.limited&&r.contact)block=`${r.contact.segment==='hand'?'手':r.contact.segment==='forearm'?'前臂':'上臂'}已碰到${r.contact.body==='head'?'頭部':r.contact.body==='neck'?'頸部':'軀幹'}，角度已依人體活動度限制，避免穿過身體。`;}motionTargetRef.current=target;setMotionBlock(block);setMotionPose(target);commitMotionPose(target,request.side);});};
 const activateMotionSide=(side:Side)=>{if(!atlas||!motionEnabled)return;stopMotionAnimation();setTopRegion('upper');setMotionSide(side);setStudySide(side);motionTargetRef.current=NEUTRAL_POSE;motionPoseRef.current=NEUTRAL_POSE;setMotionPose(NEUTRAL_POSE);setMotionEdit(true);const ids=filterSide(motionRegionIds('upper'),side),built=buildUpperLimbMotion(atlas,side,NEUTRAL_POSE);if(built.warnings.length)setNotice(built.warnings.join(' '));else setNotice('');setState(s=>({...s,focusParts:ids,cameraFocusParts:ids,cameraFocusNonce:(s.cameraFocusNonce??0)+1,bodyMotion:undefined,partTransforms:built.transforms,selected:[],isolate:false,explode:0,rotate:false}));};
 const setJoint=(key:keyof MotionPose,value:number)=>{applyMotionPose({...motionTargetRef.current,[key]:value});};
 /** Eases the digits from the current pose to a gesture over half a second (the other joints stay as they are). */
 const gestureFrame=useRef<number|null>(null);
 const [gestureMs,setGestureMs]=useState(500);
 const playGesture=(to:Partial<MotionPose>)=>{
  if(gestureFrame.current!==null)cancelAnimationFrame(gestureFrame.current);
  const from=motionTargetRef.current,t0=performance.now();
  const step=(now:number)=>{const u=Math.min(1,(now-t0)/gestureMs),e=u*u*(3-2*u),digits=Object.fromEntries(DIGIT_KEYS.map(k=>[k,from[k]+((to[k]??0)-from[k])*e]));applyMotionPose({...motionTargetRef.current,...digits});gestureFrame.current=u<1?requestAnimationFrame(step):null;};
  gestureFrame.current=requestAnimationFrame(step);
 };
 const nudgeJoint=(side:Side,key:'shoulderAbduction'|'shoulderFlexion'|'elbowFlexion',delta:number)=>{if(!atlas||!motionEnabled)return;setMotionSide(side);setStudySide(side);const limits=MOTION_LIMITS[key],base=motionTargetRef.current,value=Math.max(limits[0],Math.min(limits[1],base[key]+delta)),pose={...base,[key]:value};applyMotionPose(pose,side);};
 const neutralMotion=()=>{stopMotionAnimation();applyMotionPose(NEUTRAL_POSE);};
 const chooseMotionAction=(action:UpperMotionAction)=>setMotionAction(action);
 const upperActionKey=UPPER_MOTION_KEY[motionAction],upperActionLimit=MOTION_LIMITS[upperActionKey];
 const pullMotion=(value:number)=>applyMotionPose({...motionTargetRef.current,[upperActionKey]:value});
 useEffect(()=>()=>{if(smoothMotionFrame.current!==null)cancelAnimationFrame(smoothMotionFrame.current);},[]);
 const bodyRigs=useMemo(()=>atlas?{head:makeBodyRig(atlas,'head'),spine:makeBodyRig(atlas,'spine'),leftLeg:makeBodyRig(atlas,'leftLeg'),rightLeg:makeBodyRig(atlas,'rightLeg')}:null,[atlas]);
 const topFocusIds=(next:TopRegion)=>atlas?topRegionParts(atlas.parts,next as 'whole'|'upper'|'lower'|'head'|'organs',ORGAN_SYSTEM_IDS):undefined;
 const selectTop=(next:TopRegion)=>{
  setMicroAtlas(null);if(!atlas||!bodyRigs)return;
  if(smoothMotionFrame.current!==null){cancelAnimationFrame(smoothMotionFrame.current);smoothMotionFrame.current=null;}requestedPose.current=null;
  setTopRegion(next);setRegionSub(undefined);setLungView(null);setStudySide('both');setRegion('whole-body');setDissectionStage(0);setMotionEdit(false);setMotionEnabled(false);
  setMotionPose(NEUTRAL_POSE);motionPoseRef.current=NEUTRAL_POSE;motionTargetRef.current=NEUTRAL_POSE;
  setDetails(false);setChosen(null);setExternalNerve(null);
  const ids=topFocusIds(next);
  setState(s=>({...s,focusParts:ids,cameraFocusParts:ids,cameraFocusNonce:(s.cameraFocusNonce??0)+1,cameraFocusScale:1,cameraFocusDir:undefined,nerveFilter:undefined,fadedParts:undefined,lungOpacity:undefined,bodyMotion:undefined,partTransforms:undefined,selected:[],hiddenParts:[],depthFilter:'all',muscleLayer:'all',faceMuscleLayer:'all',isolate:false,explode:0,rotate:false,reset:s.reset+1}));
 };

 // ---- top region bar -------------------------------------------------------------------------------------------------------------
 // Region membership comes from app/mj-region-bar.ts. Choosing a region shows only its structures, turns the camera to it and zooms in; body cavities open on an
 // internal view (skin and wall muscles are not members, the ribs and sternum are drawn see-through, the organs solid). The left-hand system switches still work, but
 // only on this region's structures. ← restores what was shown before the first region was chosen.
 const regionIndex=useMemo(()=>atlas?buildRegionIndex(atlas.parts):null,[atlas]);
 const regionSets=useMemo(()=>atlas&&regionIndex&&GENERIC_REGIONS.includes(topRegion)&&studySide!=='both'?regionMembers(regionIndex,atlas.parts,topRegion as RegionKey,regionSub,studySide):null,[atlas,regionIndex,topRegion,regionSub,studySide]);
 // Blood-flow animation: off by default; the choice stands in the panel of a region that has checked data (public/models/blood-flow/index.json), never in the whole-body view.
 const flowOrgans=useMemo(()=>{if(!atlas||!regionIndex||topRegion==='whole'||topRegion==='organs')return [];const key=topRegion as RegionKey,subs=regionDef(key).subs?.filter(x=>x.id!=='wall')??[undefined],ids=new Set(subs.flatMap(x=>regionMembers(regionIndex,atlas.parts,key,x?.id,'both').focus));return atlas.parts.filter(p=>ids.has(p.id)&&isFlowOrgan(p)).map(p=>p.id);},[atlas,regionIndex,topRegion]);
 // the nerves of the whole region, whatever depth of it is on screen (as the vessels)
 const flowNerves=useMemo(()=>{if(!atlas||!regionIndex||topRegion==='whole'||topRegion==='organs')return undefined;const key=topRegion as RegionKey,subs=[undefined,...(regionDef(key).subs?.map(x=>x.id)??[])],ids=new Set(subs.flatMap(x=>regionMembers(regionIndex,atlas.parts,key,x,'both').focus)),filters=subs.map(x=>regionNerveFilter(key,x));return {ids:atlas.parts.filter(p=>p.system==='nervous'&&ids.has(p.id)).map(p=>p.id),filter:(name:string)=>filters.some(f=>!f||f(name))};},[atlas,regionIndex,topRegion]);
 const flow=useBloodFlow(atlas?.parts,state,setState,{region:teach||microAtlas||lungView?undefined:topRegion,organs:flowOrgans,nerves:flowNerves,settled:progress>=100&&!loadStatus?.busy});
 // undo and redo keep the see-through parts of the moment: a step from before the flow must not undo the flow, nor one from the flow bring its bones back
 useEffect(()=>{if(toolHist.current!==EMPTY_HISTORY){toolHist.current=EMPTY_HISTORY;setToolTick(n=>n+1);}},[!!flow.ui]);
 const [phone,setPhone]=useState(()=>typeof window!=='undefined'&&!!window.matchMedia?.('(max-width:767px)').matches);
 useEffect(()=>{const q=window.matchMedia?.('(max-width:767px)');if(!q)return;const f=()=>setPhone(q.matches);q.addEventListener('change',f);return()=>q.removeEventListener('change',f);},[]);
 const flowMoving=state.explode>0||!!state.bodyMotion||!!Object.keys(state.partTransforms??{}).length;
 const applyRegion=(key:RegionKey,sub:string|undefined,side:'both'|Side,changed=true)=>{
  if(!atlas||!regionIndex)return;
  stopMotionAnimation();requestedPose.current=null;
  const wasLung=!!lungView,snap=regionPrev??{prev:flow.without(state),topRegion,studySide,rightTool,motionEnabled};
  if(topRegion==='whole'&&!regionPrev)setRegionPrev(snap);
  setMicroAtlas(null);setMotionEdit(false);setMotionEnabled(false);setDetails(false);setPanel(null);setChosen(null);setExternalNerve(null);setSpaceId(null);setSpaceItem(null);
  setRegion('whole-body');setDissectionStage(0);setMotionPose(NEUTRAL_POSE);motionPoseRef.current=NEUTRAL_POSE;motionTargetRef.current=NEUTRAL_POSE;
  setTopRegion(key as TopRegion);setRegionSub(sub);setStudySide(side);if(side!=='both')setMotionSide(side);
  if(key==='chest'&&sub==='lung'){
   // 肺與胸膜 is the lung view of the 肺 button: same ids, same panel, same camera
   if(!lungView)setLungView(snap);
   setRightTool(null);setLungSide(side);
   setLungMedial(false);if(!wasLung){const inner={bronchi:false,vessels:false,touched:false};setLungInner(inner);setLungLabels(false);setLungImpress(false);aimLungView(side,true,inner,false,{impress:false});}else{const labels=lungLabels&&side!=='both';if(side==='both')setLungLabels(false);aimLungView(side,false,lungInner,labels);}
   return;
  }
  setLungView(null);
  const set=regionMembers(regionIndex,atlas.parts,key,sub,side);
  const allSerous=SEROUS_LAYERS.map(l=>l.key) as string[];
  setState(s=>({...s,
   focusParts:set.focus,cameraFocusParts:set.camera,cameraFocusDir:regionDirection(key,sub),cameraFocusScale:regionZoom(key,sub),cameraFocusNonce:(s.cameraFocusNonce??0)+1,
   fadedParts:set.faded.length?set.faded:undefined,nerveFilter:key==='head'?undefined:regionNerveFilter(key,sub),lungOpacity:undefined,
   visible:changed?regionVisible(key,sub):s.visible,hiddenSerous:changed?allSerous:s.hiddenSerous,
   hiddenParts:breastIds,selected:[],isolate:false,explode:0,rotate:false,bodyMotion:undefined,partTransforms:undefined,
   depthFilter:'all',muscleLayer:'all',muscleRegion:undefined,faceMuscleLayer:'all',reset:s.reset}));
 };
 const backToWhole=()=>{
  if(lungView){exitLungView();return;}
  const prev=regionPrev;
  if(prev){
   setRegionPrev(null);setRegionSub(undefined);setTopRegion(prev.topRegion);setStudySide(prev.studySide);setRightTool(prev.rightTool);setMotionEnabled(prev.motionEnabled);setFadeOther(false);setChosen(null);setDetails(false);
   setState(s=>({...prev.prev,reset:prev.prev.cameraFocusParts?s.reset:s.reset+1,cameraFocusNonce:prev.prev.cameraFocusParts?(s.cameraFocusNonce??0)+1:prev.prev.cameraFocusNonce}));
   return;
  }
  selectTop('whole');
 };
 /** a region button of the bar */
 const chooseRegion=(key:RegionKey)=>{
  if(key==='whole'){backToWhole();return;}
  if(key==='upper'||key==='lower'||key==='head'){selectTop(key as TopRegion);return;}
  applyRegion(key,regionDef(key).subs?.[0]?.id,'both');
 };
 // The body-surface layer (skin) is skinned over the same limb segment chain, so it stays available while a limb moves.
 const skinIds=()=>atlas?.parts.filter(p=>p.system==='integumentary'&&p.name==='Skin').map(p=>p.id)??[];
 const motionRegionIds=(target:'head'|'upper'|'lower'|'spine'|'leftLeg'|'rightLeg')=>{
  if(!atlas)return[] as string[];
  if(target==='spine')return atlas.parts.map(p=>p.id);
  if(target==='head')return [...partsInRegion(atlas.parts,'head-neck'),...skinIds()];
  if(target==='upper')return [...partsInRegion(atlas.parts,'upper-limb'),...skinIds()];
  if(target==='lower')return [...partsInRegion(atlas.parts,'lower-limb'),...skinIds()];
  const wantedSide=target==='leftLeg'?'left':'right';
  return [...atlas.parts.filter(p=>anatomicalRegion(p)==='lower-limb'&&(anatomicalSide(p)===wantedSide||anatomicalSide(p)==='midline')).map(p=>p.id),...skinIds()];
 };
 const stopMotionAnimation=()=>{if(gestureFrame.current!==null){cancelAnimationFrame(gestureFrame.current);gestureFrame.current=null;}if(smoothMotionFrame.current!==null)cancelAnimationFrame(smoothMotionFrame.current);smoothMotionFrame.current=null;};
 const enterUpperMotion=()=>{if(!atlas)return;stopMotionAnimation();setMotionPose(NEUTRAL_POSE);motionPoseRef.current=NEUTRAL_POSE;motionTargetRef.current=NEUTRAL_POSE;setMicroAtlas(null);setStudySide('both');setTopRegion('upper');setRegion('whole-body');setMotionEdit(true);const ids=motionRegionIds('upper');setState(s=>({...s,bodyMotion:undefined,partTransforms:undefined,focusParts:ids,cameraFocusParts:ids,cameraFocusNonce:(s.cameraFocusNonce??0)+1,cameraFocusScale:.82,selected:[],isolate:false,explode:0,rotate:false}));};
 const enterLowerMotion=()=>changeBody('rightLeg',{...BODY_NEUTRAL},true);
 /** Side chooser beside the region menu (upper limb and lower limb): shows one limb with the trunk structures that belong to it, camera on it; the other side is hidden or, with 淡化, drawn faded. */
 const sideSplit=(target:'upper'|'lower',side:Side)=>{const other:Side=side==='left'?'right':'left',all=motionRegionIds(target),keep=filterSide(all,side),away=all.filter(id=>{const p=parts.get(id);return !!p&&p.system!=='integumentary'&&anatomicalSide(p)===other;});return{keep,away};};
 const applySide=(side:'both'|Side)=>{
  if(atlas&&GENERIC_REGIONS.includes(topRegion)){applyRegion(topRegion as RegionKey,regionSub,side,false);return;}
  if(!atlas||(topRegion!=='upper'&&topRegion!=='lower'))return;
  stopMotionAnimation();
  if(side==='both'){if(topRegion==='upper'&&motionEnabled)enterUpperMotion();else selectTop(topRegion);return;}
  if(topRegion==='upper'&&motionEnabled){activateMotionSide(side);return;}
  if(topRegion==='lower'&&(motionEnabled||state.bodyMotion)){changeBody(side==='left'?'leftLeg':'rightLeg',{...BODY_NEUTRAL},true);return;}
  setMicroAtlas(null);setMotionEdit(false);setStudySide(side);setMotionSide(side);setChosen(null);setDetails(false);setExternalNerve(null);
  const {keep}=sideSplit(topRegion,side);
  setState(s=>({...s,focusParts:keep,cameraFocusParts:keep,cameraFocusNonce:(s.cameraFocusNonce??0)+1,cameraFocusScale:1,selected:[],isolate:false,explode:0,rotate:false,bodyMotion:undefined,partTransforms:undefined}));
 };
 // a region seen from the side of the limb (look x ≠ 0) shows one side only when both are chosen: the other limb would stand in front of it
 const sidesFor=(def?:SpaceDef):Side[]=>studySide==='both'?(def?.solid&&Math.abs(def.look[0])>.5?['left']:['left','right']):[studySide];
 const spaceSides:Side[]=sidesFor(SPACES.find(x=>x.id===spaceId));
 const spaceHits=useMemo<SpaceHit[]>(()=>{const def=SPACES.find(x=>x.id===spaceId);return atlas&&def?spaceSides.map(sd=>resolveSpace(atlas.parts,def,sd)):[];},[atlas,spaceId,studySide]);// eslint-disable-line react-hooks/exhaustive-deps
 const spaceItems=useMemo(()=>{const def=SPACES.find(x=>x.id===spaceId);if(!def)return null;const merge=(key:'boundaries'|'contents')=>def[key].map((item,i)=>({item,ids:spaceHits.flatMap(h=>h[key][i].ids),nerves:spaceHits.flatMap(h=>h[key][i].nerves)}));const roles=Object.fromEntries((Object.keys(spaceRoleItems(def)) as SpaceRole[]).map(role=>[role,spaceRoleItems(def)[role].map((item,i)=>({item,ids:spaceHits.flatMap(h=>h.roles[role][i]?.ids??[]),nerves:spaceHits.flatMap(h=>h.roles[role][i]?.nerves??[])}))])) as Record<SpaceRole,{item:SpaceItem;ids:string[];nerves:string[]}[]>;return{def,boundaries:merge('boundaries'),contents:merge('contents'),roles};},[spaceId,spaceHits]);
 // the sphere (centre from the real meshes, radius from the space's definition) of each side shown
 const rangesOf=(def:SpaceDef,sides:Side[])=>sides.map(sd=>{const e=(SPACE_RANGES as unknown as Record<string,{r:number;left?:{c:[number,number,number]};right?:{c:[number,number,number]}}>)[def.id]?.[sd];return e?{c:e.c,r:def.r}:null;}).filter((x):x is {c:[number,number,number];r:number}=>!!x);
 const contentRangesOf=(def:SpaceDef,sides:Side[])=>rangesOf(def,sides).map(r=>({...r,r:r.r*1.7}));
 /** outline of a space on each side shown: its edges as vertex references, coloured like the labels of the boundaries that form them */
 const outlinesOf=(def:SpaceDef,sides:Side[])=>{const shape=SPACE_SHAPES[def.id],data=(SPACE_SHAPE_DATA as unknown as Record<string,Partial<Record<Side,{chains:{edge:number;refs:OutlineRef[]}[];apex?:OutlineRef}>>>)[def.id];if(!shape||!data)return undefined;const out=sides.map(sd=>{const d=data[sd];return d?{fill:shape.fill,chains:d.chains.map(c=>({color:SHAPE_COLORS[shape.edges[c.edge]!.color],refs:c.refs})),apex:d.apex}:null;}).filter((x):x is NonNullable<typeof x>=>!!x);return out.length?out:undefined;};
 const edgeColorOf=(def:SpaceDef,en:string)=>{const shape=SPACE_SHAPES[def.id],edge=shape?.edges.find(e=>e.items.includes(en));return edge?SHAPE_COLORS[edge.color]:undefined;};
 // an opened space (the nasal cavity) is seen like a mid-sagittal section: from the other half, through the faded septum, onto the medial face of the lateral wall,
 // where the superior, middle and inferior conchae, the meatuses and the sphenoethmoidal recess are (the conchae of the ethmoid are marks on that medial face: seen from outside they are hidden)
 const lookOf=(def:SpaceDef,sd:Side):[number,number,number]=>[def.look[0]*(sd==='left'?1:-1)*(def.openSide?-1:1),def.look[1],def.look[2]];
 const spaceView=useMemo(()=>{
  if(!atlas||!spaceItems)return null;
  if(spaceItems.def.solid){
   // Redesigned special region: every structure of the five roles is drawn solid in the colour of its system; the unrelated ones are hidden (bone stays as the reference, 顯示周圍結構 fades the rest in),
   // the roof is lifted off (a dashed outline) until 蓋上頂部 is pressed. Nothing here touches the camera.
   const def=spaceItems.def,sysOf=(x:{ids:string[];nerves:string[]}):SystemId=>x.ids[0]?parts.get(x.ids[0])!.system:x.nerves[0]&&/vein|venous/i.test(x.nerves[0])?'venous':'nervous';
   const colorOf=(sys:SystemId)=>SYSTEMS.find(y=>y.id===sys)?.color??'#888';
   const rows=SPACE_ROLES.flatMap(r=>spaceItems.roles[r.key].map(x=>({role:r.key,...x,system:sysOf(x)})));
   const roofIds=[...new Set(rows.filter(r=>r.role==='roof').flatMap(r=>r.ids))],shown0=[...new Set(rows.filter(r=>r.role!=='roof'||spaceRoofOn).flatMap(r=>r.ids))];
   const anchor=parts.get(rows.flatMap(r=>r.ids)[0]??''),bodyRegion=anchor?anatomicalRegion(anchor):undefined;
   const scope=bodyRegion?atlas.parts.filter(p=>anatomicalRegion(p)===bodyRegion&&(spaceSides.includes(anatomicalSide(p) as Side)||anatomicalSide(p)==='midline')&&REGIONAL_VISIBLE.includes(p.system)).map(p=>p.id):[];
   // mid-sagittal style opening (nasal cavity), seen from the other half (lookOf): the skin and face muscles of the shown side are hidden; the septum is faded, or, when the septum itself is the question, kept and the lateral wall faded
   const open=def.openSide,nearSide=spaceSides[0],septumPicked=!!open&&!!spaceItem&&open.septum.includes(spaceItem);
   const nearHide=open?scope.filter(id=>{const p=parts.get(id);if(!p)return false;const nm=p.name.toLowerCase(),onNear=anatomicalSide(p)===nearSide;return onNear&&open.hideSystems.includes(p.system);}):[];
   // the mucosa lines both faces (septum and lateral wall), so from the midline it would lie as a double layer over the conchae: it is left out until it is the item picked, then drawn faded
   const mucosaPicked=!!open&&spaceItem==='Nasal mucosa',mucosa=open?shown0.filter(id=>(parts.get(id)?.name??'').toLowerCase()==='nasal mucosa'):[];
   const openFade=open?[...new Set(shown0.filter(id=>{const nm=(parts.get(id)?.name??'').toLowerCase();return (mucosaPicked&&nm==='nasal mucosa')||(septumPicked?open.wall.test(nm):open.septumRe.test(nm));}))]:[];
   const hidden=new Set([...nearHide.filter(id=>!(septumPicked&&openFade.includes(id))),...(mucosaPicked?[]:mucosa)]),shown=shown0.filter(id=>!hidden.has(id));
   const bones=def.openView?[]:scope.filter(id=>parts.get(id)?.system==='skeletal'&&!hidden.has(id)),lifted=spaceRoofOn?[]:roofIds;
   const around=spaceSurround?scope.filter(id=>!lifted.includes(id)&&!hidden.has(id)&&!(open&&['nervous','arterial','venous'].includes(parts.get(id)?.system??''))):[];
   const focus=[...new Set([...shown,...bones,...around])],faded=[...new Set([...(spaceSurround?around.filter(id=>!shown.includes(id)&&!bones.includes(id)):[]),...openFade,...(open?bones.filter(id=>!shown.includes(id)):[])])];
   const range=rangesOf(def,spaceSides),nerves=[...new Set(rows.filter(r=>r.role!=='roof'||spaceRoofOn).flatMap(r=>r.nerves))];
   const labels=rows.filter(r=>r.ids.length||r.nerves.length).map(r=>({key:`${r.role}:${r.item.en}`,text:`${r.item.en} ${r.item.zh} — ${spaceRoleText(r.item,r.role)}`,ids:r.ids,nerves:r.nerves,content:false,color:colorOf(open?.markSystem&&r.ids.some(id=>{const k=(parts.get(id) as {kind?:string}|undefined)?.kind;return k==='landmark'||k==='region';})?open.markSystem as SystemId:r.system)}));
   const roofs=lifted.length&&range[0]?[{ids:lifted,color:colorOf(rows.find(r=>r.role==='roof'&&r.ids.length)?.system??'muscular'),c:range[0].c,r:def.r,dir:lookOf(def,spaceSides[0])}]:undefined;
   // a surface mark listed as a part of the region (the superior and middle nasal conchae on the ethmoid) is a decal, drawn only while picked, hovered or tinted:
   // it gets the colour of its system (or the region's markSystem: the superior and middle conchae take the colour of the inferior concha, so the three read as one set and show on the bone) so it shows solid, also on a faded host bone
   const marks=shown.filter(id=>{const k=(parts.get(id) as {kind?:string}|undefined)?.kind;return k==='landmark'||k==='region';});
   const markSys=(id:string)=>(open?.markSystem as SystemId|undefined)??parts.get(id)!.system;
   const markTint=[...new Set(marks.map(markSys))].map(sys=>({ids:marks.filter(id=>markSys(id)===sys),color:colorOf(sys),strong:true}));
   return{ids:shown,nerves,focus,faded,markTint,systems:[...new Set(shown.map(id=>parts.get(id)?.system).filter(Boolean))] as SystemId[],range,rangeIds:[] as string[],contentIds:[] as string[],labels,outlines:undefined,solid:true,roofs};
  }
  const all=[...spaceItems.boundaries,...spaceItems.contents],picked=all.find(x=>x.item.en===spaceItem&&x.item.zh);
  const full=[...new Set(spaceHits.flatMap(h=>h.highlight))],fullNerves=[...new Set(spaceHits.flatMap(h=>h.nerves))];
  const ids=picked?picked.ids:full,nerves=picked?picked.nerves:fullNerves;
  const regionSeed=[...spaceItems.boundaries,...spaceItems.contents].flatMap(x=>x.ids)[0];
  const anchor=regionSeed?parts.get(regionSeed):undefined;
  const bodyRegion=anchor?anatomicalRegion(anchor):undefined;
  const scope=bodyRegion?atlas.parts.filter(p=>anatomicalRegion(p)===bodyRegion&&(studySide==='both'||anatomicalSide(p)===studySide||anatomicalSide(p)==='midline')&&REGIONAL_VISIBLE.includes(p.system)).map(p=>p.id):full;
  const focus=[...new Set([...scope,...full])];
  const contentIds=[...new Set(spaceItems.contents.flatMap(x=>x.ids))],range=contentRangesOf(spaceItems.def,spaceSides),outlines=outlinesOf(spaceItems.def,spaceSides);
  const label=(x:{item:{en:string;zh:string;role?:string};ids:string[];nerves:string[]},content:boolean)=>({key:x.item.en,text:`${x.item.en} ${x.item.zh}${x.item.role?` — ${x.item.role}`:''}`,ids:x.ids,nerves:x.nerves,content,color:content?undefined:edgeColorOf(spaceItems.def,x.item.en)});
  const labels=[...spaceItems.boundaries.map(x=>label(x,false)),...spaceItems.contents.map(x=>label(x,true))].filter(l=>l.ids.length||l.nerves.length);
  return{ids,nerves,focus,faded:focus.filter(id=>!full.includes(id)||(!!picked&&!ids.includes(id))),systems:[...new Set(full.map(id=>parts.get(id)?.system).filter(Boolean))] as SystemId[],range,rangeIds:contentIds,contentIds,labels,outlines,solid:false,roofs:undefined};
 },[atlas,spaceItems,spaceItem,spaceHits,studySide,parts,spaceRoofOn,spaceSurround]);
 const pickSpaceRef=useRef<(def:SpaceDef)=>void>(()=>{});
 const pickSpace=(def:SpaceDef)=>{
  if(spaceId===def.id){setSpaceId(null);setSpaceItem(null);setChosen(null);setDetails(false);setExternalNerve(null);setState(s=>({...s,selected:[],focusParts:topRegion==='whole'?undefined:s.focusParts,isolate:false}));return;}
  if(!atlas)return;
  const sides=sidesFor(def),hits=sides.map(sd=>resolveSpace(atlas.parts,def,sd)),full=[...new Set(hits.flatMap(h=>h.highlight))],range=rangesOf(def,sides),contentIds=[...new Set(hits.flatMap(h=>h.contents.flatMap(c=>c.ids)))];
  if(!full.length||!range.length)return;
  setSpaceId(def.id);setSpaceItem(null);setSpaceRoofOn(false);setSpaceSurround(!!def.surround);setLayerPicked(null);setChosen(null);setDetails(false);setExternalNerve(null);
  // the systems of the boundaries and contents are switched on too: the folds bounding the laryngeal ventricle are organs, which start hidden
  setState(s=>({...s,selected:def.solid?[]:contentIds,hiddenParts:(s.hiddenParts??[]).filter(x=>!full.includes(x)),visible:[...new Set([...s.visible,...REGIONAL_VISIBLE,...full.map(id=>parts.get(id)?.system).filter((x):x is SystemId=>!!x)])],muscleLayer:'all',cameraFocusParts:undefined,cameraFocusNerve:undefined,cameraFocusRange:{c:range[0].c,r:range[0].r,dir:lookOf(def,sides[0])},cameraFocusNonce:(s.cameraFocusNonce??0)+1,cameraFocusScale:def.solid?.62:.85,isolate:false,rotate:false}));
 };
 pickSpaceRef.current=pickSpace;
 const pickSpaceItem=(key:string,hit:{item:{en:string};ids:string[];nerves:string[]})=>{
  if(spaceItem===key){setSpaceItem(null);setChosen(null);setDetails(false);setExternalNerve(null);setState(s=>({...s,selected:spaceItems?.def.solid?[]:[...new Set(spaceHits.flatMap(h=>h.highlight))]}));return;}
  setSpaceItem(key);
  if(hit.ids.length){const p=parts.get(hit.ids[0])!;setExternalNerve(null);setChosen(hit.ids.length===1?{id:p.conceptId,name:p.name,elements:hit.ids}:null);setDetails(hit.ids.length===1);
   // a roof that is lifted off is not drawn: its card opens, but selecting it would draw the roof
   const liftedRoof=!!spaceItems?.def.solid&&!spaceRoofOn&&(spaceItems.roles.roof??[]).some(r=>r.item.en===key);setState(s=>selectOnly(s,liftedRoof?[]:hit.ids));}
  else if(hit.nerves[0]){chooseNerve(hit.nerves[0]);}
 };
 useEffect(()=>{setSpaceId(null);setSpaceItem(null);setSpaceRoofOn(false);setSpaceSurround(false);},[topRegion,region,studySide]);
 const spaceGroups:SpaceGroup[]|null=topRegion==='upper'?(region==='shoulder'?['shoulder']:region==='arm'||region==='forearm'?['arm']:region==='hand'?['hand']:['shoulder','arm','hand']):topRegion==='lower'?['lower']:topRegion==='head'?['head']:topRegion==='chest'||topRegion==='abdomen'?['trunk']:topRegion==='back'?['head']:topRegion==='pelvis'||topRegion==='gluteal'?['pelvis']:null;
 const layerChoices=useMemo(()=>{const ids=layerRegionsFor(topRegion==='whole'||topRegion==='organs'?'whole':topRegion,region);return ids?MUSCLE_LAYER_REGIONS.filter(r=>ids.includes(r.id)):MUSCLE_LAYER_REGIONS;},[topRegion,region]);
 useEffect(()=>{if(state.muscleRegion&&!layerChoices.some(r=>r.id===state.muscleRegion))setState(s=>({...s,muscleRegion:undefined,muscleLayer:'all',selected:[],isolate:false}));},[layerChoices]);// eslint-disable-line react-hooks/exhaustive-deps
 const sideButtons=<>{([['both','Both｜雙側'],['left','Left｜左側'],['right','Right｜右側']] as ['both'|Side,string][]).map(([id,label])=><Button variant="ghost" key={id} aria-pressed={studySide===id} onClick={()=>applySide(id)}>{label}</Button>)}</>;
 const inspectMotionStructure=(term:string)=>{if(!atlas)return;const t=term.toLowerCase(),side=state.bodyMotion?.region==='leftLeg'?'left':state.bodyMotion?.region==='rightLeg'?'right':!state.bodyMotion&&studySide!=='both'?studySide:null;let candidates=atlas.concepts.filter(x=>x.name.toLowerCase().includes(t));if(side){const sided=candidates.filter(x=>x.name.toLowerCase().includes(side));if(sided.length)candidates=sided;}candidates.sort((a,b)=>a.name.length-b.name.length);if(candidates[0])choose(candidates[0]);};
 const openMicroAtlas=(next:MicroAtlasId)=>{setMicroAtlas(next);setDetails(false);setPanel(null);setRightTool(null);setChosen(null);setExternalNerve(null);setMotionEdit(false);setMotionEnabled(false);};
 const changeBody=(bodyRegion:BodyRegion,pose:BodyPose,focus=false)=>{stopMotionAnimation();motionTargetRef.current=NEUTRAL_POSE;setMicroAtlas(null);if(!bodyRigs)return;const rig=bodyRigs[bodyRegion],built=buildBodyMotion(rig,pose);setMotionEdit(false);setRegion('whole-body');setStudySide(bodyRegion==='leftLeg'?'left':bodyRegion==='rightLeg'?'right':'both');setDetails(false);setChosen(null);setExternalNerve(null);setMotionPose(NEUTRAL_POSE);motionPoseRef.current=NEUTRAL_POSE;const ids=bodyRegion==='head'?motionRegionIds('head'):bodyRegion==='spine'?motionRegionIds('spine'):motionRegionIds(bodyRegion);const scale=bodyRegion==='head'?.76:bodyRegion==='spine'?1:.82;setState(s=>({...s,bodyMotion:{region:bodyRegion,pose:built.pose},partTransforms:built.transforms,focusParts:bodyRegion==='spine'?undefined:ids,cameraFocusParts:ids,cameraFocusNonce:focus||s.bodyMotion?.region!==bodyRegion?(s.cameraFocusNonce??0)+1:s.cameraFocusNonce,cameraFocusScale:scale,selected:[],isolate:false,explode:0,rotate:false}));};
 useEffect(()=>{if(atlas&&(initialRegion==='lower'||initialRegion==='upper'))selectTop(initialRegion);},[atlas,initialRegion]);
 // With 另一側淡化 the hidden side stays in the scene, faded: the scene draws the ids in fadedParts see-through. Nerves and schematic veins of the other side stay hidden.
 const fadedSide=useMemo(()=>{if(!atlas||!fadeOther||studySide==='both'||!state.focusParts)return null;if(regionSets)return regionSets.other;if(topRegion!=='upper'&&topRegion!=='lower')return null;const other=studySide==='left'?'right':'left';return motionRegionIds(topRegion).filter(id=>{const p=parts.get(id);return !!p&&p.system!=='integumentary'&&anatomicalSide(p)===other;});},[atlas,fadeOther,studySide,topRegion,regionSets,!!state.focusParts]);// eslint-disable-line react-hooks/exhaustive-deps
 const mergedFocus=useMemo(()=>fadedSide&&state.focusParts?[...state.focusParts,...fadedSide]:state.focusParts,[fadedSide,state.focusParts]);
 const baseSceneState=spaceView?{...state,focusParts:spaceView.focus,fadedParts:spaceView.faded,highlightNerves:spaceView.nerves,spaceRange:spaceView.range,spaceRangeIds:spaceView.rangeIds,spaceOutlines:spaceView.outlines,spaceContentIds:spaceView.contentIds,spaceLabels:spaceView.labels,spaceSolid:spaceView.solid||undefined,spaceSurround:spaceView.solid?spaceSurround:undefined,...(spaceView.markTint?.length?{lungTint:[...(state.lungTint??[]),...spaceView.markTint]}:{}),spaceRoofs:spaceView.roofs,nerveFilter:spaceView.solid&&SPACES.find(x=>x.id===spaceId)?.openSide?(()=>false):state.nerveFilter,visible:[...new Set([...state.visible,...REGIONAL_VISIBLE])]}:fadedSide?{...state,focusParts:mergedFocus,fadedParts:[...(state.fadedParts??[]),...fadedSide]}:state;
 // Selecting the hilum also lights the real meshes that enter it (bronchus orange, pulmonary artery red, pulmonary veins blue), so their arrangement can be read off the model.
 const hilumRoot=lungLabelRows.length&&chosen&&/^hilum of (?:left|right) lung$/i.test(chosen.name)&&atlas&&lungSide!=='both'?lungHilumRoot(atlas,lungSide):null;
 const hilumIds=hilumRoot?[...hilumRoot.bronchus,...hilumRoot.artery,...hilumRoot.veins]:[];
 const lungSceneState=lungView&&lungTintRows.length?{...baseSceneState,...(hilumIds.length?{selected:[...new Set([...baseSceneState.selected,...hilumIds])],spaceContentIds:hilumIds,spaceRange:undefined}:{}),
  partLabels:lungLabelRows.map(r=>{const pr=structureProfile(r.name,r.system as SystemId);const on=catActive(r.cat);return{key:r.key,en:pr.english,zh:pr.chinese??'',ids:r.ids,near:r.near,...(on&&r.cat?{cat:r.cat,letter:LUNG_CATEGORY[r.cat].letter,color:LUNG_CATEGORY[r.cat].light}:{})};}),
  lungTint:[...(lungMedial&&atlas&&lungSide!=='both'?[{ids:[...lungContextIds(atlas,lungSide),...lungViewIds(lungSide,lungInner).bone],color:'#d9dee4',faint:true}]:[]),...LUNG_CATEGORIES.filter(c=>catActive(c.key)).map(c=>({ids:lungTintRows.filter(r=>r.cat===c.key).flatMap(r=>r.ids),color:c.light})),...lungImpressGroups.filter(g=>catActive(g.cat)).map(g=>({ids:g.ids,color:LUNG_CATEGORY[g.cat].light}))].filter(t=>t.ids.length)}:null;
 const sceneState=lungSceneState??baseSceneState;
 // a label opens the data card of its structure without moving the camera
 const pickLabel=(picked:string)=>{const ids=markUnit(picked,parts,state.sex)??vesselUnit(picked,x=>parts.has(x)),id=ids[0],p=parts.get(id);if(!p)return;setExternalNerve(null);setChosen({id:p.conceptId,name:p.name,elements:ids});setState(s=>({...s,selected:ids}));setDetails(true);setPanel(null);};
 // 上方區域列已經有側別按鈕時，分層解剖面板不再重複一組（兩組呼叫同一個 applySide）
 const regionBarHasSides=topRegion!=='whole'&&topRegion!=='organs'&&!microAtlas&&!!regionDef(topRegion as RegionKey).paired;
 const DEPTH_LABEL:Record<TissueDepth,string>={all:'全部',superficial:'淺層',intermediate:'中層',deep:'深層'};
 const hiddenCount=(state.hiddenParts?.length??0)+(state.hiddenNerves?.length??0);
 const filterChips:FilterChip[]=[
  ...(state.depthFilter&&state.depthFilter!=='all'?[{id:'depth',label:`組織深度：${DEPTH_LABEL[state.depthFilter]}`,onClear:()=>setDepth('all')}]:[]),
  ...(state.muscleLayer&&state.muscleLayer!=='all'?[{id:'muscle-layer',label:`肌肉分層：第 ${state.muscleLayer} 層`,onClear:()=>setMuscleLayer('all')}]:[]),
  ...(state.faceMuscleLayer&&state.faceMuscleLayer!=='all'?[{id:'face-layer',label:`頭面肌肉：第 ${state.faceMuscleLayer} 層`,onClear:()=>setFaceMuscleLayer('all')}]:[]),
  ...(hiddenCount>0&&!lungView?[{id:'hidden',label:`已隱藏 ${hiddenCount} 件　全部顯示`,onClear:restoreHidden}]:[]),
  ...(state.isolate?[{id:'isolate',label:'單獨顯示所選結構',onClear:()=>setState(s=>({...s,isolate:false}))}]:[]),
 ];
 const MAIN_SYSTEMS:string[]=['skeletal','muscular','arterial','venous','nervous'];
 const renderSystem=(s:(typeof primarySystems)[number])=>{
     // Tendons are a child of Muscles: shown under it, greyed out and locked (and never drawn) while Muscles is off
     const child=s.id==='tendon',musclesOn=state.visible.includes('muscular'),on=state.visible.includes(s.id)&&(!child||musclesOn);
     return <div className={`system-row ${on?'enabled':''} ${child?'system-child':''} ${child&&!musclesOn?'locked':''}`} key={s.id}><Button variant="ghost" className={`system-name${s.name.length>16?' two-line':''}`} title={`${on?'隱藏':'顯示'}${s.zh}｜${on?'Hide':'Show'} ${s.name.toLowerCase()}${s.id==='connective'?'（腱鞘、腕背伸肌間隔與掌腱膜跟著肌肉，肌肉關閉時不顯示｜Tendon sheaths and the palmar aponeurosis follow their muscle)':''}`}  onClick={()=>{if(!(child&&!musclesOn))toggle(s.id);}}><span className="system-dot" style={{background:s.color}}/><span className="system-en">{s.name}</span><small className="system-zh">{s.zh}</small></Button><Button variant="ghost" className="system-solo" disabled={child&&!musclesOn} title={`只顯示${child?'肌肉與肌腱':s.zh}｜Show only ${child?'muscles with tendons':s.name.toLowerCase()}`} aria-label={`只顯示${child?'肌肉與肌腱':s.zh}`} onClick={()=>setState(v=>({...v,visible:child?['muscular','tendon']:[s.id],depthFilter:'all',isolate:false,selected:[]}))}><Target size={13} aria-hidden="true"/></Button><Switch checked={on} disabled={child&&!musclesOn} onCheckedChange={()=>toggle(s.id)} aria-label={`Show ${s.name.toLowerCase()}`} /></div>;};
 const [stageMode,setStageMode]=useState<StageMode>('explore'),[stageTools,setStageTools]=useState(false);
 // Tools folds the layer list, the camera view, the dissection and the joint workspace away; they open from one button (a phone also gets the layer list as its sheet).
 useEffect(()=>{if(rightTool)setStageTools(true);},[rightTool]);
 const toggleStageTools=()=>{if(window.matchMedia?.('(max-width:767px)').matches)setPanel(p=>stageTools?null:'layers');setStageMode('explore');setStageTools(v=>!v);setDetails(false);setPanel(p=>p==='search'?null:p);};
 // What if opens the joint movement tools (the movement of a region with the muscles and nerves that work it).
 const openWhatIf=()=>{setStageMode('whatif');setStageTools(false);setDetails(false);setPanel(null);};
 const [whatIfId,setWhatIfId]=useState<string|undefined>(undefined);
 const pickAction=(a:WhatIfAction)=>{setStageMode('whatif');setWhatIfId(a.id);setStageTools(false);setDetails(false);setPanel(null);if(topRegion!==a.region||microAtlas)chooseRegion(a.region);};
 const openJointTools=()=>{setStageTools(true);setMobileMotionOpen(true);};
 const [moreOpen,setMoreOpen]=useState(false),[railMore,setRailMore]=useState(false),[jointShown,setJointShown]=useState(false);
 return <main className={`studio stage${stageTools?' stage-tools':''}${stageMode==='whatif'?' stage-whatif':''}`}>
  {microAtlas?<MicroAtlasScene atlasId={microAtlas} onExit={()=>setMicroAtlas(null)}/>:atlas&&<AnatomyScene atlas={atlas} state={{...sceneState,bloodFlow:teach||microAtlas?undefined:flow.scene,nerveFlow:teach||microAtlas?undefined:flow.nerveScene,inspectorOpen:details&&(selectedParts.length>0||!!externalNerve)}} onSelect={choosePart} onClear={clearSelection} onLabelPick={pickLabel} onSelectNerve={chooseNerve} onSelectionView={setSelView} hoverNames={hoverLabels} onProgress={setProgress} onLoadStatus={setLoadStatus} retryNonce={retryNonce} onError={setError} onJointDrag={nudgeJoint} region={region} focusSide={state.focusParts?studySide:'both'} motionActive={motionEdit&&!!state.focusParts} jointMotionEnabled={motionEnabled} selectedExternalNerve={externalNerve} bodyArea={topRegion} selectionPath/>}
  <div className="vignette"/>
  <StageChrome mode={stageMode} quizHref={quizHref} searchOpen={panel==='search'} onSearch={()=>openPanel('search')} toolsOpen={stageTools} onTools={toggleStageTools} onExplore={()=>{setStageMode('explore');setStageTools(false);}} onWhatIf={openWhatIf} actionId={whatIfId} onAction={pickAction} onJointTools={openJointTools} topRegion={topRegion} picked={topRegion!=='whole'&&topRegion!=='organs'&&!microAtlas} regionSub={regionSub} side={studySide} onRegion={r=>{if(r==='whole'){if(topRegion!=='whole'||microAtlas)backToWhole();}else if(!(topRegion===r&&!microAtlas))chooseRegion(r);}} onSub={(k,id)=>applyRegion(k,id,studySide)} onSide={applySide}/>
  {hubOpen&&<DetailHub onClose={()=>setHubOpen(false)} onLung={()=>{setHubOpen(false);enterLungView();}}/>}
  <aside className={`left-workspace ${panel==='layers'?'mobile-open':''}`}>
  <section className={`layers-panel glass ${panel==='layers'?'mobile-open':''}`} aria-label="Anatomical layers">
   <Button variant="ghost" className="mobile-only close-systems" onClick={()=>setPanel(null)} aria-label="Close systems"><X size={18}/></Button>
   <nav className="stage-goto" aria-label="前往 Go to"><a href="#/learn"><span className="en">Learn</span><small className="zh">學習</small></a><a href="#/review"><span className="en">Review</span><small className="zh">複習</small></a><a href="#/exam"><span className="en">Mock exam</span><small className="zh">模擬考試</small></a></nav>
   {/* while the blood flow plays its choices stand at the top with the controls; otherwise they wait under 更多顯示選項 */}
   {atlas&&flow.ui&&!phone&&<><BloodFlowPanel flow={flow}/><BloodFlowControls flow={flow} parts={atlas.parts} selected={state.selected} sex={state.sex} moving={flowMoving}/></>}
   {teach&&<TeachingLegend ui={teach} groups={teachGroups} onChange={setTeach} onExit={leaveTeaching}/>}
   {!teach&&<div className="system-list">
    {primarySystems.filter(s=>MAIN_SYSTEMS.includes(s.id)).map(renderSystem)}
    {organSystems.length>0&&<div className={`organ-layer ${organsOpen?'open':''}`}>
     <div className={`system-row organ-parent ${anyOrganVisible?'enabled':''}`}>
      <Button variant="ghost" className="system-name organ-expand" aria-expanded={organsOpen} onClick={()=>setOrgansOpen(v=>!v)}><ChevronRight size={13}/><span className="system-dot organ-dot"/><span className="system-en">Organs</span><small className="system-zh">器官</small></Button>
      <Switch checked={allOrgansVisible} onCheckedChange={toggleOrgans} aria-label="Show all organ systems"/>
     </div>
     {organsOpen&&<div className="organ-children">{ORGAN_ORDER.map(id=>organSystems.find(x=>x.id===id)).filter((x):x is NonNullable<typeof x>=>!!x).map(s=>{
      const kids=SEROUS_OF[s.id],hasKids=!!kids||s.id==='reproductive',open=organRowsOpen.includes(s.id),count=(counts[s.id]??0)+(kids?serousCount(kids.map(l=>l.key)):0);
      return <Fragment key={s.id}><div className={`system-row ${state.visible.includes(s.id)?'enabled':''}`}>
       {hasKids?<Button variant="ghost" className="row-arrow" aria-expanded={open} aria-label={`${open?'收起':'展開'} ${ORGAN_LABEL[s.id]??s.name}`} onClick={()=>setOrganRowsOpen(o=>open?o.filter(x=>x!==s.id):[...o,s.id])}><ChevronRight size={13}/></Button>:<span className="row-arrow-spacer"/>}
       <Button variant="ghost" className="system-name" title={`只顯示${s.zh}｜Show only ${(ORGAN_LABEL[s.id]??s.name).toLowerCase()}`} onClick={()=>setState(v=>({...v,visible:kids&&s.id!=='respiratory'?[s.id,'serous']:[s.id],hiddenSerous:kids?SEROUS_LAYERS.map(l=>l.key).filter(k=>s.id==='respiratory'||!(kids.map(l=>l.key) as string[]).includes(k)):v.hiddenSerous,isolate:false,selected:[]}))}><span className="system-dot" style={{background:s.color}}/><span className="system-en">{ORGAN_LABEL[s.id]??s.name}</span><small className="system-zh">{s.zh}</small>{s.id==='reproductive'&&!state.sex&&count===0&&<span className="system-count" title="先在右側展開，選擇性別後才顯示">選性別</span>}</Button><span className="organ-detail-slot"/><Switch checked={state.visible.includes(s.id)} onCheckedChange={()=>kids?toggleOrganRow(s.id):toggle(s.id)} aria-label={`顯示${s.zh}`} /></div>
       {open&&s.id==='respiratory'&&<div className="organ-sub" role="group" aria-label="肺的分層與透明度">{!lungView&&<div className="organ-sub-row layer-stepper"><span className="bn-stack"><span className="bn-en">Layer {lungLayer} / 2</span><small className="bn-zh">{lungLayer===1?'第 1 層：肺葉、氣管、主支氣管、肺門':'第 2 層：胸膜（半透明）'}</small></span><span className="layer-buttons"><Button variant="ghost" aria-label="減少一層（隱藏胸膜）" disabled={lungLayer<=1} onClick={()=>setState(v=>setSerousGroup(v,PLEURA_KEYS,false))}>－</Button><Button variant="ghost" aria-label="增加一層（顯示胸膜）" disabled={lungLayer>=2} onClick={()=>setState(v=>setSerousGroup({...v,visible:v.visible.includes('respiratory')?v.visible:[...v.visible,'respiratory']},PLEURA_KEYS,true))}>＋</Button></span></div>}{lungLayer===2&&kids?.map(serousRow)}{!lungView&&<label className="organ-sub-row"><span className="bn-stack"><span className="bn-en">Lung opacity</span><small className="bn-zh">肺透明度（預設不透明）</small></span><input type="range" className="organ-range" min={10} max={100} step={5} value={Math.round((state.lungOpacity??1)*100)} onChange={e=>{const value=Number(e.target.value)/100;setState(v=>({...v,lungOpacity:value}));}} aria-label="肺透明度"/></label>}</div>}
       {open&&s.id==='cardiac'&&kids&&<div className="organ-sub" role="group" aria-label="心包與心外膜">{kids.map(serousRow)}</div>}
       {open&&s.id==='reproductive'&&<div className="organ-sub" role="group" aria-label="生殖系統性別"><span>性別</span>{(['none','male','female'] as const).map(x=><Button key={x} variant="ghost" className="organ-detail-link" aria-pressed={(state.sex??'none')===x} title={x==='none'?'中性：不顯示任何生殖器官、乳房與帶有外生殖器的體表':x==='male'?'顯示男性生殖器官':'顯示女性生殖器官與女性骨盆'} onClick={()=>setState(v=>x==='none'?{...v,sex:undefined}:{...v,sex:x,visible:v.visible.includes('reproductive')?v.visible:[...v.visible,'reproductive']})}>{x==='none'?'中性':x==='male'?'男':'女'}</Button>)}</div>}
       {open&&s.id==='reproductive'&&state.sex==='female'&&<div className="organ-sub" role="group" aria-label="盆腔腹膜">{SEROUS_LAYERS.filter(l=>PERITONEUM_KEYS.includes(l.key)).map(serousRow)}<label className="organ-sub-row"><span className="bn-stack"><span className="bn-en">Peritoneum opacity</span><small className="bn-zh">腹膜透明度</small></span><input type="range" className="organ-range" min={10} max={80} step={5} value={Math.round((state.peritoneumOpacity??.3)*100)} onChange={e=>{const value=Number(e.target.value)/100;setState(v=>({...v,peritoneumOpacity:value}));}} aria-label="盆腔腹膜透明度"/></label></div>}
      </Fragment>;})}</div>}
    </div>}
   </div>}
   {(()=>{const picked=topRegion!=='whole'&&topRegion!=='organs'&&!microAtlas,def=regionDef(topRegion==='organs'?'whole':topRegion as RegionKey);
    return <nav className="region-tabs-panel" aria-label="身體區域">
     <div className="region-tab-grid" role="group" aria-label="選一個區域；選「全身」回到全部">{REGION_BAR.map(r=><Button variant="ghost" key={r.key} aria-pressed={topRegion===r.key&&!microAtlas} onClick={()=>{if(r.key==='whole'){if(picked||microAtlas)backToWhole();}else if(!(picked&&topRegion===r.key))chooseRegion(r.key);}}>{r.label}</Button>)}</div>
     {picked&&def.subs&&<span className="tab-subs" role="group" aria-label={`${def.label}的深度`}>{def.subs.map(sub=><Button variant="ghost" key={sub.id} aria-pressed={regionSub===sub.id} onClick={()=>applyRegion(topRegion as RegionKey,sub.id,studySide)}>{sub.label}</Button>)}</span>}
     {picked&&def.paired&&<span className="tab-sides" role="group" aria-label={`${def.label}側別`}>{([['both','雙側'],['left','左側'],['right','右側']] as ['both'|Side,string][]).map(([id,label])=><Button variant="ghost" key={id} aria-pressed={studySide===id} onClick={()=>applySide(id)}>{label}</Button>)}</span>}
     {picked&&def.paired&&studySide!=='both'&&<label className="side-fade-toggle"><input type="checkbox" checked={fadeOther} onChange={e=>setFadeOther(e.target.checked)}/>淡化另一側</label>}
    </nav>;})()}
   <div className="more-options">
    <Button variant="ghost" className="more-toggle" aria-expanded={moreOpen} aria-controls="more-options-body" onClick={()=>setMoreOpen(v=>!v)}><ChevronRight size={13}/><span className="bn-stack"><span className="bn-en">More display options</span><small className="bn-zh">更多顯示選項</small></span></Button>
    {moreOpen&&<div id="more-options-body" className="more-body">
     <div className="more-buttons">
      <Button variant="ghost" className="detail-link" aria-haspopup="dialog" aria-expanded={hubOpen} onClick={()=>{setPanel(null);setHubOpen(true);}} aria-label="開啟詳細模式入口" title="詳細模式：心、腦、眼、耳等器官"><LayoutGrid size={16}/><span>詳細模式</span></Button>
      <Button variant="ghost" className="hover-toggle" aria-pressed={hoverLabels} onClick={toggleHoverLabels} aria-label="主動跟隨 Hover labels" title="主動跟隨 Hover labels：滑鼠移到構造上時顯示名稱"><Tag size={16}/><span>主動跟隨 Hover labels</span></Button>
      <Button variant="ghost" className="about-link" aria-haspopup="dialog" onClick={()=>{setDetails(false);setPanel(null);setAbout(true);}} aria-label="開啟關於本圖譜與來源" title="關於本圖譜與來源（Source & credits）"><Info size={16}/><span>關於與來源</span></Button>
      <Button variant="ghost" className="mobile-only mobile-tour-again" onClick={()=>{setPanel(null);setWelcome(true);}}>新手導覽</Button>
     </div>
   {atlas&&!teach&&(!flow.ui||phone)&&<BloodFlowPanel flow={flow} onPick={()=>setPanel(null)}/>}
   {topRegion==='head'&&atlas&&<TeachingBar active={teach?.mode??null} onPick={pickTeaching}/>}
     {!teach&&<div className="system-list system-list-more">{primarySystems.filter(s=>!MAIN_SYSTEMS.includes(s.id)).map(renderSystem)}</div>}
     {((state.hiddenParts?.length??0)+(state.hiddenNerves?.length??0))>0&&<details className="hidden-structures"><summary>Hidden structures｜已隱藏 <span>{state.hiddenParts?.length}</span></summary>{breastIds.some(id=>(state.hiddenParts??[]).includes(id))&&<p className="hidden-note">開啟時預設隱藏乳房構造；按「顯示已隱藏」即可顯示。</p>}<div>{(state.hiddenParts??[]).slice(0,24).map(id=>{const hp=profileForPart(id);return <Button variant="ghost" key={id} onClick={()=>restorePart(id)}><span>{hp?.english??parts.get(id)?.name??id}{hp?.chinese&&<small>{hp.chinese}</small>}</span><Undo2 size={13}/></Button>})}</div></details>}
    </div>}
   </div>
   <div className="panel-foot"><div className="panel-foot-actions"><Button variant="ghost" onClick={()=>setState(s=>({...s,visible:[],selected:[],isolate:false}))}>全部隱藏</Button><Button variant="ghost" onClick={reset}><RotateCcw size={14}/> 重設全部</Button></div></div>
  </section>
  <footer className="studio-footer workspace-credit"><Button variant="ghost" onClick={()=>{setDetails(false);setPanel(null);setAbout(true);}}>Source & credits｜來源與授權 <ArrowUpRight size={12}/></Button><Button variant="ghost" className="welcome-again" onClick={()=>setWelcome(true)}>新手導覽</Button></footer>
  </aside>
  {/* outside the left panel: that panel is hidden on a phone, the tour must still be seen and opened again there */}
  {welcome&&<WelcomeTour remember={!forcedTour} onClose={()=>setWelcome(false)}/>}
  {lungView&&<aside className="lung-focus glass" aria-label="肺部聚焦">
   <div className="lung-focus-row"><h3 className="bn-stack"><span className="bn-en">Lungs</span><small className="bn-zh">肺</small></h3><Button variant="ghost" className="lung-focus-back bn-stack" onClick={exitLungView} aria-label="返回"><span className="bn-en">Back</span><small className="bn-zh">返回</small></Button></div>
   <div className="lung-focus-sides" role="group" aria-label="左右肺">{([['both','Both','雙側'],['left','Left','左肺'],['right','Right','右肺']] as ['both'|Side,string,string][]).map(([id,en,label])=><Button key={id} variant="ghost" aria-pressed={lungSide===id} onClick={()=>applySide(id)}><span className="bn-stack"><span className="bn-en">{en}</span><small className="bn-zh">{label}</small></span></Button>)}</div>
   <Button variant="ghost" className="lung-medial-btn" aria-pressed={lungMedial} disabled={lungSide==='both'} onClick={toggleLungMedial} title={lungSide==='both'?'請先選左肺或右肺':undefined}><span className="bn-stack"><span className="bn-en">{lungMedial?'Restore view':'Medial view'}</span><small className="bn-zh">{lungSide==='both'?'內側面正視（請先選左肺或右肺）':lungMedial?'還原原本的鏡頭與顯示':'內側面正視（正對縱隔面）'}</small></span></Button>
   <label className="lung-focus-row"><span className="bn-stack"><span className="bn-en">Show impressing structures</span><small className="bn-zh">顯示造成壓跡的結構</small></span><Switch checked={lungImpress} onCheckedChange={on=>setLungImpressing(!!on)} aria-label="顯示造成壓跡的結構"/></label>
   {<div className="lung-legend" role="group" aria-label="分類色彩圖例">
    <label className="lung-focus-row"><span className="bn-stack"><span className="bn-en">Colour by category</span><small className="bn-zh">分類上色</small></span><Switch className="lung-legend-master" checked={lungTintOn} onCheckedChange={setLungTintOn} aria-label="分類上色"/></label>
    <div className="lung-legend-list">{LUNG_CATEGORIES.map(c=>{const on=lungCatsOn[c.key]!==false;return <button type="button" key={c.key} data-cat={c.key} className="lung-legend-item" aria-pressed={on} disabled={!lungTintOn} title={c.hint} style={{'--cat':c.light,'--cat-dark':c.dark} as React.CSSProperties} onClick={()=>setLungCatsOn(v=>({...v,[c.key]:!on}))}><i className="lung-cat-letter" aria-hidden="true">{c.letter}</i><span className="bn-stack"><span className="bn-en">{c.en}</span><small className="bn-zh">{c.zh}</small></span></button>;})}</div>
   </div>}
   <label className="lung-focus-row"><span className="bn-stack"><span className="bn-en">Name labels</span><small className="bn-zh">名稱標籤（顯示在一側肺上；鏡頭不會自動轉動）</small></span><Switch checked={lungLabels} onCheckedChange={on=>{const side=lungSide==='both'?'right':lungSide;if(side!==lungSide)setLungMedial(false);setLungSide(side);setLungLabels(on);setDetails(false);aimLungView(side,false,lungInner,on,{medial:side===lungSide&&lungMedial,aim:side!==lungSide});}} aria-label="名稱標籤"/></label>
   <div className="lung-focus-row"><span className="bn-stack"><span className="bn-en">Layer {lungLayer} / 2</span><small className="bn-zh">{lungLayer===1?'第 1 層：肺葉、氣管、主支氣管、肺門':'第 2 層：胸膜（半透明）'}</small></span><span className="layer-buttons"><Button variant="ghost" aria-label="減少一層（隱藏胸膜）" disabled={lungLayer<=1} onClick={()=>setState(v=>setSerousGroup(v,PLEURA_KEYS,false))}>－</Button><Button variant="ghost" aria-label="增加一層（顯示胸膜）" disabled={lungLayer>=2} onClick={()=>setState(v=>setSerousGroup(v,PLEURA_KEYS,true))}>＋</Button></span></div>
   <label className="lung-focus-row"><span className="bn-stack"><span className="bn-en">Rib cage reference</span><small className="bn-zh">胸廓參照（與左側 Skeleton 開關同步）</small></span><Switch checked={state.visible.includes('skeletal')} onCheckedChange={()=>toggle('skeletal')} aria-label="胸廓參照"/></label>
   <label className="lung-focus-row"><span className="bn-stack"><span className="bn-en">Lung opacity</span><small className="bn-zh">肺透明度（預設不透明）</small></span><input type="range" className="organ-range" min={10} max={100} step={5} value={Math.round((state.lungOpacity??1)*100)} onChange={e=>{const value=Number(e.target.value)/100;setState(v=>({...v,lungOpacity:value}));if(value<1&&!lungInner.touched&&!(lungInner.bronchi&&lungInner.vessels)){const next={...lungInner,bronchi:true,vessels:true};setLungInner(next);setState(v=>({...v,lungOpacity:value,...lungParts(lungSide,next,lungLabels,lungMedial,lungImpress,v.visible.includes('skeletal'))}));}}} aria-label="肺透明度"/></label>
   <label className="lung-focus-row"><span className="bn-stack"><span className="bn-en">Bronchial tree</span><small className="bn-zh">支氣管樹（肺內分支）</small></span><Switch checked={lungInner.bronchi} onCheckedChange={on=>setLungInnerParts({...lungInner,bronchi:!!on,touched:true})} aria-label="顯示支氣管樹"/></label>
   <label className="lung-focus-row"><span className="bn-stack"><span className="bn-en">Pulmonary vessels</span><small className="bn-zh">肺血管（肺動脈、肺靜脈）</small></span><Switch checked={lungInner.vessels&&state.visible.includes('arterial')&&state.visible.includes('venous')} onCheckedChange={on=>setLungInnerParts({...lungInner,vessels:!!on,touched:true})} aria-label="顯示肺血管"/></label>
   <small className="lung-focus-help"><span>Only the respiratory system is shown; the see-through rib cage follows the Skeleton switch (the Rib cage reference switch above is the same switch). The pleura is off until you press ＋. Lowering the lung opacity switches on the bronchial tree and pulmonary vessels.</span><span>只顯示呼吸系統；半透明胸廓跟著 Skeleton 開關（上方的「胸廓參照」就是同一個開關）。胸膜預設關閉，按「＋」加開。降低肺透明度會自動打開支氣管樹與肺血管，才看得到肺內構造。</span></small>
  </aside>}
  {!microAtlas&&<ActiveFilters chips={filterChips}/>}
  {panel==='search'&&<SearchPanel index={searchIndex} onChoose={chooseStable} onClose={closePanel}/>}
  {/* the panel closes when a result is picked: the note that the pick waits for the model sits outside it */}
  {waitingFor&&<div className="search-wait-note glass" role="status" aria-live="polite">模型還在載入，載入完成後會自動選取「{waitingFor}」。</div>}
  <aside id="motion-workspace" className={`right-workspace ${mobileMotionOpen?'mobile-motion-open':''} ${jointShown||motionEnabled?'joint-shown':''}`} aria-label="模型檢視與關節動作">
   <Button variant="ghost" className="mobile-only motion-close" onClick={()=>setMobileMotionOpen(false)} aria-label="關閉動作面板">收起動作 <X size={18}/></Button>
   <nav className="right-tool-rail glass" aria-label="模型檢視工具">{([['view','體位']] as const).map(([id,label])=><Button variant="ghost" key={id} aria-expanded={rightTool===id} aria-controls={`tool-${id}`} onClick={()=>setRightTool(v=>v===id?null:id)}>{label}</Button>)}<Button variant="ghost" className="rail-more" aria-expanded={railMore||rightTool==='dissection'||rightTool==='depth'} aria-controls="rail-more-body" onClick={()=>setRailMore(v=>!v)}>更多</Button>{(railMore||rightTool==='dissection'||rightTool==='depth'||jointShown)&&<div id="rail-more-body" className="rail-more-body"><Button variant="ghost" className="rail-joint" aria-expanded={jointShown||motionEnabled} aria-controls="joint-workspace" onClick={()=>setJointShown(v=>!v)}>關節系統與動作</Button>{([['dissection','分層解剖'],['depth','組織深度']] as const).map(([id,label])=><Button variant="ghost" key={id} aria-expanded={rightTool===id} aria-controls={`tool-${id}`} onClick={()=>setRightTool(v=>v===id?null:id)}>{label}</Button>)}{(topRegion==='lower'||topRegion==='upper')&&<Button variant="ghost" className="flow-entry" onClick={()=>setFlowOpen({limb:topRegion})}>走向動畫</Button>}</div>}</nav>
   {rightTool==='dissection'&&<section id="tool-dissection" className="right-tool-panel glass" aria-label="分層解剖">
    <div className="mj-region-title"><strong>Dissection｜分層解剖</strong><span>逐層剝除解剖構造</span></div>
    {(topRegion==='upper'||topRegion==='lower')&&!regionBarHasSides&&<div className="mj-motion-sides dissection-sides" role="group" aria-label="Side｜側別">{sideButtons}</div>}
    {topRegion==='upper'?<div className="mj-region-tabs">{ANATOMY_REGIONS.filter(r=>r.id!=='whole-body').map(r=><Button variant="ghost" key={r.id} className={region===r.id?'active':''} aria-pressed={region===r.id} onClick={()=>changeRegion(r.id)}>{r.name}</Button>)}</div>:topRegion==='head'?<p>頭面部肌肉可按解剖深度逐層剝離；每塊肌肉仍可單獨 Hide 或 Isolate。</p>:topRegion==='lower'?<p>下肢可在下方的「肌肉分層」選擇區域（臀部、大腿前／內側／後、小腿、足部），逐層剝離。</p>:<p>選擇上肢或下肢後，可逐區進行分層解剖。其他區域可用「組織深度」篩選。</p>}
    <div className="muscle-layer-filter"><strong>Muscle layers｜肌肉分層</strong><select className="muscle-region-select" aria-label="分層區域" value={state.muscleRegion??''} onChange={e=>setMuscleRegion(e.target.value||undefined)}><option value="">Select region｜選擇區域…</option>{(topRegion==='whole'||topRegion==='organs'?[...new Set(layerChoices.map(r=>LAYER_GROUP_OF[r.id]?.en))]:[undefined]).map(g=>g?<optgroup key={g} label={`${g}｜${layerChoices.find(r=>LAYER_GROUP_OF[r.id]?.en===g)&&LAYER_GROUP_OF[layerChoices.find(r=>LAYER_GROUP_OF[r.id]?.en===g)!.id].zh}`}>{layerChoices.filter(r=>LAYER_GROUP_OF[r.id]?.en===g).map(r=><option key={r.id} value={r.id}>{layerRegionLabel(r)}</option>)}</optgroup>:layerChoices.map(r=><option key={r.id} value={r.id}>{layerRegionLabel(r)}</option>))}</select>{state.muscleRegion&&<div className="depth-filter-buttons"><Button variant="ghost" aria-pressed={!state.muscleLayer||state.muscleLayer==='all'} onClick={()=>setMuscleLayer('all')}>All｜全部</Button>{layerOrders(state.muscleRegion).map(o=><Button variant="ghost" key={o} aria-pressed={state.muscleLayer===o} onClick={()=>setMuscleLayer(o)}>Peel to layer {o}｜剝至第{o}層</Button>)}</div>}{state.muscleRegion&&(()=>{const shown=state.muscleLayer&&state.muscleLayer!=='all'?[state.muscleLayer]:layerOrders(state.muscleRegion);return <details className="muscle-layer-members" open>{<summary>{layerRegionLabel(MUSCLE_LAYER_REGIONS.find(r=>r.id===state.muscleRegion)!)}</summary>}{shown.flatMap(o=>layerMembers(state.muscleRegion!,o).map((g,gi)=><div key={o+'-'+gi}><p><b>Layer {o}｜第{o}層</b> <Button variant="ghost" className="layer-group" aria-pressed={layerPicked===`group:${o}:${gi}`} onClick={()=>pickLayerMuscles(`group:${o}:${gi}`,g.muscles.map(m=>m.en),g.order)}>{layerGroupLabel(g.label)}</Button></p>{g.muscles.map(m=><Button key={m.en} variant="ghost" className="bn-row layer-muscle" aria-pressed={layerPicked===m.en} onClick={()=>pickLayerMuscles(m.en,[m.en],g.order)}><span className="bn-en">{m.en}</span><small className="bn-zh">{m.zh}</small></Button>)}{g.note&&<small>{g.note}</small>}</div>))}</details>;})()}</div>
    <div className="muscle-layer-filter space-filter"><strong>Spaces｜特殊區域</strong>{(()=>{const list=spacesForGroups(spaceGroups);return list.length?<><div className="space-list">{list.map(d=><Button key={d.id} variant="ghost" className="space-pick" aria-pressed={spaceId===d.id} onClick={()=>pickSpace(d)}>{d.en}｜{d.zh}</Button>)}</div>{spaceItems&&spaceItems.def.solid?<div className="space-detail space-solid"><p className="space-hint">Every structure of the region is drawn solid in the colour of its system (artery red, vein blue, nerve yellow, muscle red-brown, bone beige, ligament and fascia grey). Unrelated structures are hidden; bone stays as the reference.｜組成結構一律以實色顯示，顏色按系統（動脈紅、靜脈藍、神經黃、肌肉紅棕、骨米色、韌帶與筋膜灰）。無關結構預設隱藏，骨作參照。</p><div className="space-toggles"><label className="space-surround"><input type="checkbox" checked={spaceSurround} onChange={e=>setSpaceSurround(e.target.checked)}/><span>Show surrounding structures｜顯示周圍結構</span></label>{spaceItems.roles.roof.length>0&&<Button variant="ghost" className="space-roof-toggle" aria-pressed={spaceRoofOn} onClick={()=>setSpaceRoofOn(v=>!v)}><span>{spaceRoofOn?'Lift the roof off｜揭開頂部':'Put the roof on｜蓋上頂部'}</span><small>{spaceRoofOn?'目前：頂部實色':'目前：頂部只顯示虛線輪廓'}</small></Button>}</div>{SPACE_ROLES.map(r=>{const rows=spaceItems.roles[r.key];if(!rows.length)return null;return <div key={r.key} className="space-role"><b>{r.en}｜{r.zh}</b>{rows.map(b=>{const sys:SystemId=b.ids[0]?parts.get(b.ids[0])?.system??'muscular':b.nerves[0]&&/vein|venous/i.test(b.nerves[0])?'venous':'nervous',color=SYSTEMS.find(y=>y.id===sys)?.color;return <Button key={b.item.en} variant="ghost" className="bn-row layer-muscle space-row" disabled={!b.ids.length&&!b.nerves.length} aria-pressed={spaceItem===b.item.en} onClick={()=>pickSpaceItem(b.item.en,b)}><span className="bn-en"><i className="edge-dot" style={{background:color}}/>{b.item.en}</span><small className="bn-zh">{b.item.zh}</small><small className="bn-role">{spaceRoleText(b.item,r.key)}</small></Button>;})}</div>;})}{spaceItems.def.related?.length?<div><b>Related spaces｜相關區域</b><div className="space-list">{spaceItems.def.related.map(id=>{const r=SPACES.find(x=>x.id===id);return r?<Button key={id} variant="ghost" className="space-pick" onClick={()=>pickSpace(r)}>{r.en}｜{r.zh}</Button>:null;})}</div></div>:null}{spaceItems.def.missing?.length?<div className="space-missing"><b>Not in the model｜模型沒有</b>{spaceItems.def.missing.map(t=><small key={t}>{t}</small>)}</div>:null}</div>:spaceItems?<div className="space-detail"><p className="space-hint">The space is drawn as an outline: each coloured line is the margin of a boundary structure that forms one side, the pale fill is the opening; contents pass through it.｜以輪廓顯示空間形狀：每條彩色線是構成一邊的邊界結構的邊緣，淡色填色為開口，內容物從中穿過。</p><div><b>Boundaries｜邊界</b>{spaceItems.boundaries.map(b=><Button key={b.item.en} variant="ghost" className="bn-row layer-muscle" disabled={!b.ids.length&&!b.nerves.length} aria-pressed={spaceItem===b.item.en} onClick={()=>pickSpaceItem(b.item.en,b)}><span className="bn-en">{edgeColorOf(spaceItems.def,b.item.en)&&<i className="edge-dot" style={{background:edgeColorOf(spaceItems.def,b.item.en)}}/>}{b.item.en}</span><small className="bn-zh">{b.item.zh}</small>{b.item.role&&<small className="bn-role">{b.item.role}</small>}</Button>)}</div><div><b>Contents｜內容物</b>{spaceItems.contents.map(b=><Button key={b.item.en} variant="ghost" className="bn-row layer-muscle" disabled={!b.ids.length&&!b.nerves.length} aria-pressed={spaceItem===b.item.en} onClick={()=>pickSpaceItem(b.item.en,b)}><span className="bn-en">{b.item.en}</span><small className="bn-zh">{b.item.zh}</small>{b.item.role&&<small className="bn-role">{b.item.role}</small>}</Button>)}</div>{spaceItems.def.related?.length?<div><b>Related spaces｜相關區域</b><div className="space-list">{spaceItems.def.related.map(id=>{const r=SPACES.find(x=>x.id===id);return r?<Button key={id} variant="ghost" className="space-pick" onClick={()=>pickSpace(r)}>{r.en}｜{r.zh}</Button>:null;})}</div></div>:null}{spaceItems.def.missing?.length?<div className="space-missing"><b>Not in the model｜模型沒有</b>{spaceItems.def.missing.map(t=><small key={t}>{t}</small>)}</div>:null}</div>:<small>Pick a space to see what bounds it and what passes through it.｜選一個區域，查看它的邊界與通過的結構。</small>}</>:<small>No listed spaces for this part.｜此部位沒有列出的特殊區域。</small>;})()}</div>
    {topRegion==='head'&&<div className="muscle-layer-filter"><strong>頭面肌肉五層</strong><div className="depth-filter-buttons"><Button variant="ghost" aria-pressed={!state.faceMuscleLayer||state.faceMuscleLayer==='all'} onClick={()=>setFaceMuscleLayer('all')}>全部</Button>{FACIAL_MUSCLE_LAYERS.map(layer=><Button variant="ghost" key={layer.id} title={layer.depth} aria-pressed={state.faceMuscleLayer===layer.id} onClick={()=>setFaceMuscleLayer(layer.id)}>{layer.label}</Button>)}</div>{state.faceMuscleLayer&&state.faceMuscleLayer!=='all'&&<details className="muscle-layer-members" open><summary>{FACIAL_MUSCLE_LAYERS.find(x=>x.id===state.faceMuscleLayer)?.depth}</summary>{FACIAL_MUSCLE_LAYERS.find(x=>x.id===state.faceMuscleLayer)?.muscles.map(name=><p key={name}>{name}</p>)}</details>}<small>由深至淺的教學式分層；不同面區的筋膜與肌肉重疊並非完全平行。</small></div>}
    {region!=='whole-body'&&<div className="mj-dissection-control"><div><span className="eyebrow">{currentRegion.subtitle}</span><strong>{currentRegion.stages[dissectionStage]?.label}</strong><small>{currentRegion.stages[dissectionStage]?.description}</small></div><div className="mj-dissection-side"><Button variant="ghost" className={studySide==='both'?'active':''} onClick={()=>focusSide('both')}>Both</Button><Button variant="ghost" className={studySide==='left'?'active':''} onClick={()=>focusSide('left')}>Left focus</Button><Button variant="ghost" className={studySide==='right'?'active':''} onClick={()=>focusSide('right')}>Right focus</Button></div><div className="mj-dissection-actions"><Button variant="ghost" disabled={dissectionStage===0} onClick={()=>dissect(dissectionStage-1)}>Layer back｜上一層</Button><Button variant="ghost" disabled={dissectionStage>=currentRegion.stages.length-1} onClick={()=>dissect(dissectionStage+1)}>Dissect deeper｜向深層</Button></div></div>}
   </section>}
   {rightTool==='depth'&&<section id="tool-depth" className="right-tool-panel glass" aria-label="組織深度"><strong>組織深度</strong><div className="depth-filter-buttons">{([['all','全部'],['superficial','淺層'],['intermediate','中層'],['deep','深層']] as [TissueDepth,string][]).map(([depth,label])=><Button variant="ghost" key={depth} aria-pressed={state.depthFilter===depth} onClick={()=>setDepth(depth)}>{label}</Button>)}</div></section>}
   {rightTool==='view'&&<nav id="tool-view" className="right-tool-panel view-controls glass" aria-label="Camera controls">{(['three-quarter','front','side','back'] as View[]).map((v,i)=><Button variant="ghost" key={v} className={state.view===v?'active':''} aria-pressed={state.view===v} disabled={state.explode>.8&&v!=='front'} onClick={()=>setState(s=>({...s,view:v,reset:s.reset+1,rotate:false}))} title={`${v} view`} aria-label={`${v} view`}><span>{['¾','正面','側面','背面'][i]}</span></Button>)}<i/><Button variant="ghost" disabled={state.explode>=.4} aria-label={state.rotate?'Pause rotation':'Rotate body'} title="Auto rotate" className={state.rotate?'active':''} onClick={()=>setState(s=>({...s,rotate:!s.rotate}))}>{state.rotate?<Pause size={17}/>:<RotateCw size={18}/>}</Button><Button variant="ghost" aria-label="Reset all｜重設全部" title="Reset all｜重設全部（視角、系統、隱藏）" onClick={reset}><RotateCcw size={17}/></Button></nav>}
   <details id="joint-workspace" className="joint-workspace glass" open={mobileMotionOpen||undefined}><summary><span>關節系統與動作</span><label className="motion-enable-toggle" onClick={e=>e.stopPropagation()}><input type="checkbox" checked={motionEnabled} onChange={e=>{stopMotionAnimation();motionTargetRef.current=motionPoseRef.current;setMotionEnabled(e.target.checked);}}/><span>{motionEnabled?'已啟用':'啟用活動'}</span></label></summary><div className="joint-workspace-content">
    {motionBlock&&<div className="motion-lock-note motion-limit-note" role="status">{motionBlock}</div>}
    {!motionEnabled&&<div className="motion-lock-note">關節已鎖定。勾選「啟用活動」後，才可以拖動模型或調整關節角度。</div>}
    <details className="joint-guide"><summary>關節類型</summary><div className="joint-guide-list">{JOINT_TYPES.map(j=><div className="joint-guide-row" key={j.id}><div><strong>{j.zh} · {j.en}</strong><span>{j.axis}</span></div><small>{j.upperLimbExamples}</small><p>{j.movements}</p></div>)}</div></details>
    <div className="joint-surface-row"><label className="joint-surface-toggle"><input type="checkbox" checked={state.jointSurfaces!==false} onChange={e=>setState(s=>({...s,jointSurfaces:e.target.checked,visible:e.target.checked&&!s.visible.includes('connective')?[...s.visible,'connective']:s.visible}))}/>關節軟骨面</label><button type="button" className="joint-info-button" aria-expanded={jointInfoOpen} aria-controls="joint-info" aria-label="關節軟骨面說明" title="說明" onClick={()=>setJointInfoOpen(v=>!v)}><Info size={14}/></button></div>{jointInfoOpen&&<small id="joint-info" className="joint-surface-note" role="note">藍綠色為軟骨面、盂唇與關節盤，淡色半透明為關節囊；軟骨面依來源標記配準，厚度非實測。</small>}
    <div className="mj-motion-sides motion-region-picker" role="group" aria-label="動作區域"><Button variant="ghost" aria-pressed={state.bodyMotion?.region==='head'} onClick={()=>changeBody('head',{...BODY_NEUTRAL},true)}>頭頸</Button><Button variant="ghost" aria-pressed={!state.bodyMotion&&topRegion==='upper'} onClick={enterUpperMotion}>上肢</Button><Button variant="ghost" aria-pressed={state.bodyMotion?.region==='spine'} onClick={()=>changeBody('spine',{...BODY_NEUTRAL},true)}>脊柱</Button><Button variant="ghost" aria-pressed={topRegion==='lower'} onClick={enterLowerMotion}>下肢</Button></div>
    {state.bodyMotion?<BodyControls region={state.bodyMotion.region} pose={state.bodyMotion.pose} onChange={changeBody} onBoth={()=>applySide('both')} onInspect={inspectMotionStructure} disabled={!motionEnabled}/>:topRegion==='lower'?<BodyControls region={studySide==='left'?'leftLeg':'rightLeg'} pose={BODY_NEUTRAL} onChange={changeBody} onBoth={()=>applySide('both')} onInspect={inspectMotionStructure} disabled={!motionEnabled}/>:topRegion==='head'?<BodyControls region="head" pose={BODY_NEUTRAL} onChange={changeBody} onInspect={inspectMotionStructure} disabled={!motionEnabled}/>:topRegion==='whole'?<small className="mj-motion-note">請在上方選擇動作區域：頭頸、上肢、軀幹或下肢。</small>:<section className="mj-motion-lab glass" aria-label="Upper limb motion lab">
    <div className="mj-motion-head"><div><strong>{studySide==='both'?'雙側上肢':studySide==='right'?'右上肢':'左上肢'}</strong></div><Button variant="ghost" disabled={!motionEnabled} onClick={neutralMotion}>復位</Button></div>
    <div className="mj-motion-sides"><Button variant="ghost" disabled={!motionEnabled} aria-pressed={studySide==='both'} onClick={enterUpperMotion}>Both｜雙側</Button><Button variant="ghost" disabled={!motionEnabled} aria-pressed={studySide==='left'} onClick={()=>activateMotionSide('left')}>Left｜左側</Button><Button variant="ghost" disabled={!motionEnabled} aria-pressed={studySide==='right'} onClick={()=>activateMotionSide('right')}>Right｜右側</Button></div>

    <div className="motion-control-stack">
     {UPPER_MOTION_CONTROLS.map(control=><MotionPullControl key={control.key} label={control.label} value={motionPose[control.key]} min={MOTION_LIMITS[control.key][0]} max={MOTION_LIMITS[control.key][1]} disabled={!motionEnabled} onValueChange={value=>{setMotionAction(control.action);setJoint(control.key,value);}}/>)}
    </div>
    <details className="mj-finger-lab"><summary>手指｜Fingers</summary>
     <div className="mj-hand-presets" role="group" aria-label="Hand gestures｜手勢預設">{HAND_PRESETS.map(h=><Button key={h.id} variant="ghost" disabled={!motionEnabled} onClick={()=>{setMotionAction('wristExtension');const current=motionTargetRef.current,same=(g:Partial<MotionPose>)=>DIGIT_KEYS.every(k=>Math.abs(current[k]-(g[k]??0))<1);playGesture(h.id==='open'&&same(h.pose)?{}:h.pose);}}><span className="mj-bi"><b>{h.en}</b><small>{h.label}</small></span></Button>)}</div>
     <div className="mj-hand-speed" role="group" aria-label="Gesture speed｜手勢速度">{([['Slow','慢',1200],['Medium','中',500],['Fast','快',250]] as const).map(([en,name,ms])=><Button key={name} variant="ghost" aria-pressed={gestureMs===ms} onClick={()=>setGestureMs(ms)}><span className="mj-bi"><b>{en}</b><small>{name}</small></span></Button>)}</div>
    </details>
    <small className="mj-motion-note">0° 為人體放鬆中立位；正負角度代表相反方向。所有角度都可以直接拖動，毋須先選動作。</small>
    <MotionAnatomyPanel anatomy={UPPER_ACTION_ANATOMY[motionAction]} onInspect={inspectMotionStructure}/>
   </section>}
   </div></details>
  </aside>
  <Button variant="ghost" className="mobile-only mobile-system-trigger glass" onClick={()=>{setMobileMotionOpen(false);openPanel('layers');}} aria-label="開啟系統面板"><Layers3 size={18}/> Systems｜系統</Button>
  {!microAtlas&&<Button variant="ghost" className="mobile-only mobile-motion-trigger glass" aria-expanded={mobileMotionOpen} aria-controls="motion-workspace" onClick={()=>{setMobileMotionOpen(v=>!v);setPanel(null);setDetails(false);}}>Tools｜工具 <Activity size={18}/></Button>}
  {atlas&&flow.ui&&phone&&!microAtlas&&panel===null&&!details&&<BloodFlowControls sheet flow={flow} parts={atlas.parts} selected={state.selected} sex={state.sex} moving={flowMoving}/>}
  {!microAtlas&&!error&&<FoxLoader progress={progress} trouble={(loadStatus?.failed.length??0)>0||(atlas?.unavailable?.length??0)>0}/>}
  {!microAtlas&&!error&&<LoadBar progress={progress} failed={loadStatus?.failed??[]} unavailable={atlas?.unavailable??[]} busy={!!loadStatus?.busy} onRetry={()=>setRetryNonce(n=>n+1)}/>}
  {!microAtlas&&error&&<div className="loading glass error" role="alert"><p>{error}</p><Button variant="ghost" onClick={()=>location.reload()}>重新載入檢視器</Button></div>}
  {!microAtlas&&!error&&notice&&<div className="loading glass notice background-loading" role="status"><p>{notice}</p><Button variant="ghost" size="sm" onClick={()=>setNotice('')} aria-label="關閉提示"><X size={14}/></Button></div>}
  {!microAtlas&&atlas&&(state.selected.length>0||!!state.isolate||toolHist.current.past.length>0)&&<SelectionToolbar count={state.selected.length} isolated={!!state.isolate} faded={state.selected.length>0&&state.selected.every(id=>state.fadedParts?.includes(id))} context={state.selected.length>0&&!!state.fadedParts?.length&&atlas.parts.filter(p=>!state.selected.includes(p.id)&&!state.hiddenParts?.includes(p.id)).every(p=>state.fadedParts?.includes(p.id))} canCut={canCut} canUndo={toolHist.current.past.length>0} canRedo={toolHist.current.future.length>0} undoCount={toolHist.current.past.length} redoCount={toolHist.current.future.length} anyChange={!!state.isolate||!!state.hiddenParts?.length||!!state.hiddenNerves?.length||!!state.fadedParts?.length} onTool={runTool}/>}
  <Sheet open={!microAtlas&&details&&(selectedParts.length>0||!!externalNerve)} modal={false} disablePointerDismissal onOpenChange={open=>{setDetails(open);if(!open)setExternalNerve(null);}}><SheetContent initialFocus={detailTitle} className={`detail-sheet glass ${state.isolate?'is-isolated':''}`} showCloseButton={true}><div className="detail-header" data-lung-cat={lungCat?.key} style={lungCat?{'--cat':lungCat.light,'--catd':lungCat.dark} as React.CSSProperties:undefined}><div className="detail-accent" style={{background:lungCat?lungCat.light:system?.color}}/>{lungCat&&<div className="lung-card-cat"><i className="lung-cat-letter" aria-hidden="true">{lungCat.letter}</i><span>{lungCat.cardEn}｜{lungCat.cardZh}</span></div>}<div className="eyebrow">{profile?.category??system?.name??'ANATOMY'}</div><SheetTitle ref={detailTitle} tabIndex={-1} className="structure-title">{profile?.english??chosen?.name??externalNerve}{profile?.chinese&&<span className="structure-title-zh">{profile.chinese}</span>}</SheetTitle><PronounceButton name={profile?.english??chosen?.name??externalNerve??''}/></div><div className="detail-scroll" key={`${externalNerve??chosen?.id}-${state.isolate}`}>{selView&&(!selView.drawn||!selView.inView)&&<p className="out-of-view-hint" role="status">不在目前視野，按「對準」查看</p>}{scope&&<div className="scope-row" data-scope={scope}><span>Scope<small>範圍</small></span><b>{SCOPE_LABEL[scope][0]}<small>{SCOPE_LABEL[scope][1]}</small></b></div>}{profile?.facts&&profile.facts.length>0&&<div className="bilingual-facts">{profile.facts.map((fact,i)=><div className="bilingual-fact" key={`${fact.labelEn}-${i}`}><div className="fact-label">{fact.labelEn}<span>{fact.labelZh}</span></div><div className="fact-value">{!lungLinkOnly(fact)&&<>{fact.valueEn}{fact.valueZh&&<span>{fact.valueZh}</span>}</>}{fact.links&&fact.links.length>0&&atlas&&<div className="fact-links" role="group" aria-label={fact.labelZh}>{fact.links.map(n=>{const t=lungLinkTarget(atlas,n,lungSide==="both"?undefined:lungSide);if(!t)return null;const lp=structureProfile(t.name,t.system as SystemId,t);return <button type="button" key={n} className="fact-link" style={(()=>{const c=LUNG_CATEGORY[(lungCategoryOf(n)??profile?.lungCategory) as LungCategoryKey];return c?{'--cat':c.light,'--catd':c.dark} as React.CSSProperties:undefined;})()} onClick={()=>openLungLink(n)}><span>{lp.english}</span>{lp.chinese&&<small>{lp.chinese}</small>}</button>;})}</div>}</div></div>)}</div>}<div className="structure-meta compact-meta">{selected&&!/^(?:Impression|Part of lobe|Lung structure|Lobe of lung)｜/.test(profile?.category??'')&&<span>Anatomical depth｜解剖深度<strong>{anatomyDepth(selected)}</strong></span>}</div>{!externalNerve&&memberParts.length>1&&<div className="member-list"><h3>Included structures｜包含的構造</h3>{memberParts.slice(0,50).map(p=>{const mp=structureProfile(p.name,p.system,p);return <Button variant="ghost" key={p.id} onClick={()=>choosePart(p.id)}><span>{mp.english}{mp.chinese&&<small>{mp.chinese}</small>}</span>{scopeOf(p.name,[p.id])==='summary'&&<span className="scope-tag" title="範圍：摘要">摘要</span>}<ChevronRight size={14}/></Button>})}{selectedParts.length>50&&<p>And {selectedParts.length-50} more modeled pieces.</p>}</div>}</div>{atlasReference&&<div className="detail-reference-bar"><span>FMA ID <strong>{atlasReference}</strong></span><a href="https://lifesciencedb.jp/bp3d/" target="_blank" rel="noreferrer">BodyParts3D database <ArrowUpRight size={12}/></a></div>}<div className={`detail-actions${flowTarget?' has-flow':''}`}>{externalNerve&&<><Button className="primary-action" title="Focus / 放大" onClick={focusSelected}><Focus size={15}/><span>Focus<small>放大</small></span></Button><Button className={`primary-action ${state.isolate?'active':''}`} title={state.isolate?'Show surrounding anatomy':'Isolate structure'} onClick={()=>setState(s=>({...s,isolate:!s.isolate,explode:0}))}><span>{state.isolate?'Unisolate':'Isolate'}<small>{state.isolate?'顯示周圍':'單獨顯示'}</small></span></Button><Button variant="ghost" className="hide-structure-action" title="Hide structure｜隱藏此構造" onClick={hideNerve}><EyeOff size={15}/><span>Hide<small>隱藏</small></span></Button></>}{flowTarget&&<Button variant="ghost" className="primary-action flow-play" title="Play pathway｜播放走向" onClick={()=>setFlowOpen({limb:flowTarget.limb,mode:flowTarget.mode,step:flowTarget.step,highlight:flowTarget.highlight})}><Play size={15}/><span>Play pathway<small>播放走向</small></span></Button>}<Button variant="ghost" className="secondary-action" title="Deselect｜取消選取" onClick={()=>{setState(s=>({...s,selected:[],isolate:false}));setExternalNerve(null);setDetails(false);}}><span>Deselect<small>取消選取</small></span></Button></div></SheetContent></Sheet>
  <Sheet open={about} onOpenChange={setAbout}><SheetContent className="about-sheet glass"><div className="eyebrow">SOURCE & SCOPE</div><SheetTitle className="structure-title">A body, revealed.</SheetTitle><SheetDescription>Explore the adult male reference anatomy from BodyParts3D.</SheetDescription><div className="about-copy"><p><strong>Male · BodyParts3D</strong><br/>2,234 individual meshes and 3,432 named concepts from an adult male reference anatomy.</p><p>This reference does not contain every human structure or variation. Named concepts can contain multiple pieces; each source mesh is rendered once.</p><p>Colors and system groupings are designed for exploration. The geometry is simplified for the web, and short explanations provide general educational context. This is an anatomical reference, not a diagnostic or surgical tool.</p><p><strong>肌肉分層</strong><br/>{MUSCLE_LAYER_SOURCE}</p><FoxCornerSwitch/><h3>Source</h3><p><strong>小狐狸圖像</strong><br/>載入動畫與右下角書桌畫面的小狐狸圖像：使用者提供。</p><p><strong>英文發音</strong><br/>音標取自英文維基詞典（Wiktionary，CC BY-SA 4.0）；真人錄音取自維基共享資源（Wikimedia Commons），每一段的作者與授權顯示在該名稱的「音標／查字典」裡；沒有錄音的字由瀏覽器語音朗讀，標示為「發音待校對」。不使用也不複製牛津、劍橋或韋氏字典的內容，「查字典」只是連結。</p><p>BodyParts3D, © The Database Center for Life Science. The main whole-body atlas is used under CC Attribution 4.0 International.</p><p><strong>Facial muscle supplement</strong><br/>47 registered facial and masticatory muscle meshes originate from the official BodyParts3D 3.0 95% polygon-reduction archive and remain licensed under CC BY-SA 2.1 Japan. They were similarity-registered to the newer head coordinate frame for educational visualization.</p><p><strong>Joint and cervical vessel supplement</strong><br/>Z-Anatomy — The open source atlas of anatomy — CC BY-SA 4.0. Derived from BodyParts3D — The Database Center for Life Science — CC BY-SA 2.1 Japan. Source cartilage material labels are transferred to the atlas bones; joint tissue positions are registered and animated for illustration, not measured cartilage thickness or physiological constraints. Eight cervical artery and vein meshes are registered to the atlas and share one motion field to preserve branch continuity. Adapted mesh data remains CC BY-SA 4.0.</p><a href="https://github.com/LluisV/Z-Anatomy" target="_blank" rel="noreferrer">Z-Anatomy (official repository): joint tissues and nerves</a><a href="https://github.com/nqwrc/3d-anatomy" target="_blank" rel="noreferrer">Cervical vessel source</a><h3>Detail atlases</h3><p><strong>Brain</strong><br/>Brain Project neuroanatomy assets derived from open anatomical sources. Distributed under CC BY-SA 4.0.</p><p><strong>Eye</strong><br/>Layered eyeball: <em>3D Reference Object Library, eye-male-left, v1.3</em>, HuBMAP / Human Reference Atlas (built from the Visible Human male data set). Licensed under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>. Modified: simplified, scaled and registered onto the BodyParts3D left eyeball, structures renamed. Not mirrored: only the left eye is shown and there is no right-eye model.<br/>Orbit, extraocular muscles, nerves, lacrimal apparatus, visual pathway and orbital bones: BodyParts3D 4.0, CC BY 4.0. Modified where they meet the eyeball: the tendons of the four rectus muscles are drawn back to their insertion distances, muscle surfaces are lifted clear of the sclera, and the front end of the optic nerve is bent to the optic disc.</p><p><strong>Stomach</strong><br/>Stomach, abdominal oesophagus and first part of the duodenum: BodyParts3D 4.0, CC BY 4.0. Modified: the stomach surface is subdivided for smoothness and the neighbouring tubes are cut with a plane. The regions and markings of the stomach are schematic labels placed on the same surface. Vessels, spleen and pancreas: BodyParts3D 4.0, CC BY 4.0. Vagus nerves: Z-Anatomy, CC BY-SA 4.0 (derived from BodyParts3D, CC BY-SA 2.1 Japan), cut at the neck. Oesophageal plexus, celiac ganglia and splanchnic nerves, and the short and posterior gastric vessels, anterior vagal trunk, anterior gastric branches and celiac plexus, are built by this project (the last group as schematic tubes).</p><p><strong>Ear</strong><br/>Membranous labyrinth (utricle, saccule, semicircular ducts and ampullae): <a href="https://github.com/pydsgz/IEMap" target="_blank" rel="noreferrer">IE-Map</a> human inner-ear surface meshes, CC BY 4.0, registered onto the OpenEar specimen by a rigid transform. Ossicles, tympanic membrane, bony labyrinth, scala tympani, facial nerve, chorda tympani and cochlear nerve: <a href="https://doi.org/10.5281/zenodo.4362584" target="_blank" rel="noreferrer">OpenEar example set (specimen Delta)</a>, CC BY 4.0. Modified: placed beside the auricle, the labyrinth cast divided into vestibule, canals and scala vestibuli, window patches cut from the surfaces; the facial and cochlear nerve meshes slimmed towards their own centre lines. Auricle: BodyParts3D 4.0, CC BY 4.0, modified: smoothed by subdividing the mesh (415 to 5,632 vertices). The external acoustic meatus and the pharyngotympanic tube are schematic tubes built by this project. Not mirrored: only the right ear is shown. The sources come from different people, so the parts are not the measurements of one ear.</p><a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html" target="_blank" rel="noreferrer">Dataset license <ArrowUpRight size={14}/></a><a href="https://creativecommons.org/licenses/by-sa/2.1/jp/" target="_blank" rel="noreferrer">Facial supplement license <ArrowUpRight size={14}/></a><a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html" target="_blank" rel="noreferrer">Original geometry & metadata <ArrowUpRight size={14}/></a><a href="https://academic.oup.com/nar/article/37/suppl_1/D782/1000752" target="_blank" rel="noreferrer">Read the source publication <ArrowUpRight size={14}/></a></div></SheetContent></Sheet>
 {flowOpen&&atlas&&<Suspense fallback={null}>{flowOpen.limb==='upper'?<UpperLimbFlow atlas={atlas} onClose={()=>setFlowOpen(null)} initialMode={flowOpen.mode} initialStep={flowOpen.step} highlight={flowOpen.highlight}/>:<LowerLimbFlow atlas={atlas} onClose={()=>setFlowOpen(null)} initialMode={flowOpen.mode} initialStep={flowOpen.step} highlight={flowOpen.highlight}/>}</Suspense>}
 </main>;
}
