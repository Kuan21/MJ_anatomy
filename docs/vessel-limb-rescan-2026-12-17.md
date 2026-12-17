# 四肢血管連續性重掃（2026-12-17）

用最新 main（ad62aa54）重跑 `node scripts/audit-vessel-continuity.mjs --segments --regions upper,lower --list`（只讀）。量法：每個血管末端到「下一段相關血管」表面的距離，大於管徑一半即列出。

## 結果

| 區域 | 末端數 | 間隙大於管徑一半 | 其中止於組織 | 其中游離 | 其中已接觸他管 | 示意模型 |
|---|---:|---:|---:|---:|---:|---:|
| 上肢 | 1229 | 54 | 41 | 2 | 9 | 2 |
| 下肢 | 1413 | 38 | 22 | 10 | 3 | 3 |

（「末端狀態」取自血管末端審核：止於組織＝末端 4 mm 內有肌肉或其他組織，畫面上看是血管伸進組織；游離＝4 mm 內沒有組織也沒有同類血管；已接觸他管＝2.5 mm 內有同類血管，但不是這一列的「下一段」。）

## 重要發現

1. **這份間隙清單量的是「每一個末端到相關血管的距離」，不等於主幹斷開。** 左膕動脈與左股動脈的網格在高度上重疊 10 mm（股動脈下緣 y＝0.549、膕動脈上緣 y＝0.559），3D 近看主幹是連續的。清單中的「17.3 mm」是膕動脈網格上一條 28 mm 長的細分支，上端游離，下一段相關血管（股動脈）在 17.3 mm 外，不是主幹本身。
2. 92 處中：游離 12 處（4 mm 內沒有任何組織或同類血管）；止於組織 63 處（末端 4 mm 內有肌肉、筋膜等，只開血管層時看起來也是游離，開著組織時是伸進組織）；已接觸他管 12 處；示意模型 5 處。解剖上該連的（例如正中肘靜脈接貴要靜脈與頭靜脈、膕靜脈接股靜脈、脛後靜脈與腓靜脈互通）要接；分支小血管伸進肌肉的，只需要把末端收圓。兩種要分開處理。
3. **動脈接靜脈的錯接：** 補接與橋接一律只在同類型（動脈對動脈、靜脈對靜脈）的血管之間找目標（`scripts/audit-vessel-ends.mjs`、`scripts/lib/vessel-segments.mjs` 的格網依動靜脈分開）。用網格表面距離重量，18 條 6 mm 以上的連接管遠端，沒有一條比同類血管更靠近另一類血管。先前「8 條」是用網格頂點距離量的，動靜脈伴行（膕動脈與膕靜脈相距不到 1 mm）加上網格頂點稀疏而誤判。
4. **試作：把主幹級血管的補接上限由「2 mm＋3 倍管徑」放寬到「3 mm＋6 倍管徑」**（膕動脈、膕靜脈、股深動脈、脛後與腓血管、穿動脈、旋股內側動脈）。新增 18 條補接管，逐一在 3D 看過前後：右脛後靜脈與腓靜脈之間的 1 條接得自然；其餘多半是鈍頭、開口沒有收圓的短管（左膕動脈旁、穿動脈、左膕靜脈），或沿著主幹表面走、看不出接上；左腓動脈到脛後動脈的橋接橫過一條靜脈。統一放寬距離的做法不採用，已還原，沒有推送。

前後對照（每張左：main，右：試作）：
[左膕動脈：多出一截鈍頭短管](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/18e4a2dea1302a007a0a7504460e315e749e60ca/limb-vessel-rescan-1217/cmp-FJ2086-post.jpg)　[穿動脈：新增兩條開口短管](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/18e4a2dea1302a007a0a7504460e315e749e60ca/limb-vessel-rescan-1217/cmp-FJ2094-post.jpg)　[右脛後靜脈與腓靜脈：接得自然](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/18e4a2dea1302a007a0a7504460e315e749e60ca/limb-vessel-rescan-1217/cmp-FJ2173-post.jpg)　[左腓動脈橋接橫過一條靜脈](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/18e4a2dea1302a007a0a7504460e315e749e60ca/limb-vessel-rescan-1217/cmp-FJ2187-post.jpg)

## 建議

不用統一規則，改為逐條指定：先列「必須接」的清單（解剖上相連、畫面可見），每條指定末端、目標血管與走向，連接管走血管自己的方向、終點收到目標血管的管徑，末端收圓；再逐條 3D 截圖確認。止於組織的分支小血管另列「末端收圓」，不補接。

## 全表

### 下肢（38 處）

| 血管（末端） | 下一段（相關血管） | 間隙 mm | 管徑 mm | 該分支長度 mm | 末端狀態 |
|---|---|---:|---:|---:|---|
| Right anterior tibial artery | Right anterior tibial recurrent artery | 32.3 | 5.5 | 11.3 | 游離 |
| Left fibular vein | Left posterior tibial vein | 28.9 | 4.9 | 14.6 | 止於組織 |
| Left popliteal vein | Left genicular vein | 28.0 | 4.6 | 13.5 | 止於組織 |
| Left fibular artery | Left posterior tibial artery | 26.7 | 5.7 | 14.9 | 止於組織 |
| Right lateral circumflex femoral vein | Right deep femoral vein | 26.4 | 4.4 | 11.9 | 止於組織 |
| Left lateral circumflex femoral vein | Left deep femoral vein | 25.0 | 4.3 | 7.5 | 止於組織 |
| Right lateral circumflex femoral vein | Right deep femoral vein | 24.8 | 4.2 | 8.9 | 止於組織 |
| Left lateral circumflex femoral vein | Left deep femoral vein | 24.4 | 4.1 | 9.7 | 止於組織 |
| Left fibular vein | Left posterior tibial vein | 24.3 | 4.0 | 9.3 | 止於組織 |
| Right ascending and transverse branches of lateral circumflex femoral artery | Descending branch of right lateral circumflex femoral artery | 24.1 | 3.9 | 11.2 | 止於組織 |
| Right posterior tibial vein | Right fibular vein | 22.9 | 4.1 | 13.5 | 游離 |
| Right deep femoral vein | Set of perforating veins | 20.7 | 4.3 | 8.2 | 游離 |
| Right fibular vein | Right posterior tibial vein | 20.1 | 3.7 | 14.7 | 止於組織 |
| Right ascending and transverse branches of lateral circumflex femoral artery | Descending branch of right lateral circumflex femoral artery | 20.1 | 4.1 | 6.9 | 止於組織 |
| Left lateral superior genicular artery | Left popliteal artery | 18.6 | 3.7 | 6.2 | 止於組織 |
| Left lateral superior genicular artery | Left popliteal artery | 18.4 | 3.7 | 10.5 | 止於組織 |
| Right fibular vein | Right posterior tibial vein | 18.3 | 3.7 | 11.6 | 止於組織 |
| Right lateral superior genicular artery | Right popliteal artery | 18.2 | 3.7 | 10.5 | 止於組織 |
| Right popliteal artery | Right inferior medial genicular artery | 18.2 | 4.1 | 14.2 | 游離 |
| Right ascending and transverse branches of lateral circumflex femoral artery | Descending branch of right lateral circumflex femoral artery | 18.0 | 4.3 | 6.8 | 止於組織 |
| Right deep femoral artery | Right femoral artery | 17.7 | 4.8 | — | 示意模型（未判定） |
| Left deep femoral artery | Left perforating branch of deep femoral artery | 17.6 | 4.7 | — | 示意模型（未判定） |
| Set of perforating arteries | Set of perforating arteries | 17.5 | 4.1 | 11.2 | 游離 |
| Left popliteal artery | Left femoral artery | 17.3 | 3.7 | 28.2 | 游離 |
| Right popliteal vein | Right femoral vein | 16.9 | 4.0 | 20.1 | 游離 |
| Left medial circumflex femoral artery | Left femoral artery | 16.8 | 4.4 | — | 示意模型（未判定） |
| Right popliteal vein | Right anterior tibial vein | 14.9 | 3.8 | 13.7 | 止於組織 |
| Set of perforating arteries | Set of perforating arteries | 14.9 | 4.2 | 9 | 游離 |
| Right popliteal vein | Right small saphenous vein | 12.8 | 3.7 | 9 | 止於組織 |
| Left medial superior genicular artery | Left anterior tibial recurrent artery | 9.8 | 1.9 | 8 | 已接觸他管 |
| Right ascending and transverse branches of lateral circumflex femoral artery | Descending branch of right lateral circumflex femoral artery | 8.1 | 5.0 | 8 | 止於組織 |
| Right popliteal artery | Right anterior tibial artery | 7.8 | 2.8 | 12 | 游離 |
| Left anterior tibial vein | Left anterior tibial vein | 7.6 | 2.8 | 6.7 | 游離 |
| Left genicular vein | Left popliteal vein | 5.8 | 3.6 | 8.8 | 止於組織 |
| Plantar venous arch of left foot | Plantar metatarsal vein | 5.3 | 1.2 | — | 已接觸他管 |
| Left dorsal metatarsal vein | Set of perforating veins | 5.2 | 1.3 | — | 已接觸他管 |
| Left popliteal vein | Left genicular vein | 3.2 | 5.8 | 9.2 | 止於組織 |
| Left anterior tibial vein | Left anterior tibial vein | 2.3 | 4.3 | 16.8 | 止於組織 |

### 上肢（54 處）

| 血管（末端） | 下一段（相關血管） | 間隙 mm | 管徑 mm | 該分支長度 mm | 末端狀態 |
|---|---|---:|---:|---:|---|
| Left median cubital vein | Left basilic vein | 26.5 | 3.9 | 13 | 止於組織 |
| Right median cubital vein | Right cephalic vein | 26.4 | 4.1 | 11.8 | 止於組織 |
| Right median cubital vein | Right basilic vein | 24.9 | 4.1 | 6.6 | 止於組織 |
| Left median cubital vein | Left basilic vein | 21.3 | 4.2 | 6.7 | 止於組織 |
| Pectoral branch of left thoraco-acromial artery | Trunk of left thoraco-acromial artery | 19.3 | 2.8 | 9.1 | 止於組織 |
| Acromial branch of right thoraco-acromial artery | Trunk of right thoraco-acromial artery | 17.9 | 2.5 | 6.5 | 已接觸他管 |
| Right superficial palmar arterial arch | Right first common palmar digital artery | 17.7 | 2.5 | 7.1 | 止於組織 |
| Pectoral branch of right thoraco-acromial artery | Trunk of right thoraco-acromial artery | 16.4 | 2.8 | 6.1 | 止於組織 |
| Left median cubital vein | Left basilic vein | 15.8 | 4.2 | 6.2 | 止於組織 |
| Right anterior circumflex humeral vein | Right axillary vein | 15.0 | 3.8 | 12.1 | 止於組織 |
| Right superficial palmar arterial arch | Right ulnar artery | 13.8 | 2.9 | 10.1 | 已接觸他管 |
| Right median antebrachial vein | Right ulnar vein | 13.8 | 2.1 | 23.7 | 止於組織 |
| Right deep brachial artery | Right brachial artery | 13.3 | 2.4 | 9.6 | 游離 |
| Dorsal venous network of left hand | Left cephalic vein | 12.2 | 2.3 | 10.4 | 止於組織 |
| Right superior ulnar collateral artery | Right brachial artery | 12.2 | 2.6 | 8.7 | 止於組織 |
| Proper palmar digital vein of left little finger | Proper palmar digital vein of left little finger | 12.0 | 1.7 | 6.6 | 止於組織 |
| Left ulnar vein | Left median antebrachial vein | 11.7 | 2.4 | 13.4 | 游離 |
| Set of dorsal metacarpal arteries | Set of dorsal digital arteries | 10.8 | 1.9 | 7.3 | 止於組織 |
| Proper palmar digital vein of left middle finger | Proper palmar digital vein of left index finger | 9.9 | 1.4 | 7.8 | 止於組織 |
| Right fourth common palmar digital artery | Set of dorsal digital arteries | 8.9 | 1.4 | 7.4 | 止於組織 |
| Proper palmar digital vein of right middle finger | Proper palmar digital vein of right index finger | 8.4 | 1.3 | 8.1 | 止於組織 |
| Middle collateral branch of left deep brachial artery | Left deep brachial artery | 8.0 | 3.3 | 6.6 | 止於組織 |
| Right superficial palmar venous arch | Proper palmar digital vein of right little finger | 7.9 | 1.8 | 6.5 | 止於組織 |
| Left palmar metacarpal artery | Left third common palmar digital artery | 7.6 | 1.5 | 6.8 | 止於組織 |
| Middle collateral branch of left deep brachial artery | Left deep brachial artery | 7.5 | 3.2 | 12.6 | 已接觸他管 |
| Right radial artery | Right radial recurrent artery | 7.1 | 3.3 | 10 | 止於組織 |
| Proper palmar digital vein of left middle finger | Proper palmar digital vein of left index finger | 7.0 | 1.4 | 6.4 | 止於組織 |
| Lateral proper palmar digital artery of left middle finger | Medial proper palmar digital artery of left index finger | 6.8 | 1.5 | 6.9 | 止於組織 |
| Right deep palmar arch | Right palmar metacarpal artery | 6.7 | 3.1 | 6.1 | 止於組織 |
| Right arteria radialis indicis | Right arteria radialis indicis | 6.3 | 1.8 | 10 | 止於組織 |
| Right radial artery | Right radial recurrent artery | 6.2 | 2.8 | 19 | 止於組織 |
| Left palmar metacarpal vein | Left palmar metacarpal vein | 6.1 | 1.7 | 6.1 | 止於組織 |
| Right arteria radialis indicis | Right arteria radialis indicis | 5.5 | 1.8 | 6.1 | 止於組織 |
| Left inferior ulnar collateral artery | Left brachial artery | 5.5 | 2.5 | 7.4 | 止於組織 |
| Right posterior interosseous artery | Right common interosseous artery | 5.4 | 1.9 | — | 示意模型（未判定） |
| Proper palmar digital vein of left little finger | Proper palmar digital vein of left little finger | 5.3 | 0.8 | — | 止於組織 |
| Left recurrent interosseous artery | Left common interosseous artery | 5.1 | 2.2 | 9.2 | 止於組織 |
| Set of dorsal digital arteries | Set of dorsal metacarpal arteries | 5.0 | 1.6 | 6.4 | 止於組織 |
| Right radial artery | Right superficial palmar branch of radial artery | 4.9 | 1.0 | — | 已接觸他管 |
| Right palmar metacarpal vein | Proper palmar digital vein of right little finger | 4.8 | 1.8 | 6.7 | 止於組織 |
| Medial proper palmar digital artery of right index finger | Lateral proper palmar digital artery of right middle finger | 4.5 | 1.5 | 6.1 | 止於組織 |
| Medial proper palmar digital artery of left index finger | Left first common palmar digital artery | 4.5 | 1.6 | 8.4 | 止於組織 |
| Proper palmar digital vein of left middle finger | Proper palmar digital vein of left middle finger | 4.3 | 0.8 | — | 止於組織 |
| Left circumflex scapular vein | Left suprascapular vein | 4.1 | 1.0 | 8 | 止於組織 |
| Right palmar metacarpal vein | Right palmar metacarpal vein | 4.1 | 1.7 | 6.9 | 止於組織 |
| Left ulnar vein | Left median antebrachial vein | 3.1 | 1.1 | 10.7 | 止於組織 |
| Right fourth common palmar digital artery | Right superficial palmar arterial arch | 1.7 | 1.6 | 6.6 | 止於組織 |
| Medial proper palmar digital artery of right ring finger | Set of dorsal digital arteries | 1.7 | 0.8 | — | 已接觸他管 |
| Proper palmar digital vein of left little finger | Common palmar digital vein | 1.5 | 1.8 | 6.3 | 止於組織 |
| Left palmar metacarpal vein | Left radial vein | 1.4 | 1.6 | 6.1 | 已接觸他管 |
| Right first common palmar digital artery | Right superficial palmar arterial arch | 1.3 | 1.8 | 6.2 | 已接觸他管 |
| Right arteria princeps pollicis | Set of dorsal digital arteries | 1.2 | 0.8 | — | 已接觸他管 |
| Right third common palmar digital artery | Right palmar metacarpal artery | 0.9 | 1.7 | 6.1 | 已接觸他管 |
| Left deep palmar venous arch | Left radial vein | 0.7 | 1.3 | — | 示意模型（未判定） |

