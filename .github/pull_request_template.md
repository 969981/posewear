## 变更说明 / Summary

- 简要说明本次 PR 解决的问题或新增的功能。
- 关联议题（如有）：`Closes #...`

## 检查清单 / Checklist

- [ ] 已运行 `npm run test:offline` 且全部套件通过
- [ ] 新增或修改的界面文案已同步至 `src/i18n.js` 五语词条（中 / 英 / 日 / 越 / 土）
- [ ] 新增或重命名 `src/` 客户端脚本时，已同步更新 `src/index.html`、`post.py` 与 `src/sw.js`
- [ ] 如涉及新图片源站，已同步 CSP 并通过 `tests/check_csp.py`
- [ ] 未改动既有 `localStorage` 键名（`wbCfg`、`wbSel`、`wbRecipes`、`wbCanvas`、`sel`、`fav` 等）
- [ ] 提交时采用显式路径（未使用 `git add -A` 引入构建产物或素材目录）

## 截图或验证记录（选填）/ Verification

- 涉及界面调整时，建议附上桌面端 / 移动端截图或回归测试输出。
