import type {RegionKey} from '../mj-region-bar';

/** "What if" of the 3D home: everyday actions. Picking one moves the camera to its region and explains which muscles work and which nerves drive them. Text is our own wording from public anatomy references; where the site already has an animation the card links to it. */
export interface WhatIfAction{
 id:string;zh:string;en:string;
 /** region button the camera goes to */
 region:RegionKey;
 /** one-line summary of what happens */
 text:string;
 muscles:string;
 nerves:string;
 /** an existing animation or detail page, when there is one */
 animation?:{href:string;zh:string;en:string};
}
export const WHATIF_ACTIONS:WhatIfAction[]=[
 {id:'breathe',zh:'深吸一口氣',en:'Breathe in',region:'chest',
  text:'橫膈收縮並往下降，肋骨被肋間肌往上外方帶開，胸腔的容積變大，空氣就被吸進肺。',
  muscles:'橫膈、外肋間肌',nerves:'膈神經（C3–C5）支配橫膈；肋間神經支配肋間肌'},
 {id:'heartbeat',zh:'心臟跳一下',en:'One heartbeat',region:'chest',
  text:'竇房結先發出訊號，兩個心房收縮；訊號在房室結稍微延遲，再沿房室束與浦金氏纖維傳到心室，心室接著收縮。',
  muscles:'心房肌、心室肌（心肌）',nerves:'心臟自己有傳導系統；交感神經使心跳加快，迷走神經（副交感）使心跳變慢',
  animation:{href:'#/organ/heart',zh:'開啟心臟詳細模式',en:'Open the heart'}},
 {id:'swallow',zh:'吞下一口水',en:'Swallow',region:'head',
  text:'舌把水往後推，軟腭上提封住鼻咽，喉往上前移、會厭蓋住喉口，咽縮肌由上往下依序收縮，把水送進食道。',
  muscles:'舌肌、軟腭肌、咽縮肌、舌骨上肌群',nerves:'舌咽神經、迷走神經（咽與軟腭）、舌下神經（舌）、三叉神經（下頜舌骨肌與二腹肌前腹）',
  animation:{href:'#/animation/swallow',zh:'播放吞嚥動畫',en:'Play the swallow animation'}},
 {id:'fist',zh:'握緊拳頭',en:'Make a fist',region:'upper',
  text:'前臂的屈指肌把手指彎向掌心，手內在肌幫忙讓手指彎得更緊，拇指再壓在其他手指上。',
  muscles:'指淺屈肌、指深屈肌、拇長屈肌、手內在肌',nerves:'正中神經支配大部分前臂屈肌；尺神經支配尺側腕屈肌、指深屈肌的尺側半與多數手內在肌'},
 {id:'kneejerk',zh:'敲一下膝蓋',en:'Knee jerk',region:'lower',
  text:'敲擊髕韌帶使股四頭肌被瞬間拉長，感覺訊號經股神經傳到脊髓腰段，在脊髓內直接傳給運動神經元，股四頭肌就收縮、小腿往前踢。',
  muscles:'股四頭肌（股直肌、股內側肌、股外側肌、股中間肌）',nerves:'股神經（L2–L4）；反射主要經過 L3–L4 脊髓節'},
 {id:'tiptoe',zh:'踮起腳尖',en:'Stand on tiptoe',region:'lower',
  text:'小腿後側的肌肉經跟腱拉起腳跟，身體重量落在前腳掌。',
  muscles:'腓腸肌、比目魚肌',nerves:'脛神經（主要來自 S1–S2）'},
];
