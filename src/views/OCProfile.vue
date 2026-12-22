<template>
  <div class="oc-profile">
    <div v-if="ocInfo" class="wrap">
      <section class="card head">
        <div class="avatar">{{ (ocInfo.name || '?').slice(0, 1) }}</div>
        <div class="id">
          <h1>{{ ocInfo.name }}</h1>
          <p class="sig">signature · {{ ocInfo.signature }}</p>
          <p class="desc">{{ ocInfo.desc || '尚未写下设定。' }}</p>
        </div>
      </section>

      <section class="card block">
        <header class="block-head">
          <h2>本地记忆 · 星云</h2>
          <span>{{ memories.length }} 条</span>
        </header>
        <div class="star">
          <OCStar :memory-list="memories" />
        </div>

        <form class="add-form" @submit.prevent="add">
          <input v-model="form.title" placeholder="记忆标题" />
          <input v-model="form.content" placeholder="记忆内容" />
          <button class="primary" type="submit">添加记忆</button>
        </form>

        <ul class="mem-list">
          <li v-for="m in memories" :key="m.id">
            <span class="dot"></span>
            <b>{{ m.title }}</b>
            <span class="mem-body">{{ m.content }}</span>
            <button class="del-mini" @click="remove(m.id)">删除</button>
          </li>
        </ul>
      </section>

      <button class="del-btn" @click="handleDelete">删除这个 OC（触发 5 年冷却）</button>
    </div>
    <div v-else class="loading">加载 OC…</div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getOC, getMemories, addMemory, deleteMemory } from '../db'
import { useOC } from '../stores/oc'
import OCStar from '../components/OCStar.vue'

const route = useRoute()
const router = useRouter()
const ocStore = useOC()
const ocInfo = ref(null)
const memories = ref([])
const form = reactive({ title: '', content: '' })

async function reload() {
  if (!ocInfo.value) return
  memories.value = await getMemories(ocInfo.value.id)
}

onMounted(async () => {
  ocInfo.value = (await getOC(route.params.id)) || null
  await reload()
})

async function add() {
  if (!form.title.trim() || !form.content.trim()) return
  await addMemory({
    ocId: ocInfo.value.id,
    title: form.title.trim(),
    content: form.content.trim(),
    createdAt: Date.now(),
  })
  form.title = ''
  form.content = ''
  await reload()
}

async function remove(id) {
  await deleteMemory(id)
  await reload()
}

async function handleDelete() {
  if (!confirm('确认删除 OC？删除后该 signature 进入 5 年冷却期！')) return
  await ocStore.remove(ocInfo.value.id)
  router.push('/oc/create')
}
</script>

<style scoped>
.oc-profile {
  padding: 34px 20px 70px;
}
.wrap {
  max-width: 760px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.card {
  padding: 18px 20px;
  border: 1px solid #22223a;
  border-radius: 12px;
  background: #12121c;
}
.head {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  background: linear-gradient(140deg, rgba(111, 95, 224, 0.09), #12121c 55%);
}
.avatar {
  flex: 0 0 auto;
  width: 46px;
  height: 46px;
  display: grid;
  place-items: center;
  font-size: 18px;
  color: #ded8ff;
  border: 1px solid #3a3260;
  border-radius: 50%;
  background: rgba(111, 95, 224, 0.14);
}
.id {
  min-width: 0;
}
h1 {
  font-size: 20px;
  font-weight: 500;
  color: #ded8ff;
  letter-spacing: 1px;
}
.sig {
  margin-top: 5px;
  font-size: 10px;
  letter-spacing: 1px;
  color: #625c82;
}
.desc {
  margin-top: 9px;
  font-size: 13px;
  line-height: 1.85;
  color: #b0aacb;
}
.block-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 10px;
}
.block-head h2 {
  font-size: 11px;
  font-weight: 400;
  letter-spacing: 3px;
  color: #9a92c2;
}
.block-head span {
  font-size: 10px;
  color: #625c82;
}
.star {
  display: flex;
  justify-content: center;
  padding: 4px 0 14px;
}
.star :deep(.star) {
  width: 280px;
  height: 280px;
  max-width: 100%;
}
.add-form {
  display: flex;
  gap: 8px;
  margin-bottom: 14px;
}
.add-form input {
  flex: 1;
  padding: 7px 9px;
  background: #16161f;
  color: #e9e9f0;
  border: 1px solid #2e2e42;
  border-radius: 6px;
  font-size: 12px;
  font-family: inherit;
  outline: none;
}
.primary {
  padding: 7px 12px;
  background: #5c4fc0;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
}
.mem-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 7px;
  font-size: 11.5px;
  color: #8e88a8;
  line-height: 1.75;
}
.mem-list li {
  display: flex;
  align-items: baseline;
  gap: 8px;
}
.mem-list b {
  flex: 0 0 auto;
  font-weight: 400;
  color: #a9a3c4;
}
.mem-body {
  min-width: 0;
  flex: 1;
}
.dot {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: #8b7bff;
  flex: 0 0 auto;
}
.del-mini {
  background: transparent;
  border: none;
  color: #7a5a66;
  font-size: 10px;
  cursor: pointer;
}
.del-btn {
  align-self: flex-start;
  padding: 7px 14px;
  font-size: 11px;
  color: #c97d8a;
  border: 1px solid #3c2a32;
  border-radius: 7px;
  background: transparent;
  cursor: pointer;
}
.loading {
  text-align: center;
  color: #6f6987;
  font-size: 13px;
  padding: 40px;
}
</style>