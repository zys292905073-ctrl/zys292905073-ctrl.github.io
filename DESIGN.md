# DESIGN.md — 郑老师个人网站设计规范

> 方法来源：X 帖 Jack（@Jackmudr）「把大厂官方设计规范喂给 AI」——不凭感觉设计，
> 先选体系、提取栅格/间距/层级/留白/断点，落成永久生效的 DESIGN.md + Design Tokens，
> 禁止随意设置间距、圆角、字号和组件尺寸。
> 本站只借思路与刻度，不复制任何一家的代码、文案、商标与品牌色。

## 1. 体系选择（按项目类型）

| 体系 | 角色 | 取什么 |
|---|---|---|
| Apple HIG | **主** | 留白、视觉层级、内容优先、44pt 触控目标、克制动效 |
| Google Material 3 | **主** | 响应式断点（compact <600 / medium 600–839 / expanded 840–1199 / large ≥1200）、语义色角色、状态层 |
| Microsoft Fluent 2 | 辅 | 4px 间距基数、组件状态（hover/pressed/focus）一致性 |
| IBM Carbon | 辅 | 信息密集区（数字带、五维度、文章卡）的紧凑刻度与对齐 |

个人网站 = HIG + Material 3 为主（原帖推荐组合）；工程内容密集，故借 Fluent 4px 与 Carbon 密度为辅。
本站是 GitHub Pages 静态站：不迁框架、不引外部字体（守微软雅黑，防国内加载慢），规范以 CSS 变量落地。

## 2. 品牌转译：蓝橙工程风

- **主色（primary）公司蓝 `#209BDE`**：导航、链接、图标、结构线、焦点环。
- **强调色（accent）工程橙 `#F06414`**：只点缀——主按钮、关键数字单位、维度编号、标签箭头、荣誉。橙面积 ≤ 页面 5%，多了就乱。
- 小字号橙字用深橙 `#C24E02`（对比度达标），大字/图形可用 `#F06414`。
- 底色纯白 `#FFFFFF`，柔和区 `#F2F8FC`；正文墨色 `#12283C`，辅助字 `#4D6478`，边框 `#DCEBF5`。
- 工程感来自：等宽数字（tabular-nums）、编号（01–05）、细网格底纹、蓝→橙渐变细线；不靠堆装饰。

## 3. Design Tokens（唯一数据源，禁止魔法数字）

```css
:root{
  /* 语义色（Material 3 角色命名） */
  --background:#fff; --foreground:#12283c;
  --primary:#209bde; --primary-hover:#0f6fa8; --on-primary:#fff;
  --accent:#f06414; --accent-text:#c24e02; --on-accent:#fff;
  --muted:#4d6478; --surface:#f2f8fc; --border:#dcebf5; --ring:rgba(32,155,222,.5);
  /* 4px 间距刻度（Fluent/Carbon）: 只许用这组 */
  --s1:4px; --s2:8px; --s3:12px; --s4:16px; --s5:20px; --s6:24px;
  --s8:32px; --s10:40px; --s12:48px; --s16:64px; --s20:80px; --s24:96px;
  /* 圆角三档+胶囊 */
  --r-sm:10px; --r-md:16px; --r-lg:20px; --r-full:999px;
  /* 阴影三级: 静置/悬停/浮起, 悬停只升一档 */
  --shadow-1:0 1px 2px rgba(18,60,90,.05),0 1px 3px rgba(18,60,90,.06);
  --shadow-2:0 8px 24px rgba(18,60,90,.10),0 2px 6px rgba(18,60,90,.06);
  --shadow-3:0 24px 56px rgba(18,60,90,.16),0 8px 20px rgba(18,60,90,.08);
  /* 动效: 克制, 180ms, 尊重 prefers-reduced-motion */
  --ease:cubic-bezier(.22,.61,.36,1); --dur:180ms;
}
```

## 4. 排版层级（HIG 层级 + 中文行高）

| 角色 | 字号/行高 | 字重 | 用途 |
|---|---|---|---|
| Display | clamp(38px,4.8vw,56px)/1.18 | 800 | 首屏大标题，一屏只一个 |
| Headline | 32px/1.3（移动 28px） | 800 | 区块标题，配蓝橙竖条 |
| Title | 20px/1.45 | 800 | 卡片标题 |
| Body | 16–16.5px/1.85 | 400 | 正文，行宽 ≤ 36em |
| Body-S | 15px/1.8 | 400 | 卡片摘要 |
| Label | 13–14px/1.5，字距 .12em | 800 | 眉标/标签/英文小标 |

- 字体：`"Microsoft YaHei","PingFang SC","Noto Sans SC",sans-serif`，不引外部字体。
- 标题 `text-wrap:balance`，正文 `text-wrap:pretty`；数字一律等宽对齐。
- 一屏一个视觉焦点；层级靠字号+字重+留白，不靠加颜色。

## 5. 布局与响应式（Material 3 断点）

- 容器 max-width 1180px；页边距：≥1200 用 24px，600–1199 用 20px，<600 用 16px。
- 区块上下留白：≥840 用 96px，600–839 用 72px，<600 用 56px（HIG 大留白，移动端收紧）。
- 栅格：卡片 gap 24px（移动 16px）；三列 →（<1024）两列 →（<600）一列。
- 首屏左文右图，<840 单列（文在前、图在后）；介绍左卡右文，<1024 单列。
- 数字带四列 →（<600）两列；五维度三列 →（600–839）两列 →（<600）一列。
- 导航：≥1024 全展开；<1024 汉堡菜单（面板式下拉，Esc 关闭，aria-expanded 同步）。
- 禁止横向溢出：装饰错位框在移动端收进容器内；`overflow-x:clip` 兜底。

## 6. 组件规矩

- **触控目标 ≥44px**（HIG）：按钮、导航链接、筛选钮、快链、复制钮一律 min-height 44px。
- 按钮：胶囊形，主按钮橙、次按钮蓝/描边；hover 升一档阴影，active 轻压 scale(.985)。
- 卡片：白底、1px 边框、20px 圆角、shadow-1；hover 上浮 4px + shadow-2；内边距 24–28px，文字永不贴边。
- 标签：胶囊浅蓝底深蓝字；日期灰蓝小字；顶线蓝 72% + 橙 28% 渐变，三卡一致。
- 焦点环：键盘 `:focus-visible` 双层蓝环，全站统一，不许去掉 outline 又不给替代。
- 输入框：胶囊白底，focus 蓝环 4px。
- 弹窗：20px 圆角、shadow-3、遮罩深蓝 55%。

## 7. 内容红线（与视觉同等重要）

- 只称「郑老师」，不出现真名（宣传海报原图内印字除外，原图不裁不打码）。
- 介绍只介绍一遍；五维度（产品结构设计/材料选型/模具开发/工艺选择/成本核算）+注塑缺陷显眼。
- 做医疗器械结构件，不是医院：患者/医院/临床等医学词禁用。
- 图片原图高清不压缩；卡通头像，不用真人头像（名片弹出图原图除外）。
- 数字只用核实过的：17 年 / 5000 套 / 600 万元 / 20 场+ / 公众号粉丝 5 万+（展示文案）。

## 8. 视觉检查流程（每次改版必走）

1. 四档截图：1440 / 1024 / 768 / 390，逐档看首屏、介绍、作品、笔记、联系。
2. 查：裁切贴边、横向溢出、重叠、留白节奏、标题层级、橙色是否过量、触控目标。
3. 扫描：真名/公司名/医学误用词/月份荣誉写法 = 0 命中。
4. 改主页文字必须同步 `content.js`/`app.js`，防脚本注入覆盖（历史教训）。
5. 同一时间只上传一个包，核查上线后再上下一个。

## 9. 官方规范出处（查阅用）

- Apple HIG Layout：https://developer.apple.com/design/human-interface-guidelines/layout
- Material Design 3 Layout：https://m3.material.io/foundations/layout/canonical-examples/overview
- Fluent 2 Layout：https://fluent2.microsoft.design/layout
- Carbon Spacing：https://carbondesignsystem.com/building-blocks/foundations/spacing/overview


## 开源借鉴清单（2026-12-31 深挖，MIT 优先）
- Astrofy（MIT）：个人站 Blog/CV/Project/Store 一体信息架构——本站已对应文章库/演讲/工具箱，不迁 Astro 框架。
- DevPortfolio（MIT）：极简专家站、配置驱动、技能/经历/项目分区——借分区秩序，不复制代码文案。
- shadcn-ui（MIT）：Bento Grid、Badge、Card、语义令牌、焦点环——以自研 CSS 实现蓝橙版。
- IBM Carbon：数据密集排布、等宽数字——用于数字带与编号。
- academic-homepage（MIT）：成果清单式排版、GitHub Pages 部署——用于演讲/荣誉清单秩序。
- 超越点：蓝橙工程图纸底纹 + 五维度 01–05 编号刻度 + 模具图橙蓝定位角标，为本站独有识别，不与任一模板撞脸。
- 合规：只借思路与组件范式，自研实现；不复制代码、文案、商标、图片；如未来直接引入 MIT 代码，须保留版权与许可声明。
