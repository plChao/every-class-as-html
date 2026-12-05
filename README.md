# 課堂投影片

每堂課都是一份網頁投影片，首頁是課程目錄。純 HTML／CSS／JS，不需要編譯，直接放上 GitHub Pages。

## 結構

```
index.html               首頁：課程目錄（簡單表格）
assets/deck.css          共用樣式與版型
assets/deck.js           播放引擎（換頁、逐步出現、全螢幕、頁面清單）
lessons/lunyu-04/        論語選讀四
```

## 新增一堂課

1. 複製 `lessons/lunyu-04/` 成新資料夾，例如 `lessons/lunyu-05/`。
2. 修改裡面的 `index.html`：`<title>`、`data-footer`，以及每一頁 `<section class="slide">`。
3. 在首頁 `index.html` 的表格加一列 `<tr>`。

## 上課操作

| 按鍵 | 功能 |
| --- | --- |
| → ↓ 空白 Enter PageDown | 下一步（簡報筆可用） |
| ← ↑ PageUp | 上一步 |
| Home／End | 第一頁／最後一頁 |
| F | 全螢幕 |
| O | 頁面清單 |
| B | 黑屏 |

網址後面的 `#5` 代表第 5 頁，可以直接分享某一頁。瀏覽器「列印 → 另存為 PDF」會一頁一張投影片。

## 版型

| class | 用途 |
| --- | --- |
| `slide cover` | 封面 |
| `slide section` | 章節分隔頁 |
| `slide-head` + `kicker` + `h2` | 一般頁標題列 |
| `split`／`split even` | 左右兩欄 |
| `vertical` | 直排原文 |
| `passage` + `source` | 橫排原文與出處 |
| `card` | 側欄小卡 |
| `notes` > `note` | 注釋（`term`、`pron` 注音） |
| `points` | 中文數字條列 |
| `question` + `answer` | 問題與解答 |
| `step` | 按下一步才出現 |
| `dot`／`hl`／`red` | 著重號／底色／朱紅字 |

## 部署到 GitHub Pages

1. 建立 GitHub repo，把這個資料夾推上去。
2. repo 的 Settings → Pages → Source 選 `Deploy from a branch`，分支選 `main`、資料夾 `/ (root)`。
3. 網址會是 `https://<帳號>.github.io/<repo 名稱>/`。

## 本機預覽

```
python3 -m http.server 8000
```

然後開 <http://localhost:8000/>。
