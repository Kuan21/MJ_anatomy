# 主畫面搜尋仍找不到的必考結構（2026-12-29）

- **來源：** `docs/bugfix-verify-2026-12-29.md` 的 RG-06。原本 284 項找不到；main `b4802009`（已含 #769）重算後仍有 57 項：頭頸 42 項、腹部 15 項。
- **方法：** 直接用網站的搜尋程式（`app/mj-search.ts` 的 `buildSearchIndex`、`querySearchIndex`），建索引的資料與主畫面相同（圖譜、臉部、補充、女性、漿膜、自建模型與 `search-extras`）。每項分別用英文名、中文名各搜一次，取前 5 筆。前 5 筆裡沒有同名結構，就算「找不到」。
- **最後一欄：** 「搜尋目前最接近的結果」是英文名搜尋的第一筆，用來判斷該改哪裡：
  - 是同義詞，加別名即可。例如「Internal laryngeal nerve」的第一筆是「上喉神經內支」，加別名就能找到。
  - 只有一側，模型或名稱缺另一側。例如「左大腸彎」，結果只有右側。
  - 是整體概念，可以指到器官詳細模式或一組結構，例如大腦動脈環、硬腦膜靜脈竇。
  - 「（無）」代表模型裡沒有對應結構，要新增模型，或在搜尋結果指引使用者到相關的詳細模式。
- **範圍：** 名稱只列結構名稱與類型，不含任何說明文字或出處。

## 目前狀態（2026-12-29 第四次重跑，main `1aa84e53`）

**57 項都已處理：47 項中英文都找得到，10 項顯示「站上還沒有這個結構的模型」。**

- **方法：** 正式 build，模型全部載入後，在主畫面搜尋框把每項的英文名、中文名各搜一次。
- **頭頸 42 項：**
  - 32 項找得到：14 項加同義名，18 項以「最接近的結構」指到組成它的結構（#853、#855）。
  - 10 項沒有模型，搜尋直接說明（#856）。這 10 項見 `docs/headneck-missing-models.md`，之後排模型。
- **腹部 15 項：** 全部找得到。
  - 7 項是器官詳細模式的左側結構，原本被建索引時當成重複而丟掉（#850）。
  - 8 項以「最接近的結構」指到站上已有的結構（#855）。
  - 帶左右或括號說明的寫法，例如「右生殖腺靜脈」「Prevertebral (preaortic) ganglia」，也找得到；有左右的只列同一側（#858）。
- **中英寫法不一致：** 「Internal occipital crest／枕內隆突」在清單上中英不一致，網站依中文對到枕內粗隆，並說明兩者的關係，記在 `docs/headneck-missing-models.md` 的待校正表。

下方兩張表保留原本（main `b4802009`）的結果，供對照。

## 頭頸（42 項，交頭頸模型）

| # | 英文名稱 | 中文名稱 | 類型 | 搜尋目前最接近的結果 |
|---|---|---|---|---|
| 1 | Arachnoid mater | 蜘蛛膜 | 其他 | （無） |
| 2 | Cerebellomedullary cistern | 小腦延腦池 | 腔隙 | （無） |
| 3 | Cerebral arterial circle | 大腦動脈環 | 動脈 | （無） |
| 4 | Circle of Willis | 大腦動脈環 | 動脈 | （無） |
| 5 | Cisterna magna | 大池 | 腔隙 | （無） |
| 6 | Corpora quadrigemina | 四疊體 | 腦 | （無） |
| 7 | Dural venous sinuses | 硬腦膜靜脈竇 | 竇 | （無） |
| 8 | Dura mater | 硬腦膜 | 其他 | （無） |
| 9 | Epicranial aponeurosis | 顱頂腱膜 | 筋膜 | Aponeurosis of epicranius 帽狀腱膜 |
| 10 | Epidural space | 硬膜外腔 | 腔隙 | （無） |
| 11 | External laryngeal nerve | 外喉神經 | 神經 | Left external branch of superior laryngeal nerve 左上喉神經外支 |
| 12 | Frontal lobe | 額葉 | 腦 | （無） |
| 13 | Helicotrema | 耳蝸孔 | 耳 | （無） |
| 14 | Internal laryngeal nerve | 內喉神經 | 神經 | Left internal branch of superior laryngeal nerve 左上喉神經內支 |
| 15 | Internal occipital crest | 枕內隆突 | 骨性標誌 | （無） |
| 16 | lateral pterygoid plate | 外翼板 | 骨性標誌 | （無） |
| 17 | Longitudinal fissure | 大腦縱裂 | 腦 | （無） |
| 18 | Meningeal layer | 腦膜層 | 其他 | （無） |
| 19 | meningeal nerve of V3 | 腦膜分支 | 神經 | （無） |
| 20 | Middle meningeal artery | 中腦膜動脈 | 動脈 | Left meningeal branch of maxillary nerve 左上頜神經腦膜支 |
| 21 | Occipitofrontalis | 枕額肌 | 肌肉 | （無） |
| 22 | Olfactory bulb | 嗅球 | 腦 | （無） |
| 23 | Oval window | 卵圓窗 | 耳 | （無） |
| 24 | Paranasal sinuses | 副鼻竇 | 竇 | （無） |
| 25 | Parietal lobe | 頂葉 | 腦 | （無） |
| 26 | Periosteal layer | 骨膜層 | 其他 | （無） |
| 27 | Permanent teeth | 恆齒 | 口腔 | （無） |
| 28 | Pia mater | 軟腦膜 | 其他 | （無） |
| 29 | Pterygoid plexus | 翼靜脈叢 | 靜脈 | （無） |
| 30 | Pterygoid venous plexus | 翼靜脈叢 | 靜脈 | （無） |
| 31 | Round window | 圓窗 | 耳 | （無） |
| 32 | Subarachnoid space | 蜘蛛膜下腔 | 腔隙 | （無） |
| 33 | temporalis nerve | 顳肌神經 | 神經 | Left temporalis 左顳肌 |
| 34 | Temporal lobe | 顳葉 | 腦 | （無） |
| 35 | Terminal sulcus | 界溝 | 口腔 | （無） |
| 36 | Musculus uvulae | 懸壅垂肌 | 肌肉 | （無） |
| 37 | Vitreous humor | 玻璃狀液 | 眼 | （無） |
| 38 | Zonular fibers | 小帶纖維 | 韌帶 | （無） |
| 39 | Cervicothoracic ganglion | 頸胸神經節 | 神經節 | （無） |
| 40 | Deep branch of transverse cervical artery | 頸橫動脈深支 | 動脈 | Left dorsal scapular artery 左肩胛背動脈 |
| 41 | Diencephalon | 間腦 | 腦 | （無） |
| 42 | Superficial branch of transverse cervical artery | 頸橫動脈淺支 | 動脈 | Left superficial cervical artery 左頸淺動脈 |

## 腹部（15 項，交效能與版面）

| # | 英文名稱 | 中文名稱 | 類型 | 搜尋目前最接近的結果 |
|---|---|---|---|---|
| 1 | Left colic flexure | 左大腸彎 | 器官 | Right colic flexure 右結腸彎曲 |
| 2 | Visceral peritoneum | 臟層腹膜 | 腹膜 | （無） |
| 3 | Gonadal artery | 生殖腺動脈 | 動脈 | （無） |
| 4 | Deep circumflex iliac artery | 深旋髂動脈 | 動脈 | Left deep circumflex iliac vein 左深旋髂靜脈 |
| 5 | Right gonadal vein | 右生殖腺靜脈 | 靜脈 | （無） |
| 6 | Left gonadal vein | 左生殖腺靜脈 | 靜脈 | （無） |
| 7 | Left lumbar trunk | 左腰幹 | 淋巴 | Right lumbar trunk 右腰幹 |
| 8 | Left crus of diaphragm | 橫膈左腳 | 肌肉 | Right crus of diaphragm 橫膈右腳 |
| 9 | Left hypochondriac region | 左季肋區 | 腹部分區 | Right hypochondriac region 右季肋區 |
| 10 | Left lumbar region (flank) | 左腰區 | 腹部分區 | Right lumbar region (flank) 右腰區 |
| 11 | Left inguinal region (groin) | 左腹股溝區 | 腹部分區 | Right inguinal region (groin) 右腹股溝區 |
| 12 | Left triangular ligament | 左三角韌帶 | 腹膜 | Right triangular ligament 右三角韌帶 |
| 13 | Ureterovesical junction (entrance to bladder) | 輸尿管膀胱連接部 | 器官 | （無） |
| 14 | Thoracic splanchnic nerves | 胸內臟神經 | 神經 | Left least splanchnic nerve 左最小內臟神經 |
| 15 | Prevertebral (preaortic) ganglia | 椎前神經節 | 神經節 | （無） |
