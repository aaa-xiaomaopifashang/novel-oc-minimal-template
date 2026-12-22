<template>
  <!-- 列表态 -->
  <div v-if="!work" class="writer">
    <header class="head">
      <h1>写作台</h1>
      <p>本地作品 · 卷章结构 · 自动保存 · 纯文本编辑</p>
    </header>

    <section class="block new-book">
      <h2>新建作品</h2>
      <div class="form-row">
        <input v-model="draft.title" placeholder="书名" @keyup.enter="createBook" />
        <select v-model="draft.tag">
          <option value="草稿">草稿</option>
          <option value="测试">测试</option>
          <option value="正式">正式</option>
        </select>
        <button class="prime" @click="createBook">创建</button>
      </div>
      <textarea v-model="draft.intro" rows="2" placeholder="作品简介（可后补）"></textarea>
    </section>

    <section class="block">
      <div class="sec-head">
        <h2>我的作品 <em>{{ works.length }}</em></h2>
      </div>
      <div v-if="works.length" class="book-list">
        <div v-for="w in works" :key="w.id" class="book">
          <div class="b-main" @click="openWork(w.id)">
            <div class="b-title">{{ w.title }}</div>
            <div class="b-meta">
              {{ w.tag }} · {{ countChapters(w) }} 章 · 最后编辑 {{ fmt(lastEdited(w)) }}
            </div>
            <div v-if="w.intro" class="b-intro">{{ w.intro }}</div>
          </div>
          <div class="b-ops">
            <button class="danger" @click="removeBook(w)">删除</button>
            <button class="ghost" @click="exportWork(w)">导出整本</button>
            <button class="ghost" @click="openWork(w.id)">打开</button>
          </div>
        </div>
      </div>
      <p v-else class="empty">还没有作品，先建一本。</p>
    </section>
  </div>

  <!-- 编辑态 -->
  <div v-else class="writer editor">
    <header class="top">
      <button class="ghost" @click="backToList">← 返回作品列表</button>
      <input v-model="work.title" class="title-input" @input="scheduleSave" />
      <span class="saved">{{ savedHint }}</span>
      <button class="ghost" @click="exportWork(work)">导出整本</button>
    </header>

    <div class="edit-body">
      <aside class="side">
        <div class="side-head">
          <span>章节</span>
          <button class="mini" @click="addNewChapter">＋ 新章</button>
        </div>
        <ul class="chapters">
          <li
            v-for="c in chapters"
            :key="c.id"
            :class="{ active: c.id === activeId }"
            @click="activeId = c.id"
          >
            {{ c.title }}
          </li>
        </ul>
      </aside>

      <main class="main">
        <div class="chapter-bar">
          <input v-model="active.title" class="ch-title" @input="scheduleSave" />
          <button class="ghost" @click="exportChapter">导出本章</button>
          <button class="danger" @click="deleteChapter">删除本章</button>
        </div>
        <textarea
          v-model="active.text"
          class="text"
          placeholder="在这里写正文……"
          @input="scheduleSave"
        ></textarea>
        <p class="count">{{ active.text.length }} 字</p>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { getWork, saveWork } from '../../db'
import {
  normalizeWork,
  countChapters,
  lastEdited,
  createWork,
  refreshList,
  removeWork,
  addChapter,
  removeChapter,
  buildWorkText,
  buildChapterText,
  downloadTextFile,
} from '../../utils/writer'

const works = ref([])
const draft = reactive({ title: '', intro: '', tag: '草稿' })
const work = ref(null)
const activeId = ref('')
const savedHint = ref('')
let saveTimer = null

const chapters = computed(() => {
  const out = []
  for (const v of work.value?.volumes || []) out.push(...(v.chapters || []))
  return out
})

const active = computed(() => chapters.value.find((c) => c.id === activeId.value) || chapters.value[0] || {})

async function refreshWorks() {
  works.value = await refreshList()
}

onMounted(refreshWorks)

function fmt(at) {
  if (!at) return '—'
  const t = new Date(at)
  return `${t.getMonth() + 1}/${t.getDate()} ${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`
}

async function createBook() {
  if (!draft.title.trim()) return
  const w = await createWork(draft.title.trim(), draft.intro.trim(), draft.tag)
  draft.title = ''
  draft.intro = ''
  await openWork(w.id)
}

async function openWork(id) {
  const w = await getWork(id)
  if (!w) return
  work.value = normalizeWork(w)
  activeId.value = chapters.value[0]?.id || ''
  savedHint.value = ''
}

async function backToList() {
  await saveNow()
  work.value = null
  await refreshWorks()
}

async function removeBook(w) {
  if (!confirm(`删除《${w.title}》？本地数据不可恢复。`)) return
  await removeWork(w.id)
  await refreshWorks()
}

function exportWork(w) {
  downloadTextFile(`${w.title}.txt`, buildWorkText(w))
}

function exportChapter() {
  downloadTextFile(`${active.value.title}.txt`, buildChapterText(work.value, active.value.id))
}

function addNewChapter() {
  const firstVolume = work.value?.volumes?.[0]
  const ch = addChapter(work.value, firstVolume.id)
  if (ch) activeId.value = ch.id
  scheduleSave()
}

function deleteChapter() {
  if (!active.value?.id) return
  if (!confirm(`删除章节「${active.value.title}」？`)) return
  removeChapter(work.value, active.value.id)
  activeId.value = chapters.value[0]?.id || ''
  scheduleSave()
}

function scheduleSave() {
  savedHint.value = '保存中…'
  clearTimeout(saveTimer)
  saveTimer = setTimeout(saveNow, 400)
}

async function saveNow() {
  if (!work.value) return
  work.value.updatedAt = Date.now()
  await saveWork(JSON.parse(JSON.stringify(work.value)))
  savedHint.value = '已保存'
}

watch(active, () => {
  savedHint.value = ''
})

onBeforeUnmount(() => {
  clearTimeout(saveTimer)
  if (work.value) saveNow()
})
</script>

<style scoped>
.writer {
  max-width: 1280px;
  margin: 0 auto;
  padding: 28px 24px 90px;
}
.head h1 {
  font-size: 24px;
  font-weight: 500;
  letter-spacing: 5px;
  color: #e0daff;
}
.head p {
  margin-top: 8px;
  font-size: 11px;
  color: #767096;
}
.block {
  margin-top: 28px;
}
.block h2 {
  font-size: 12px;
  font-weight: 400;
  letter-spacing: 3px;
  color: #857ea8;
  margin-bottom: 14px;
}
.block h2 em {
  font-style: normal;
  font-size: 10px;
  color: #565173;
}
.sec-head {
  margin-bottom: 14px;
}
.form-row {
  display: flex;
  gap: 10px;
  margin-bottom: 10px;
}
.form-row input,
.form-row select,
.new-book textarea {
  background: #1a1a28;
  color: #e9e9f0;
  border: 1px solid #33334a;
  border-radius: 6px;
  padding: 8px 10px;
  font-size: 13px;
  font-family: inherit;
}
.form-row input {
  flex: 1;
}
.new-book textarea {
  width: 100%;
}
.book-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.book {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 15px 17px;
  background: #12121c;
  border: 1px solid #21213a;
  border-radius: 10px;
}
.b-main {
  cursor: pointer;
  min-width: 0;
  flex: 1;
  overflow: hidden;
}
.b-title {
  font-size: 15px;
  color: #e8e3ff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.b-meta {
  margin-top: 5px;
  font-size: 10px;
  color: #7f789c;
}
.b-intro {
  margin-top: 8px;
  font-size: 11.5px;
  line-height: 1.7;
  color: #66607e;
}
.b-ops {
  display: flex;
  align-items: center;
  gap: 8px;
}
.empty {
  font-size: 12px;
  color: #66607e;
}
.ghost,
.danger,
.mini {
  background: transparent;
  border: 1px solid #2a2a42;
  border-radius: 6px;
  color: #c9c3e8;
  font-size: 12px;
  cursor: pointer;
  padding: 6px 12px;
}
.danger {
  border-color: rgba(255, 120, 120, 0.35);
  color: #ff8f8f;
}
.mini {
  padding: 4px 8px;
  font-size: 11px;
}
.prime {
  padding: 8px 16px;
  background: #4a3f9e;
  border: none;
  border-radius: 6px;
  color: #fff;
  font-size: 13px;
  cursor: pointer;
}
.top {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
}
.title-input {
  flex: 1;
  background: transparent;
  border: 1px solid #2a2a42;
  border-radius: 6px;
  color: #e8e3ff;
  font-size: 16px;
  padding: 7px 10px;
}
.saved {
  font-size: 11px;
  color: #7f789c;
  min-width: 48px;
}
.edit-body {
  display: grid;
  grid-template-columns: 190px 1fr;
  gap: 14px;
  min-height: 62vh;
}
.side,
.main {
  border: 1px solid #21213a;
  border-radius: 10px;
  background: #12121c;
}
.side {
  padding: 12px;
}
.side-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: #9a92c2;
  margin-bottom: 10px;
}
.chapters {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.chapters li {
  padding: 7px 8px;
  border-radius: 6px;
  font-size: 12px;
  color: #b7b1d4;
  cursor: pointer;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.chapters li.active {
  background: rgba(111, 95, 224, 0.2);
  color: #e3ddff;
}
.main {
  display: flex;
  flex-direction: column;
  padding: 12px;
}
.chapter-bar {
  display: flex;
  gap: 8px;
  margin-bottom: 10px;
}
.ch-title {
  flex: 1;
  background: #171724;
  border: 1px solid #2a2a42;
  border-radius: 6px;
  color: #ded8ff;
  padding: 7px 10px;
  font-size: 13px;
}
.text {
  flex: 1;
  min-height: 430px;
  resize: vertical;
  background: #0f0f19;
  border: 1px solid #2a2a42;
  border-radius: 8px;
  color: #e9e9f0;
  padding: 12px;
  line-height: 1.9;
  font-size: 15px;
  font-family: inherit;
  outline: none;
}
.count {
  margin-top: 8px;
  font-size: 11px;
  color: #66607e;
  text-align: right;
}
</style>