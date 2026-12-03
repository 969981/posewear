# PoseWear · 版本记录 · Release notes · 更新履歴

[简体中文](#zh) · [English](#en) · [日本語](#ja)

<a id="zh"></a>

## 简体中文

### 2026-12-03 · v1.6.0

- **里程碑定型与交互细节打磨**：加固无限空间画布「专注模式」的 `Esc` 退出与 `0` / `Space` 快捷键保护，避免打开帮助、命令面板、对比窗、大图或任意弹窗时误触背景画布；统一图库「去试穿」、悬浮工作台与选择器三处入口对发型 / 场景槽位的 2 张上限与本地 Blob URL 回收逻辑；在 `⌘K` 命令面板补充「快捷键帮助（`?`）」快捷入口，并在站内快捷键弹窗补全画布适配（`0`）与平移（`Space`）说明。
- **元数据、PWA 与五语词库整理**：更新首页 `<meta>` / Open Graph 摘要与 `manifest.webmanifest`（新增创作工作台 / 姿势库 / 服装库 PWA 快捷方式）；清理历史废弃词条与未引用的旧版 `words.txt`，补全五语新增词条；同步刷新五语 README 与 2× 高清工作台截图（展示独立发型 / 场景选材区与无限画布联动）。
- **仓库与社区健康度装修**：新增双语 GitHub Issue 表单模板（问题反馈含 API Key 安全提醒、功能建议与自助文档直链）及 PR 检查清单，23 项离线与全站回归套件 100% 通过。

### 2026-11-29 · v1.5.2

- **工作台独立「发型 / 场景」素材区与本地上传**（感谢 [@Char1e5Chen](https://github.com/Char1e5Chen) 建议 #36）：在工作台左侧新增独立的发型与场景素材卡片（`#wbHair` / `#wbScene`），支持从图库选材及本地图片上传/拖拽上传（每类上限 2 张），自动接入无限空间画布、参考拼图导出与生成记录回存复用；新增规范图序（发型 → 场景 → 其他）与中英双语发型/场景专用提示词，补全五语词条与全量回归测试。
- **本机引擎文档补全**（#23）：在 `docs/local-engines.md` 补充 AMD 780M + Vulkan 实测模型（`chilloutmix_NiPrunedFp16Fix.safetensors`）、ControlNet 深度图与线稿权重建议，以及「本机网关」快捷预设直连说明。

### 2026-11-28 · v1.5.1

- **无限空间画布生产级打磨**：适配 macOS / 笔记本触控板平滑指数缩放、双指斜向平移与平板双指捏合缩放；新增 `ResizeObserver` 处理隐藏标签切入与视野重算；支持 360° 左右动态端口贝塞尔连线、成品迭代节点自由拖拽/点击对比与防重叠垂直间距、输出预览节点一键直下（`↓`）及实时状态联动（提示词/便签/生成中同步）；修复 `Space` 拖拽误触页面滚动与失焦卡滞，以及移动端紧凑模式精简冗余按钮。
- **滤镜校准、安全校验与全站回归**：校准纯 SVG 剪影（`#pwSil`）与三阶明度块面（`#pwNotan3`）阈值，使浅色棚拍背景保持纯白而人物轮廓更锐利；加固造型方案 JSON 导入校验（2MB 体积上限、槽位字段清洗与空导入拦截）；修复卡片缩放手柄 DOM 语义与五语纯提示词方案翻译，全部 **23 项**离线与全站回归套件（含 `v12`–`v18`、`studio-regressions`、`studio-materials-regressions`）100% 全绿通过。

### 2026-11-28 · v1.5.0

- **无限空间画布工作台（Infinite Spatial Canvas Studio）**：将中心参考画板全面升级为支持滚轮居中缩放（`35%–240%`）与自由平移的无限空间画布，动态点阵背景随视角跟随；支持自由拖拽排布与右下角缩放参考卡、卡片悬浮操作条（替换 / 切视角 / 画布镜像 / 移除）、**可注入提示词的导演便签**（支持双击空白处添加并一键切换 `↳ 提示词` 实时注入）、自动连接的**语义贝塞尔连线**、随画幅实时变化的**输出预览节点与成品回钉迭代**，以及一键整理（Tidy）、适配视野（`0`）与全屏专注画布（Zen Focus）模式；560px 以下移动端自动切换零溢出紧凑流式排版。
- **2–4 图同屏参考对比工作室（Compare Studio）**：新增 `src/compare.js`，支持从批量栏、悬浮创作台或 `⌘K` 一键同屏对比 2–4 项参考，提供同步镜像（`H`）、构图参考线（`G`）、灰度 / 三阶明度块面（`B`）、剪影轮廓（`U`）与线稿↔深度图切换（`V`），并支持单卡原地切视角、收藏、复制与跳转大图。
- **绘画专业视觉检视升级**：新增纯 SVG `<filter>` 实现的**三阶明度块面（Notan）**与**剪影轮廓检查（`U`）**，零 Canvas CORS 污染、严格 CSP 兼容并支持深度图专属反色剪影；覆盖灯箱、速写练习与同屏对比三大场景。
- **造型方案与角色档案（Studio Recipes）**：新增 `src/recipes.js`（持久化于 `localStorage['wbRecipes']`，上限 60 条），支持保存常用人物/服饰/场景/画风/镜头/避坑词搭配、缩略图预览、**「保留当前姿势」只换角色与服饰**、删除撤销及 JSON 备份导入导出。
- **创作力与多生态导出扩展**：工作台画风扩充至 **12 种**（新增杂志画报、游戏原画、角色三视图、黑白漫画、3D 手办、霓虹夜色），新增 **9 档镜头景别/焦段**、**负向避坑词（含一键填入常用）**、**参考拼图直拷剪贴板（Copy PNG）**，以及一键导出 **Midjourney / SD·NovelAI 标签 / 结构化 JSON** 提示词格式。
- **2026 前沿生图模型、自定义中转预设 & ComfyUI 多图模板**：更新 OpenAI（`gpt-image-2.5`）、Gemini（`gemini-nano-banana-2.1` / `3.1`）、豆包 Seedream `5.5 / 5.0` 模型列表，新增 5 组自定义中转快捷预设（xAI Grok / FLUX.2 / Qwen-Image / Gemini 中转 / 本机网关）；本机引擎适配 `inputs.prompt` 节点字段，随仓附带 `depth-controlnet-api.json` 与 `multi-ref-qwen-edit-api.json`（人物+服饰+姿势三图 Qwen-Image-Edit）工作流模板。
- **土耳其语（Türkçe）界面与文档 & Windows 兼容**：合并社区贡献的土耳其语全站界面与 `README.tr.md`（感谢 [@Burakceliks](https://github.com/Burakceliks) #32），补全全部新增功能的中/英/日/越/土五语词条与端到端回归测试（14 项离线套件全绿），并修复 Windows 离线测试兼容（#33）。

### 2026-11-25 · v1.4.0

- **画师级大图检视台**：新增 2× 缩放拖拽（`Z` / 双击）、水平镜像（`H`）、三分与中心红轴构图参考线（`G`）、灰度明度检查（`B`）、彩色参考图中心加权 5 色自动取色板（点击复制 `#HEX`）及线稿 × 深度图同视角实时卷帘对比（`V`）。
- **全屏速写定时练习（Gesture Studio）**：基于当前筛选结果进入无干扰定时练习，支持 `30s / 60s / 2m / 5m` 与 `5 / 10 / 20 / 无限` 张数、可选柔和提示音、切页防跳帧、镜像 / 参考线 / 灰度 / 线稿深度切换，以及结束后可点击回溯的练习回顾接触表。
- **创作工作台与导航升级**：参考画板显示发送序号（`1/2/3`）与当前机位，支持「换一组」、一键清空并撤销及**一键导出高分参考拼图 PNG**；全局 `⌘K` / `Ctrl+K` 命令面板支持中英日越模糊检索并直达 12 个图库与常用命令；服装/动画服装新增色卡筛选，生成记录页新增模式筛选、关键词搜索与所用参考图溯源。
- **新增越南语（Tiếng Việt）界面与文档**（感谢 [@dung997tb](https://github.com/dung997tb) 贡献 #24）：完整覆盖全部 774 条界面词条、动态格式化文本、CSS 状态文案、移动端 320px/390px 回归测试与 [README.vi.md](README.vi.md)。
- **代码架构重构与文档翻新**：新增 `src/catalog.js` 单一数据源，拆出 `palette.js`、`sketch.js`、`command-palette.js`、`board-export.js` 独立模块并完整解包格式化源码；扁平化去重 `src/style.css`（减少 344 个冗余规则块、统一 12 库 `--cat-color` 色板）；将 `build.py` / `post.py` / `seo.py` 改为显式模块调用并移除 `exec()` 胶水，新增离线构建与 CSP 回归测试接入 CI；四语 README 与高清截图全面翻新。

### 2026-11-24 · v1.3.2

- 官方声明扩围：冒充名单新增 posewear.art（克隆本站并设登录与收费套餐）。重申：官方只有 posewear.pages.dev，免费、无需注册账号、没有收费套餐；凡是要登录、付费的「PoseWear」都是冒充。

### 2026-11-24 · v1.3.1

- 官方声明：官网只有 posewear.pages.dev，没有 Windows / Android 客户端，也不提供 exe、apk 下载；posewear.cn 等站点均为冒充。声明已同步到三语 README 与站内通知区。
- 修复 v1.3.0 的两处回退：本站代理恢复转发任意公网自定义中转（http/https、任意端口，内网地址除外），不再要求部署者逐个登记；图库图片恢复一年期 immutable 缓存，不再每次访问都重新验证。
- 生图请求失败不再静默降级：移除了「自动换接口协议重试」「自动丢掉参考图重试」等多层兜底，只保留图片字段名的一种已知兼容重试，其余错误直接报出。
- 清理失效的三语词条、已下线 UI 的残留样式与过时文案；三语 README 重写。

### 2026-11-24 · v1.3.0

- 在姿势卡片上点编号，可在同一机位的线稿和深度图之间翻面。复制单条或组合提示词会附上所选角度的参考图链接。
- 展开悬浮工作台后仍可浏览图库、切换分类、继续选图。完整工作台默认展示人物、服装和姿势，其余参考图集中在「其他素材」。刷新后可恢复手改提示词、张数和比例。
- 界面支持简体中文、英文和日文。手机支持触屏选材，外观可设为跟随系统、浅色或深色。
- 本地工作台可连接 ComfyUI 或 stable-diffusion.cpp。ComfyUI 内置工作流接受一张参考图，多图可使用自定义工作流。智能体可通过只读 MCP 和选图 Skill 搜索图库、选取机位并组合提示词。

### 2026-11-23 · v1.2.1

- 组合托盘升级为常驻「生图工作台」：常驻悬浮按钮（带已选数量徽章），随时打开拼装；面板内可直接「添加素材」（服装、动画服装、姿势、人像、表情），不必先回图库点选；空组合时有明确的空状态引导。
- 新增 `AGENTS.md` 开发交接手册与 `scripts/sync-r2.py`（R2 图片同步脚本），仓库可完整交付他人接手开发。

### 2026-11-23 · v1.2.0

- 组合托盘新增「简易生图」：在图库里选好服装、姿势、人像、表情，托盘里直接生成图片（可改提示词、选张数和比例），结果可看大图、下载，并自动存入生成记录，不必先进试穿工作台。
- 试穿台打磨：去掉右栏中部的空白占位，生成结果自动滚入视野。
- 全站文案与数据校正：动画服装数量 1320 → 1760（首页统计、meta、公告、页脚统一），页脚补 CharaDB 致谢，隐私说明改正深度姿势分发方式；托盘加高度上限、手机端公告限两行。
- 新增 `tests/v18-quick.js` 覆盖托盘生图全流程。

### 2026-11-23 · v1.1.0

- 修复发型库与动画服装中 CharaDB 部分的图片全部加载失败：本站 CSP 的 `img-src` 白名单漏了热链源站，浏览器直接拦截。构建时改为自动收集数据里的热链源站写入白名单，并新增 `tests/check_csp.py` 守卫，构建后校验全部图片源站。
- 本页 README 同步到当前功能（英文、日文版同步更新）。

### 2026-11-22 · 生成记录页、代理与 Gemini 协议

- 新增「生成记录」页（@OrangeSAM 贡献）：全选批量打包、导出 ZIP（含提示词与参数元数据）、单张重新生成、大图与原图前后对比；记录上限 200 条。
- 修复代理开关对自定义中转不生效：未勾选代理时中转请求直连；代理放行自定义中转的任意端口（官方域名仍限标准 HTTPS，内网地址仍拒绝）。
- 自定义中转新增 Gemini 协议：可选 `models/:generateContent` 调用，鉴权头按协议自动切换。
- 页头宽屏遮挡修复（@yansiao1227 贡献）。

### 2026-11-21 · 七个扩展库上线、图片迁入 R2

- 新增七个栏目：表情 95、发型 122（CharaDB，图片热链原站）、历代服装 57、场景 64、光影 50、道具 32、家具 41；动画服装并入 CharaDB 的 440 套，总数增至 **1760 套**。
- 全站图片改由 Cloudflare R2（`pwimg.0vo.pro`）分发；深度姿势图片改为本站自存，不再热链原站，加载更稳定。
- 修复 Seedream 5.x 参数错误导致生图失败（@COBEZE 贡献）：参数改为仅对 4.x 模型发送。

### 2026-11-19 · 动画服装库上线

- 新增「动画服装」栏目：接入上游 COSTUME-ANIME-DB（[@giaaibusi](https://x.com/giaaibusi)）的 **1320 套**动画风穿搭，与写实服装同为 8 个分类（春 197 / 夏 237 / 秋 230 / 冬 232 / 内衣 197 / 派对礼服 36 / 泳装 52 / 性感 139），每套附中英文提示词。
- 内衣、性感类共 336 套按成人内容处理：默认隐藏，打开顶部「18+」开关后显示（默认公开 984 套）。
- 动画服装支持服装库的全部功能：分类 / 颜色 / 单品筛选、搜索建议、收藏、最近浏览、组合提示词、中英双语详情页与 sitemap；试穿工作台的服装步骤可直接「从动画服装选」。
- 首页新增上线公告条与动画服装计数，页脚与隐私说明补齐来源致谢；`scripts/fetch-assets.py` 新增 `anime` 数据源（顺带修复写实服装漏抓缩略图的问题）。

### 2026-10-31 · 深度姿势

- 新增「深度姿势」栏目：热链上游深度姿势图 288 组 / 1439 张，双人图走 18+ 开关。

<a id="en"></a>

## English

### 2026-12-03 · v1.6.0

- **Milestone Polish & Interaction Hardening**: guarded Infinite Spatial Canvas Zen Mode `Escape` and `0` / `Space` hotkeys against all open dialogs (`#helpBox`, `#cmdPal`, `#cmpModal`, `#lb`, `#sketchModal`, etc.); unified the 2-item Hair & Scene slot cap and blob URL cleanup across gallery picks, floating workspace sync, and the Studio picker; added **Keyboard shortcuts (`?`)** to the `⌘K` Command Palette and documented Infinite Canvas hotkeys (`0` Fit to view, `Space` pan) inside the shortcuts dialog.
- **Metadata, PWA & i18n Cleanup**: updated homepage `<meta>` / Open Graph summaries and `manifest.webmanifest` (adding PWA shortcuts for Creative Studio, Poses, and Outfits); pruned obsolete release-notice keys from `src/i18n.js` and removed unused `words.txt`; updated all 5 READMEs and refreshed 2× Retina Studio screenshots featuring the dedicated Hair & Scene section and Infinite Spatial Canvas.
- **GitHub Repository & Community Polish**: added bilingual GitHub Issue forms (Bug Report with API-key safety reminder, Feature Request, and self-service documentation links) and a Pull Request checklist; verified 23 / 23 offline and full-site regression suites.

### 2026-11-29 · v1.5.2

- **Dedicated Hair & Scene Studio Sections with Local Upload** (thanks [@Char1e5Chen](https://github.com/Char1e5Chen) in #36): promoted Hairstyle (`#wbHair`) and Scene (`#wbScene`) into standalone Studio rail sections supporting both library picks and custom local image upload / drag-and-drop (up to 2 per slot), fully integrated with the Infinite Spatial Canvas, Reference Board PNG export, and IndexedDB history save/restore; added canonical ordering (hair → scene → others), dedicated bilingual hair/scene reference prompts, 5-language UI parity, and full regression coverage.
- **Local Engine Docs Update** (#23): supplemented `docs/local-engines.md` with the exact AMD 780M + Vulkan benchmark checkpoint (`chilloutmix_NiPrunedFp16Fix.safetensors`), ControlNet Depth vs. line-art weight guidance, and the one-click Local Gateway custom relay setup.

### 2026-11-28 · v1.5.1

- **Infinite Spatial Canvas Production Polish**: added smooth Figma-style exponential wheel/pinch zoom, two-finger trackpad pan, and tablet two-finger touch pinch; added `ResizeObserver` for hidden-tab reveal resync; added 360° dynamic left/right Bézier port routing, draggable & clickable pinned output iterations with non-overlapping spacing, one-click Output Hub download (`↓`), and live Output Hub / Zen button state sync (`syncMeta`); prevented `Space`-pan page scroll / blur lock and pruned desktop-only HUD controls on sample & compact mobile views.
- **Filter Calibration, Import Hardening & Full-Site QA**: calibrated `#pwSil` and `#pwNotan3` SVG thresholds so light studio backdrops remain crisp white while figures read as sharp silhouettes; hardened recipe JSON import with 2MB cap, strict slot sanitization, and empty-import rejection; fixed card resize handle DOM semantics (`<i class="cv-rsz">`) and 5-language prompt-only recipe labels — passing **23 / 23** offline & full-site suites (`v12`–`v18` + all studio regressions).

### 2026-11-28 · v1.5.0

- **Infinite Spatial Canvas Studio**: upgraded the center reference board into a true pan-and-zoom infinite canvas (`35%–240%`, cursor-centered wheel zoom, dynamic dot-matrix parallax) with draggable/resizable reference cards, quick hover actions (replace / angle / canvas mirror / remove), **prompt-linked art-direction sticky notes** (double-click empty space to drop, live `↳ Prompt` injection), **semantic Bézier flow wires**, a live aspect-ratio **Output Preview Hub** with pinned result iterations, Auto-Arrange (Tidy), Fit to View (`0`), and **Zen Focus Canvas** mode — with automatic overflow-free compact flow below `560px`.
- **Side-by-Side Reference Compare Studio (2–4 items)**: added `src/compare.js` accessible from the batch bar, floating workspace dock, and `⌘K` palette, featuring synced horizontal flip (`H`), composition grids (`G`), grayscale / 3-tone Notan (`B`), silhouette (`U`), line-art ↔ depth toggle (`V`), plus per-card inline angle switching and quick actions.
- **3-Tone Notan & Silhouette Inspection**: added pure inline SVG `<filter>` pipelines for 3-tone Notan value blocks (`B` cycle) and Silhouette contour checks (`U`, with dedicated depth-map silhouette support) across Lightbox, Gesture Studio, and Compare Studio — zero CORS taint, strict-CSP safe.
- **Named Studio Recipes & Character Profiles**: added `src/recipes.js` (`localStorage['wbRecipes']`, up to 60 recipes) with thumbnail collages, full reload, **Keep Current Pose** character/outfit swap, delete with Undo, and JSON export/import backup.
- **Expanded Creative Controls & Multi-Ecosystem Prompt Export**: expanded to **12 art styles** (adding Magazine, Concept Art, Character Turnaround Sheet, Manga Ink, 3D Figurine, Neon Night), added **9 camera framing/lens presets**, **negative prompts with one-click defaults**, **Copy Board PNG directly to clipboard**, and formatted prompt export for **Midjourney (`--no` / `--ar`)**, **SD / NovelAI tags**, and **Structured JSON**.
- **2026 Frontier Models, Custom Relay Presets & ComfyUI Multi-Ref Templates**: updated OpenAI (`gpt-image-2.5`), Gemini (`gemini-nano-banana-2.1` / `3.1`), and Seedream `5.5 / 5.0` model lists; added 5 one-click custom relay presets (xAI Grok, FLUX.2, Qwen-Image, Gemini Relay, Local Gateway); extended `scripts/local-engine.mjs` to support `inputs.prompt` nodes and bundled `depth-controlnet-api.json` and 3-reference `multi-ref-qwen-edit-api.json` ComfyUI templates.
- **Turkish Locale (`Türkçe`) & Windows Compatibility**: includes Turkish UI & `README.tr.md` (contributed by [@Burakceliks](https://github.com/Burakceliks) in #32), full 5-language (`zh/en/ja/vi/tr`) parity for all new features, Windows offline test fixes (#33), and 14/14 passing offline regression suites.

### 2026-11-25 · v1.4.0

- **Artist Lightbox Studio**: added 2× zoom & drag-to-pan (`Z` / double-click), horizontal mirror (`H`), rule-of-thirds and center-axis composition grids (`G`), grayscale luminance study (`B`), center-weighted 5-swatch auto color palette (click to copy `#HEX`), and live same-angle line-art × depth split compare (`V`).
- **Fullscreen Gesture Drawing Studio**: launch distraction-free timed sessions from the current filtered gallery with `30s / 60s / 2m / 5m` timers, `5 / 10 / 20 / Endless` decks, optional chime, tab-switch timer guard, mirror / grid / grayscale / depth-flip tools, and a clickable session recap sheet.
- **Creative Studio & Navigation Upgrades**: reference board cards now show send indices (`1/2/3`) and camera angles, with Shuffle, Clear with Undo, and **one-click high-DPI reference board PNG export**; added the global `⌘K` / `Ctrl+K` Command Palette with multilingual search across all 12 libraries and actions; added visual color swatch filters for outfits, plus mode filters, prompt/model search, and clickable reference thumbnails in Generation History.
- **Vietnamese UI & README (`Tiếng Việt`)** (contributed by [@dung997tb](https://github.com/dung997tb) in #24): full coverage across all 774 UI dictionary keys, dynamic formatters, CSS status copy, 320px/390px mobile locale tests, and [README.vi.md](README.vi.md).
- **Architecture Refactor & README Renovation**: consolidated registries into `src/catalog.js`, extracted `palette.js`, `sketch.js`, `command-palette.js`, and `board-export.js`, unpacked and formatted monolithic scripts, flattened `src/style.css` (−344 redundant blocks, unified `--cat-color` palette), replaced Python `exec()` glue in `build.py` / `post.py` / `seo.py` with explicit module calls and CI pipeline/CSP tests, and renovated all four READMEs with Retina screenshots.

### 2026-11-24 · v1.3.2

- Impersonation notice expanded: posewear.art (a clone with sign-in and paid plans) is now named too. The only official site is posewear.pages.dev — free, with no accounts and no paid plans; any "PoseWear" asking you to sign in or pay is an impostor.

### 2026-11-24 · v1.3.1

- Fixes two v1.3.0 regressions: the site proxy again forwards to any public custom relay (http/https, any port, private addresses excluded) instead of requiring per-endpoint registration, and gallery images are back to one-year immutable caching instead of revalidating on every visit.
- Generation failures no longer degrade silently: the layered fallbacks that switched API protocols or dropped reference images are gone. One known compatibility retry (the alternate image field name) remains; everything else surfaces as an error.
- Removed stale trilingual dictionary entries, dead styles from retired UI, and outdated copy; rewrote the three READMEs.

### 2026-11-24 · v1.3.0

- Click a pose card’s ID to flip between its line drawing and depth map at the same camera angle. Copying a single or mixed prompt includes image links for the selected views.
- Keep the floating studio open while browsing, switching collections and adding references. The full studio groups portraits, outfits and poses first, with other materials in one section. Edited prompts, image count and aspect ratio survive a refresh.
- Choose Simplified Chinese, English or Japanese, and use the touch controls to pick references on a phone. Appearance can follow the system or use light or dark mode.
- Connect the local studio to ComfyUI or stable-diffusion.cpp. The included ComfyUI workflow accepts one reference image. Custom workflows can use multiple images. The read-only MCP server and reference selection skill let agents search the gallery, choose views and assemble prompts.

### 2026-11-23 · v1.2.1

- The combo tray is now a persistent floating "Image Workbench": a floating button (with a selected-count badge) opens it from anywhere; you can add materials (outfits, anime outfits, poses, portraits, expressions) right inside the panel via the picker, with a clear empty state to get started.
- Added `AGENTS.md` (developer handover manual) and `scripts/sync-r2.py` (R2 image sync) so the repo can be handed over wholesale.

### 2026-11-23 · v1.2.0

- The combo tray now generates images directly: pick outfits, poses, portraits and expressions in the galleries, then generate right inside the tray (editable prompt, count and aspect ratio). Results open full-size, download, and are saved to the generation history automatically — no trip to the studio required.
- Studio polish: removed the empty spacer in the right column; results scroll into view when ready.
- Site-wide copy and data corrections: anime outfits 1320 → 1760 (hero stats, meta, announcement, footer), CharaDB credited in the footer, privacy note corrected for depth-pose delivery; tray height capped with internal scrolling, announcement clamped to two lines on mobile.
- New `tests/v18-quick.js` covers the full tray generation flow.

### 2026-11-23 · v1.1.0

- Fixed every hairstyle image (and the CharaDB part of anime outfits) failing to load: the site's CSP `img-src` allowlist was missing the hotlinked origin, so browsers blocked them all. The build now collects hotlink origins from the data automatically, and `tests/check_csp.py` guards the allowlist after each build.
- READMEs (Chinese / English / Japanese) brought up to date with the current feature set.

### 2026-11-22 · History page, proxy fix, Gemini protocol for relays

- New **Generation history** page (contributed by @OrangeSAM): select-all batch download, ZIP export with prompt/parameter metadata, single-item regeneration, before/after comparison; capped at 200 entries.
- Fixed the proxy toggle being ignored for custom relays: unticked now means direct connections; the proxy allows any port for custom relays (official domains stay HTTPS-only, private addresses stay blocked).
- Custom relays gain the Gemini protocol (`models/:generateContent`, auth header switches automatically).
- Wide-screen header overlap fix (contributed by @yansiao1227).

### 2026-11-21 · Seven extension libraries, images move to R2

- Seven new tabs: expressions (95), hairstyles (122, from CharaDB, images hotlinked), historical outfits (57), scenes (64), lighting (50), props (32), furniture (41). Anime outfits absorb 440 CharaDB sets, growing to **1,760**.
- All images are now served from Cloudflare R2 (`pwimg.0vo.pro`); depth-pose images are self-hosted instead of hotlinked, which loads more reliably.
- Fixed Seedream 5.x generation failures (contributed by @COBEZE): 5.x-only parameters are now sent to 4.x models only.

### 2026-11-19 · Anime outfits library

- New **Anime outfits** tab: 1,320 anime-style outfits from COSTUME-ANIME-DB by [@giaaibusi](https://x.com/giaaibusi), in the same 8 categories as the outfit library (spring 197 / summer 237 / autumn 230 / winter 232 / lingerie 197 / party 36 / swimwear 52 / sexy 139), each with Chinese and English prompts.
- Lingerie and sexy categories (336 items) are treated as adult content: hidden by default behind the 18+ toggle (984 public items).
- Anime outfits support the full outfit feature set: category / colour / item filters, search suggestions, favourites, recent views, prompt combos, bilingual detail pages and sitemap; the try-on studio can pick anime outfits directly from the garment step.
- Homepage announcement bar and anime counts added; `scripts/fetch-assets.py` gains an `anime` source (and now also fetches the outfit thumbnails it used to miss).

### 2026-10-31 · Depth poses

- New **Depth poses** tab: 288 sets / 1,439 hotlinked depth-pose images; two-person images sit behind the 18+ toggle.

<a id="ja"></a>

## 日本語

### 2026-12-03 · v1.6.0

- **マイルストーン定着と操作性の最終調整**：無限空間キャンバス集中モードの `Esc` 終了および `0`／`Space` ショートカットをすべてのダイアログ（ヘルプ・コマンドパレット・同画面比較・拡大プレビュー等）表示中に保護；ギャラリー「スタジオへ」、創作パネル、ピッカー全経路で髪型／背景スロットの最大 2 枚上限とローカル Blob URL 解放を統一；`⌘K` パレットに「ショートカットのヘルプ（`?`）」を追加し、ヘルプモーダルにキャンバス全体表示（`0`）とパン（`Space`）を追記。
- **メタデータ・PWA・5 言語辞書の整理**：`<meta>`／Open Graph 概要と `manifest.webmanifest`（制作スタジオ・ポーズ集・衣装集の PWA ショートカットを追加）を刷新；不要になった過去バージョンのお知らせ訳と未参照の `words.txt` を整理し、5 言語 README および独立した髪型／背景セクション付きの 2× 高解像度スタジオスクリーンショットを更新。
- **リポジトリとコミュニティテンプレートの整備**：バイリンガル GitHub Issue フォーム（API キー保護注意喚起付きの不具合報告・機能要望・公式ガイドへの直接リンク）および PR チェックリストを追加し、オフライン＋全サイト 23 スイート全合格を確認。

### 2026-11-29 · v1.5.2

- **スタジオに独立した「髪型／背景」素材セクション＆ローカルアップロードを追加**（[@Char1e5Chen](https://github.com/Char1e5Chen) の提案 #36 に感謝）：スタジオ左欄に独立した髪型（`#wbHair`）・背景（`#wbScene`）セクションを追加し、素材集からの選択に加えてローカル画像のアップロード／ドラッグ＆ドロップ（各最大 2 枚）に対応。無限空間キャンバス・ボード PNG 書出・生成履歴の保存／再利用と完全連携し、正規の送信順（髪型 → 背景 → その他）および中英専用の髪型・背景プロンプト生成と 5 言語対応を実装。
- **ローカルエンジン手順の拡充**（#23）：`docs/local-engines.md` に AMD 780M + Vulkan 実測モデル名（`chilloutmix_NiPrunedFp16Fix.safetensors`）、ControlNet 深度／線画ウェイトの目安、およびワンクリック「ローカルゲートウェイ」接続手順を追記。

### 2026-11-28 · v1.5.1

- **無限空間キャンバスの本番品質ブラッシュアップ**：トラックパッド連続ズーム・二本指パン・タブレット二本指ピンチ対応、非表示タブ切替時の `ResizeObserver` 再同期、360° 左右ポート自動ルーティング、ドラッグ＆クリック可能な生成結果ノード（重複防止間隔）と出力ノード直ダウンロード（`↓`）、生成ボタン・ビジー状態のリアルタイム同期、`Space` パン時のスクロール防止およびモバイル／サンプル画面の不要 HUD 整理を実施。
- **フィルター校正・JSON 安全検証・全 23 スイート合格**：`#pwSil`／`#pwNotan3` の閾値を校正し明るいスタジオ背景で人物シルエットを鮮明化；レシピ JSON 読込に 2MB 上限・スロット厳格サニタイズ・空ファイル拒否を追加；カードリサイズ要素の DOM 構造と 5 言語訳を修正し、オフライン＋全サイト **23 / 23 スイート**全合格を達成。

### 2026-11-28 · v1.5.0

- **無限空間キャンバススタジオ（Infinite Spatial Canvas）**：中央リファレンスボードをパン＆カーソル中心ズーム（`35%–240%`）対応の無限キャンバスへ刷新。カードの自由ドラッグ＆リサイズ、ホバー操作バー（差替／アングル／反転／削除）、**プロンプト連動アートディレクション付箋**（空白ダブルクリックで追加・`↳ プロンプト` リアルタイム注入）、**セマンティック・ベジェ配線**、比率連動の**出力プレビューノード＆生成結果ピン留め**、自動整列（整列）、全体表示（`0`）、集中フルキャンバス（集中）を搭載。560px 未満のスマホでは自動でコンパクト配置へ切替。
- **最大 4 枚同画面リファレンス比較スタジオ**：`src/compare.js` を追加。一括選択バー・創作パネル・`⌘K` から起動でき、左右反転（`H`）・構図ガイド（`G`）・グレースケール／3 階調明度（`B`）・シルエット（`U`）・線画↔深度切替（`V`）を一括同期、カード個別のアングル切替にも対応。
- **3 階調ノータン明度＆シルエット輪郭チェック**：純 SVG `<filter>` による 3 階調明度ブロック（`B` 循環）とシルエット確認（`U`、深度画像専用モード付き）をプレビュー・クロッキー・同画面比較へ導入（CORS 制限なし・厳格 CSP 準拠）。
- **スタイルレシピ＆キャラ設定保存**：`src/recipes.js`（`localStorage['wbRecipes']`・最大 60 件）を追加。サムネイル一覧、全復元、**現在のポーズを保ったままキャラと衣装だけ差し替え**、削除の元に戻す、JSON バックアップ書出／読込に対応。
- **12 画風・9 カメラプリセット・ネガティブプロンプト・多形式コピー＆PNG 直接コピー**：画風を 12 種（雑誌グラビア・ゲーム原画・三面図・モノクロ漫画・3D フィギュア・ネオン夜景を追加）へ拡充し、カメラ画角、定番ネガティブプロンプト入力、**ボード PNG のクリップボード直接コピー**、**Midjourney／SD・NovelAI タグ／構造化 JSON** 形式エクスポートに対応。
- **2026 最新モデル・中継プリセット＆ComfyUI 複数参照テンプレート**：OpenAI `gpt-image-2.5`、Gemini `gemini-nano-banana-2.1`、Seedream `5.5 / 5.0` 候補を更新し、5 種のカスタム中継プリセットを追加。ローカルエンジンが `inputs.prompt` に対応し、`depth-controlnet-api.json` と 3 枚参照 `multi-ref-qwen-edit-api.json` テンプレートを同梱。
- **トルコ語（Türkçe）UI＆Windows テスト互換**：[@Burakceliks](https://github.com/Burakceliks) 貢献のトルコ語 UI／`README.tr.md`（#32）と Windows 互換修正（#33）を収録し、全機能を 5 言語完全同期・14 スイートのオフライン回帰テスト全合格を確認。

### 2026-11-25 · v1.4.0

- **作画向けプレビュービューア**：2× 拡大＆ドラッグ移動（`Z`／ダブルクリック）、左右反転（`H`）、三分割・中央赤軸構図ガイド（`G`）、グレースケール明度確認（`B`）、カラー写真からの中央重視 5 色自動パレット抽出（クリックで `#HEX` コピー）、同アングル線画 × 深度マップのリアルタイム重ね比較（`V`）を追加。
- **全画面クロッキー練習（Gesture Studio）**：絞り込み中の素材集からそのまま集中練習を開始可能。`30s / 60s / 2m / 5m` タイマー、`5 / 10 / 20 / 無制限` 枚数、チャイム音、タブ切替時のタイマー保護、反転／ガイド／明度／深度切替、終了後のクリック可能な振り返り一覧を搭載。
- **創作スタジオとナビゲーション強化**：リファレンスボードに送信番号（`1/2/3`）とアングルを表示し、「別の組み合わせ」、元に戻せる一括クリア、**高解像度ボード PNG 書き出し**に対応。どこからでも開ける `⌘K` / `Ctrl+K` コマンドパレット、衣装の色スウォッチ絞り込み、生成履歴のモード絞り込み・検索・使用参考画像サムネイルを追加。
- **ベトナム語（Tiếng Việt）UI と README を追加**（[@dung997tb](https://github.com/dung997tb) による #24 コントリビュート）：全 774 件の UI 辞書、動的フォーマット、CSS 文言、320px/390px モバイル回帰テストおよび [README.vi.md](README.vi.md) を完全対応。
- **アーキテクチャ刷新と README 全面改訂**：`src/catalog.js` への設定集約、`palette.js` / `sketch.js` / `command-palette.js` / `board-export.js` のモジュール分離とソース整形、`src/style.css` の平坦化・重複削減（−344 ブロック、`--cat-color` 統一）、`build.py` / `post.py` / `seo.py` の `exec()` 撤廃と CI ビルド／CSP テスト追加、4 言語 README と高解像度スクリーンショットを刷新。

### 2026-11-24 · v1.3.2

- 偽サイト声明を拡充：posewear.art（ログインと有料プラン付きのクローン）を追加。公式は posewear.pages.dev のみ、無料でアカウントも有料プランもありません。ログインや支払いを求める「PoseWear」はすべて偽物です。

### 2026-11-24 · v1.3.1

- v1.3.0 の2つの後退を修正：サイトプロキシは、デプロイ担当者による個別登録を必要とせず、任意の公開カスタム中継（http/https・任意ポート、プライベートアドレス除く）へ再び転送します。ギャラリー画像も、毎回再検証する方式から1年間の immutable キャッシュに戻しました。
- 生成失敗時のサイレントな縮退を廃止：「API 方式を自動で切り替えて再試行」「参照画像を落として再試行」といった多段フォールバックを削除しました。残るのは画像フィールド名の既知の互換リトライのみで、それ以外はエラーとして表示します。
- 古くなった三言語辞書の項目、廃止した UI の残留スタイル、古い文案を整理し、3言語の README を書き直しました。

### 2026-11-24 · v1.3.0

- ポーズカードの番号を押すと、同じアングルの線画と深度画像を切り替えられます。単体または組み合わせたプロンプトをコピーすると、選んだアングルの参考画像リンクも付きます。
- フローティングスタジオを開いたまま、ライブラリを切り替えて素材を追加できます。スタジオでは人物・衣装・ポーズを先頭に置き、それ以外の参考画像を「その他の素材」にまとめました。再読み込み後も編集したプロンプト、枚数、縦横比を復元できます。
- 表示言語を簡体字中国語・英語・日本語から選べます。スマートフォンではタッチ操作で素材を選択でき、外観はシステム設定・ライト・ダークから選べます。
- ローカルスタジオから ComfyUI または stable-diffusion.cpp に接続できます。付属の ComfyUI ワークフローは参考画像 1 枚用です。複数枚を使う場合はカスタムワークフローを指定できます。読み取り専用 MCP と素材選択用スキルを使うと、エージェントから素材の検索、アングルの選択、プロンプトの組み合わせができます。

### 2026-11-23 · v1.2.1

- コンボトレイが常駐の「画像生成ワークベンチ」に：フローティングボタン（選択数のバッジ付き）からいつでも開け、パネル内で素材（衣装・アニメ衣装・ポーズ・ポートレート・表情）を直接追加できます。空のときは空状態の案内が表示されます。
- 開発引き継ぎマニュアル `AGENTS.md` と R2 画像同期スクリプト `scripts/sync-r2.py` を追加し、リポジトリ全体を引き継げるようにしました。

### 2026-11-23 · v1.2.0

- コンボトレイで直接画像生成が可能に：ギャラリーで服・ポーズ・ポートレート・表情を選ぶと、トレイの中でそのまま生成できます（プロンプト編集、枚数と比率の選択に対応）。結果は拡大表示とダウンロードができ、生成履歴にも自動保存されます。
- 試着台の調整：右カラムの空白スペーサーを除去し、生成結果が自動で表示位置までスクロールするようになりました。
- サイト全体の文案とデータを修正：アニメ服の点数を 1320 → 1760 に統一（統計・meta・お知らせ・フッター）、フッターに CharaDB のクレジットを追加、プライバシー説明の深度ポーズ配信方式を修正。トレイに高さ上限を追加し、モバイルのお知らせを 2 行に制限。
- トレイ生成フロー全体をカバーする `tests/v18-quick.js` を追加。

### 2026-11-23 · v1.1.0

- ヘアスタイルの全画像（およびアニメ服の CharaDB 分）が読み込めなかった問題を修正：サイトの CSP の `img-src` 許可リストにホットリンク先のオリジンが欠けており、ブラウザがすべてブロックしていました。ビルド時にデータからホットリンクのオリジンを自動収集して許可リストへ書き込むようになり、`tests/check_csp.py` がビルド後に検証します。
- README（中国語／英語／日本語）を現在の機能に合わせて更新。

### 2026-11-22 · 生成履歴ページ、プロキシ修正、リレーの Gemini プロトコル

- 新しい **生成履歴** ページ（@OrangeSAM によるコントリビュート）：全選択の一括ダウンロード、プロンプト／パラメータのメタデータ付き ZIP エクスポート、1 件ごとの再生成、元写真とのビフォーアフター比較。上限 200 件。
- カスタムリレーでプロキシのトグルが効かなかった問題を修正：オフの場合は直接接続に。プロキシはリレーの任意ポートを許可（公式ドメインは HTTPS のみ、プライベートアドレスは引き続きブロック）。
- カスタムリレーに Gemini プロトコル（`models/:generateContent`、認証ヘッダーは自動切替）を追加。
- ワイド画面でヘッダーが重なる問題を修正（@yansiao1227 によるコントリビュート）。

### 2026-11-21 · 7 つの拡張ライブラリ、画像を R2 へ移行

- 新しいタブ 7 つ：表情 95、ヘアスタイル 122（CharaDB、画像はホットリンク）、歴史服装 57、シーン 64、ライティング 50、小道具 32、家具 41。アニメ服に CharaDB の 440 点が加わり、合計 **1,760 点**に。
- 全画像の配信を Cloudflare R2（`pwimg.0vo.pro`）に移行。深度ポーズ画像はホットリンクをやめて自前ホスティングにし、読み込みが安定しました。
- Seedream 5.x で生成が失敗する問題を修正（@COBEZE によるコントリビュート）：5.x 向けパラメータは 4.x モデルにのみ送るようになりました。

### 2026-11-19 · アニメ服ライブラリ

- 新しい **アニメ服** タブ：[@giaaibusi](https://x.com/giaaibusi) による COSTUME-ANIME-DB から 1,320 点のアニメ風の服装を、服装ライブラリと同じ 8 カテゴリー（春 197 / 夏 237 / 秋 230 / 冬 232 / ランジェリー 197 / パーティー 36 / 水着 52 / セクシー 139）で収録。それぞれ中国語と英語のプロンプト付き。
- ランジェリーとセクシーのカテゴリー（336 点）はアダルトコンテンツとして扱われ、既定では 18+ トグルの背後に隠されています（公開アイテムは 984 点）。
- アニメ服は服装の全機能に対応：カテゴリー／色／アイテムのフィルター、検索候補、お気に入り、最近の閲覧、プロンプトの組み合わせ、バイリンガルの詳細ページとサイトマップ。試着スタジオでは、衣装のステップからアニメ服を直接選べます。
- ホームページのお知らせバーとアニメの点数を追加。`scripts/fetch-assets.py` に `anime` ソースを追加（これまで取得できていなかった服装のサムネイルも取得するようになりました）。

### 2026-10-31 · 深度ポーズ

- 新しい **深度ポーズ** タブ：288 セット / 1,439 点のホットリンクされた深度ポーズ画像。2 人の画像は 18+ トグルの背後にあります。
