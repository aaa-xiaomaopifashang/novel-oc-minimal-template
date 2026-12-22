import { openDB } from 'idb'

/* 表清单只写一处：新增模块的表在这里加一行，版本号自动跟着走。 */
const STORES = {
  oc: { keyPath: 'id' },
  memory: { keyPath: 'id', autoIncrement: true },
  deletedOC: { keyPath: 'id' },
  works: { keyPath: 'id' },
}

const DB_VERSION = Object.keys(STORES).length

export const db = openDB('novel-oc-template', DB_VERSION, {
  upgrade(d) {
    for (const [name, opt] of Object.entries(STORES)) {
      if (!d.objectStoreNames.contains(name)) d.createObjectStore(name, opt)
    }
  },
  blocked() {
    console.warn('[db] 有旧标签页占着数据库，关掉其它页面后刷新即可升级')
  },
})

export async function saveOC(oc) {
  return (await db).put('oc', oc)
}

export async function getOC(id) {
  return (await db).get('oc', id)
}

export async function listOC() {
  return (await db).getAll('oc')
}

export async function addMemory(mem) {
  return (await db).add('memory', mem)
}

export async function deleteMemory(id) {
  return (await db).delete('memory', id)
}

export async function getMemories(ocId) {
  const all = await (await db).getAll('memory')
  return all.filter((m) => m.ocId === ocId)
}

export async function listWorks() {
  return (await db).getAll('works')
}

export async function getWork(id) {
  return (await db).get('works', id)
}

export async function saveWork(work) {
  return (await db).put('works', work)
}

export async function deleteWork(id) {
  return (await db).delete('works', id)
}