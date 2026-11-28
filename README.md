# EduNexus 项目介绍主页

独立的静态展示站点。工作台由浏览器渲染预设界面与对话，不连接正式平台、不调用模型 API。

## 本地预览

在仓库目录运行：

```powershell
python -m http.server 4173
```

打开 http://localhost:4173/ 。不要直接双击 HTML：`file://` 下浏览器可能阻止模块脚本加载，导致工作台无法显示。

## GitHub Pages

在仓库的 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。

推送到 `main` 后，`.github/workflows/pages.yml` 自动部署；也可在 Actions 页面手动运行 **Deploy EduNexus homepage**。

预期站点地址：https://bearcoder6.github.io/EduNexus-homepage/

## 页面资源

- `index.html`：项目介绍主页。
- `#modes`：五项核心功能的连续滚动演示。录屏、实测画面和验收回执随场景切换，学习笔记编在知识学习里。各功能的样例卡片打开对应分组的侧滑面板。
- `assets/digital-human/`：协作组展示仓库 `digital` 分支 `a91ded8` 的演示与配套素材。两个滚动版和两个翻页入口共用 `assets/celadon.css`，汇报构建也从此目录读取。
- `workspace-preview.html`：首屏工作台。
- `demo-workspace-preview.html`：四模式情景演示。
- `assets/feature-cases.js`：样例卡片、分组过滤和弹窗内容。复用 `assets/demo-library/library.js` 的发布状态判断及案例详情渲染。卡片封面取自 EduNexus 新版登录页的 `login-features/` 插图。
- `assets/feature-figures.js`：与案例互补的技术图解。课堂与笔记的图解来自协作仓库 `lyc` 的 `09e5e02`，数字人与算法同步图来自 `digital` 的 `47d65d6`。图解在相关样例面板中查看。
- 展开「如何复现」可以查看材料和步骤。旧链接 `#demo-case-DC-03` 或 `?case=DC-03#demo-group-digital-classroom` 仍可打开对应样例。同步目录时应保留主页版 `library.js` 的 `availableDemoCases`、`casePanel`、`demoThumbnail` 导出。
- `assets/`：工作台已打包脚本、样式、图像。
- `assets/fonts/`：登录页同款 Space Grotesk，以及基于思源黑体和 Noto Serif SC 的主页字体子集。各字体的 SIL OFL 许可附在同一目录。

无需 npm、服务端或 API Key。部署时必须保留预览 HTML 与 `assets/` 的相对目录关系。

## 公开演示素材

GitHub Pages 使用 `assets/demo-library/catalog.json` 中的 13 个公开样例，覆盖五项核心功能。
录屏节选、去除无关侧栏的截图和完整上游来源均在对应案例中标明。校内预览数据和其余待审素材另存。
