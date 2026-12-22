<template>
  <div class="oc-create">
    <div class="panel">
      <div v-if="!oc" class="form-block">
        <h1>创建你的 OC</h1>
        <p class="hint">单角色本地 OC；删除后相同特征签名需间隔满 5 年才能重建。</p>

        <div class="form-item">
          <label>OC 名字</label>
          <input v-model="form.name" type="text" placeholder="角色名字" />
        </div>

        <div class="form-item">
          <label>特征签名 signature</label>
          <input v-model="form.signature" type="text" placeholder="用于冷却期校验，例：white-eye-star" />
        </div>

        <div class="form-item">
          <label>简介</label>
          <textarea v-model="form.desc" rows="4" placeholder="一句话设定"></textarea>
        </div>

        <button class="primary" :disabled="loading" @click="submit">
          {{ loading ? '创建中…' : '提交创建 OC' }}
        </button>
        <p v-if="errMsg" class="error">{{ errMsg }}</p>
      </div>

      <section v-else class="card">
        <header class="card-head">
          <div class="avatar">{{ (oc.name || '?').slice(0, 1) }}</div>
          <div class="who">
            <h1>{{ oc.name }}</h1>
            <p class="sig">signature · {{ oc.signature }}</p>
            <p class="desc">{{ oc.desc || '尚未写下设定。' }}</p>
          </div>
          <router-link :to="`/oc/${oc.id}`" class="more">进入 OC 档案 →</router-link>
        </header>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useOC } from '../stores/oc'
import { listOC, addMemory } from '../db'

const ocStore = useOC()
const loading = ref(false)
const errMsg = ref('')
const oc = ref(null)
const form = ref({ name: '', signature: '', desc: '' })

onMounted(async () => {
  const list = await listOC()
  if (list.length) oc.value = list[0]
})

async function submit() {
  errMsg.value = ''
  if (!form.value.name || !form.value.signature) {
    errMsg.value = '名字和特征签名必填'
    return
  }
  loading.value = true
  try {
    const next = {
      id: `oc_${Date.now().toString(36)}`,
      name: form.value.name.trim(),
      signature: form.value.signature.trim(),
      desc: form.value.desc.trim(),
      createdAt: Date.now(),
    }
    await ocStore.create(next)
    await addMemory({ ocId: next.id, title: '初见', content: `与 ${next.name} 的第一次相遇。`, createdAt: Date.now() })
    await addMemory({ ocId: next.id, title: '设定', content: next.desc || '尚未写下设定。', createdAt: Date.now() })
    await addMemory({ ocId: next.id, title: '签名', content: next.signature, createdAt: Date.now() })
    oc.value = next
  } catch (e) {
    errMsg.value = e.message
    if (/只能创建一个 OC/.test(e.message)) {
      const list = await listOC()
      if (list.length) oc.value = list[0]
    }
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.oc-create {
  padding: 40px 24px;
}
.panel {
  max-width: 820px;
  margin: 0 auto;
}
.form-block {
  max-width: 560px;
}
h1 {
  font-size: 20px;
  font-weight: 500;
  color: #ded8ff;
  margin-bottom: 8px;
}
.hint {
  font-size: 12px;
  color: #7c7695;
  line-height: 1.7;
  margin-bottom: 24px;
}
.form-item {
  margin: 14px 0;
}
label {
  display: block;
  margin-bottom: 6px;
  font-size: 13px;
  color: #a9a3c4;
}
input,
textarea {
  width: 100%;
  padding: 9px 10px;
  background: #16161f;
  color: #e9e9f0;
  border: 1px solid #2e2e42;
  border-radius: 6px;
  font-size: 14px;
  font-family: inherit;
  outline: none;
}
input:focus,
textarea:focus {
  border-color: #7b6fe0;
}
.primary {
  margin-top: 10px;
  padding: 10px 22px;
  background: #6f5fe0;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
}
.primary:disabled {
  opacity: 0.6;
}
.error {
  margin-top: 12px;
  color: #ff8080;
  font-size: 13px;
}
.card {
  width: 100%;
  border: 1px solid #22223a;
  border-radius: 12px;
  background: #12121c;
}
.card-head {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 18px 20px;
  background: linear-gradient(140deg, rgba(111, 95, 224, 0.09), #12121c 55%);
}
.avatar {
  flex: 0 0 auto;
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  font-size: 17px;
  color: #ded8ff;
  border: 1px solid #3a3260;
  border-radius: 50%;
  background: rgba(111, 95, 224, 0.14);
}
.who {
  flex: 1;
  min-width: 0;
}
.who h1 {
  margin-bottom: 0;
}
.sig {
  margin-top: 5px;
  font-size: 10px;
  letter-spacing: 1px;
  color: #625c82;
}
.desc {
  margin-top: 8px;
  font-size: 12.5px;
  line-height: 1.8;
  color: #b0aacb;
}
.more {
  flex: 0 0 auto;
  font-size: 11px;
  color: #9d93e0;
  border-bottom: 1px dashed #4b4374;
  padding-bottom: 2px;
}
</style>