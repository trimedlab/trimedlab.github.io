# TriMED Lab — Research Engineer 實驗室期待

**實驗室：** TriMED Lab，國防醫學院（NDMU）／三軍總醫院（TSGH）  
**計畫主持人／指導教授：** 林彥聖教授（Prof. Yen-Sheng / Johnny Lin）  
**適用對象：** 支援 TriMED 運算、資料流程與部署之 Research Engineer

工程可重複使用規範。系統所有權、服務水準與部署階段應寫入工程師協議及相關工作計畫。

**相關文件：** [pmp-aligned-lab-practices.md](./pmp-aligned-lab-practices.md) · [onboarding-checklist.md](./onboarding-checklist.md) · [data-ethics-and-compute.md](./data-ethics-and-compute.md) · [templates/research-engineer-agreement.md](./templates/research-engineer-agreement.md)

---

## 1. 角色與目的

Research Engineer 通常：

1. 建置與維護核准運算（伺服器、GPU、Posit／IDE、VPN／網段）。
2. 支援去識別工具、資料駐留控管，以及 **NDMU／TSGH 系統內**之安全資料移動。
3. 為氣隙主機打包模型與相依套件（例如含權重之 Docker）。
4. 與分析人員（博士後、博士班、訪問研究員）合作完成環境建置與可重現執行。
5. 範圍內時：主導或共同主導院內 API／服務部署，並保存研究員之知識交接。

---

## 2. 時間投入與協調

| 項目 | 期待 |
|---|---|
| 可用性 | 依協議／工作計畫 |
| 啟動會 | 大規模驗證前召開環境啟動會，使 ≥1 位工程師了解模型與計畫 |
| 變更控管 | 基礎設施或部署計畫之重大變更應與指導教授留下紀錄 |
| 與研究員介面 | 優先排定同步會議；及早呈報阻礙 |

請勿於核准管道外分享個人或服務憑證。

---

## 3. 安全與資料駐留

- **病患資料留在 NDMU／TSGH 系統。** 優先院內去識別工具；夥伴工具僅於核准本地執行時使用。
- 氣隙研究伺服器禁止外部代理工具軟體。
- 機密、病歷號與連結金鑰不得進入公開儲存庫或聊天紀錄。
- 完整規則：[data-ethics-and-compute.md](./data-ethics-and-compute.md)。

---

## 4. 工程實務

- 基礎設施文件化：主機清冊、存取路徑、GPU 配置、備份／還原說明。
- 氣隙機器優先可重現環境（容器、鎖定檔、權重套件），避免臨時安裝。
- 除非書面修正，否則區分**研究分析**所有權與**臨床／API 部署**所有權。
- 影響資料完整性、可用性或未授權存取之事件應記錄，並即時通知指導教授。

---

## 5. 與研究員合作

- 完整世代掛載前，提供樣本子集做環境測試。
- 將研究員交接（模型、流程、失敗模式）納入工程文件。
- 未經指導教授及（若適用）夥伴 PI 書面核准，勿擴大臨床上線範圍。

---

## 6. 會議與文件

- 維持接替者可用之操作手冊與 README。
- 依排程出席與分析人員、指導教授之技術同步。
- 於協議／工作計畫中明確載明部署成功標準與所有權。

---

## 7. 離職交接

角色變更或離開前：

1. 將操作手冊、憑證保管與未結工單移轉給具名接替者。  
2. 確認服務帳號與 VPN 成員已撤銷或改派。  
3. 確認私人裝置上無病患層級資料或機密。  
4. 為指導教授文件化剩餘 Phase／衝刺工作。

---

## 8. 確認簽署

本人已閱讀並了解上述 Research Engineer 實驗室期待。

| | Research Engineer | 指導教授／主持人 |
|---|---|---|
| **姓名** | | 林彥聖教授（Prof. Yen-Sheng / Johnny Lin） |
| **角色** | Research Engineer | TriMED Lab 計畫主持人 |
| **日期** | | |
| **簽名** | | |

---

## 對齊 PMP 之實驗室實務

TriMED 期待成員遵循精簡專案習慣，**高階對齊**現行 PMI PMP® Exam Content Outline 領域（*People 人*、*Process 流程*、*Business Environment 商業／機構環境*）及專業倫理——見 [pmp-aligned-lab-practices.md](./pmp-aligned-lab-practices.md)（實驗室指引，非應考教材；不重製 PMI 考綱原文）。

第 1 個月最低習慣：利害關係人／聯絡人表 · 含負責人之里程碑清單 · 持續風險／議題日誌 · 約定溝通節奏 · 範圍變更須指導教授確認 · 接觸臨床資料前完成倫理／IRB。
