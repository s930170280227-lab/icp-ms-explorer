# ICP-MS Explorer

[開啟 ICP-MS Explorer](https://s930170280227-lab.github.io/icp-ms-explorer/)　｜　[輔仁大學微系統整合暨化學分析實驗室（MI&CAL）](https://sites.google.com/view/mical-fju/)

ICP-MS Explorer 是輔仁大學微系統整合暨化學分析實驗室（MI&CAL）的繁體中文互動教材。從霧化器到偵測器，依序探索感應耦合電漿質譜儀的七個部件。也可以在元素週期表選取元素，查閱同位素的天然豐度、游離能與可能的質譜干擾。

## 網站維護

本網站以 Google Sites 內嵌。可直接在瀏覽器開啟 `index.html` 預覽，不需要安裝套件。網站使用相對連結，教學頁會在同一個嵌入框內開啟。

| 要修改的內容 | 對應位置 |
| --- | --- |
| 首頁的七個部件、簡介與三個工具入口 | `index.html` |
| 全站目錄、章節及延伸主題層級 | `js/catalog.js`、`js/references.js` |
| 偵測器構造、脈衝計數與無感時間 | `components/detector.html`、`components/signal.html`、`js/lesson.js` |
| [ICP-MS 能做什麼？](components/intro.html) 的分析流程、鈰質譜與水中濃度比較 | `components/intro.html`、`css/intro.css`、`js/intro.js` |
| 全站共用參考資料與圖像出處 | `references.html` |
| 霧化器剖面與噴嘴 | `components/nebulizer.html`、`css/nebulizer.css`、`js/nebulizer.js` |
| 各部件、白努利定理、游離能與延伸入口 | `components/`、`css/lesson.css`、`js/lesson.js`、`js/bernoulli.js` |
| 元素週期表與天然豐度、質譜干擾查詢與判讀 | `tools/`、`css/tools.css`、`js/tools.js` |
| 三個工具的導覽、保留查詢狀態及換頁快捷鍵 | `js/tool-nav.js` |
| 游離能表 | `tools/ionization-energy.html`、`data/energies.js`、`js/energy.js` |
| 部件圖片 | `assets/`，檔名對應部件頁 |
| 配色、版面、滑鼠與鍵盤回饋 | `css/site.css` |
| 同位素與多原子離子資料 | `data/isotopes.js`、`data/polyatomic.js`、`data/interference.csv` |

舊版 `tools/spectrum.html` 會將讀者帶到元素週期表，保留原有查詢。

以桌機為主。每頁與所有切換狀態不可高於同寬首頁，較長的內容另設可返回的子頁。更新前先檢查操作與尺寸，再將網站檔案提交到 main。GitHub Pages 從根目錄發布。請只在這個儲存庫維護網站，不要上傳外層書籍、草稿或實驗室資料。

延伸單元包括樣品導入方式、霧化與傳送效率、電漿分區與操作條件、質量掃描與解析度、偵測模式與無感時間、微通道板偵測器、從訊號到濃度、同位素與天然豐度。各頁出處列於 `references.html`。

四極柱的延伸單元另有 `components/cell.html`（反應／碰撞室）、`components/msms.html`（串聯質譜）、`components/tof.html`（飛行時間式質量分析器）及 `components/sector.html`（扇形磁場質量分析器）。

`components/mz.html` 說明質荷比，依 Taylor 第 2.3 節比較鐵的兩次游離及含氬的多原子離子，可從簡介的「篩選」與「偵測」步驟、電漿、游離能、四極柱、飛行時間式及扇形磁場頁進入。偵測器的量測設定見 `components/dwell.html`。`components/calibration.html` 包含外標法、內標法、標準添加法和同位素稀釋法。內標法的檢量線旁說明內標元素的選用原則。從偵測器或定量分析頁可進入[偵測極限互動教學](components/detection-limit.html)，由背景波動估算訊號門檻，再用檢量線斜率換算偵測極限（LOD）。相關檔案為 `js/detection-limit.js` 和 `css/detection-limit.css`。

## 圖片出處

- 霧化器、霧化室與介面錐取自 [Glass Expansion 型錄](https://www.geicp.com/docs/ge-catalogue/Agilent-7700)，頁 33–35。
- 電漿、離子透鏡、四極柱取自 Howard E. Taylor (2001), *Inductively Coupled Plasma-Mass Spectrometry: Practices and Techniques*，圖 3.1、4.3、4.4。偵測器 SVG 依頁 47–48 的連續式電子倍增原理繪製。電漿與離子透鏡的圖示調整為由左至右。
