# Design System Builder

從 [PaulTech 設計系統](https://github.com/paulip114/paultech-design-system) 的結構出發，動態選擇配色、字體、字級、圓角與密度，即時預覽亮暗主題、檢查對比，並匯出成可以直接放進專案的檔案。

純靜態網頁：沒有建置步驟、沒有後端，直接打開 `index.html` 就能用。

## 功能

- **起點**：6 組預設（PaulTech、港灣、鈷藍、苔綠、莓紅、石墨），選一組再微調。
- **色彩**：只要選品牌色，其餘 21 個顏色 token（底色、文字、邊框、品牌淺底、狀態色、focus）在亮、暗兩個主題自動產生。文字色會自動調整明度，確保 WCAG AA（文字 4.5:1、邊框與 focus 3:1）。
- **中性色調**：純灰／冷／暖／帶品牌色。
- **色盲友善狀態色**：成功改用藍綠，與紅色在色相上拉開。
- **字體**：標題、內文、等寬、中文後備字體（Google Fonts）；內文字級 14–17、字級比例 1.125–1.333、標題字重。
- **形狀與間距**：圓角 0–20px；緊湊／標準／寬鬆密度（影響間距與控制項高度）。
- **對比檢查**：逐組列出亮、暗主題的對比數值。
- **復原／重設**；設定存在瀏覽器的 localStorage。

## 匯出

「下載 ZIP」包含：

| 檔案 | 用途 |
| --- | --- |
| `tokens.css` | CSS 變數（亮／暗主題，跟隨系統或用 `data-theme` 強制）與字級 class |
| `components.css` | 按鈕、輸入框、Select、Checkbox、Switch、Badge、Card、Tabs、Alert、Dialog、Table 的樣式，class 前綴可自訂 |
| `tokens.json` | 與 `@paultech/ui` 的 `tokens/tokens.json` 同格式，替換後重新建置即可換掉套件的配色、字體與間距 |
| `tailwind.preset.js` | Tailwind preset，顏色與間距指向 CSS 變數 |
| `preview.html` | 可離線打開的樣張 |
| `README.md` | 自動產生的品牌手冊與對比結果 |
| `builder-config.json` | 建構器設定；在「匯出」頁「匯入設定…」即可繼續編輯 |

## 本機執行

```bash
npm start      # 在 http://localhost:4173 提供靜態檔案
npm test       # 測試色彩引擎：預設與 1,200 組隨機品牌色的對比、輸出格式
npm run build  # 產生要部署的 _site/
```

也可以直接用瀏覽器打開 `index.html`。

## 部署（Cloudflare Pages）

網站部署在 Cloudflare Pages，由 Cloudflare 直接連 GitHub：推到 `main` 自動更新正式站，每個 PR 會有自己的預覽網址。GitHub Actions 只負責跑測試。

第一次設定：

1. Cloudflare 後台 → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**，選 `paulip114/design-system-builder`。
2. 建置設定：

   | 欄位 | 值 |
   | --- | --- |
   | Production branch | `main` |
   | Framework preset | None |
   | Build command | `npm run build` |
   | Build output directory | `_site` |

3. **Save and Deploy**。網址為 `<專案名稱>.pages.dev`；自訂網域在專案的 **Custom domains** 加入。

`npm run build` 只把 `index.html` 與 `src/` 複製到 `_site/`，`package.json`、`test/` 與 README 不會公開。Cloudflare 上的網站預設公開；只想給特定的人使用，可以用 Cloudflare Zero Trust 的 **Access** 加上登入限制。

## 結構

```
index.html          介面骨架
src/engine.js       色彩運算（OKLCH）、token 產生、各種匯出格式；不碰 DOM，Node 與瀏覽器共用
src/templates.js    匯出的元件 CSS 與樣張 CSS
src/app.js          控制項、即時樣張、對比頁、下載
src/app.css         建構器本身的樣式（使用 PaulTech 的配色）
test/               engine 的 node:test 測試
```

色彩產生在 OKLCH 色彩空間：中性色固定色相與低彩度、依目標明度取色；文字色從起始明度往深（亮主題）或往淺（暗主題）逐步調整，直到在所有指定底色上達到對比門檻；超出 sRGB 色域時降低彩度。

## 與 claude.ai 版本

同一個建構器也發佈在 claude.ai 上。在 claude.ai 裡，下載會改走平台的下載確認；在這個 repo 的靜態版本則是一般的瀏覽器下載。
