<template>
  <div class="plugins">
    <header class="head">
      <div>
        <h1>插件</h1>
        <p>插件注册中心 · 开关持久化在 localStorage</p>
      </div>
      <button class="ghost" @click="refresh">刷新列表</button>
    </header>

    <section class="block">
      <h2>插件列表 <em>{{ plugins.length }}</em></h2>
      <div v-if="plugins.length" class="list">
        <div v-for="p in plugins" :key="p.id" class="row">
          <div class="info">
            <div class="name">
              {{ p.name }}
              <span class="tag">{{ p.kind === 'builtin' ? '内置' : '自定义' }}</span>
            </div>
            <div class="desc">{{ p.desc || '无说明' }}</div>
            <div class="meta">id: {{ p.id }}</div>
          </div>
          <label class="switch">
            <input type="checkbox" :checked="p.enabled" @change="toggle(p, $event)" />
            <span>{{ p.enabled ? '已启用' : '已停用' }}</span>
          </label>
        </div>
      </div>
      <p v-else class="empty">还没有插件。</p>
    </section>

    <section class="block">
      <h2>导入本地插件脚本</h2>
      <textarea v-model="code" rows="12" spellcheck="false"></textarea>
      <div class="import-ops">
        <button class="primary" @click="load">导入并启用</button>
        <button class="ghost" @click="fillSample">填入示例</button>
        <span v-if="msg" class="msg">{{ msg }}</span>
      </div>
      <p class="tip">脚本顶层调用 StarSleep.register，使用 hooks 挂接需要的钩子；源码只存在本机 localStorage。</p>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { listPlugins, setEnabled, loadPluginSource } from '../plugin/pluginRegistry'

const plugins = ref([])
const code = ref('')
const msg = ref('')
let timer = null

function refresh() {
  plugins.value = listPlugins()
}

function toggle(p, e) {
  setEnabled(p.id, e.target.checked)
  refresh()
}

function load() {
  msg.value = ''
  if (!code.value.trim()) {
    msg.value = '先写点脚本内容'
    return
  }
  try {
    const item = loadPluginSource(code.value, '本地导入插件')
    msg.value = `已导入：${item.name}`
    code.value = ''
    refresh()
  } catch (e) {
    msg.value = '导入失败：' + (e?.message || e)
  }
}

function fillSample() {
  code.value = `StarSleep.register({
  id: 'custom-hello',
  name: '示例插件',
  desc: '在发送前给文本加上标记',
  hooks: {
    beforeSend(payload) {
      return { ...payload, text: (payload.text || '') + ' [已过示例插件]' }
    },
  },
})`
}

onMounted(() => {
  refresh()
  // 注册中心没有事件总线，开关后由本页刷新；这里只做低频兜底
  timer = setInterval(refresh, 1500)
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<style scoped>
.plugins {
  max-width: 920px;
  margin: 0 auto;
  padding: 32px 24px 80px;
}
.head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
}
h1 {
  font-size: 22px;
  font-weight: 500;
  letter-spacing: 4px;
  color: #e0daff;
}
.head p {
  margin-top: 8px;
  font-size: 12px;
  color: #7f789c;
}
.block {
  margin-top: 28px;
}
h2 {
  font-size: 12px;
  font-weight: 400;
  letter-spacing: 3px;
  color: #857ea8;
  margin-bottom: 12px;
}
h2 em {
  font-style: normal;
  color: #565173;
}
.list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.row {
  display: flex;
  justify-content: space-between;
  gap: 14px;
  padding: 14px 16px;
  border: 1px solid #21213a;
  border-radius: 10px;
  background: #12121c;
}
.name {
  font-size: 14px;
  color: #e8e3ff;
}
.tag {
  margin-left: 8px;
  padding: 2px 6px;
  border: 1px solid #35355a;
  border-radius: 4px;
  font-size: 10px;
  color: #9f97c4;
}
.desc {
  margin-top: 5px;
  font-size: 12px;
  color: #9a94b4;
}
.meta {
  margin-top: 6px;
  font-size: 10px;
  color: #625c82;
}
.ops {
  display: flex;
  align-items: center;
  gap: 10px;
}
.switch {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: #b7b1d4;
  cursor: pointer;
  flex: 0 0 auto;
}
textarea {
  width: 100%;
  padding: 10px;
  background: #16161f;
  color: #dcd6f5;
  border: 1px solid #2e2e42;
  border-radius: 8px;
  font-family: ui-monospace, Consolas, monospace;
  font-size: 12px;
  line-height: 1.6;
  outline: none;
}
.import-ops {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
}
.msg {
  font-size: 11px;
  color: #9d93e0;
}
.tip {
  margin-top: 8px;
  font-size: 11px;
  color: #66607e;
  line-height: 1.7;
}
.empty {
  font-size: 12px;
  color: #66607e;
}
.ghost,
.primary {
  padding: 7px 12px;
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
}
.ghost {
  background: transparent;
  border: 1px solid #2a2a42;
  color: #c9c3e8;
}
.primary {
  background: #4a3f9e;
  border: none;
  color: #fff;
}
</style>