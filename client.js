window.__ModuleLoader__.load({
  id: '@local/z-shortdrama',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const PANEL_KEY = 'z-shortdrama'

    // 侧栏状态条的七个进度点
    const PIP_STEPS = ['script', 'character', 'mj', 'gpt', 'board', 'frame', 'vfx', 'clip']
    const progress = { step: null, listeners: new Set() }
    function setProgress(id) {
      progress.step = id
      progress.listeners.forEach((fn) => fn(id))
    }
    function useProgress() {
      const [id, setId] = React.useState(progress.step)
      React.useEffect(() => {
        const fn = (v) => setId(v)
        progress.listeners.add(fn)
        return () => progress.listeners.delete(fn)
      }, [])
      return id
    }

    // 关闭握手：侧栏按钮先让页面淡出，页面 130ms 后再真正关闭
    let pageCloseRequest = null
    // 新建项目弹窗的常驻入口（挂在侧栏按钮上，任何页面都能唤起）
    let openNewProjectRequest = null
    // 最近一次由输入框那排按钮看到的会话 id（面板页靠它往对话里发指令）
    let lastSessionId = null
    // 需要先收一段料（人物想法 / 剧本）的步骤，弹窗由侧栏按钮统一托管
    let openStepInputRequest = null
    // ③ 剧本：先问有没有剧本，有就去读文件夹
    let openScriptStepRequest = null
    // 步骤的工作流选项弹窗（参考 / 锚定 / 分镜 / 正片帧 / CLIP）
    let openChoiceStepRequest = null
    // 当前选中的项目：会话 id 和显示名（选项目时不跳转，发指令时才回到对话）
    // 选过的项目要跨刷新保留，否则 Ctrl+R 后按钮又变回「没选项目」
    let activeSessionId = null
    let activeWorkspaceId = null
    let activeProjectTitle = ''
    let lastConnectError = ''
    const ACTIVE_KEY = 'z-shortdrama/active'

    function loadActiveProject() {
      try {
        const raw = window.localStorage.getItem(ACTIVE_KEY)
        if (!raw) return null
        const v = JSON.parse(raw)
        return v && v.workspaceId ? v : null
      } catch (e) {
        return null
      }
    }

    function saveActiveProject(v) {
      try {
        if (v) window.localStorage.setItem(ACTIVE_KEY, JSON.stringify(v))
        else window.localStorage.removeItem(ACTIVE_KEY)
      } catch (e) {
        /* 本地存储不可用时忽略 */
      }
    }

    // 取当前项目的会话：内存里有就用，没有就用 workspaceId 现连一个
    async function resolveActiveSession(api) {
      if (activeSessionId) return activeSessionId
      if (!activeWorkspaceId) return null
      if (!api || !api.connectWorkspace) {
        lastConnectError = '项目连接服务还没就绪'
        return null
      }
      try {
        const sid = await api.connectWorkspace(activeWorkspaceId)
        if (!sid) {
          lastConnectError = '没有拿到会话 id'
          return null
        }
        lastConnectError = ''
        activeSessionId = sid
        return sid
      } catch (e) {
        lastConnectError = e && e.message ? e.message : String(e)
        try {
          if (typeof console !== 'undefined') {
            console.error('[z-shortdrama] 连接项目会话失败', activeWorkspaceId, e)
          }
        } catch (ignore) {}
        return null
      }
    }

    // 工作区服务要等 UI 插件装载完才会出现：每次用时现取，不能只在 apply 时取一次
    function createProjectApi(ctx) {
      const getService = (name) => {
        try {
          return ctx && typeof ctx.get === 'function' ? ctx.get(name) : undefined
        } catch (e) {
          return undefined
        }
      }
      const uiWorkspace = () => {
        const service = getService('uiWorkspace')
        if (!service) throw new Error('工作区服务还没就绪，稍后再试一次')
        return service
      }
      const workspaces = () => {
        const service = getService('workspaces')
        if (!service) throw new Error('工作区服务还没就绪，稍后再试一次')
        return service
      }
      return {
        pickDirectory: () => uiWorkspace().pickDirectory(),
        listDirectory: (p) => uiWorkspace().listDirectory(p),
        connectWorkspace: (id) => uiWorkspace().connectWorkspace(id),
        openSession: (sid) => uiWorkspace().openSession(sid),
        createDirectory: (path, name) => uiWorkspace().createDirectory(path, name),
        createWorkspace: (path) => workspaces().create({ path }),
        renameWorkspace: (id, title) => workspaces().rename(id, title),
        openWorkspace: (id) => uiWorkspace().openWorkspace(id),
      }
    }

    const storedActive = loadActiveProject()
    if (storedActive) {
      activeWorkspaceId = storedActive.workspaceId
      activeProjectTitle = storedActive.title || ''
    }

    function setActiveProject(workspaceId, title, sessionId) {
      if (activeWorkspaceId !== workspaceId) {
        activeSessionId = null
        lastConnectError = ''
      }
      activeWorkspaceId = workspaceId || null
      activeProjectTitle = title || ''
      if (sessionId) {
        activeSessionId = sessionId
        lastConnectError = ''
      }
      if (workspaceId) saveActiveProject({ workspaceId, title: activeProjectTitle })
    }

    // 选中并连接项目：先记下选中，再把会话连上；连不上只记录原因，不把选中状态退回去
    function activateProject(api, workspace) {
      if (!workspace || !workspace.workspaceId) return Promise.reject(new Error('没有选择项目'))
      const title = workspace.title || workspace.path || ''
      const sameWorkspace = activeWorkspaceId === workspace.workspaceId
      lastConnectError = ''
      setActiveProject(workspace.workspaceId, title, null)
      // 同一个项目且会话还在：只是再确认一次，不换掉手上的会话
      if (sameWorkspace && activeSessionId) return Promise.resolve(activeSessionId)
      if (!api || typeof api.connectWorkspace !== 'function') {
        lastConnectError = '项目连接服务还没就绪'
        return Promise.reject(new Error(lastConnectError))
      }
      return Promise.resolve()
        .then(() => api.connectWorkspace(workspace.workspaceId))
        .then((sid) => {
          if (!sid) throw new Error('没有拿到会话 id')
          if (activeWorkspaceId !== workspace.workspaceId) return sid
          lastConnectError = ''
          setActiveProject(workspace.workspaceId, title, sid)
          return sid
        })
        .catch((e) => {
          const message = e && e.message ? e.message : String(e)
          if (activeWorkspaceId === workspace.workspaceId) {
            lastConnectError = message
            try {
              if (typeof console !== 'undefined') {
                console.error('[z-shortdrama] 连接项目会话失败', workspace.workspaceId, e)
              }
            } catch (ignore) {}
          }
          throw e instanceof Error ? e : new Error(message)
        })
    }

    // 切到对话页；服务偶发缺失时记一条原因，不让这一步把发送流程带崩
    function openConversation(api, sessionId) {
      if (!sessionId) return
      try {
        if (api && typeof api.openSession === 'function') api.openSession(sessionId)
      } catch (e) {
        try {
          if (typeof console !== 'undefined') {
            console.error('[z-shortdrama] 打开会话失败', sessionId, e)
          }
        } catch (ignore) {}
      }
    }

    const CSS = [
      '@keyframes zs-label-in{from{opacity:0;transform:translateX(-6px)}to{opacity:1;transform:translateX(0)}}',
      '@keyframes zs-pip-in{from{opacity:0;transform:scale(.3)}to{opacity:1;transform:scale(1)}}',
      '@keyframes zs-page-in{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}',
      '@keyframes zs-fade-in{from{opacity:0}to{opacity:1}}',
      '@keyframes zs-pop-in{from{opacity:0;transform:scale(.965) translateY(8px)}to{opacity:1;transform:scale(1) translateY(0)}}',
      '@keyframes zs-chip-in{from{opacity:0;transform:translateY(4px) scale(.96)}to{opacity:1;transform:translateY(0) scale(1)}}',
      '.zs-linkbtn{transition:opacity 140ms ease}.zs-linkbtn:hover{opacity:.72}',
    ].join('')
    function ensureCss() {
      if (typeof document === 'undefined') return
      try {
        if (document.getElementById('zs-shortdrama-style')) return
        const el = document.createElement('style')
        el.id = 'zs-shortdrama-style'
        el.textContent = CSS
        document.head.appendChild(el)
      } catch (e) {
        // 样式注入失败不影响功能
      }
    }

    const STEPS = [
      {
        id: 'script',
        no: '★',
        name: '剧本',
        skill: '你自己写',
        desc: '剧本你自己写，写完丢回来',
        label: '★ 剧本',
        text: '',
      },
      {
        id: 'character',
        no: '①',
        name: '设定卡',
        skill: 'z-character',
        desc: '创建你的幻想角色',
        label: '① 设定卡',
        text: '执行 z-character。人物想法：',
      },
      {
        id: 'mj',
        no: '②',
        name: '参考',
        skill: 'z-mj',
        desc: '建立基础基调',
        label: '② 参考',
        text: '执行 z-mj',
        options: [
          {
            label: '角色定妆照（选角参考图）',
            desc: '确定人物形象与造型锚点',
            send: '执行 z-mj：出角色正面定妆照式选角照参考图（默认只出定妆照；9:16竖版，全景全身，人物从头到脚完整入画，两只鞋完整，鞋下有地面；中英两版，参数行照给；剧照用大字提示作用并询问后再出）',
          },
          {
            label: '电影感场景板',
            desc: '场景的设计风格。确定片子最终的光影、色调、质感。',
            send: '执行 z-mj：出电影感场景板',
          },
          {
            label: '城市/建筑远景的空镜头',
            desc: '给世界风格定调',
            send: '执行 z-mj：出城市/建筑远景空镜头',
          },
          {
            label: '海报',
            desc: '面向公众的视觉信号',
            send: '执行 z-mj：出海报（竖版）',
          },
        ],
      },
      {
        id: 'gpt',
        no: '③',
        name: '锚定',
        skill: 'z-gpt',
        desc: '所有的基石',
        label: '③ 锚定',
        text: '执行 z-gpt',
        options: [
          {
            label: '人物四宫格',
            desc: '锚定人像形象不变形',
            send: '执行 z-gpt：出人物四宫格',
          },
          {
            label: '场景九宫格',
            desc: '锚定场景空间方位与位置对应关系',
            send: '执行 z-gpt：出场景九宫格',
          },
          {
            label: '空场景板',
            desc: '锚定空景底图（不许有人）',
            send: '执行 z-gpt：出空场景板',
          },
        ],
      },
      {
        id: 'board',
        no: '④',
        name: '分镜',
        skill: 'z-director-plus',
        desc: '创建镜头调度',
        label: '④ 分镜',
        text: '执行 z-director-plus。剧本如下：',
        options: [
          {
            label: '开始出分镜',
            desc: '剧本拆成镜头表',
            send: '执行 z-director-plus。剧本如下：',
            input: true,
          },
        ],
      },
      {
        id: 'frame',
        no: '⑤',
        name: '正片帧',
        skill: 'z-gpt',
        desc: '分镜落成成片画面',
        label: '⑤ 正片帧',
        text: '执行 z-gpt（出静帧）',
        options: [
          {
            label: '按分镜出静帧',
            desc: '拿着分镜、四宫格、场景板，一镜一张成片',
            send: '执行 z-gpt（出静帧）',
          },
          {
            label: '重绘 / 修图',
            desc: '修脏、改材质、救跑脸',
            send: '执行 z-gpt（重绘修图）',
          },
        ],
      },
      {
        id: 'vfx',
        no: '⑥',
        name: 'VFX特效',
        skill: 'z-mj',
        desc: '特效镜头预演',
        label: '⑥ VFX特效',
        text: '执行 z-mj：出 VFX 画面',
        options: [
          {
            label: '特效镜头预演',
            desc: '先看特效成不成立',
            send: '执行 z-mj：出 VFX 画面',
          },
        ],
      },
      {
        id: 'clip',
        no: '⑦',
        name: 'CLIP',
        skill: 'z-sdv7',
        desc: '导演拍摄的提示词',
        label: '⑦ CLIP',
        text: '执行 z-sdv7',
        options: [
          {
            label: '开始转 CLIP',
            desc: '分镜写成拍摄提示词',
            send: '执行 z-sdv7',
          },
        ],
      },
    ]

    const GATES = [
      {
        title: '从零开始',
        hint: '从一句话开始：设定卡 → 参考 → 锚定',
        text: '执行 z-character',
      },
      {
        title: '项目筹备',
        hint: '把资料整理成能用的设定（含剧情模块产出）',
        text: '项目筹备：我把资料发你，帮我梳理成能用的设定。项目里如有剧情模块产出的 剧本/故事卡.md、剧本/分场剧本.md，先读这两份文件，再按项目筹备逻辑一起梳理。',
      },
      {
        title: '剧本拆解',
        hint: '从剧本里扒出人物与场景',
        text: '剧本拆解：把剧本整理成人物设定和场景文字设定。',
      },
    ]

    const STORY_MODULE = {
      title: '剧情模块',
      hint: '剧作共创 · 自动挡（独立运行，跑完按项目筹备逻辑走）',
      text: '执行 z-story（剧作共创·八段式）。完成后，把故事卡写入 剧本/故事卡.md，把分场剧本写入 剧本/分场剧本.md；停在这里，并提示用户下一步从「项目筹备」入口按项目筹备逻辑继续。',
    }

    // 新建项目时自动创建的子文件夹
    const PROJECT_FOLDERS = ['剧本', '档案', '资产', '分镜', 'CLIP']

    // 项目登记表（只记本插件建过/导入过的项目，存在本机浏览器里）
    const PROJECTS_KEY = 'z-shortdrama/projects'
    function loadProjectRegistry() {
      try {
        const raw = window.localStorage.getItem(PROJECTS_KEY)
        const list = raw ? JSON.parse(raw) : []
        return Array.isArray(list) ? list : []
      } catch (e) {
        return []
      }
    }
    function rememberProject(entry) {
      try {
        const list = loadProjectRegistry()
        if (!list.some((p) => p.workspaceId === entry.workspaceId || p.path === entry.path)) {
          list.push(entry)
          window.localStorage.setItem(PROJECTS_KEY, JSON.stringify(list))
        }
      } catch (e) {
        // 存不了不影响本次使用
      }
    }
    function isOwnProject(workspace, registry) {
      return registry.some((p) => p.workspaceId === workspace.workspaceId || p.path === workspace.path)
    }

    // 盘符探测（没有「列出驱动器」的接口，只能试；结果缓存）
    // 只在 Windows 上探测；macOS / Linux 没有盘符概念，直接用家目录层级
    const IS_WINDOWS = typeof navigator !== 'undefined' && /Windows/i.test(navigator.userAgent || '')
    let driveCache = null
    async function detectDrives(api) {
      if (!IS_WINDOWS) return []
      if (driveCache) return driveCache
      if (!api) return []
      const letters = 'CDEFGHIJKLMNOPQRSTUVWXYZ'.split('')
      const results = await Promise.all(
        letters.map((l) =>
          api
            .listDirectory(l + ':\\')
            .then(() => l + ':')
            .catch(() => null),
        ),
      )
      driveCache = results.filter(Boolean)
      return driveCache
    }

    const ICON_PATHS = {
      folder: ['M3 8.6A2.6 2.6 0 0 1 5.6 6h3.1l1.9 2.1h8.2A2.6 2.6 0 0 1 21 10.7v5.7A2.6 2.6 0 0 1 18.4 19H5.6A2.6 2.6 0 0 1 3 16.4V8.6z'],
      folderPlus: [
        'M3 8.6A2.6 2.6 0 0 1 5.6 6h3.1l1.9 2.1h8.2A2.6 2.6 0 0 1 21 10.7v5.7A2.6 2.6 0 0 1 18.4 19H5.6A2.6 2.6 0 0 1 3 16.4V8.6z',
        'M12 11.8v3.6M10.2 13.6h3.6',
      ],
      check: ['M4.8 12.6l4.6 4.6 9.8-10.4'],
      chevron: ['M7 10l5 5 5-5'],
      close: ['M6.4 6.4l11.2 11.2M17.6 6.4L6.4 17.6'],
      sparkle: ['M12 3.4v3.2M12 17.4v3.2M3.4 12h3.2M17.4 12h3.2', 'M6.6 6.6L9 9M15 15l2.4 2.4M17.4 6.6L15 9M9 15l-2.4 2.4'],
    }

    function Icon(props) {
      const paths = ICON_PATHS[props.name]
      if (!paths) return null
      const size = props.size || 16
      return h(
        'svg',
        {
          viewBox: '0 0 24 24',
          width: size,
          height: size,
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: props.strokeWidth || 1.7,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': true,
          style: { flex: 'none', display: 'block' },
        },
        paths.map((d, i) => h('path', { key: i, d })),
      )
    }

    let portal = null
    try {
      const rd = require('react-dom')
      if (rd && typeof rd.createPortal === 'function') portal = rd.createPortal
    } catch (e) {
      portal = null
    }

    function NewProjectModal(props) {
      const [name, setName] = React.useState('')
      const [parent, setParent] = React.useState('')
      const [busy, setBusy] = React.useState(false)
      const [error, setError] = React.useState('')
      const [leaving, setLeaving] = React.useState(false)
      const [browseOpen, setBrowseOpen] = React.useState(false)
      const [cwd, setCwd] = React.useState('')
      const [listing, setListing] = React.useState(null)
      const [loadingDir, setLoadingDir] = React.useState(false)
      const [drives, setDrives] = React.useState([])
      const api = props.api

      const refreshDrives = async () => {
        try {
          const list = await detectDrives(api)
          setDrives(list || [])
        } catch (e) {
          setDrives([])
        }
      }

      const requestClose = () => {
        if (busy) return
        setLeaving(true)
        window.setTimeout(() => props.onClose(), 130)
      }

      const pick = async () => {
        if (!api) return
        setBrowseOpen(true)
        setError('')
        refreshDrives()
        if (!listing) await loadDir(parent || '')
      }

      const loadDir = async (p) => {
        if (!api) return
        setLoadingDir(true)
        setError('')
        try {
          const res = await api.listDirectory(p || undefined)
          setListing(res)
          setCwd(res.path)
        } catch (e) {
          setError('读取目录失败：' + (e && e.message ? e.message : String(e)))
        } finally {
          setLoadingDir(false)
        }
      }

      const submit = async () => {
        if (busy) return
        const title = name.trim()
        if (!api) {
          setError('工作区服务不可用')
          return
        }
        if (!title) {
          setError('先给项目起个名字')
          return
        }
        if (!parent) {
          setError('先选一个存放位置')
          return
        }
        setBusy(true)
        setError('')
        try {
          const projectPath = await api.createDirectory(parent, title)
          for (const folder of PROJECT_FOLDERS) {
            await api.createDirectory(projectPath, folder)
          }
          const ws = await api.createWorkspace(projectPath)
          try {
            await api.renameWorkspace(ws.workspaceId, title)
          } catch (e) {
            // 标题没改成功不影响主流程
          }
          rememberProject({ workspaceId: ws.workspaceId, path: ws.path || projectPath, title })
          // 不跳转对话：只把新项目的会话记住，等用户选门 / 选步骤再过去
          const sid = await api.connectWorkspace(ws.workspaceId)
          setActiveProject(ws.workspaceId, title, sid)
          props.onDone()
        } catch (e) {
          setError('创建失败：' + (e && e.message ? e.message : String(e)))
        } finally {
          setBusy(false)
        }
      }

      const card = h(
        'div',
        {
          style: {
            width: 440,
            maxWidth: '100%',
            borderRadius: 14,
            background: 'var(--dsw-alias-bg-layer-2)',
            border: '1px solid var(--dsw-alias-border-l1)',
            color: 'var(--dsw-alias-label-primary)',
            padding: '20px 20px 16px',
            boxShadow: '0 16px 40px rgba(0,0,0,.28)',
            font: 'inherit',
            animation: 'zs-pop-in 180ms cubic-bezier(.2,.7,.3,1)',
            transition: 'opacity 130ms ease, transform 130ms ease',
            opacity: leaving ? 0 : 1,
            transform: leaving ? 'scale(.98)' : 'none',
          },
          onMouseDown: (e) => e.stopPropagation(),
        },
        h(
          'div',
          { style: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 } },
          h(
            'span',
            {
              style: {
                width: 30,
                height: 30,
                borderRadius: 9,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(127,127,127,.14)',
                color: 'var(--dsw-alias-label-primary)',
                flex: 'none',
              },
            },
            h(Icon, { name: 'folderPlus', size: 17 }),
          ),
          h('div', { style: { fontSize: 15, fontWeight: 600 } }, '新建短剧项目'),
        ),
        h(
          'div',
          { style: { fontSize: 12, lineHeight: 1.7, color: 'var(--dsw-alias-label-secondary)', marginBottom: 16 } },
          '起个名字、挑个位置。我会在里面建好剧本、档案、资产、分镜、CLIP 这几个文件夹，之后东西都放这儿。',
        ),
        h(
          'div',
          { style: { fontSize: 12, marginBottom: 6, color: 'var(--dsw-alias-label-secondary)' } },
          '项目名',
        ),
        h('input', {
          value: name,
          onChange: (e) => setName(e.target.value),
          onKeyDown: (e) => {
            if (e.key === 'Enter') submit()
            if (e.key === 'Escape') requestClose()
          },
          placeholder: '例如：银泪之夜',
          autoFocus: true,
          style: {
            width: '100%',
            boxSizing: 'border-box',
            height: 32,
            padding: '0 10px',
            borderRadius: 8,
            border: '1px solid var(--dsw-alias-border-l1)',
            background: 'transparent',
            color: 'var(--dsw-alias-label-primary)',
            font: 'inherit',
            fontSize: 13,
            marginBottom: 14,
          },
        }),
        h(
          'div',
          { style: { fontSize: 12, marginBottom: 6, color: 'var(--dsw-alias-label-secondary)' } },
          '存放位置',
        ),
        h(
          'div',
          { style: { display: 'flex', gap: 8, alignItems: 'center', marginBottom: 14 } },
          h(
            'div',
            {
              style: {
                flex: 1,
                minWidth: 0,
                height: 32,
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                padding: '0 10px',
                borderRadius: 8,
                border: '1px solid var(--dsw-alias-border-l1)',
                fontSize: 12,
                color: parent ? 'var(--dsw-alias-label-primary)' : 'var(--dsw-alias-label-secondary)',
              },
            },
            h(Icon, { name: 'folder', size: 13 }),
            h(
              'span',
              {
                style: {
                  flex: 1,
                  minWidth: 0,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                },
              },
              parent || '还没选',
            ),
          ),
          h(
            'button',
            {
              type: 'button',
              onClick: pick,
              style: {
                height: 32,
                padding: '0 12px',
                borderRadius: 8,
                border: '1px solid var(--dsw-alias-border-l1)',
                background: browseOpen ? 'rgba(127,127,127,.14)' : 'transparent',
                color: 'var(--dsw-alias-label-secondary)',
                cursor: 'pointer',
                font: 'inherit',
                fontSize: 12,
                whiteSpace: 'nowrap',
                transition: 'background 140ms ease',
              },
            },
            '浏览…',
          ),
        ),
        browseOpen
          ? h(
              'div',
              {
                style: {
                  marginBottom: 14,
                  border: '1px solid var(--dsw-alias-border-l1)',
                  borderRadius: 10,
                  overflow: 'hidden',
                  animation: 'zs-chip-in 140ms ease',
                },
              },
              h(
                'div',
                {
                  style: {
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '6px 8px',
                    borderBottom: '1px solid var(--dsw-alias-border-l1)',
                  },
                },
                h(
                  'button',
                  {
                    type: 'button',
                    disabled: !listing || !listing.crumbs || listing.crumbs.length < 2,
                    onClick: () => {
                      if (listing && listing.crumbs && listing.crumbs.length >= 2) {
                        loadDir(listing.crumbs[listing.crumbs.length - 2].path)
                      }
                    },
                    style: {
                      height: 22,
                      padding: '0 8px',
                      borderRadius: 6,
                      border: '1px solid var(--dsw-alias-border-l1)',
                      background: 'transparent',
                      color: 'var(--dsw-alias-label-secondary)',
                      cursor: 'pointer',
                      font: 'inherit',
                      fontSize: 11,
                      whiteSpace: 'nowrap',
                      opacity: listing && listing.crumbs && listing.crumbs.length >= 2 ? 1 : 0.4,
                    },
                  },
                  '↑ 上一级',
                ),
                h(
                  'span',
                  {
                    style: {
                      flex: 1,
                      minWidth: 0,
                      fontSize: 10.5,
                      color: 'var(--dsw-alias-label-secondary)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      direction: 'rtl',
                      textAlign: 'left',
                    },
                  },
                  cwd || '…',
                ),
              ),
              h(
                'div',
                {
                  style: {
                    display: drives.length ? 'flex' : 'none',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: 4,
                    padding: '6px 8px',
                    borderBottom: '1px solid var(--dsw-alias-border-l1)',
                  },
                },
                h(
                  'span',
                  { style: { fontSize: 10.5, color: 'var(--dsw-alias-label-secondary)', marginRight: 2 } },
                  '盘符',
                ),
                ...(drives.length
                  ? drives.map((d) =>
                      h(
                        'button',
                        {
                          key: d,
                          type: 'button',
                          onClick: () => loadDir(d + '\\'),
                          style: {
                            height: 22,
                            minWidth: 30,
                            padding: '0 7px',
                            borderRadius: 6,
                            border: '1px solid var(--dsw-alias-border-l1)',
                            background: cwd && cwd.toUpperCase().indexOf(d) === 0 ? 'rgba(127,127,127,.18)' : 'transparent',
                            color: 'var(--dsw-alias-label-secondary)',
                            cursor: 'pointer',
                            font: 'inherit',
                            fontSize: 11,
                          },
                        },
                        d,
                      ),
                    )
                  : [
                      h(
                        'span',
                        { key: 'probe', style: { fontSize: 10.5, color: 'var(--dsw-alias-label-secondary)' } },
                        '探测中…',
                      ),
                    ]),
              ),
              h(
                'div',
                { style: { maxHeight: 150, overflow: 'auto', padding: 4 } },
                loadingDir
                  ? h(
                      'div',
                      { style: { padding: '8px 9px', fontSize: 11.5, color: 'var(--dsw-alias-label-secondary)' } },
                      '读取中…',
                    )
                  : listing && listing.entries && listing.entries.length
                    ? listing.entries.map((e) =>
                        h(
                          'button',
                          {
                            key: e.path,
                            type: 'button',
                            onClick: () => loadDir(e.path),
                            style: {
                              display: 'flex',
                              alignItems: 'center',
                              gap: 6,
                              width: '100%',
                              textAlign: 'left',
                              padding: '5px 8px',
                              borderRadius: 7,
                              border: 'none',
                              background: 'transparent',
                              color: 'var(--dsw-alias-label-primary)',
                              cursor: 'pointer',
                              font: 'inherit',
                              fontSize: 12,
                            },
                          },
                          h(Icon, { name: 'folder', size: 12 }),
                          e.name,
                        ),
                      )
                    : h(
                        'div',
                        { style: { padding: '8px 9px', fontSize: 11.5, color: 'var(--dsw-alias-label-secondary)' } },
                        '这里没有子文件夹',
                      ),
              ),
              h(
                'div',
                {
                  style: {
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: 8,
                    padding: '7px 8px',
                    borderTop: '1px solid var(--dsw-alias-border-l1)',
                  },
                },
                h(
                  'button',
                  {
                    type: 'button',
                    onClick: () => setBrowseOpen(false),
                    style: {
                      height: 24,
                      padding: '0 10px',
                      borderRadius: 7,
                      border: '1px solid var(--dsw-alias-border-l1)',
                      background: 'transparent',
                      color: 'var(--dsw-alias-label-secondary)',
                      cursor: 'pointer',
                      font: 'inherit',
                      fontSize: 11.5,
                    },
                  },
                  '取消',
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    disabled: !cwd,
                    onClick: () => {
                      setParent(cwd)
                      setBrowseOpen(false)
                    },
                    style: {
                      height: 24,
                      padding: '0 12px',
                      borderRadius: 7,
                      border: 'none',
                      background: 'var(--dsw-alias-label-primary)',
                      color: 'var(--dsw-alias-bg-layer-2)',
                      cursor: cwd ? 'pointer' : 'default',
                      opacity: cwd ? 1 : 0.5,
                      font: 'inherit',
                      fontSize: 11.5,
                      fontWeight: 600,
                    },
                  },
                  '选这个文件夹',
                ),
              ),
            )
          : null,
        h(
          'div',
          { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginBottom: 16 } },
          h(
            'span',
            { style: { fontSize: 11.5, color: 'var(--dsw-alias-label-secondary)', marginRight: 1 } },
            '自动建：',
          ),
          ...PROJECT_FOLDERS.map((f, i) =>
            h(
              'span',
              {
                key: f,
                style: {
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  fontSize: 11,
                  padding: '1px 8px 1px 6px',
                  borderRadius: 999,
                  border: '1px solid var(--dsw-alias-border-l1)',
                  color: 'var(--dsw-alias-label-secondary)',
                  animation: 'zs-chip-in 240ms ease backwards',
                  animationDelay: i * 40 + 'ms',
                },
              },
              h(Icon, { name: 'folder', size: 12 }),
              f,
            ),
          ),
        ),
        error
          ? h(
              'div',
              {
                style: {
                  fontSize: 12,
                  lineHeight: 1.6,
                  color: 'var(--dsw-alias-state-error-primary)',
                  marginBottom: 12,
                },
              },
              error,
            )
          : null,
        h(
          'div',
          { style: { display: 'flex', justifyContent: 'flex-end', gap: 8 } },
          h(
            'button',
            {
              type: 'button',
              onClick: () => {
                if (!busy) props.onClose()
              },
              style: {
                height: 30,
                padding: '0 14px',
                borderRadius: 8,
                border: '1px solid var(--dsw-alias-border-l1)',
                background: 'transparent',
                color: 'var(--dsw-alias-label-secondary)',
                cursor: 'pointer',
                font: 'inherit',
                fontSize: 12.5,
              },
            },
            '取消',
          ),
          h(
            'button',
            {
              type: 'button',
              onClick: submit,
              disabled: busy,
              style: {
                height: 30,
                padding: '0 16px',
                borderRadius: 8,
                border: 'none',
                background: 'var(--dsw-alias-label-primary)',
                color: 'var(--dsw-alias-bg-layer-2)',
                cursor: busy ? 'default' : 'pointer',
                opacity: busy ? 0.6 : 1,
                font: 'inherit',
                fontSize: 12.5,
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                transition: 'opacity 140ms ease, transform 120ms ease',
              },
            },
            h(Icon, { name: 'check', size: 13, strokeWidth: 2 }),
            busy ? '创建中…' : '创建并打开',
          ),
        ),
      )

      const overlay = h(
        'div',
        {
          style: {
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
            background: 'rgba(0,0,0,.35)',
            animation: 'zs-fade-in 140ms ease',
            transition: 'opacity 130ms ease',
            opacity: leaving ? 0 : 1,
          },
          onMouseDown: () => requestClose(),
          onKeyDown: (e) => {
            if (e.key === 'Escape') requestClose()
          },
        },
        card,
      )

      if (portal && typeof document !== 'undefined') return portal(overlay, document.body)
      return overlay
    }

    function Glyph(props) {
      const active = Boolean(props && props.active)
      const stroke = (delay, d) =>
        h('path', {
          d,
          stroke: 'currentColor',
          strokeWidth: 1.6,
          strokeLinecap: 'round',
          style: {
            // 只动 opacity：SVG 子节点的 transform 每帧重绘，最费
            transition: 'opacity 150ms ease',
            transitionDelay: delay + 'ms',
            opacity: active ? 1 : 0.55,
          },
        })
      return h(
        'svg',
        {
          viewBox: '0 0 24 24',
          width: 18,
          height: 18,
          'aria-hidden': true,
          style: {
            flex: 'none',
            transition: 'transform 180ms ease',
            transform: active ? 'scale(1.06)' : 'scale(1)',
          },
        },
        h('rect', { x: 3.5, y: 6, width: 17, height: 12, rx: 2, fill: 'none', stroke: 'currentColor', strokeWidth: 1.6 }),
        h('path', { d: 'M3.5 10h17', stroke: 'currentColor', strokeWidth: 1.6 }),
        stroke(0, 'M8 6l-2 4'),
        stroke(45, 'M13 6l-2 4'),
        stroke(90, 'M18 6l-2 4'),
      )
    }

    function StepPill(props) {
      const [hover, setHover] = React.useState(false)
      return h(
        'button',
        {
          type: 'button',
          title: props.text,
          disabled: props.disabled,
          onClick: () => props.onClick(),
          onMouseEnter: () => setHover(true),
          onMouseLeave: () => setHover(false),
          style: {
            border: '1px solid var(--dsw-alias-border-l1)',
            borderRadius: 999,
            background: hover ? 'var(--dsw-alias-bg-layer-2)' : 'transparent',
            color: props.disabled ? 'var(--dsw-alias-state-idle-primary)' : 'var(--dsw-alias-label-secondary)',
            cursor: props.disabled ? 'default' : 'pointer',
            font: 'inherit',
            fontSize: 12,
            lineHeight: '20px',
            padding: '1px 10px',
            transition: 'background 120ms ease',
          },
        },
        props.label,
      )
    }

    function StepBar(props) {
      const [busy, setBusy] = React.useState(false)
      const [error, setError] = React.useState(null)
      React.useEffect(() => {
        if (props.sessionId) lastSessionId = props.sessionId
      }, [props.sessionId])

      const send = async (text) => {
        if (busy) return
        setBusy(true)
        setError(null)
        try {
          await props.send(text)
        } catch (e) {
          setError(e && e.message ? e.message : String(e))
        } finally {
          setBusy(false)
        }
      }

      return h(
        'div',
        {
          style: {
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 6,
            padding: '4px 2px 2px',
            color: 'var(--dsw-alias-label-secondary)',
            font: 'inherit',
          },
        },
        h('span', { style: { fontSize: 12, opacity: 0.75, marginRight: 2 } }, '幻想家'),
        h(StepPill, {
          key: 'story-module',
          label: '剧情模块',
          text: STORY_MODULE.text,
          disabled: busy,
          onClick: () => {
            if (busy) return
            send(STORY_MODULE.text)
          },
        }),
        ...STEPS.map((step) =>
          h(StepPill, {
            key: step.id,
            label: step.label,
            text: step.text,
            disabled: busy,
            onClick: () => {
              setProgress(step.id)
              // ★ 剧本：只弹窗问有没有，不往对话里发指令
              if (step.id === 'script') {
                if (openScriptStepRequest) openScriptStepRequest()
                return
              }
              // 有工作流选项的步骤：先弹窗让人选具体做什么
              if (step.options && openChoiceStepRequest) {
                openChoiceStepRequest(step)
                return
              }
              // 收尾是「：」的步骤要先收一段料（人物想法 / 剧本）
              if (/：$/.test(step.text) && openStepInputRequest) {
                openStepInputRequest(step)
                return
              }
              send(step.text)
            },
          }),
        ),
        error
          ? h('span', { style: { fontSize: 11, color: 'var(--dsw-alias-state-error-primary)' } }, '发送失败：' + error)
          : null,
      )
    }

    function FooterAction(props) {
      const wide = Boolean(props && props.wide)
      const [hover, setHover] = React.useState(false)
      const [press, setPress] = React.useState(false)
      const [newProjectOpen, setNewProjectOpen] = React.useState(false)
      const [stepInput, setStepInput] = React.useState(null)
      const [scriptStep, setScriptStep] = React.useState(null)
      const [choiceStep, setChoiceStep] = React.useState(null)
      const [gateOpen, setGateOpen] = React.useState(false)
      const [openPanelAfterNew, setOpenPanelAfterNew] = React.useState(false)
      const wsHook = props.useWorkspaces
      const allWorkspaces = wsHook ? wsHook((s) => s.items) : []
      const registry = loadProjectRegistry()
      const projectItems = (allWorkspaces || []).filter((w) => isOwnProject(w, registry))
      React.useEffect(() => {
        openNewProjectRequest = () => {
          setGateOpen(false)
          setOpenPanelAfterNew(false)
          setNewProjectOpen(true)
        }
        openStepInputRequest = (step, onDone) => setStepInput({ step, onDone })
        openScriptStepRequest = (onDone) => setScriptStep({ onDone })
        openChoiceStepRequest = (step, onDone) => setChoiceStep({ step, onDone })
        return () => {
          openNewProjectRequest = null
          openStepInputRequest = null
          openScriptStepRequest = null
          openChoiceStepRequest = null
        }
      }, [])
      const current = useProgress()
      const idx = PIP_STEPS.indexOf(current)
      // 标准 prop，与 ctx.layout.panelInfo 同源：activePanelId === 本面板即已打开
      const listenPanel = props.usePanelInfo
      const activePanelId = listenPanel ? listenPanel((s) => s.activePanelId) : null
      const isActive = activePanelId === PANEL_KEY

      const bar = h(
        'button',
        {
          type: 'button',
          title: '幻想家AIGC',
          'aria-label': '幻想家AIGC',
          'aria-pressed': isActive,
          onClick: () => {
            if (!isActive) {
              setGateOpen(true)
              return
            }
            // 已打开：先让页面淡出，再真正关闭
            if (typeof pageCloseRequest === 'function') pageCloseRequest()
            else props.openPanel(null)
          },
          onMouseEnter: () => setHover(true),
          onMouseLeave: () => {
            setHover(false)
            setPress(false)
          },
          onMouseDown: () => setPress(true),
          onMouseUp: () => setPress(false),
          style: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: wide ? 'flex-start' : 'center',
            gap: wide ? 8 : 0,
            width: '100%',
            height: 32,
            padding: wide ? '0 8px' : 0,
            border: 'none',
            borderRadius: 8,
            background: hover || isActive ? 'var(--dsw-alias-bg-layer-2)' : 'transparent',
            color: isActive ? 'var(--dsw-alias-label-primary)' : 'var(--dsw-alias-label-secondary)',
            cursor: 'pointer',
            font: 'inherit',
            fontSize: 13,
            // 只动 transform / background：不触发布局重排
            transform: press ? 'scale(.96)' : hover ? 'translateY(-0.5px)' : 'none',
            transition: 'transform 140ms cubic-bezier(.2,.7,.3,1), background 160ms ease',
          },
        },
        // 收起态：图标 + 右上角呼吸圆点
        wide
          ? h(Glyph, { active: hover })
          : h(
              'span',
              { style: { position: 'relative', display: 'flex' } },
              h(Glyph, { active: hover }),
              h('span', {
                style: {
                  position: 'absolute',
                  top: -2,
                  right: -3,
                  width: 6,
                  height: 6,
                  borderRadius: 999,
                  background: 'var(--dsw-alias-brand-primary, currentColor)',
                },
              }),
            ),
        // 展开态：文字滑入
        wide
          ? h(
              'span',
              { style: { whiteSpace: 'nowrap', animation: 'zs-label-in 220ms ease both' } },
              '幻想家AIGC',
            )
          : null,
        // 展开态：右侧五个进度点，当前步点亮
        wide
          ? h(
              'span',
              { style: { marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 4 } },
              ...PIP_STEPS.map((key, i) =>
                h('span', {
                  key,
                  style: {
                    display: 'block',
                    width: 6,
                    height: 6,
                    borderRadius: 999,
                    background: i === idx ? 'var(--dsw-alias-label-primary, currentColor)' : 'currentColor',
                    opacity: i === idx ? 1 : 0.22,
                    // 用 transform 放大，不改 width/height；fill 用 backwards，否则动画结束后会把 scale 锁回 1
                    transform: i === idx ? 'scale(1.34)' : 'scale(1)',
                    transition: 'transform 220ms cubic-bezier(.2,.7,.3,1), opacity 200ms ease, background 200ms ease',
                    animation: 'zs-pip-in 260ms ease backwards',
                    animationDelay: i * 35 + 'ms',
                  },
                }),
              ),
            )
          : null,
      )

      return gateOpen || newProjectOpen || stepInput || scriptStep || choiceStep
        ? h(
            React.Fragment,
            null,
            bar,
            gateOpen
              ? h(ProjectConfirmModal, {
                  projects: projectItems,
                  activeId: activeWorkspaceId,
                  onClose: () => setGateOpen(false),
                  onConfirm: (w) => {
                    setGateOpen(false)
                    activateProject(props.projectApi, w).catch(() => {})
                    if (props.openPanel) props.openPanel(PANEL_KEY)
                  },
                  onNewProject: () => {
                    setGateOpen(false)
                    setOpenPanelAfterNew(true)
                    setNewProjectOpen(true)
                  },
                  onEnterPanel: () => {
                    setGateOpen(false)
                    if (props.openPanel) props.openPanel(PANEL_KEY)
                  },
                })
              : null,
            newProjectOpen
              ? h(NewProjectModal, {
                  api: props.projectApi,
                  onClose: () => {
                    setNewProjectOpen(false)
                    if (openPanelAfterNew) {
                      setOpenPanelAfterNew(false)
                      setGateOpen(true)
                    }
                  },
                  onDone: () => {
                    setNewProjectOpen(false)
                    if (openPanelAfterNew) {
                      setOpenPanelAfterNew(false)
                      if (props.openPanel) props.openPanel(PANEL_KEY)
                    }
                  },
                })
              : null,
            stepInput
              ? h(StepInputModal, {
                  step: stepInput.step,
                  onClose: () => setStepInput(null),
                  onSubmit: (value) => {
                    const step = stepInput.step
                    const done = stepInput.onDone
                    setStepInput(null)
                    const send = (sid) => {
                      if (props.sendPrompt) props.sendPrompt(sid, step.text + value)
                      if (props.openSession) props.openSession(sid)
                      if (done) done()
                    }
                    if (activeSessionId) return send(activeSessionId)
                    if (lastSessionId) return send(lastSessionId)
                    resolveActiveSession(props.projectApi).then((sid) => {
                      if (sid) send(sid)
                      else if (props.openPanel) props.openPanel(PANEL_KEY)
                    })
                  },
                })
              : null,
            scriptStep
              ? h(ScriptStepModal, {
                  onClose: () => setScriptStep(null),
                  onRead: () => {
                    const done = scriptStep.onDone
                    setScriptStep(null)
                    const text = '读一下 剧本/ 文件夹里的剧本，读完把剧情要点说一遍。'
                    const send = (sid) => {
                      if (props.sendPrompt) props.sendPrompt(sid, text)
                      if (props.openSession) props.openSession(sid)
                      if (done) done()
                    }
                    if (activeSessionId) return send(activeSessionId)
                    if (lastSessionId) return send(lastSessionId)
                    resolveActiveSession(props.projectApi).then((sid) => {
                      if (sid) send(sid)
                      else if (props.openPanel) props.openPanel(PANEL_KEY)
                    })
                  },
                })
              : null,
            choiceStep
              ? h(ChoiceStepModal, {
                  step: choiceStep.step,
                  onClose: () => setChoiceStep(null),
                  onPick: (opt) => {
                    const done = choiceStep.onDone
                    const step = choiceStep.step
                    setChoiceStep(null)
                    // 需要先收料的（分镜要贴剧本）：转给输入弹窗
                    if (opt.input && openStepInputRequest) {
                      openStepInputRequest(step, done)
                      return
                    }
                    // 输入框那排按钮在会话里，用当前会话即可；面板页会带自己的回调
                    const send = (sid) => {
                      if (props.sendPrompt) props.sendPrompt(sid, opt.send)
                      if (sid) {
                        if (props.openSession) props.openSession(sid)
                        if (done) done()
                      }
                    }
                    if (activeSessionId) {
                      send(activeSessionId)
                      return
                    }
                    if (lastSessionId) {
                      send(lastSessionId)
                      return
                    }
                    resolveActiveSession(props.projectApi).then((sid) => {
                      if (sid) send(sid)
                      else if (props.openPanel) props.openPanel(PANEL_KEY)
                    })
                  },
                })
              : null,
          )
        : bar
    }

    function ImportProjectModal(props) {
      const api = props.api
      const [leaving, setLeaving] = React.useState(false)
      const [cwd, setCwd] = React.useState('')
      const [listing, setListing] = React.useState(null)
      const [loading, setLoading] = React.useState(true)
      const [drives, setDrives] = React.useState([])
      const [error, setError] = React.useState('')
      const [busy, setBusy] = React.useState(false)

      const loadDir = async (p) => {
        if (!api) return
        setLoading(true)
        setError('')
        try {
          const res = await api.listDirectory(p || undefined)
          setListing(res)
          setCwd(res.path)
        } catch (e) {
          setError('读取目录失败：' + (e && e.message ? e.message : String(e)))
        } finally {
          setLoading(false)
        }
      }

      React.useEffect(() => {
        loadDir('')
        detectDrives(api).then(setDrives).catch(() => {})
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, [])

      const requestClose = () => {
        if (busy) return
        setLeaving(true)
        window.setTimeout(() => props.onClose(), 130)
      }

      const confirm = async () => {
        if (!api || !cwd || busy) return
        setBusy(true)
        setError('')
        try {
          const ws = await api.createWorkspace(cwd)
          rememberProject({ workspaceId: ws.workspaceId, path: ws.path || cwd, title: ws.title || cwd })
          const sid = await api.connectWorkspace(ws.workspaceId)
          setActiveProject(ws.workspaceId, ws.title || cwd, sid)
          props.onDone()
        } catch (e) {
          setError('导入失败：' + (e && e.message ? e.message : String(e)))
          setBusy(false)
        }
      }

      const chip = (active) => ({
        height: 22,
        minWidth: 30,
        padding: '0 7px',
        borderRadius: 6,
        border: '1px solid var(--dsw-alias-border-l1)',
        background: active ? 'rgba(127,127,127,.18)' : 'transparent',
        color: 'var(--dsw-alias-label-secondary)',
        cursor: 'pointer',
        font: 'inherit',
        fontSize: 11,
      })

      const card = h(
        'div',
        {
          style: {
            width: 460,
            maxWidth: '100%',
            borderRadius: 14,
            background: 'var(--dsw-alias-bg-layer-2)',
            border: '1px solid var(--dsw-alias-border-l1)',
            color: 'var(--dsw-alias-label-primary)',
            padding: '20px 20px 16px',
            boxShadow: '0 16px 40px rgba(0,0,0,.28)',
            font: 'inherit',
            animation: 'zs-pop-in 180ms cubic-bezier(.2,.7,.3,1)',
            transition: 'opacity 130ms ease, transform 130ms ease',
            opacity: leaving ? 0 : 1,
            transform: leaving ? 'scale(.98)' : 'none',
          },
          onMouseDown: (e) => e.stopPropagation(),
        },
        h(
          'div',
          { style: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 } },
          h(
            'span',
            {
              style: {
                width: 30,
                height: 30,
                borderRadius: 9,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(127,127,127,.14)',
                color: 'var(--dsw-alias-label-primary)',
                flex: 'none',
              },
            },
            h(Icon, { name: 'folder', size: 17 }),
          ),
          h('div', { style: { fontSize: 15, fontWeight: 600 } }, '导入已有项目'),
        ),
        h(
          'div',
          { style: { fontSize: 12, lineHeight: 1.7, color: 'var(--dsw-alias-label-secondary)', marginBottom: 14 } },
          '选一个现成的文件夹，把它当成项目接着用。',
        ),
        h(
          'div',
          { style: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 } },
          h(
            'button',
            {
              type: 'button',
              disabled: !listing || !listing.crumbs || listing.crumbs.length < 2,
              onClick: () => {
                if (listing && listing.crumbs && listing.crumbs.length >= 2) {
                  loadDir(listing.crumbs[listing.crumbs.length - 2].path)
                }
              },
              style: Object.assign(chip(false), {
                opacity: listing && listing.crumbs && listing.crumbs.length >= 2 ? 1 : 0.4,
                cursor: listing && listing.crumbs && listing.crumbs.length >= 2 ? 'pointer' : 'default',
              }),
            },
            '↑ 上一级',
          ),
          h(
            'span',
            {
              style: {
                flex: 1,
                minWidth: 0,
                fontSize: 11,
                color: 'var(--dsw-alias-label-secondary)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                direction: 'rtl',
                textAlign: 'left',
              },
            },
            cwd || '…',
          ),
        ),
        drives.length
          ? h(
              'div',
              { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 4, marginBottom: 8 } },
              h('span', { style: { fontSize: 10.5, color: 'var(--dsw-alias-label-secondary)' } }, '盘符'),
              ...drives.map((d) =>
                h(
                  'button',
                  {
                    key: d,
                    type: 'button',
                    onClick: () => loadDir(d + '\\'),
                    style: chip(Boolean(cwd) && cwd.toUpperCase().indexOf(d) === 0),
                  },
                  d,
                ),
              ),
            )
          : null,
        h(
          'div',
          {
            style: {
              border: '1px solid var(--dsw-alias-border-l1)',
              borderRadius: 10,
              marginBottom: 12,
            },
          },
          h(
            'div',
            { style: { maxHeight: 190, overflow: 'auto', padding: 4 } },
            loading
              ? h(
                  'div',
                  { style: { padding: '8px 9px', fontSize: 11.5, color: 'var(--dsw-alias-label-secondary)' } },
                  '读取中…',
                )
              : listing && listing.entries && listing.entries.length
                ? listing.entries.map((e) =>
                    h(
                      'button',
                      {
                        key: e.path,
                        type: 'button',
                        onClick: () => loadDir(e.path),
                        style: {
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                          width: '100%',
                          textAlign: 'left',
                          padding: '5px 8px',
                          borderRadius: 7,
                          border: 'none',
                          background: 'transparent',
                          color: 'var(--dsw-alias-label-primary)',
                          cursor: 'pointer',
                          font: 'inherit',
                          fontSize: 12,
                        },
                      },
                      h(Icon, { name: 'folder', size: 12 }),
                      e.name,
                    ),
                  )
                : h(
                    'div',
                    { style: { padding: '8px 9px', fontSize: 11.5, color: 'var(--dsw-alias-label-secondary)' } },
                    '这里没有子文件夹',
                  ),
          ),
        ),
        error
          ? h(
              'div',
              { style: { fontSize: 12, lineHeight: 1.6, color: 'var(--dsw-alias-state-error-primary)', marginBottom: 10 } },
              error,
            )
          : null,
        h(
          'div',
          { style: { display: 'flex', justifyContent: 'flex-end', gap: 8 } },
          h(
            'button',
            {
              type: 'button',
              onClick: requestClose,
              style: {
                height: 30,
                padding: '0 14px',
                borderRadius: 8,
                border: '1px solid var(--dsw-alias-border-l1)',
                background: 'transparent',
                color: 'var(--dsw-alias-label-secondary)',
                cursor: 'pointer',
                font: 'inherit',
                fontSize: 12.5,
              },
            },
            '取消',
          ),
          h(
            'button',
            {
              type: 'button',
              disabled: busy || !cwd,
              onClick: confirm,
              style: {
                height: 30,
                padding: '0 16px',
                borderRadius: 8,
                border: 'none',
                background: 'var(--dsw-alias-label-primary)',
                color: 'var(--dsw-alias-bg-layer-2)',
                cursor: busy || !cwd ? 'default' : 'pointer',
                opacity: busy || !cwd ? 0.55 : 1,
                font: 'inherit',
                fontSize: 12.5,
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              },
            },
            h(Icon, { name: 'check', size: 13, strokeWidth: 2 }),
            busy ? '导入中…' : '导入这个文件夹',
          ),
        ),
      )

      const overlay = h(
        'div',
        {
          style: {
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
            background: 'rgba(0,0,0,.35)',
            animation: 'zs-fade-in 140ms ease',
            transition: 'opacity 130ms ease',
            opacity: leaving ? 0 : 1,
          },
          onMouseDown: requestClose,
          onKeyDown: (e) => {
            if (e.key === 'Escape') requestClose()
          },
        },
        card,
      )

      if (portal && typeof document !== 'undefined') return portal(overlay, document.body)
      return overlay
    }

    function ChoiceStepModal(props) {
      const step = props.step
      const options = step.options || []
      const [leaving, setLeaving] = React.useState(false)
      const [hovered, setHovered] = React.useState(null)

      const close = () => {
        setLeaving(true)
        window.setTimeout(() => props.onClose(), 130)
      }

      const card = h(
        'div',
        {
          style: {
            width: 480,
            maxWidth: '100%',
            maxHeight: '80vh',
            overflowY: 'auto',
            borderRadius: 14,
            background: 'var(--dsw-alias-bg-layer-2)',
            border: '1px solid var(--dsw-alias-border-l1)',
            color: 'var(--dsw-alias-label-primary)',
            padding: '20px 20px 16px',
            boxShadow: '0 16px 40px rgba(0,0,0,.28)',
            font: 'inherit',
            animation: 'zs-pop-in 180ms cubic-bezier(.2,.7,.3,1)',
            transition: 'opacity 130ms ease, transform 130ms ease',
            opacity: leaving ? 0 : 1,
            transform: leaving ? 'scale(.98)' : 'none',
          },
          onMouseDown: (e) => e.stopPropagation(),
        },
        h(
          'div',
          { style: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 } },
          h(
            'span',
            {
              style: {
                width: 30,
                height: 30,
                borderRadius: 9,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(127,127,127,.14)',
                color: 'var(--dsw-alias-label-primary)',
                flex: 'none',
                fontSize: 13,
                fontWeight: 700,
              },
            },
            step.no,
          ),
          h('div', { style: { fontSize: 15, fontWeight: 600 } }, step.name),
        ),
        h(
          'div',
          { style: { fontSize: 12, lineHeight: 1.7, color: 'var(--dsw-alias-label-secondary)', marginBottom: 14 } },
          step.desc,
        ),
        h(
          'div',
          { style: { display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 } },
          ...options.map((opt, i) => {
            const on = hovered === i
            return h(
              'button',
              {
                key: opt.label,
                type: 'button',
                onMouseEnter: () => setHovered(i),
                onMouseLeave: () => setHovered(null),
                onClick: () => props.onPick(opt),
                style: {
                  display: 'block',
                  width: '100%',
                  textAlign: 'left',
                  padding: '11px 13px',
                  borderRadius: 10,
                  border: '1px solid ' + (on ? 'var(--dsw-alias-label-secondary)' : 'var(--dsw-alias-border-l1)'),
                  background: on ? 'rgba(127,127,127,.10)' : 'transparent',
                  color: 'var(--dsw-alias-label-primary)',
                  cursor: 'pointer',
                  font: 'inherit',
                  transition: 'background 140ms ease, border-color 140ms ease',
                },
              },
              h('div', { style: { fontSize: 13, fontWeight: 600, marginBottom: 4 } }, opt.label),
              h(
                'div',
                { style: { fontSize: 11.5, lineHeight: 1.65, color: 'var(--dsw-alias-label-secondary)' } },
                opt.desc,
              ),
            )
          }),
        ),
        h(
          'div',
          { style: { display: 'flex', justifyContent: 'flex-end' } },
          h(
            'button',
            {
              type: 'button',
              onClick: close,
              style: {
                height: 30,
                padding: '0 14px',
                borderRadius: 8,
                border: '1px solid var(--dsw-alias-border-l1)',
                background: 'transparent',
                color: 'var(--dsw-alias-label-secondary)',
                cursor: 'pointer',
                font: 'inherit',
                fontSize: 12.5,
              },
            },
            '先不选',
          ),
        ),
      )

      const overlay = h(
        'div',
        {
          style: {
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
            background: 'rgba(0,0,0,.35)',
            animation: 'zs-fade-in 140ms ease',
            transition: 'opacity 130ms ease',
            opacity: leaving ? 0 : 1,
          },
          onMouseDown: close,
          onKeyDown: (e) => {
            if (e.key === 'Escape') close()
          },
        },
        card,
      )

      if (portal && typeof document !== 'undefined') return portal(overlay, document.body)
      return overlay
    }

    function ScriptStepModal(props) {
      const [stage, setStage] = React.useState('ask')
      const [leaving, setLeaving] = React.useState(false)

      const close = () => {
        setLeaving(true)
        window.setTimeout(() => props.onClose(), 130)
      }

      const title = stage === 'ask' ? '已经有剧本了吗？' : '那请把剧本给我'
      const hint =
        stage === 'ask'
          ? '有的话，我直接去项目的 剧本/ 文件夹里读。'
          : '贴进对话里，或者放进项目的 剧本/ 文件夹，放好了再点「★ 剧本」。'

      const card = h(
        'div',
        {
          style: {
            width: 430,
            maxWidth: '100%',
            borderRadius: 14,
            background: 'var(--dsw-alias-bg-layer-2)',
            border: '1px solid var(--dsw-alias-border-l1)',
            color: 'var(--dsw-alias-label-primary)',
            padding: '20px 20px 16px',
            boxShadow: '0 16px 40px rgba(0,0,0,.28)',
            font: 'inherit',
            animation: 'zs-pop-in 180ms cubic-bezier(.2,.7,.3,1)',
            transition: 'opacity 130ms ease, transform 130ms ease',
            opacity: leaving ? 0 : 1,
            transform: leaving ? 'scale(.98)' : 'none',
          },
          onMouseDown: (e) => e.stopPropagation(),
        },
        h(
          'div',
          { style: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 } },
          h(
            'span',
            {
              style: {
                width: 30,
                height: 30,
                borderRadius: 9,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(127,127,127,.14)',
                color: 'var(--dsw-alias-label-primary)',
                flex: 'none',
              },
            },
            h(Icon, { name: 'folder', size: 16 }),
          ),
          h('div', { style: { fontSize: 15, fontWeight: 600 } }, title),
        ),
        h(
          'div',
          { style: { fontSize: 12, lineHeight: 1.7, color: 'var(--dsw-alias-label-secondary)', marginBottom: 16 } },
          hint,
        ),
        h(
          'div',
          { style: { display: 'flex', justifyContent: 'flex-end', gap: 8 } },
          stage === 'ask'
            ? h(
                React.Fragment,
                null,
                h(
                  'button',
                  {
                    type: 'button',
                    onClick: () => setStage('none'),
                    style: {
                      height: 30,
                      padding: '0 14px',
                      borderRadius: 8,
                      border: '1px solid var(--dsw-alias-border-l1)',
                      background: 'transparent',
                      color: 'var(--dsw-alias-label-secondary)',
                      cursor: 'pointer',
                      font: 'inherit',
                      fontSize: 12.5,
                    },
                  },
                  '还没有',
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    onClick: () => props.onRead(),
                    style: {
                      height: 30,
                      padding: '0 16px',
                      borderRadius: 8,
                      border: 'none',
                      background: 'var(--dsw-alias-label-primary)',
                      color: 'var(--dsw-alias-bg-layer-2)',
                      cursor: 'pointer',
                      font: 'inherit',
                      fontSize: 12.5,
                      fontWeight: 600,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                    },
                  },
                  h(Icon, { name: 'check', size: 13, strokeWidth: 2 }),
                  '有，去读剧本/',
                ),
              )
            : h(
                'button',
                {
                  type: 'button',
                  onClick: close,
                  style: {
                    height: 30,
                    padding: '0 16px',
                    borderRadius: 8,
                    border: 'none',
                    background: 'var(--dsw-alias-label-primary)',
                    color: 'var(--dsw-alias-bg-layer-2)',
                    cursor: 'pointer',
                    font: 'inherit',
                    fontSize: 12.5,
                    fontWeight: 600,
                  },
                },
                '知道了',
              ),
        ),
      )

      const overlay = h(
        'div',
        {
          style: {
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
            background: 'rgba(0,0,0,.35)',
            animation: 'zs-fade-in 140ms ease',
            transition: 'opacity 130ms ease',
            opacity: leaving ? 0 : 1,
          },
          onMouseDown: close,
          onKeyDown: (e) => {
            if (e.key === 'Escape') close()
          },
        },
        card,
      )

      if (portal && typeof document !== 'undefined') return portal(overlay, document.body)
      return overlay
    }

    function StepInputModal(props) {
      const step = props.step
      const [value, setValue] = React.useState('')
      const [leaving, setLeaving] = React.useState(false)
      const isCharacter = step.id === 'character'
      const title = isCharacter ? '这个人是谁？' : '把剧本贴进来'
      const placeholder = isCharacter
        ? '例如：45 岁的退伍老兵，在县城开小货车拉货'
        : '把剧本正文贴在这里，越完整越好'
      const hint = isCharacter
        ? '交代一句就够，剩下的我按流程问。'
        : '分镜只吃剧本，剧本是你写的。'

      const close = () => {
        setLeaving(true)
        window.setTimeout(() => props.onClose(), 130)
      }

      const submit = () => {
        if (!value.trim()) return
        props.onSubmit(value.trim())
      }

      const card = h(
        'div',
        {
          style: {
            width: 520,
            maxWidth: '100%',
            borderRadius: 14,
            background: 'var(--dsw-alias-bg-layer-2)',
            border: '1px solid var(--dsw-alias-border-l1)',
            color: 'var(--dsw-alias-label-primary)',
            padding: '20px 20px 16px',
            boxShadow: '0 16px 40px rgba(0,0,0,.28)',
            font: 'inherit',
            animation: 'zs-pop-in 180ms cubic-bezier(.2,.7,.3,1)',
            transition: 'opacity 130ms ease, transform 130ms ease',
            opacity: leaving ? 0 : 1,
            transform: leaving ? 'scale(.98)' : 'none',
          },
          onMouseDown: (e) => e.stopPropagation(),
        },
        h(
          'div',
          { style: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 } },
          h(
            'span',
            {
              style: {
                width: 30,
                height: 30,
                borderRadius: 9,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(127,127,127,.14)',
                color: 'var(--dsw-alias-label-primary)',
                flex: 'none',
              },
            },
            h(Icon, { name: 'sparkle', size: 16 }),
          ),
          h('div', { style: { fontSize: 15, fontWeight: 600 } }, title),
        ),
        h(
          'div',
          { style: { fontSize: 12, lineHeight: 1.7, color: 'var(--dsw-alias-label-secondary)', marginBottom: 12 } },
          hint,
        ),
        h('textarea', {
          value,
          onChange: (e) => setValue(e.target.value),
          onKeyDown: (e) => {
            if (e.key === 'Escape') close()
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) submit()
          },
          placeholder,
          autoFocus: true,
          rows: isCharacter ? 3 : 8,
          style: {
            width: '100%',
            boxSizing: 'border-box',
            resize: 'vertical',
            minHeight: isCharacter ? 74 : 170,
            padding: '9px 10px',
            borderRadius: 8,
            border: '1px solid var(--dsw-alias-border-l1)',
            background: 'transparent',
            color: 'var(--dsw-alias-label-primary)',
            font: 'inherit',
            fontSize: 13,
            lineHeight: 1.6,
            marginBottom: 12,
          },
        }),
        h(
          'div',
          { style: { display: 'flex', justifyContent: 'flex-end', gap: 8 } },
          h(
            'button',
            {
              type: 'button',
              onClick: close,
              style: {
                height: 30,
                padding: '0 14px',
                borderRadius: 8,
                border: '1px solid var(--dsw-alias-border-l1)',
                background: 'transparent',
                color: 'var(--dsw-alias-label-secondary)',
                cursor: 'pointer',
                font: 'inherit',
                fontSize: 12.5,
              },
            },
            '取消',
          ),
          h(
            'button',
            {
              type: 'button',
              disabled: !value.trim(),
              onClick: submit,
              style: {
                height: 30,
                padding: '0 16px',
                borderRadius: 8,
                border: 'none',
                background: 'var(--dsw-alias-label-primary)',
                color: 'var(--dsw-alias-bg-layer-2)',
                cursor: value.trim() ? 'pointer' : 'default',
                opacity: value.trim() ? 1 : 0.55,
                font: 'inherit',
                fontSize: 12.5,
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              },
            },
            h(Icon, { name: 'check', size: 13, strokeWidth: 2 }),
            '发送',
          ),
        ),
      )

      const overlay = h(
        'div',
        {
          style: {
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
            background: 'rgba(0,0,0,.35)',
            animation: 'zs-fade-in 140ms ease',
            transition: 'opacity 130ms ease',
            opacity: leaving ? 0 : 1,
          },
          onMouseDown: close,
          onKeyDown: (e) => {
            if (e.key === 'Escape') close()
          },
        },
        card,
      )

      if (portal && typeof document !== 'undefined') return portal(overlay, document.body)
      return overlay
    }

    function ProjectPicker(props) {
      const [open, setOpen] = React.useState(false)
      const [hoverId, setHoverId] = React.useState(null)
      const items = props.items || []
      return h(
        'span',
        { style: { position: 'relative', display: 'inline-flex' } },
        h(
          'button',
          {
            type: 'button',
            onClick: () => setOpen((v) => !v),
            title: '打开已有项目',
            'aria-label': '打开已有项目',
            style: {
              height: 20,
              width: 22,
              padding: 0,
              borderRadius: 999,
              border: '1px solid var(--dsw-alias-border-l1)',
              background: open ? 'rgba(127,127,127,.16)' : 'transparent',
              color: 'var(--dsw-alias-label-secondary)',
              cursor: 'pointer',
              font: 'inherit',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: open ? 'rotate(180deg)' : 'none',
              transition: 'transform 140ms ease, background 140ms ease',
            },
          },
          h(Icon, { name: 'chevron', size: 12 }),
        ),
        open
          ? h(
              React.Fragment,
              null,
              h('span', {
                onClick: () => setOpen(false),
                style: { position: 'fixed', inset: 0, zIndex: 40 },
              }),
              h(
                'span',
                {
                  style: {
                    position: 'absolute',
                    right: 0,
                    top: 26,
                    zIndex: 50,
                    width: 280,
                    display: 'block',
                    padding: 4,
                    borderRadius: 10,
                    background: 'var(--dsw-alias-bg-layer-2)',
                    border: '1px solid var(--dsw-alias-border-l1)',
                    boxShadow: '0 12px 28px rgba(0,0,0,.24)',
                    animation: 'zs-chip-in 140ms ease',
                    maxHeight: 260,
                    overflow: 'auto',
                  },
                },
                items.length === 0
                  ? h(
                      'span',
                      {
                        style: {
                          display: 'block',
                          padding: '8px 9px',
                          fontSize: 11.5,
                          color: 'var(--dsw-alias-label-secondary)',
                        },
                      },
                      '还没有项目',
                    )
                  : items.map((w) =>
                      h(
                        'button',
                        {
                          key: w.workspaceId,
                          type: 'button',
                          onMouseEnter: () => setHoverId(w.workspaceId),
                          onMouseLeave: () => setHoverId(null),
                          onClick: () => {
                            setOpen(false)
                            if (props.onOpen) props.onOpen(w)
                          },
                          style: {
                            display: 'block',
                            width: '100%',
                            textAlign: 'left',
                            padding: '7px 9px',
                            borderRadius: 8,
                            border: 'none',
                            background: hoverId === w.workspaceId ? 'rgba(127,127,127,.16)' : 'transparent',
                            color: 'var(--dsw-alias-label-primary)',
                            cursor: 'pointer',
                            font: 'inherit',
                          },
                        },
                        h(
                          'span',
                          { style: { display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 500 } },
                          h(Icon, { name: 'folder', size: 12 }),
                          h(
                            'span',
                            {
                              style: {
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              },
                            },
                            w.title || '未命名项目',
                          ),
                        ),
                        h(
                          'span',
                          {
                            style: {
                              display: 'block',
                              marginTop: 2,
                              marginLeft: 18,
                              fontSize: 10.5,
                              color: 'var(--dsw-alias-label-secondary)',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            },
                          },
                          w.path,
                        ),
                      ),
                    ),
              ),
            )
          : null,
      )
    }

    function ProjectConfirmModal(props) {
      const items = props.projects || []
      const [selectedId, setSelectedId] = React.useState(() => {
        if (items.some((w) => w.workspaceId === props.activeId)) return props.activeId
        if (items.length === 1) return items[0].workspaceId
        return null
      })
      const [hoverId, setHoverId] = React.useState(null)
      const [leaving, setLeaving] = React.useState(false)
      const cardRef = React.useRef(null)

      React.useEffect(() => {
        const el = cardRef.current
        if (el && typeof el.focus === 'function') el.focus()
      }, [])

      const selected = items.find((w) => w.workspaceId === selectedId) || null

      const requestClose = () => {
        if (leaving) return
        setLeaving(true)
        window.setTimeout(() => props.onClose(), 130)
      }

      const confirm = () => {
        if (selected && props.onConfirm) props.onConfirm(selected)
      }

      const primaryStyle = {
        height: 30,
        padding: '0 16px',
        borderRadius: 8,
        border: 'none',
        background: 'var(--dsw-alias-label-primary)',
        color: 'var(--dsw-alias-bg-layer-2)',
        cursor: 'pointer',
        font: 'inherit',
        fontSize: 12.5,
        fontWeight: 600,
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        transition: 'opacity 140ms ease, transform 120ms ease',
      }

      const cancelButton = h(
        'button',
        {
          type: 'button',
          onClick: requestClose,
          style: {
            height: 30,
            padding: '0 14px',
            borderRadius: 8,
            border: '1px solid var(--dsw-alias-border-l1)',
            background: 'transparent',
            color: 'var(--dsw-alias-label-secondary)',
            cursor: 'pointer',
            font: 'inherit',
            fontSize: 12.5,
          },
        },
        '取消',
      )

      const actions = items.length
        ? [
            cancelButton,
            h(
              'button',
              {
                type: 'button',
                onClick: confirm,
                disabled: !selected,
                style: {
                  ...primaryStyle,
                  cursor: selected ? 'pointer' : 'default',
                  opacity: selected ? 1 : 0.45,
                },
              },
              h(Icon, { name: 'check', size: 13, strokeWidth: 2 }),
              '确定',
            ),
          ]
        : [
            cancelButton,
            h(
              'button',
              {
                type: 'button',
                onClick: () => {
                  if (props.onEnterPanel) props.onEnterPanel()
                },
                style: primaryStyle,
              },
              '直接进面板',
            ),
          ]

      const card = h(
        'div',
        {
          ref: cardRef,
          role: 'dialog',
          'aria-modal': true,
          'aria-label': '确认项目',
          tabIndex: -1,
          onKeyDown: (e) => {
            if (e.key === 'Escape') requestClose()
          },
          style: {
            width: 440,
            maxWidth: '100%',
            borderRadius: 14,
            background: 'var(--dsw-alias-bg-layer-2)',
            border: '1px solid var(--dsw-alias-border-l1)',
            color: 'var(--dsw-alias-label-primary)',
            padding: '20px 20px 16px',
            boxShadow: '0 16px 40px rgba(0,0,0,.28)',
            font: 'inherit',
            outline: 'none',
            animation: 'zs-pop-in 180ms cubic-bezier(.2,.7,.3,1)',
            transition: 'opacity 130ms ease, transform 130ms ease',
            opacity: leaving ? 0 : 1,
            transform: leaving ? 'scale(.98)' : 'none',
          },
          onMouseDown: (e) => e.stopPropagation(),
        },
        h(
          'div',
          { style: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 } },
          h(
            'span',
            {
              style: {
                width: 30,
                height: 30,
                borderRadius: 9,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(127,127,127,.14)',
                color: 'var(--dsw-alias-label-primary)',
                flex: 'none',
              },
            },
            h(Icon, { name: 'folder', size: 17 }),
          ),
          h('div', { style: { fontSize: 15, fontWeight: 600 } }, '这次用哪个项目？'),
        ),
        h(
          'div',
          { style: { fontSize: 12, lineHeight: 1.7, color: 'var(--dsw-alias-label-secondary)', marginBottom: 14 } },
          items.length
            ? '每次从侧栏进来先确认一次，免得把东西做到别的项目里。'
            : '还没有项目。先新建一个，或者直接进面板导入已有文件夹。',
        ),
        items.length
          ? h(
              'div',
              {
                style: {
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  maxHeight: 280,
                  overflow: 'auto',
                  marginBottom: 4,
                },
              },
              ...items.map((w) => {
                const selectedRow = w.workspaceId === selectedId
                return h(
                  'button',
                  {
                    key: w.workspaceId,
                    type: 'button',
                    title: w.path || '',
                    'aria-pressed': selectedRow,
                    onMouseEnter: () => setHoverId(w.workspaceId),
                    onMouseLeave: () => setHoverId(null),
                    onClick: () => setSelectedId(w.workspaceId),
                    style: {
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      width: '100%',
                      textAlign: 'left',
                      padding: '9px 10px',
                      borderRadius: 10,
                      border: '1px solid ' + (selectedRow ? 'var(--dsw-alias-label-secondary)' : 'transparent'),
                      background: selectedRow
                        ? 'rgba(127,127,127,.14)'
                        : hoverId === w.workspaceId
                          ? 'rgba(127,127,127,.08)'
                          : 'transparent',
                      color: 'var(--dsw-alias-label-primary)',
                      cursor: 'pointer',
                      font: 'inherit',
                      transition: 'background 140ms ease, border-color 140ms ease',
                    },
                  },
                  h(Icon, { name: 'folder', size: 14 }),
                  h(
                    'span',
                    { style: { flex: 1, minWidth: 0 } },
                    h(
                      'span',
                      {
                        style: {
                          display: 'block',
                          fontSize: 13,
                          fontWeight: 500,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        },
                      },
                      w.title || '未命名项目',
                    ),
                    h(
                      'span',
                      {
                        style: {
                          display: 'block',
                          marginTop: 2,
                          fontSize: 10.5,
                          color: 'var(--dsw-alias-label-secondary)',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        },
                      },
                      w.path,
                    ),
                  ),
                  selectedRow ? h(Icon, { name: 'check', size: 13, strokeWidth: 2 }) : null,
                )
              }),
            )
          : null,
        h(
          'div',
          { style: { display: 'flex', alignItems: 'center', gap: 8, marginTop: 14 } },
          props.onNewProject
            ? h(
                'button',
                {
                  type: 'button',
                  className: 'zs-linkbtn',
                  onClick: () => props.onNewProject(),
                  style: {
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    padding: 0,
                    border: 'none',
                    background: 'transparent',
                    color: 'var(--dsw-alias-label-secondary)',
                    cursor: 'pointer',
                    font: 'inherit',
                    fontSize: 12,
                    fontWeight: 600,
                  },
                },
                h(Icon, { name: 'folderPlus', size: 13 }),
                '新建项目',
              )
            : null,
          h('span', { style: { flex: 1 } }),
          ...actions,
        ),
      )

      const overlay = h(
        'div',
        {
          style: {
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
            background: 'rgba(0,0,0,.35)',
            animation: 'zs-fade-in 140ms ease',
            transition: 'opacity 130ms ease',
            opacity: leaving ? 0 : 1,
          },
          onMouseDown: requestClose,
        },
        card,
      )

      if (portal && typeof document !== 'undefined') return portal(overlay, document.body)
      return overlay
    }

    function PipelinePage(props) {
      const [leaving, setLeaving] = React.useState(false)
      const [hovered, setHovered] = React.useState(null)
      const [hint, setHint] = React.useState('')
      const wsHook = props.useWorkspaces
      const allWorkspaces = wsHook ? wsHook((s) => s.items) : []
      const registry = loadProjectRegistry()
      const projectItems = (allWorkspaces || []).filter((w) => isOwnProject(w, registry))
      const [importOpen, setImportOpen] = React.useState(false)
      const [projectLabel, setProjectLabel] = React.useState(activeProjectTitle)

      const goConversation = (sessionId) => {
        if (props.openSession) props.openSession(sessionId)
        if (props.closePanel) props.closePanel()
      }

      const noSessionHint = () =>
        activeWorkspaceId
          ? '这个项目的会话没连上' +
            (lastConnectError ? '：' + lastConnectError : '') +
            '。重新选一次项目试试。'
          : '还没选项目。先建一个或选一个，再点开始。'

      const selectProject = (w) => {
        setHint('')
        if (!w) return
        const title = w.title || w.path || ''
        // 先记下选中：连不上会话也不该让界面退回「还没选项目」
        setProjectLabel(title)
        const attempt = activateProject(props.projectApi, w)
        if (activeWorkspaceId === w.workspaceId) setHint('已选中「' + title + '」')
        attempt.catch((e) => {
          if (activeWorkspaceId !== w.workspaceId) return
          setHint(
            '已选中「' + title + '」，但会话没连上：' +
              (lastConnectError || (e && e.message ? e.message : String(e))),
          )
        })
      }

      const closeWithFade = React.useCallback(() => {
        setLeaving(true)
        window.setTimeout(() => {
          pageCloseRequest = null
          if (props && props.closePanel) props.closePanel()
        }, 130)
      }, [])

      React.useEffect(() => {
        pageCloseRequest = closeWithFade
        return () => {
          pageCloseRequest = null
        }
      }, [closeWithFade])

      const startGate = async (gate) => {
        setHint('')
        const sessionId = await resolveActiveSession(props.projectApi)
        if (!sessionId) {
          setHint(noSessionHint())
          return
        }
        if (props.sendPrompt) props.sendPrompt(sessionId, gate.text)
        goConversation(sessionId)
      }

      const startStep = async (step) => {
        setHint('')
        // ★ 剧本：不往对话里发指令，弹窗问有没有剧本
        if (step.id === 'script') {
          if (openScriptStepRequest) {
            openScriptStepRequest(async () => {
              const sid = await resolveActiveSession(props.projectApi)
              if (sid) goConversation(sid)
              else if (props.closePanel) props.closePanel()
            })
            return
          }
          if (props.closePanel) props.closePanel()
          return
        }
        // 项目可能只是「上次选过」，内存里没有会话：现连一个
        const sessionId = await resolveActiveSession(props.projectApi)
        if (!sessionId) {
          setHint(noSessionHint())
          return
        }
        // ① 需要先收人物想法
        if (step.id === 'character' && openStepInputRequest) {
          openStepInputRequest(step, () => {
            goConversation(sessionId)
          })
          return
        }
        // 有工作流选项的步骤：先弹窗选具体做什么
        if (step.options && openChoiceStepRequest) {
          openChoiceStepRequest(step, () => {
            goConversation(sessionId)
          })
          return
        }
        if (props.sendPrompt) props.sendPrompt(sessionId, step.text)
        goConversation(sessionId)
      }
      const stepRow = (step, isLast) => {
        const active = hovered === step.id
        return h(
          'div',
          {
            key: step.id,
            onMouseEnter: () => setHovered(step.id),
            onMouseLeave: () => setHovered(null),
            style: { display: 'flex', alignItems: 'stretch' },
          },
          // 左侧轨道：节点 + 竖线
          h(
            'div',
            { style: { display: 'flex', flexDirection: 'column', alignItems: 'center', width: 34, flex: 'none' } },
            h(
              'div',
              {
                style: {
                  width: 26,
                  height: 26,
                  flex: 'none',
                  borderRadius: 999,
                  border: '1px solid ' + (active ? 'var(--dsw-alias-label-secondary)' : 'var(--dsw-alias-border-l1)'),
                  background: active ? 'var(--dsw-alias-bg-layer-2)' : 'transparent',
                  color: active ? 'var(--dsw-alias-label-primary)' : 'var(--dsw-alias-label-secondary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 12,
                  lineHeight: 1,
                  transition: 'border-color 140ms ease, background 140ms ease, color 140ms ease',
                },
              },
              step.no || h(Icon, { name: 'folderPlus', size: 13 }),
            ),
            isLast
              ? null
              : h('div', {
                  style: {
                    width: 1,
                    flex: 1,
                    minHeight: 16,
                    marginTop: 6,
                    background: active ? 'var(--dsw-alias-label-secondary)' : 'var(--dsw-alias-border-l1)',
                    transition: 'background 140ms ease',
                  },
                }),
          ),
          // 卡片
          h(
            'div',
            {
              style: {
                flex: 1,
                minWidth: 0,
                marginLeft: 12,
                marginBottom: isLast ? 0 : 10,
                padding: '13px 15px',
                borderRadius: 12,
                border: '1px solid ' + (active ? 'var(--dsw-alias-border-l1)' : 'transparent'),
                background: active ? 'var(--dsw-alias-bg-layer-2)' : 'transparent',
                transition: 'background 140ms ease, border-color 140ms ease',
              },
            },
            h(
              'div',
              { style: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5 } },
              h('span', { style: { fontSize: 14, fontWeight: 600, letterSpacing: '-0.01em' } }, step.name),
              h(
                'span',
                {
                  style: {
                    fontSize: 11,
                    padding: '1px 7px',
                    borderRadius: 999,
                    border: '1px solid var(--dsw-alias-border-l1)',
                    color: 'var(--dsw-alias-label-secondary)',
                    whiteSpace: 'nowrap',
                  },
                },
                step.skill,
              ),
              h('span', { style: { flex: 1 } }),
              h(
                      'button',
                      {
                        type: 'button',
                        onClick: () => startStep(step),
                        title: step.id === 'script' ? '回到对话，自己写剧本' : '把这段发给 AI，让它接着做',
                        style: {
                          fontSize: 11,
                          lineHeight: '18px',
                          padding: '1px 11px',
                          borderRadius: 999,
                          border: '1px solid var(--dsw-alias-border-l1)',
                          background: active ? 'var(--dsw-alias-label-primary)' : 'transparent',
                          color: active ? 'var(--dsw-alias-bg-layer-2)' : 'var(--dsw-alias-label-secondary)',
                          cursor: 'pointer',
                          font: 'inherit',
                          fontWeight: 600,
                          opacity: active ? 1 : 0.82,
                          transition: 'background 140ms ease, color 140ms ease, opacity 140ms ease',
                        },
                      },
                      step.id === 'script' ? '去写剧本' : '开始',
                    ),
            ),
            step.desc
              ? h(
                  'div',
                  { style: { fontSize: 12.5, lineHeight: 1.65, color: 'var(--dsw-alias-label-secondary)' } },
                  step.desc,
                )
              : null,
          ),
        )
      }

      return h(
        'div',
        {
          style: {
            padding: '34px 30px 44px',
            color: 'var(--dsw-alias-label-primary)',
            fontFamily: 'inherit',
            overflow: 'auto',
            height: '100%',
            boxSizing: 'border-box',
            animation: leaving ? 'none' : 'zs-page-in 200ms cubic-bezier(.2,.7,.3,1)',
            transition: 'opacity 130ms ease, transform 130ms ease',
            opacity: leaving ? 0 : 1,
            transform: leaving ? 'translateY(-6px)' : 'none',
            pointerEvents: leaving ? 'none' : 'auto',
          },
        },
        h(
          'div',
          { style: { maxWidth: 780, margin: '0 auto' } },
          // 头部
          h(
            'div',
            { style: { display: 'flex', alignItems: 'flex-start', gap: 16, marginBottom: 26 } },
            h(
              'div',
              { style: { flex: 1, minWidth: 0 } },
              h(
                'h1',
                { style: { margin: 0, fontSize: 22, fontWeight: 600, letterSpacing: '-0.01em' } },
                '幻想家AIGC',
              ),
              h(
                'p',
                {
                  style: {
                    margin: '6px 0 0',
                    fontSize: 13,
                    lineHeight: 1.7,
                    color: 'var(--dsw-alias-label-secondary)',
                  },
                },
                '创建你的幻想世界',
              ),
            ),
            h(
              'button',
              {
                type: 'button',
                onClick: closeWithFade,
                style: {
                  height: 30,
                  padding: '0 14px',
                  borderRadius: 8,
                  border: '1px solid var(--dsw-alias-border-l1)',
                  background: 'transparent',
                  color: 'var(--dsw-alias-label-secondary)',
                  cursor: 'pointer',
                  font: 'inherit',
                  fontSize: 12.5,
                  whiteSpace: 'nowrap',
                  transition: 'background 140ms ease, color 140ms ease',
                },
              },
              '回到对话',
            ),
          ),
          // 新建项目（独立一条：副标题下面、三个门上面）
          projectLabel
            ? null
            : h(
                'div',
                {
                  style: {
                    display: 'flex',
                    gap: 8,
                    alignItems: 'flex-start',
                    padding: '9px 12px',
                    marginBottom: 12,
                    borderRadius: 10,
                    border: '1px solid var(--dsw-alias-border-l1)',
                    background: 'rgba(127,127,127,.08)',
                    fontSize: 11.5,
                    lineHeight: 1.65,
                    color: 'var(--dsw-alias-label-secondary)',
                  },
                },
                h('span', { style: { flex: 'none', opacity: 0.8 } }, '⚠'),
                h(
                  'span',
                  null,
                  '还没选项目。先新建或选一个——选完这页的按钮才能用。',
                ),
              ),
          h(
            'div',
            {
              style: {
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 14px',
                marginBottom: 14,
                borderRadius: 12,
                border: '1px solid var(--dsw-alias-border-l1)',
                background: 'var(--dsw-alias-bg-layer-2)',
              },
            },
            h(
              'button',
              {
                type: 'button',
                className: 'zs-linkbtn',
                onClick: () => {
                  if (openNewProjectRequest) openNewProjectRequest()
                },
                title: '建一个新项目，并注册成新工作区',
                style: {
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 7,
                  padding: 0,
                  border: 'none',
                  background: 'transparent',
                  color: 'var(--dsw-alias-label-primary)',
                  cursor: 'pointer',
                  font: 'inherit',
                  fontSize: 13.5,
                  fontWeight: 600,
                },
              },
              h(Icon, { name: 'folderPlus', size: 15 }),
              '新建项目',
            ),
            projectLabel
              ? h(
                  'span',
                  {
                    style: {
                      fontSize: 12,
                      color: 'var(--dsw-alias-label-secondary)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                    },
                  },
                  h(Icon, { name: 'check', size: 11, strokeWidth: 2 }),
                  projectLabel,
                )
              : null,
            h('span', { style: { flex: 1 } }),
            h(ProjectPicker, {
              items: projectItems,
              onOpen: (w) => selectProject(w),
            }),
            h(
              'button',
              {
                type: 'button',
                onClick: () => setImportOpen(true),
                title: '把一个已有文件夹导入成项目',
                style: {
                  fontSize: 11.5,
                  lineHeight: '20px',
                  padding: '1px 11px',
                  borderRadius: 999,
                  border: '1px solid var(--dsw-alias-border-l1)',
                  background: 'transparent',
                  color: 'var(--dsw-alias-label-secondary)',
                  cursor: 'pointer',
                  font: 'inherit',
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                },
              },
              h(Icon, { name: 'folder', size: 12 }),
              '导入',
            ),
          ),
          // 三个门
          h(
            'div',
            {
              style: {
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: 10,
                marginBottom: 28,
              },
            },
            ...GATES.map((g, gi) => {
              const gActive = hovered === 'gate' + gi
              return h(
                'button',
                {
                  key: g.title,
                  type: 'button',
                  onClick: () => startGate(g),
                  onMouseEnter: () => setHovered('gate' + gi),
                  onMouseLeave: () => setHovered(null),
                  title: g.text,
                  style: {
                    textAlign: 'left',
                    padding: '11px 13px',
                    borderRadius: 10,
                    border: '1px solid ' + (gActive ? 'var(--dsw-alias-border-l1)' : 'transparent'),
                    background: 'var(--dsw-alias-bg-layer-2)',
                    color: 'var(--dsw-alias-label-primary)',
                    cursor: 'pointer',
                    font: 'inherit',
                    transition: 'border-color 140ms ease, transform 140ms ease',
                    transform: gActive ? 'translateY(-1px)' : 'none',
                  },
                },
                h('div', { style: { fontSize: 12.5, fontWeight: 600, marginBottom: 4 } }, g.title),
                h(
                  'div',
                  { style: { fontSize: 11.5, lineHeight: 1.6, color: 'var(--dsw-alias-label-secondary)' } },
                  g.hint,
                ),
              )
            }),
          ),
          // 独立剧情模块（不占七步）
          h(
            'button',
            {
              type: 'button',
              onClick: () => startGate(STORY_MODULE),
              title: STORY_MODULE.text,
              style: {
                display: 'block',
                width: '100%',
                textAlign: 'left',
                padding: '11px 13px',
                marginBottom: 28,
                borderRadius: 10,
                border: '1px solid var(--dsw-alias-border-l1)',
                background: 'var(--dsw-alias-bg-layer-2)',
                color: 'var(--dsw-alias-label-primary)',
                cursor: 'pointer',
                font: 'inherit',
              },
            },
            h('div', { style: { fontSize: 12.5, fontWeight: 600, marginBottom: 4 } }, STORY_MODULE.title),
            h(
              'div',
              { style: { fontSize: 11.5, lineHeight: 1.6, color: 'var(--dsw-alias-label-secondary)' } },
              STORY_MODULE.hint,
            ),
          ),
          // 七步产线
          hint
            ? h(
                'div',
                {
                  style: {
                    marginBottom: 12,
                    padding: '9px 12px',
                    borderRadius: 10,
                    border: '1px solid var(--dsw-alias-border-l1)',
                    fontSize: 12,
                    lineHeight: 1.6,
                    color: 'var(--dsw-alias-label-secondary)',
                  },
                },
                hint,
              )
            : null,
          h(
            'div',
            null,
            ...STEPS.map((s, i, arr) => stepRow(s, i === arr.length - 1)),
          ),
          // 必经提示
          h(
            'div',
            {
              style: {
                marginTop: 26,
                padding: '12px 14px',
                borderRadius: 10,
                background: 'var(--dsw-alias-bg-layer-2)',
                fontSize: 12,
                lineHeight: 1.7,
                color: 'var(--dsw-alias-label-secondary)',
              },
            },
            h('div', null, '必经：四宫格 + 场景板；进 CLIP 前，分镜表 + 四宫格 + 场景板 三样必须齐。'),
            h('div', { style: { marginTop: 4 } }, '默认顺序：角色档案 → 参考 → 锚定（四宫格 + 场景板）→ 分镜 → 正片帧 → VFX特效 → CLIP'),
          ),
        ),
        importOpen
          ? h(ImportProjectModal, {
              api: props.projectApi,
              onClose: () => setImportOpen(false),
              onDone: () => setImportOpen(false),
            })
          : null,
      )
    }

    function randomId() {
      if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID()
      return 'zs-' + Date.now() + '-' + Math.random().toString(36).slice(2)
    }

    function timezone() {
      try {
        return Intl.DateTimeFormat().resolvedOptions().timeZone
      } catch {
        return undefined
      }
    }

    return {
      inject: ['slots', 'layout', 'remote', 'remote.session', 'uiWorkspace', 'workspaces'],
      apply(ctx) {
        ensureCss()
        const projectApi = createProjectApi(ctx)
        ctx.slots.inject('conversation.composer.dock', () =>
          ctx.slots.register(
            { name: 'conversation.composer.dock', id: 'z-shortdrama-steps', order: 10 },
            (props) =>
              h(StepBar, {
                ...props,
                projectApi,
                send: async (text) => {
                  // 输入框下面这排只在会话里出现：优先发到当前项目会话，
                  // 没选项目就直接发当前对话——不再强制绑项目
                  let sessionId = activeSessionId || props.sessionId
                  if (!sessionId && activeWorkspaceId) {
                    sessionId = await resolveActiveSession(projectApi)
                  }
                  if (!sessionId) return
                  await ctx.remote.session.prompt(
                    {
                      requestId: randomId(),
                      sessionId,
                      mode: 'queue',
                      content: [{ type: 'text', text }],
                      clientTimeZone: timezone(),
                    },
                    new AbortController().signal,
                  )
                  if (activeSessionId) openConversation(projectApi, activeSessionId)
                },              }),
          ),
        )

        ctx.slots.inject('sidebar.footer.action', () =>
          ctx.slots.register(
            { name: 'sidebar.footer.action', id: 'z-shortdrama', order: 20 },
            (props) =>
              h(FooterAction, {
                ...props,
                projectApi,
                sendPrompt: (sessionId, text) =>
                  ctx.remote.session.prompt(
                    {
                      requestId: randomId(),
                      sessionId,
                      mode: 'queue',
                      content: [{ type: 'text', text }],
                      clientTimeZone: timezone(),
                    },
                    new AbortController().signal,
                  ),
                openPanel: (key) => ctx.layout.selectPanel(key),
              }),
          ),
        )

        ctx.slots.inject('main', () =>
          ctx.slots.register({ name: 'main', key: PANEL_KEY }, (pageProps) =>
            h(PipelinePage, {
              ...pageProps,
              projectApi,
              closePanel: () => ctx.layout.selectPanel(null),
              openSession: (sid) => openConversation(projectApi, sid),
              sendPrompt: (sessionId, text) =>
                ctx.remote.session.prompt(
                  {
                    requestId: randomId(),
                    sessionId,
                    mode: 'queue',
                    content: [{ type: 'text', text }],
                    clientTimeZone: timezone(),
                  },
                  new AbortController().signal,
                ),
            }),
          ),
        )
      },
    }
  },
})
