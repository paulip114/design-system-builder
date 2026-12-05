<div align="center">

<img src="docs/logo.svg" width="64" height="64" alt="">

# 設計系統建構器

**從任何顏色開始，得到一套符合無障礙標準的設計系統。**

選一個品牌色，建構器會算出主要色、次要色、強調色、完整的亮暗色票、字級與現成元件，並以 WCAG 檢查每一組文字配色。可匯出 CSS、JSON、Tailwind、SCSS、Adobe 色票，或一份品牌規範頁。

[![Tests](https://github.com/paulip114/design-system-builder/actions/workflows/test.yml/badge.svg)](https://github.com/paulip114/design-system-builder/actions/workflows/test.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![No dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)
![WCAG AA / AAA](https://img.shields.io/badge/contrast-WCAG%20AA%20%2F%20AAA-6f42c1.svg)

[English](README.md) · 繁體中文

<img src="docs/screenshot-builder.png" alt="建構器：左側為設定，右側為色彩調整與即時預覽" width="900">

</div>

## 功能

- **你自己的 Logo**：上傳 SVG 或 PNG Logo，預覽中的 App 頁首會使用它；沒有 Logo 時顯示品牌名稱。
- **任何起始顏色**：14 個起點色票，或用色盤選任何顏色。品牌色完全保持你選的值。
- **清楚的色彩角色**：標明哪個是**品牌色**、**主要色**、**次要色**、**強調色**與**中性色**，以及各自的用途，並建議 60 · 30 · 10 的比例。
- **內建配色規則**：次要色與強調色依你選的規則產生：平衡、類似色、互補、分裂互補、三等分或單色。每個角色都可以改成自訂顏色；在預覽的「色彩角色」或「色票」裡點任何顏色也能直接修改。
- **可信的對比**：文字、邊框與焦點框會自動調整到 WCAG AA（4.5:1）或 AAA（7:1），亮暗主題都檢查。「對比」頁列出每一組。
- **預覽頁即時調色**：切換亮暗主題，調整飽和度、中性色調、暗色背景深度、中性色傾向，以及色盲友善的成功色。
- **不只前端**：先選用途，再勾選要顯示的模組：

  | 用途 | 顯示的模組 |
  | --- | --- |
  | 產品介面 | 色彩角色與色票，接著像 [PaulTech UI gallery](https://ui.paultech.cc) 一樣，一個元件一節列出 `@paultech/ui` 的所有元件 |
  | 企業識別 | 色彩角色、標誌組合、名片與信紙、色彩規格（HEX / RGB / CMYK / HSL）、字體 |
  | 行銷 | 色彩角色、社群貼文與橫幅、簡報、標誌、字體 |
  | 數據與報告 | 色彩角色、圖表配色、色票、色彩規格 |
  | 全部 | 元件展示以外的所有模組（改用精簡的元件庫），做成完整品牌手冊 |

- **字體風格**：現代、技術、親切、編輯、經典、幾何六種，或自己選字體、基準字級、比例與標題字重；支援中日文後備字體。
- **三種語言**：English、繁體中文、简体中文，介面、範例內容與匯出的 README 都會跟著切換。
- **到處都能用**：純靜態網頁，不用建置、沒有追蹤；設定只存在你的瀏覽器。

## 快速開始

```bash
git clone https://github.com/paulip114/design-system-builder.git
```

```bash
cd design-system-builder && npm start
```

打開 http://localhost:4173，或直接用瀏覽器開 `index.html`。

## 匯出內容

| 檔案 | 內容 |
| --- | --- |
| `tokens.css` | 亮暗主題的 CSS 變數與文字樣式 class |
| `components.css` | 按鈕、輸入框、下拉選單、核取方塊、開關、標籤、提示、分頁、卡片、表格、對話框 |
| `tokens.json` | 所有 token 的亮暗色值，給工具與流程使用 |
| `tailwind.preset.js` | 指向 CSS 變數的 Tailwind CSS preset |
| `variables.scss` | Sass 變數，含暗色主題 map |
| `palette.ase` | Adobe 色票（Illustrator、Photoshop、InDesign） |
| `palette.svg` | 可列印色票表，含 HEX、RGB、CMYK |
| `brand-guidelines.html` | 包含所選模組的獨立規範頁 |
| `README.md` | 使用說明（依你選的語言） |
| `builder-config.json` | 你的設定，之後可以匯入繼續修改 |
| `preview.png` | 整份預覽的圖片（亮色或暗色） |

預覽也可以用「下載 PNG」單獨存成圖片。

## 顏色怎麼產生

在 [OKLCH](https://oklch.com) 色彩空間計算，明度與人眼感受一致。品牌色保持原樣；主要色在品牌色上的文字達標時就等於品牌色，否則逐步加深直到達標；次要色與強調色依配色規則在色相環上取色後同樣檢查；中性色帶一點冷、暖或品牌色調；暗色主題獨立計算，不是把亮色反轉；超出 sRGB 色域時降低彩度。

## 部署

純靜態檔案；`npm run build` 會把 `index.html` 與 `src/` 複製到 `_site/`。Cloudflare Pages：**Workers & Pages** → **Create** → **Pages** → **Connect to Git**，Build command 填 `npm run build`，Build output directory 填 `_site`。其他靜態主機也用同樣設定。

## 參與貢獻

歡迎提 issue 與 PR，特別是新的翻譯。請見 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 授權

[MIT](LICENSE)
