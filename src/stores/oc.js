import { defineStore } from 'pinia'
import { db, saveOC, getOC } from '../db'

const COOLDOWN_YEARS = 5

export const useOC = defineStore('oc', {
  state: () => ({ current: null }),
  actions: {
    async create(oc) {
      // 一个账号只能有一个 OC
      const existing = await (await db).getAll('oc')
      if (existing.length > 0) throw new Error('每个账号只能创建一个 OC')

      // 相同特征签名需间隔满 5 年
      const deleted = await (await db).getAll('deletedOC')
      const now = Date.now()
      for (const d of deleted) {
        const years = (now - d.deletedAt) / (1000 * 60 * 60 * 24 * 365)
        if (years < COOLDOWN_YEARS && d.signature === oc.signature) {
          throw new Error(
            `该 OC 特征冷却中，还需等待 ${(COOLDOWN_YEARS - years).toFixed(1)} 年`
          )
        }
      }

      await saveOC(oc)
      this.current = oc
      return oc
    },
    async remove(id) {
      const oc = await getOC(id)
      if (!oc) throw new Error('OC 不存在')
      await (await db).put('deletedOC', {
        id,
        signature: oc.signature,
        deletedAt: Date.now(),
      })
      await (await db).delete('oc', id)
      this.current = null
    },
  },
})