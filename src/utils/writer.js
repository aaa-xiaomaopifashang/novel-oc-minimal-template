/*
 * 写作平台数据模型与纯操作。
 * 一部作品一条记录，卷、章内嵌在 volumes 里；落库由调用方调 saveWork。
 */

import { saveWork, deleteWork, listWorks } from '../db'

const SNAP_LIMIT = 5

function rid(prefix) {
  return prefix + '_' + Math.random().toString(36).slice(2, 9)
}

function emptyChapter(title) {
  const now = Date.now()
  return {
    id: rid('c'),
    title: title || '新章节',
    text: '',
    createdAt: now,
    updatedAt: now,
    snapshots: [],
  }
}

export function newWork(title, intro, tag = '草稿') {
  const now = Date.now()
  return {
    id: rid('w'),
    title: title || '未命名作品',
    intro: intro || '',
    tag,
    createdAt: now,
    updatedAt: now,
    volumes: [{ id: rid('v'), name: '第一卷', chapters: [emptyChapter('第一章')] }],
  }
}

export function normalizeWork(work) {
  if (!work) return work
  if (!Array.isArray(work.volumes)) work.volumes = []
  for (const v of work.volumes) {
    if (!v.id) v.id = rid('v')
    if (!v.name) v.name = '未命名卷'
    if (!Array.isArray(v.chapters)) v.chapters = []
    for (const c of v.chapters) {
      if (!c.id) c.id = rid('c')
      if (!c.title) c.title = '未命名章节'
      if (typeof c.text !== 'string') c.text = ''
      if (!Array.isArray(c.snapshots)) c.snapshots = []
    }
  }
  if (!countChapters(work)) {
    if (!work.volumes.length) work.volumes.push({ id: rid('v'), name: '第一卷', chapters: [] })
    work.volumes[0].chapters.push(emptyChapter('第一章'))
  }
  return work
}

export function countChapters(work) {
  return (work.volumes || []).reduce((n, v) => n + (v.chapters || []).length, 0)
}

export function lastEdited(work) {
  let t = work.updatedAt || work.createdAt || 0
  for (const v of work.volumes || []) {
    for (const c of v.chapters || []) {
      if (c.updatedAt > t) t = c.updatedAt
    }
  }
  return t
}

export function findChapter(work, chapterId) {
  for (const volume of work.volumes || []) {
    const chapter = (volume.chapters || []).find((c) => c.id === chapterId)
    if (chapter) return { volume, chapter }
  }
  return null
}

export async function createWork(title, intro, tag) {
  const work = newWork(title, intro, tag)
  await saveWork(work)
  return work
}

export async function refreshList() {
  const list = await listWorks()
  return list.sort((a, b) => lastEdited(b) - lastEdited(a))
}

export async function removeWork(id) {
  await deleteWork(id)
}

export function addChapter(work, volumeId, title) {
  const v = (work.volumes || []).find((x) => x.id === volumeId)
  if (!v) return null
  const ch = emptyChapter(title || `第${v.chapters.length + 1}章`)
  v.chapters.push(ch)
  work.updatedAt = Date.now()
  return ch
}

export function renameChapter(work, chapterId, title) {
  const hit = findChapter(work, chapterId)
  if (hit) hit.chapter.title = title || '未命名章节'
}

export function removeChapter(work, chapterId) {
  for (const v of work.volumes || []) {
    v.chapters = (v.chapters || []).filter((c) => c.id !== chapterId)
  }
  if (!countChapters(work)) {
    if (!work.volumes.length) work.volumes.push({ id: rid('v'), name: '第一卷', chapters: [] })
    work.volumes[0].chapters.push(emptyChapter('第一章'))
  }
  work.updatedAt = Date.now()
}

export function patchChapter(work, chapterId, patch, { snapshot = false } = {}) {
  const hit = findChapter(work, chapterId)
  if (!hit) return null
  const ch = hit.chapter
  if (patch.text !== undefined && snapshot && patch.text !== ch.text) {
    ch.snapshots = [...(ch.snapshots || []), { at: Date.now(), text: ch.text }].slice(-SNAP_LIMIT)
  }
  Object.assign(ch, patch)
  ch.updatedAt = Date.now()
  work.updatedAt = Date.now()
  return ch
}

export function sanitizeFileName(name, fallback = '未命名') {
  const cleaned = String(name || '')
    .replace(/[\\/:*?"<>|]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  return (cleaned || fallback).slice(0, 60) || fallback
}

export function buildWorkText(work) {
  const parts = [String(work.title || '未命名作品')]
  if (work.intro && String(work.intro).trim()) {
    parts.push('', `简介：${String(work.intro).trim()}`)
  }
  for (const vol of work.volumes || []) {
    parts.push('', `『${vol.name || '未命名卷'}』`)
    for (const ch of vol.chapters || []) {
      parts.push('', ch.title || '未命名章节', '', String(ch.text || '').trim())
    }
  }
  return parts.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n'
}

export function buildChapterText(work, chapterId) {
  const hit = findChapter(work, chapterId)
  if (!hit) return ''
  return `${work.title || '未命名作品'}\n卷：${hit.volume.name || '未命名卷'}\n章：${hit.chapter.title || '未命名章节'}\n\n${String(hit.chapter.text || '').trim()}\n`
}

export function downloadTextFile(filename, text) {
  const blob = new Blob(['\ufeff' + text], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = sanitizeFileName(filename, '导出.txt')
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}