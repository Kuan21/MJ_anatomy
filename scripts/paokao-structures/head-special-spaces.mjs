// Special spaces of the head (user 2026-12-19): the soft palate, the fauces, the nasal cavity (right and left) and the laryngeal inlet. They are NOT drawn as made-up solids: the viewer shows the real
// structures that bound them (the SpaceDef entries in app/mj-spaces.ts), the others faded, like the other special regions. What is stored here is only what a space needs to exist as a structure:
// its name, its data card (boundaries, location, contents), and a small marker body at the measured middle of the space (kind 'space' is never drawn). Positions were measured on the meshes of the model
// (metres; x is the patient's left, y up, z forward); the marker is a 6 mm ball.
const SPACES = {
 "Right nasal cavity": {
  "zh": "右鼻腔",
  "at": [
   -0.0085,
   1.578,
   0.04
  ],
  "card": {
   "origin": [
    "The space on each side of the nasal septum, between the nostril in front and the choana behind: bounded medially by the nasal septum (the perpendicular plate of the ethmoid, the vomer and the septal cartilage), laterally by the lateral wall with the conchae (maxilla, ethmoid, inferior concha, lacrimal and palatine bones), above by the nasal bone and the cribriform plate and below by the hard palate",
    "鼻中隔兩側、前起鼻孔、後至後鼻孔的空間：內側界是鼻中隔（篩骨垂直板、犁骨與鼻中隔軟骨），外側界是帶有鼻甲的外側壁（上頜骨、篩骨、下鼻甲、淚骨與顎骨），上界是鼻骨與篩板，下界是硬顎"
   ],
   "course": [
    "The superior, middle and inferior nasal conchae divide the lateral wall into the superior, middle and inferior meatuses; the paranasal sinuses and the nasolacrimal duct open into them",
    "上、中、下鼻甲把外側壁分成上、中、下鼻道；鼻竇與鼻淚管開口於這些鼻道"
   ],
   "supply": [
    "It warms, moistens and filters the air; the roof carries the olfactory mucosa, and the front of the septum (Little area) is a common bleeding site because several arteries meet there",
    "負責使吸入的空氣變暖、潮濕並過濾；頂部有嗅黏膜，鼻中隔前部（利特爾區）有多條動脈會合，是常見的鼻出血處"
   ]
  }
 },
 "Left nasal cavity": {
  "zh": "左鼻腔",
  "at": [
   0.0085,
   1.578,
   0.04
  ],
  "card": {
   "origin": [
    "The space on each side of the nasal septum, between the nostril in front and the choana behind: bounded medially by the nasal septum (the perpendicular plate of the ethmoid, the vomer and the septal cartilage), laterally by the lateral wall with the conchae (maxilla, ethmoid, inferior concha, lacrimal and palatine bones), above by the nasal bone and the cribriform plate and below by the hard palate",
    "鼻中隔兩側、前起鼻孔、後至後鼻孔的空間：內側界是鼻中隔（篩骨垂直板、犁骨與鼻中隔軟骨），外側界是帶有鼻甲的外側壁（上頜骨、篩骨、下鼻甲、淚骨與顎骨），上界是鼻骨與篩板，下界是硬顎"
   ],
   "course": [
    "The superior, middle and inferior nasal conchae divide the lateral wall into the superior, middle and inferior meatuses; the paranasal sinuses and the nasolacrimal duct open into them",
    "上、中、下鼻甲把外側壁分成上、中、下鼻道；鼻竇與鼻淚管開口於這些鼻道"
   ],
   "supply": [
    "It warms, moistens and filters the air; the roof carries the olfactory mucosa, and the front of the septum (Little area) is a common bleeding site because several arteries meet there",
    "負責使吸入的空氣變暖、潮濕並過濾；頂部有嗅黏膜，鼻中隔前部（利特爾區）有多條動脈會合，是常見的鼻出血處"
   ]
  }
 },
 "Soft palate": {
  "zh": "軟顎",
  "at": [
   0,
   1.5515,
   0.016
  ],
  "card": {
   "origin": [
    "The back, movable part of the palate: it continues backwards from the hard palate (the palatine bones) and ends in a free edge with the uvula in the middle; its sides run down into the palatoglossal and palatopharyngeal arches",
    "口蓋後方、可活動的部分：由硬顎（顎骨）向後延續，後緣游離，正中是懸雍垂；兩側向下連到顎舌弓與顎咽弓"
   ],
   "course": [
    "It is a fold of mucous membrane that holds a sheet of fibrous tissue (the palatine aponeurosis) and the muscles of the palate (levator and tensor veli palatini, palatoglossus, palatopharyngeus, musculus uvulae); it hangs between the nasopharynx above and the oropharynx below",
    "是一片黏膜皺襞，內含纖維性的顎腱膜與顎肌（提顎帆肌、張顎帆肌、顎舌肌、顎咽肌、懸雍垂肌）；介於上方的鼻咽與下方的口咽之間"
   ],
   "supply": [
    "On swallowing it is raised by the levator veli palatini and tensed by the tensor veli palatini and shuts the nasopharynx; it is supplied by the greater and lesser palatine nerves, the pharyngeal plexus and the ascending palatine and the greater and lesser palatine arteries",
    "吞嚥時由提顎帆肌抬高、張顎帆肌拉緊，關閉鼻咽；感覺由大、小顎神經與咽叢供應，血液來自升顎動脈與大、小顎動脈"
   ]
  }
 },
 "Fauces": {
  "zh": "咽門",
  "at": [
   0,
   1.544,
   0.023
  ],
  "card": {
   "origin": [
    "The opening between the mouth and the oropharynx: bounded above by the soft palate and the uvula, below by the back of the tongue (the root of the tongue), and at the sides by the palatoglossal arches (the front pillars) and the palatopharyngeal arches (the back pillars)",
    "口腔通往口咽的開口：上界是軟顎與懸雍垂，下界是舌背後部（舌根），兩側是顎舌弓（前柱）與顎咽弓（後柱）"
   ],
   "course": [
    "The palatine tonsil lies in the recess between the two arches on each side",
    "兩側顎舌弓與顎咽弓之間的凹處是顎扁桃"
   ],
   "supply": [
    "The tongue, the soft palate and the pharyngeal wall close it in swallowing; the nerves are the glossopharyngeal (taste and sensation of the back of the tongue and the tonsil) and the lesser palatine nerves, the blood comes from the tonsillar branch of the facial artery and the ascending pharyngeal and lingual arteries",
    "吞嚥時由舌、軟顎與咽壁把它封閉；感覺由舌咽神經（舌後部與扁桃的味覺與感覺）與小顎神經供應，血液來自顏面動脈的扁桃支、升咽動脈與舌動脈"
   ]
  }
 },
 "Laryngeal inlet": {
  "zh": "喉口",
  "at": [
   0,
   1.505,
   0.004
  ],
  "card": {
   "origin": [
    "The opening of the larynx into the pharynx: bounded in front by the epiglottis, at the sides by the aryepiglottic folds, and behind by the arytenoid cartilages with the interarytenoid notch",
    "喉通往咽的開口：前界是會厭，兩側是杓會厭襞，後界是杓狀軟骨與杓間切跡"
   ],
   "course": [
    "It slopes down and backwards and faces up and backwards into the laryngopharynx; below it lies the vestibule of the larynx",
    "開口斜向後下，朝上後方通向喉咽；其下是喉前庭"
   ],
   "supply": [
    "It is closed in swallowing by the epiglottis folding back and the aryepiglottic folds drawing together, which keeps food out of the airway; the mucous membrane is supplied by the internal laryngeal nerve (vagus) and the superior laryngeal artery",
    "吞嚥時會厭向後摺下、杓會厭襞互相靠攏而關閉，使食物不入氣道；黏膜由內喉神經（迷走神經）與上喉動脈供應"
   ]
  }
 },
 "Oral vestibule": {
  "zh": "口腔前庭",
  "at": [
   0,
   1.535,
   0.082
  ],
  "card": {
   "origin": [
    "The slit-like space of the mouth between the teeth and gums inside and the lips and cheeks outside; it continues into the oral cavity proper behind the last molar",
    "口腔中位於內側牙齒與牙齦、外側唇與頰之間的裂隙狀空間；在最後一顆臼齒後方與固有口腔相通"
   ],
   "course": [
    "The mucous membrane turns from the lips and cheeks onto the gums in the vestibular fornices; the duct of the parotid gland opens opposite the second upper molar",
    "黏膜由唇與頰轉折到牙齦處形成前庭穹窿；腮腺管開口在上顎第二大臼齒對面"
   ],
   "supply": [
    "The sensation of the lips and cheeks is carried by the infraorbital, mental and buccal nerves (trigeminal); the blood comes from the labial branches of the facial artery and the buccal and alveolar arteries",
    "唇與頰的感覺由眶下神經、頦神經與頰神經（三叉神經）傳遞；血液來自顏面動脈的唇支及頰動脈、齒槽動脈"
   ]
  }
 },
 "Right piriform recess": {
  "zh": "右梨狀隱窩",
  "at": [
   -0.0105,
   1.492,
   -0.0035
  ],
  "card": {
   "origin": [
    "The small pocket of the laryngopharynx on each side of the laryngeal inlet: its medial wall is the aryepiglottic fold, its lateral wall the thyroid cartilage and the thyrohyoid membrane",
    "喉咽在喉口兩側的小凹袋：內側壁是杓會厭襞，外側壁是甲狀軟骨與甲狀舌骨膜"
   ],
   "course": [
    "It runs down from the level of the hyoid bone to the lower border of the cricoid cartilage, where the pharynx becomes the oesophagus; the internal laryngeal nerve lies just under its mucous membrane",
    "由舌骨高度往下到環狀軟骨下緣，在此咽移行成食道；內喉神經緊貼在它的黏膜下"
   ],
   "supply": [
    "Food and fluid pass down through it to the oesophagus in swallowing; a swallowed fish bone can lodge here and injure the internal laryngeal nerve",
    "吞嚥時食物與液體由此向下進入食道；誤吞的魚刺可能卡在這裡並傷到內喉神經"
   ]
  }
 },
 "Left piriform recess": {
  "zh": "左梨狀隱窩",
  "at": [
   0.0105,
   1.492,
   -0.0035
  ],
  "card": {
   "origin": [
    "The small pocket of the laryngopharynx on each side of the laryngeal inlet: its medial wall is the aryepiglottic fold, its lateral wall the thyroid cartilage and the thyrohyoid membrane",
    "喉咽在喉口兩側的小凹袋：內側壁是杓會厭襞，外側壁是甲狀軟骨與甲狀舌骨膜"
   ],
   "course": [
    "It runs down from the level of the hyoid bone to the lower border of the cricoid cartilage, where the pharynx becomes the oesophagus; the internal laryngeal nerve lies just under its mucous membrane",
    "由舌骨高度往下到環狀軟骨下緣，在此咽移行成食道；內喉神經緊貼在它的黏膜下"
   ],
   "supply": [
    "Food and fluid pass down through it to the oesophagus in swallowing; a swallowed fish bone can lodge here and injure the internal laryngeal nerve",
    "吞嚥時食物與液體由此向下進入食道；誤吞的魚刺可能卡在這裡並傷到內喉神經"
   ]
  }
 }
};

/** A closed ball (UV sphere) of radius r round c: the marker that places a space. */
function ball(c, r, nu = 8, nv = 12) {
  const pos = [], idx = [];
  for (let i = 0; i <= nu; i++) { const th = Math.PI * i / nu; for (let j = 0; j < nv; j++) { const ph = 2 * Math.PI * j / nv; pos.push(c[0] + r * Math.sin(th) * Math.cos(ph), c[1] + r * Math.cos(th), c[2] + r * Math.sin(th) * Math.sin(ph)); } }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * nv + j, b = i * nv + (j + 1) % nv, c2 = (i + 1) * nv + j, d = (i + 1) * nv + (j + 1) % nv; idx.push(a, b, c2, b, d, c2); }
  return {positions: Float32Array.from(pos), indices: Uint32Array.from(idx)};
}

export default function headSpecialSpaces() {
  return Object.entries(SPACES).map(([name, s]) => ({name, zh: s.zh, system: 'connective', kind: 'space', geometry: [ball(s.at, .003)], card: {origin: s.card.origin, course: s.card.course, supply: s.card.supply}, refs: []}));
}
