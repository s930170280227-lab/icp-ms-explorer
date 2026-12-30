# ICP-MS Explorer

[開啟互動教材](https://s930170280227-lab.github.io/icp-ms-explorer/)　·　[元素週期表](https://s930170280227-lab.github.io/icp-ms-explorer/tools/periodic-table.html)　·　[游離能表](https://s930170280227-lab.github.io/icp-ms-explorer/tools/ionization-energy.html)　·　[質譜干擾查詢](https://s930170280227-lab.github.io/icp-ms-explorer/tools/interference.html)

ICP-MS Explorer 是[輔仁大學微系統整合暨化學分析實驗室（MI&CAL）](https://sites.google.com/view/mical-fju/)的感應耦合電漿質譜法（ICP-MS）繁體中文互動教材。從霧化器到偵測器，七個單元透過互動圖解介紹儀器各部分的功能。你可以觀察樣品溶液中的元素如何形成離子，以及儀器如何依質荷比篩選離子、偵測訊號。

## 從樣品導入到濃度測定

- [霧化器如何將樣品溶液分散成細小的液滴？](https://s930170280227-lab.github.io/icp-ms-explorer/components/nebulizer.html?view=tip&gas=0) 先觀察溶液如何在管口聚成大液滴，再開啟「通入氬氣」，看看液滴大小有什麼變化。
- [哪些離子能通過四極柱？](https://s930170280227-lab.github.io/icp-ms-explorer/components/quadrupole.html?view=2) 當四極柱設定在質荷比（m/z）75 時，比較不同離子的運動軌跡。
- [訊號如何換算成濃度？](https://s930170280227-lab.github.io/icp-ms-explorer/components/calibration.html) 比較外標法、內標法、標準添加法與同位素稀釋法，再試著調整空白訊號的標準差，看看[偵測極限](https://s930170280227-lab.github.io/icp-ms-explorer/components/detection-limit.html)如何改變。

## m/z 56 的訊號都來自鐵嗎？

1. 在[元素週期表中查詢鐵](https://s930170280227-lab.github.io/icp-ms-explorer/tools/periodic-table.html?q=Fe)，比較四種同位素的天然豐度。哪一種最常見？
2. [查詢 ⁵⁶Fe⁺ 的干擾](https://s930170280227-lab.github.io/icp-ms-explorer/tools/interference.html?q=56Fe)，找出同樣出現在 m/z 56 的氬氧離子（⁴⁰Ar¹⁶O⁺）。
3. 開啟[訊號重疊圖](https://s930170280227-lab.github.io/icp-ms-explorer/tools/overlap.html?view=2)，拖曳「干擾訊號」滑桿。當鐵的訊號維持不變，量到的峰高會怎麼變？

## 資料與圖像來源

標準原子量採用 CIAAW 2024 年簡表，同位素天然豐度與游離能取自 NIST。干擾查詢列出可能重疊的離子，實際影響取決於樣品組成與量測條件。

[教材文獻與圖像出處](https://s930170280227-lab.github.io/icp-ms-explorer/references.html#index)　·　[週期表資料來源](https://s930170280227-lab.github.io/icp-ms-explorer/references.html#periodic-table)　·　[干擾表收錄範圍](https://s930170280227-lab.github.io/icp-ms-explorer/references.html#interference)
