// Verified repository data mirroring bin/bailicode-skill.mjs, README.md, and skills/*/SKILL.md

export const REPO_INFO = {
  name: 'baili-skills',
  slug: 'bailicode/baili-skills',
  taglineZh: '让 AI 编程有章法，让全流程开发更简单。',
  taglineEn: 'AI Development Workflows, Made Simple.',
  version: '0.2.0',
  license: 'MIT',
  githubUrl: 'https://github.com/bailicode/baili-skills',
  npxSkillsCmd: 'npx -y skills add bailicode/baili-skills',
  npxGitHubBase: 'npx -y github:bailicode/baili-skills',
  localCliBase: 'node bin/bailicode-skill.mjs',
  cloneCmd: 'git clone https://github.com/bailicode/baili-skills && cd baili-skills',
  naturalPrompts: [
    {
      id: 'all',
      label: '安装全部（推荐）',
      text: '请安装这个仓库所有的 skill：https://github.com/bailicode/baili-skills',
    },
    {
      id: 'core',
      label: '仅核心 9 命令',
      text: '请安装 https://github.com/bailicode/baili-skills 里的 9 个核心工作流 skill（baili 到 baili-clean）',
    },
    {
      id: 'ux',
      label: '仅前端交互 baili-ux',
      text: '请只安装 https://github.com/bailicode/baili-skills 里的 baili-ux 前端交互 skill',
    },
  ],
};

export const SKILLS = [
  {
    id: 'baili',
    tier: 'core',
    group: 'workflow',
    groupLabel: '主流程',
    lines: 70,
    title: '总控导航',
    summary: '自动看 .baili/ 与代码现状，秒报进度并把自然语言意图路由到对应命令。',
    rhythm: '只读秒报 / 自然语言直达',
    example: '/baili',
    writes: [],
    detail: '零记忆入口。若只输入 /baili，输出 3 行状态面板（状态、护栏档位、推荐下一步）；若带了意图（如“导出报错了”），直接切到对应命令语义执行。',
  },
  {
    id: 'baili-init',
    tier: 'core',
    group: 'workflow',
    groupLabel: '主流程',
    lines: 82,
    title: '从 0 立项',
    summary: '沿决策树逐题拷问聊透需求，方案与 TODO 拍板后再建 .baili/ 档案。',
    rhythm: '问完拍板后建档',
    example: '/baili-init 做一个极简本地记账工具',
    writes: ['PROJECT.md', 'MAP.md', 'TODO.md', 'DECISIONS.md'],
    detail: '不限题数逐题澄清，每题附 (推荐) 答案，能查代码绝不乱问；随时可说“剩下的按最佳实践定”。拍板后生成纵向切片 TODO 与自适应护栏档位。',
  },
  {
    id: 'baili-scan',
    tier: 'core',
    group: 'workflow',
    groupLabel: '主流程',
    lines: 63,
    title: '二开摸底',
    summary: '只读扫老项目，整理目录职责、核心链路、运行命令、雷区与术语。',
    rhythm: '不改老代码，直接建档',
    example: '/baili-scan',
    writes: ['PROJECT.md', 'MAP.md', 'TODO.md', 'DECISIONS.md'],
    detail: '适合接手存量仓库。不修改一行业务源码，直接沉淀人话结构地图与已知雷区，随后可直接接 /baili-add 追加需求。',
  },
  {
    id: 'baili-add',
    tier: 'core',
    group: 'workflow',
    groupLabel: '主流程',
    lines: 67,
    title: '中途加需求',
    summary: '先评估对在途任务与共享契约的影响，再按确认方式安全插单。',
    rhythm: '不打乱原有 TODO 编号',
    example: '/baili-add 增加按月份导出 CSV 功能',
    writes: ['TODO.md', 'DECISIONS.md', 'PROJECT.md'],
    detail: '支持三种插单策略：顺延追加、紧急插队、Stage 0 共享契约前置。先轻量澄清边界，确认后再更新看板。',
  },
  {
    id: 'baili-do',
    tier: 'core',
    group: 'workflow',
    groupLabel: '主流程',
    lines: 63,
    title: '单步执行',
    summary: '稳步推进 1 个端到端纵向切片，交付 30 秒主厨 Proof 简报后暂停确认。',
    rhythm: '做完 1 项就等你确认',
    example: '/baili-do',
    writes: ['TODO.md', 'MAP.md', 'DECISIONS.md'],
    detail: '适合白天盯盘、边做边调。每次只完成 1 个可运行闭环切片，附上门禁结果与真实运行证据（能截屏必附截屏）。',
  },
  {
    id: 'baili-dodo',
    tier: 'core',
    group: 'workflow',
    groupLabel: '主流程',
    lines: 56,
    title: '过夜模式',
    summary: '护栏体检后按 DAG 依赖连续推进“自动”切片，隔离 [!] 阻塞项并交晨报。',
    rhythm: '睡前无人值守连跑',
    example: '/baili-dodo T2-T6',
    writes: ['TODO.md', 'DECISIONS.md', 'MAP.md'],
    detail: '遇到非阻断细节记入 DECISIONS.md 不停摆；遇到需确认或高危阻塞标为 [!] 并跳过其下游依赖，其余独立任务继续跑完。',
  },
  {
    id: 'baili-fix',
    tier: 'core',
    group: 'workflow',
    groupLabel: '主流程',
    lines: 61,
    title: '修 Bug 固护栏',
    summary: '先复现取证并对齐根因方案，最小修复后强制沉淀永久防复发护栏。',
    rhythm: '共识后修复、必留机械检查',
    example: '/baili-fix 导出中文 CSV 在 Excel 打开乱码',
    writes: ['DECISIONS.md', 'TODO.md'],
    detail: '严禁只写“下次注意”。strict 档补回归单测/Lint/类型边界，light 档补轻量断言或输入校验，让同类错误无法复发。',
  },
  {
    id: 'baili-done',
    tier: 'core',
    group: 'workflow',
    groupLabel: '主流程',
    lines: 60,
    title: '阶段验收收尾',
    summary: '全量终验、同步档案与交接摘要，明确确认后再执行 Git 提交。',
    rhythm: '绝不擅自 commit / push',
    example: '/baili-done',
    writes: ['PROJECT.md', 'MAP.md', 'TODO.md', 'DECISIONS.md'],
    detail: '收口前核对全部门禁、待追踪文件与敏感信息，输出简明交接摘要，只有用户明确拍板后才提交代码。',
  },
  {
    id: 'baili-clean',
    tier: 'core',
    group: 'helper',
    groupLabel: '辅助',
    lines: 71,
    title: '文档规则去噪',
    summary: '只读盘点多人/多 Agent 遗留的杂乱文档与冲突 AI 规则，分级确认后整理。',
    rhythm: '不动代码，确认后执行',
    example: '/baili-clean',
    writes: ['DECISIONS.md'],
    detail: '先做引用核查并输出 4 分级清单；绝不碰业务代码，确认后合并冲突规则、归档旧稿（可选忽略隔离）或删除纯噪音。',
  },
  {
    id: 'baili-ux',
    tier: 'optional',
    group: 'optional',
    groupLabel: '可选扩展',
    lines: 64,
    title: '前端交互规范',
    summary: '框架无关的交互、响应、反馈与存量走查闭环，独立于 .baili/ 使用。',
    rhythm: '设计构建 / 存量走查双模式',
    example: '/baili-ux 走查当前待办页的交互反馈',
    writes: [],
    detail: '含 4 份按需参考：45° 主题斜扫与语义 Token、层级树收缩与时间分层/过滤/标签、卡片 2px 悬停竖标与就地微回执、中文 IME 守卫与 44px 触屏无障碍护栏。',
  },
];

export const ROUTES = [
  {
    id: 'new-project',
    label: '从 0 做新项目',
    prompt: '我想从零做一个极简本地记账工具',
    routeReply: '已识别为新项目立项，路由到 /baili-init。',
    sequence: ['baili-init', 'baili-do', 'baili-done'],
    files: ['PROJECT.md', 'MAP.md', 'TODO.md', 'DECISIONS.md'],
    steps: [
      {
        cmd: '/baili-init',
        summary: '沿决策树逐题澄清需求，聊透后生成核心闭环与纵向切片 TODO。',
        writes: ['PROJECT.md', 'MAP.md', 'TODO.md', 'DECISIONS.md'],
        question: '确认护栏档位与首条切片方案吗？',
        choices: [
          { text: '按 strict 完整护栏建档并生成 T1–T5', rec: true, outcome: '已写入 .baili/ 4 份档案，首条任务 T1 为一键 check 门禁。' },
          { text: '先用 light 轻量版快速做原型', rec: false, outcome: '已按 light 档建档，不强迫搭重型测试框架，改完交付真实运行 Proof。' },
        ],
      },
      {
        cmd: '/baili-do',
        summary: '每次推进 1 个端到端纵向切片，运行验证并交付 30 秒主厨 Proof。',
        writes: ['TODO.md', 'MAP.md', 'DECISIONS.md'],
        question: 'T2 记账录入与本地保存已通过验证，下一步？',
        choices: [
          { text: '继续执行 T3 分类汇总', rec: true, outcome: 'TODO.md 中 T2 标记 [x]，切换至 T3 开始执行。' },
          { text: '先调整录入交互，再继续', rec: false, outcome: '保持暂停，等你给出修改点后对齐再动手。' },
        ],
      },
      {
        cmd: '/baili-done',
        summary: '全量终验、同步档案、交付交接摘要，确认后再做 Git 提交。',
        writes: ['PROJECT.md', 'MAP.md', 'TODO.md', 'DECISIONS.md'],
        question: '终验全绿且无敏感文件，是否提交当前改动？',
        choices: [
          { text: '确认提交到本地当前分支', rec: true, outcome: '已生成清晰提交信息并完成提交，不会擅自 push。' },
          { text: '仅保留档案快照，暂不提交', rec: false, outcome: '保留工作区改动与交接摘要，等待你后续操作。' },
        ],
      },
    ],
  },
  {
    id: 'legacy-scan',
    label: '接手老项目二开',
    prompt: '刚拉下来一个老仓库，想先摸清结构再加功能',
    routeReply: '已识别为存量项目二开，路由到 /baili-scan。',
    sequence: ['baili-scan', 'baili-add', 'baili-do', 'baili-done'],
    files: ['PROJECT.md', 'MAP.md', 'TODO.md', 'DECISIONS.md'],
    steps: [
      {
        cmd: '/baili-scan',
        summary: '只读扫描仓库目录、启动命令、核心链路与已知雷区，绝不改老代码。',
        writes: ['PROJECT.md', 'MAP.md', 'TODO.md', 'DECISIONS.md'],
        question: '已完成只读摸底，按推荐创建 .baili/ 基线档案吗？',
        choices: [
          { text: '确认建档并保留既有代码不变', rec: true, outcome: 'MAP.md 已记录目录职责、运行命令与 3 处已知雷区。' },
          { text: '发现文档太乱，先切去 /baili-clean', rec: false, outcome: '转向只读盘点文档与冲突规则，整理干净后再摸底。' },
        ],
      },
      {
        cmd: '/baili-add',
        summary: '把新需求对照既有契约与在途任务做影响评估，再安全插单。',
        writes: ['TODO.md', 'DECISIONS.md'],
        question: '新需求“按月导出 CSV”采用哪种插单方式？',
        choices: [
          { text: '顺延追加到看板末尾', rec: true, outcome: '已新增任务并标注来源、依赖与 Proof 验收标准，未打乱原有编号。' },
          { text: '紧急插队到下一条优先做', rec: false, outcome: '已前置至队首，并在 DECISIONS.md 记录插队原因。' },
        ],
      },
      {
        cmd: '/baili-do',
        summary: '按新增切片稳步改动最小范围，跑通老项目门禁并交 Proof。',
        writes: ['TODO.md', 'MAP.md'],
        question: '导出切片已通过验证，继续推进？',
        choices: [
          { text: '验收通过，进入 /baili-done 收尾', rec: true, outcome: 'TODO.md 标记 [x]，准备全量终验。' },
          { text: '补充边界测试后再验收', rec: false, outcome: '继续补充空数据与特殊字符测试用例。' },
        ],
      },
      {
        cmd: '/baili-done',
        summary: '复跑完整检查、核对 git 差异，确认后交付提交。',
        writes: ['PROJECT.md', 'MAP.md', 'TODO.md', 'DECISIONS.md'],
        question: '全部验证通过，下一步？',
        choices: [
          { text: '确认执行本地 Git 提交', rec: true, outcome: '已收尾归档，交接摘要已写入回复。' },
          { text: '先不提交，保留改动待复审', rec: false, outcome: '工作区保持原样，随时可继续。' },
        ],
      },
    ],
  },
  {
    id: 'add-feature',
    label: '中途临时加需求',
    prompt: '开发到一半，想临时加个暗色模式切换',
    routeReply: '已识别为中途需求变更，路由到 /baili-add。',
    sequence: ['baili-add', 'baili-do'],
    files: ['TODO.md', 'DECISIONS.md'],
    steps: [
      {
        cmd: '/baili-add',
        summary: '检查是否撞车在途 [~] 任务或共享契约，避免边改边乱。',
        writes: ['TODO.md', 'DECISIONS.md'],
        question: '无共享契约冲突，怎么插入“暗色模式切换”？',
        choices: [
          { text: '顺延追加为独立切片', rec: true, outcome: '原编号保持不变，新任务已附带明暗对比度与减弱动效 Proof。' },
          { text: '设为 Stage 0 共享令牌前置', rec: false, outcome: '先统一 CSS 语义变量，再由后续界面切片复用。' },
        ],
      },
      {
        cmd: '/baili-do',
        summary: '只改涉及的文件，完成后交付明暗两态真实运行截图。',
        writes: ['TODO.md', 'DECISIONS.md'],
        question: '明暗切换已验证无闪烁，下一步？',
        choices: [
          { text: '继续下一个待办切片', rec: true, outcome: '任务标记 [x]，回到主线推进。' },
          { text: '顺手用 /baili-ux 走查其他交互', rec: false, outcome: '切换为只读交互走查模式输出 P0/P1/P2 清单。' },
        ],
      },
    ],
  },
  {
    id: 'fix-bug',
    label: '报错与修 Bug',
    prompt: '导出中文 CSV 在 Excel 打开乱码了',
    routeReply: '已识别为缺陷排查，路由到 /baili-fix。',
    sequence: ['baili-fix'],
    files: ['DECISIONS.md', 'TODO.md'],
    steps: [
      {
        cmd: '/baili-fix',
        summary: '先复现取证 → 根因共识 → 最小修复 → 强制补永久防复发护栏。',
        writes: ['DECISIONS.md', 'TODO.md'],
        question: '已复现根因为缺少 UTF-8 BOM 头，选择修复方案？',
        choices: [
          { text: '导出统一加 BOM 并补回归单测', rec: true, outcome: '修前必挂、修后必过的单测已落地，根因与护栏写入 DECISIONS.md。' },
          { text: '仅说明根因，暂不改代码', rec: false, outcome: '已保留诊断证据，未触碰任何源码。' },
        ],
      },
    ],
  },
  {
    id: 'clean-docs',
    label: '文档与规则太乱',
    prompt: '多个 Agent 改乱了文档，规则互相冲突',
    routeReply: '已识别为文档与规则去噪，路由到 /baili-clean。',
    sequence: ['baili-clean', 'baili-scan'],
    files: ['DECISIONS.md', 'MAP.md'],
    steps: [
      {
        cmd: '/baili-clean',
        summary: '只读盘点与引用核查，输出 4 分级清单，绝不触碰业务代码。',
        writes: ['DECISIONS.md'],
        question: '盘点发现 2 份冲突规则与 3 份过期草稿，如何处理？',
        choices: [
          { text: '合并规则并归档旧稿，0 代码改动', rec: true, outcome: '已收口单一真相源规则，旧草稿迁至归档区并记录台账。' },
          { text: '只看报告，先不动文件', rec: false, outcome: '保留只读分级清单，等待进一步指示。' },
        ],
      },
      {
        cmd: '/baili-scan',
        summary: '在干净上下文下重新梳理老项目结构与运行命令。',
        writes: ['MAP.md', 'PROJECT.md'],
        question: '上下文已清爽，是否生成最新结构地图？',
        choices: [
          { text: '确认更新 .baili/MAP.md', rec: true, outcome: '已写入准确目录职责与命令，后续二开可直接开始。' },
          { text: '暂时保持现状', rec: false, outcome: '停留在当前步骤。' },
        ],
      },
    ],
  },
];

export const ARCHIVE_FILES = {
  'PROJECT.md': {
    label: 'PROJECT.md',
    role: '存项目定位、核心闭环、明确不做（Out of Scope）、护栏档位与术语词典。',
    sample: `# 项目概览（示例）

- **定位**：极简本地记账工具
- **核心闭环**：录入收支 → 分类汇总 → 按月导出 CSV
- **明确不做**：不做云同步、不做多人协作、不做银行卡自动抓取
- **护栏档位**：strict（完整护栏版）
- **术语**：流水条目 = 一笔带金额、方向与日期的本地记录`,
  },
  'MAP.md': {
    label: 'MAP.md',
    role: '存目录职责表、核心入口与调用链、启动/构建/检查命令、已知雷区。',
    sample: `# 结构地图与命令（示例）

| 目录 | 职责 |
| :--- | :--- |
| src/ledger/ | 收支规则、月度汇总与 CSV 导出 |
| src/ui/ | 录入表单、筛选列表与主题令牌 |
| tests/ | 规则单测与回归护栏 |

- **一键检查**：npm run check
- **已知雷区**：CSV 导出须保留 UTF-8 BOM 头`,
  },
  'TODO.md': {
    label: 'TODO.md',
    role: '存纵向切片任务看板：状态、类型、来源、依赖与 Proof 验收标准。',
    sample: `# 任务看板（示例）

- [x] T1（自动）搭建一键检查脚本 check | Proof：0 error 0 warning
- [x] T2（自动）流水录入与本地持久化 | 依赖：T1
- [~] T3（自动）按月汇总与分类筛选 | 依赖：T2
- [!] T4（需确认）接入第三方汇率 API | 阻塞：待确认数据源与密钥
- [ ] T5（自动）导出月度 CSV（含 BOM 回归测试）| 依赖：T2`,
  },
  'DECISIONS.md': {
    label: 'DECISIONS.md',
    role: '存技术拍板、中途变更、过夜默认假设与修 Bug 沉淀的永久护栏。',
    sample: `# 决策与护栏台账（示例）

### [示例] 修 Bug 沉淀永久护栏
- **根因**：导出中文 CSV 缺少 UTF-8 BOM，Excel 默认按 ANSI 打开乱码
- **永久护栏**：tests/csv-export.test.mjs 断言首 3 字节为 EF BB BF

### [示例] 过夜默认假设
- T3 金额显示统一保留两位小数，使用等宽数字 tabular-nums`,
  },
};

export const ENTRY_HOOKS = [
  {
    id: 'claude',
    label: '已有 CLAUDE.md',
    result: '只更新 CLAUDE.md',
    detail: '保留原有项目规范，仅追加精简 .baili/ 入口指引；不新建多余 AGENTS.md。',
    snippet: `## .baili 项目档案入口（无侵入挂载）
开始任务前请先读取 .baili/PROJECT.md 与 .baili/TODO.md。`,
  },
  {
    id: 'agents',
    label: '已有 AGENTS.md',
    result: '只更新 AGENTS.md',
    detail: '原地增量挂载到已有 AGENTS.md，不动其他工具规则文件。',
    snippet: `## .baili 项目档案入口（无侵入挂载）
修改代码前请查阅 .baili/MAP.md 与 .baili/DECISIONS.md。`,
  },
  {
    id: 'none',
    label: '两者皆无',
    result: '新建精简 AGENTS.md',
    detail: '仅在项目没有任何 AI 入口文件时，才新建一份精简 AGENTS.md 指向 .baili/。',
    snippet: `# AGENTS.md（自动生成的精简入口）
进度与决策统一存放在本地 .baili/ 目录：
- PROJECT.md / MAP.md / TODO.md / DECISIONS.md`,
  },
];

export const GUARDRAILS = {
  light: {
    name: 'light 轻量版',
    fit: '脚本、小工具、静态页面、原型验证',
    items: [
      '不强迫搭建重型测试框架，保持快速迭代',
      '每次改完仍必须真实运行或打开页面，交付可见 Proof',
      '修 Bug 至少补充轻量断言、边界校验或全局样式约束',
      '随时说一句“升级为完整护栏版”即可切到 strict',
    ],
  },
  strict: {
    name: 'strict 完整护栏版',
    fit: 'Web、后端、多模块、长期维护仓库',
    items: [
      '首条 TODO 先建一键检查脚本（类型 + Lint + 边界 + 核心测试）',
      '每次交付必须 0 error 0 warning，并附真实运行 Proof',
      '修 Bug 强制补自动化回归测试（修前红、修后绿）或 Lint 禁规',
      '可配合 /baili-dodo 在夜间安全连续推进自动任务',
    ],
  },
};

export const PROOF_CHECKS = [
  {
    id: 'gate',
    title: '门禁与构建是不是全绿',
    note: '不用逐行读代码，先确认 check / build 退出码为 0，无新增警告。',
  },
  {
    id: 'proof',
    title: '有没有真实跑起来的 Proof',
    note: '看实测命令输出、测试断言或页面截图；绝不凭口头一句“已修好”放行。',
  },
  {
    id: 'guardrail',
    title: '护栏与假设有没有落盘',
    note: '修 Bug 留了永久防复发检查，过夜连跑假设已记进 .baili/DECISIONS.md。',
  },
];

export const DAG_INITIAL_TASKS = [
  { id: 'T1', title: '搭建一键 check 门禁', kind: 'auto', deps: [] },
  { id: 'T2', title: '实现核心数据读写层', kind: 'auto', deps: ['T1'] },
  { id: 'T3', title: '接入第三方短信通道', kind: 'confirm', deps: ['T2'] },
  { id: 'T4', title: '发送欢迎短信模板', kind: 'auto', deps: ['T3'] },
  { id: 'T5', title: '实现本地导出 CSV 与单测', kind: 'auto', deps: ['T2'] },
];

export const UX_INITIAL_TASKS = [
  {
    id: 1,
    title: '发布新版本首页',
    tier: 'recent',
    idleLabel: '今天更新',
    tags: ['交互', '发布'],
    done: false,
    children: [
      { id: 101, title: '接通 45° 对角主题斜扫', done: true },
      { id: 102, title: '补齐手机端 44px 触屏热区', done: false },
      { id: 103, title: '检查中文输入法回车防误触', done: false },
    ],
  },
  {
    id: 2,
    title: '整理 10 条命令的速查说明',
    tier: 'recent',
    idleLabel: '2 天前',
    tags: ['文档'],
    done: false,
    children: [],
  },
  {
    id: 3,
    title: '复核键盘 Tab 聚焦顺序',
    tier: 'd3',
    idleLabel: '5 天前未动',
    tags: ['无障碍'],
    done: false,
    children: [
      { id: 301, title: '核对命令面板 Esc 焦点归还', done: false },
    ],
  },
  {
    id: 4,
    title: '精简旧版示例数据字段',
    tier: 'd7',
    idleLabel: '14 天前未动',
    tags: ['文档', '性能'],
    done: false,
    children: [],
  },
  {
    id: 5,
    title: '归档早期草图与弃用截图',
    tier: 'm1',
    idleLabel: '42 天前未动',
    tags: ['文档'],
    done: false,
    children: [
      { id: 501, title: '清理未被引用的旧 SVG 图标', done: false },
    ],
  },
];

export const UX_TIERS = [
  { key: 'recent', label: '最近 3 天', range: '< 3 天', hint: '主战场，优先聚焦推进。' },
  { key: 'd3', label: '3 天前', range: '3–7 天', hint: '冷却中，留意是否需要拆分。' },
  { key: 'd7', label: '7 天前', range: '7–30 天', hint: '待复盘，建议设期限或缩减范围。' },
  { key: 'm1', label: '1 个月前', range: '30 天+', hint: '默认折叠减轻视觉压迫，点击展开复盘。' },
];

// All 23 agent platforms verbatim from bin/bailicode-skill.mjs
export const AGENTS = [
  { id: 'universal', name: 'Universal (.agents)', project: '.agents/skills', global: '~/.agents/skills' },
  { id: 'claude-code', name: 'Claude Code', project: '.claude/skills', global: '~/.claude/skills' },
  { id: 'codex', name: 'OpenAI Codex', project: '.agents/skills', global: '$CODEX_HOME/skills (~/.codex/skills)' },
  { id: 'cursor', name: 'Cursor', project: '.agents/skills', global: '~/.cursor/skills' },
  { id: 'gemini-cli', name: 'Gemini CLI', project: '.agents/skills', global: '~/.gemini/skills' },
  { id: 'github-copilot', name: 'GitHub Copilot', project: '.agents/skills', global: '~/.copilot/skills' },
  { id: 'opencode', name: 'OpenCode', project: '.agents/skills', global: '$XDG_CONFIG_HOME/opencode/skills' },
  { id: 'cline', name: 'Cline', project: '.agents/skills', global: '~/.agents/skills' },
  { id: 'roo', name: 'Roo Code', project: '.roo/skills', global: '~/.roo/skills' },
  { id: 'windsurf', name: 'Windsurf', project: '.windsurf/skills', global: '~/.codeium/windsurf/skills' },
  { id: 'qwen-code', name: 'Qwen Code', project: '.qwen/skills', global: '~/.qwen/skills' },
  { id: 'lingma', name: 'Lingma', project: '.lingma/skills', global: '~/.lingma/skills' },
  { id: 'kimi-code-cli', name: 'Kimi Code CLI', project: '.agents/skills', global: '~/.agents/skills' },
  { id: 'antigravity', name: 'Antigravity', project: '.agents/skills', global: '~/.gemini/config/skills' },
  { id: 'trae', name: 'Trae', project: '.trae/skills', global: '~/.trae/skills' },
  { id: 'continue', name: 'Continue', project: '.continue/skills', global: '~/.continue/skills' },
  { id: 'augment', name: 'Augment', project: '.augment/skills', global: '~/.augment/skills' },
  { id: 'goose', name: 'Goose', project: '.goose/skills', global: '$XDG_CONFIG_HOME/goose/skills' },
  { id: 'junie', name: 'Junie', project: '.junie/skills', global: '~/.junie/skills' },
  { id: 'codebuddy', name: 'CodeBuddy', project: '.codebuddy/skills', global: '~/.codebuddy/skills' },
  { id: 'dsh', name: 'DeepSeek Harness (dsh)', project: '.dsh/skills, .agents/skills', global: '$DSH_HOME/skills, ~/.agents/skills' },
  { id: 'workbuddy', name: 'WorkBuddy', project: '.workbuddy/skills, .codebuddy/skills', global: '$WORKBUDDY_HOME/skills, ~/.codebuddy/skills' },
  { id: 'workbuddy-ai', name: 'WorkBuddy AI', project: '.workbuddy/skills, .codebuddy/skills', global: '$WORKBUDDY_HOME/skills, ~/.codebuddy/skills' },
];
