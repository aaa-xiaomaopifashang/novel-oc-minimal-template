/*
 * 插件注册中心。
 * 外部脚本：脚本里调 StarSleep.register({ id, name, desc, hooks }) 就能挂上。
 * 脚本源码存在 localStorage，下次打开自动重挂；只适合导入自己写的脚本。
 */

const LS_KEY = 'oc-plugins'
const LS_SRC = 'oc-plugins-src'

const registry = new Map() // id -> { id, name, kind, desc, enabled, hooks }

function loadFlags() {
  try {
    return JSON.parse(localStorage.getItem(LS_KEY) || '{}') || {}
  } catch {
    return {}
  }
}

function saveFlags(flags) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(flags))
  } catch {}
}

/* 内置插件 */
const BUILTINS = [
  {
    id: 'builtin-recall',
    name: '记忆召回',
    kind: 'builtin',
    desc: '发送 / 代笔前从本地记忆检索相关内容',
    hooks: {},
  },
  {
    id: 'builtin-endpoint',
    name: 'API 接口',
    kind: 'builtin',
    desc: 'OpenAI 兼容接口调用',
    hooks: {},
  },
]

function applyFlags() {
  const flags = loadFlags()
  for (const p of registry.values()) {
    p.enabled = flags[p.id] === undefined ? true : !!flags[p.id]
  }
}

export function register(plugin) {
  if (!plugin || !plugin.id) return
  registry.set(plugin.id, {
    id: plugin.id,
    name: plugin.name || plugin.id,
    kind: plugin.kind || 'custom',
    desc: plugin.desc || '',
    hooks: plugin.hooks || {},
    enabled: true,
  })
  applyFlags()
}

export function unregister(id) {
  registry.delete(id)
}

export function listPlugins() {
  applyFlags()
  return [...registry.values()].map((p) => ({
    id: p.id,
    name: p.name,
    kind: p.kind,
    desc: p.desc,
    enabled: p.enabled,
  }))
}

export function setEnabled(id, on) {
  const p = registry.get(id)
  if (!p) return
  p.enabled = !!on
  const flags = loadFlags()
  flags[id] = !!on
  saveFlags(flags)
}

export function isEnabled(id) {
  return registry.get(id)?.enabled === true
}

/* 串行跑某个钩子；每个插件独立 try/catch，出错不拖垮主流程。钩子返回值替换 payload。 */
export async function runHook(name, payload) {
  let out = payload
  for (const p of registry.values()) {
    if (!p.enabled) continue
    const fn = p.hooks?.[name]
    if (typeof fn !== 'function') continue
    try {
      const r = await fn(out)
      if (r !== undefined) out = r
    } catch (e) {
      console.warn('[plugin]', p.id, name, e)
    }
  }
  return out
}

function loadCustomList() {
  try {
    return JSON.parse(localStorage.getItem(LS_KEY + '-custom') || '[]')
  } catch {
    return []
  }
}

function saveCustomList(list) {
  try {
    localStorage.setItem(LS_KEY + '-custom', JSON.stringify(list))
  } catch {}
}

function loadSourceMap() {
  try {
    return JSON.parse(localStorage.getItem(LS_SRC) || '{}') || {}
  } catch {
    return {}
  }
}

function saveSourceMap(map) {
  try {
    localStorage.setItem(LS_SRC, JSON.stringify(map))
  } catch {}
}

function buildApi() {
  return {
    register,
    unregister,
    listPlugins,
    setEnabled,
    isEnabled,
    runHook,
    version: '0.1',
  }
}

/*
 * 执行一段插件脚本。脚本里应当调用 StarSleep.register({...})，
 * 拿不到 register 调用就当作加载失败。
 */
export function loadPluginSource(code, fileName = '') {
  let declared = null
  const api = buildApi()
  api.register = (p) => {
    declared = {
      id: p?.id || 'custom-' + Math.random().toString(36).slice(2, 8),
      name: p?.name || fileName || '自定义插件',
      desc: p?.desc || '',
      hooks: p?.hooks || {},
    }
    register({ ...declared, kind: 'custom' })
    return declared.id
  }
  window.StarSleep = api
  try {
    const fn = new Function('StarSleep', code + '\n//# sourceURL=' + (fileName || 'plugin') + '.js')
    fn(api)
  } catch (e) {
    throw new Error('脚本执行出错：' + String(e.message || e))
  }
  if (!declared) throw new Error('脚本没有调用 StarSleep.register')

  const list = loadCustomList()
  const item = { id: declared.id, name: declared.name, desc: declared.desc, kind: 'custom', at: Date.now() }
  const idx = list.findIndex((x) => x.id === item.id)
  if (idx >= 0) list[idx] = item
  else list.push(item)
  saveCustomList(list)

  const src = loadSourceMap()
  src[declared.id] = { code, fileName, at: Date.now() }
  saveSourceMap(src)

  return { id: item.id, name: item.name }
}

/* 模块装载：登记内置预设，挂回自定义元数据，并重放之前导入过的脚本 */
for (const b of BUILTINS) register(b)
for (const c of loadCustomList()) register({ ...c, kind: 'custom', hooks: {} })

export function restorePluginSources() {
  const src = loadSourceMap()
  for (const [id, item] of Object.entries(src)) {
    if (!item?.code) continue
    try {
      const api = buildApi()
      api.register = (p) => {
        register({ ...p, kind: 'custom', id: p?.id || id })
        return p?.id || id
      }
      window.StarSleep = api
      new Function('StarSleep', item.code + '\n//# sourceURL=' + (item.fileName || id) + '.js')(api)
    } catch (e) {
      console.warn('[plugin] 重放失败', id, e)
    }
  }
}

restorePluginSources()