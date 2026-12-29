# 共用資料

- `atomic-weights.js` 收錄 [CIAAW 2024 年標準原子量簡表](https://ciaaw.org/abridged-atomic-weights.htm) 的 84 個數值，以字串保留有效位數，省略不確定度。其餘 34 個元素以「—」表示，不以個別同位素的質量數代替。

- `isotopes.js` 依原子序排列 118 個元素。每個 a 物件以質量數對應百分比，空物件表示來源未列天然豐度。摘錄 [NIST 同位素組成表](https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl?ascii=ascii&ele=&isotype=some) 的中央值，不含不確定度。天然樣品可能有差異。
- 同重素由不同元素中具相同質量數的同位素配對。Taylor（2001）附錄 2 用來核對同位素清單，鎢的質量數採 NIST 的 180。週期表顯示各同位素占該元素的百分比，未依最大峰重新縮放。
- `polyatomic.js` 按質荷比（m/z）列出帶一個正電荷的多原子離子。表中的 m/z 以各原子的質量數加總估算。每個原子的質量數寫在元素符號前。Taylor 附錄 3 的組合經質量數加總、核對同位素並刪除重複項目後，共 272 組直接採用。依 [May 與 Wiedmeyer（1998）](https://www.at-spectrosc.com/uploadfile/cover/as/1998_5_contents.pdf#page=10) 核實 10 組錯列及 9 組鉻的干擾，另有 6 組經文獻查核。本次另收錄 May 與 Wiedmeyer 的 86 組、[Thermo Fisher AI-65165 表 1](https://documents.thermofisher.com/TFS-Assets/CMD/Application-Notes/ai-65165-icap-tq-applications-compendium-ai65165-en.pdf#page=76) 的 9 組，以及 [iCAP Q 軟體手冊圖 6-18](https://algol.fis.uc.pt/forum/qtegra.pdf) 的 7 組可能干擾 ⁶⁰Ni 的離子。另收錄鋇與鈰的氧化物及含鎢基質中的 WO⁺、WOH⁺，以及溴與鈮的 7 組干擾，共 416 種多原子離子。
  - [Thermo Fisher EB-004018，第 23 頁](https://documents.thermofisher.com/TFS-Assets/CMD/brochures/eb-004018-tea-icp-ms-method-development-guide-eb004018-en.pdf#page=23)與 [Ion DB](https://ars.els-cdn.com/content/image/1-s2.0-S0584854721000422-mmc2.xlsx) 第 1313、1318 列收錄 ⁷⁹Br⁺ 的 ⁶³Cu¹⁶O⁺、⁶²Ni¹⁶O¹H⁺，第 1348、1353 列收錄 ⁸¹Br⁺ 的 ⁶⁵Cu¹⁶O⁺、⁶⁴Ni¹⁶O¹H⁺。
  - [同指南第 25 頁](https://documents.thermofisher.com/TFS-Assets/CMD/brochures/eb-004018-tea-icp-ms-method-development-guide-eb004018-en.pdf#page=25)與 Ion DB 第 1614、1616、1618 列收錄 ⁹³Nb⁺ 的 ⁹²Mo¹H⁺、⁷⁷Se¹⁶O⁺、⁹²Zr¹H⁺。
- 干擾離子僅收錄天然同位素。各項出處見[質譜干擾查詢參考資料](../references.html#interference)。
- `energies.js` 取自 [NIST Atomic Spectra Database](https://physics.nist.gov/cgi-bin/ASD/ie.pl?spectra=H-Og&units=1&format=2&order=0&at_num_out=on&sp_name_out=on&ion_charge_out=on&e_out=0&unc_out=on)，依原子序收錄 H 到 Hs。第一游離能 108 筆、第二游離能 107 筆。氫原子只有一個電子。原值保留方括號（半經驗）和圓括號（理論計算等非實驗值），畫面最多顯示兩位小數。
