<template>
  <canvas ref="canvas" width="400" height="400" class="star"></canvas>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'

const props = defineProps({
  memoryList: { type: Array, default: () => [] },
})

const canvas = ref(null)

// 记忆按环形均匀分布
function buildNodes(list) {
  const count = Math.max(list.length, 4)
  const cx = 200
  const cy = 200
  return Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 - Math.PI / 2
    const radius = 70 + (i % 3) * 45
    return {
      x: cx + Math.cos(angle) * radius,
      y: cy + Math.sin(angle) * radius,
      r: 3 + (i % 4),
      label: list[i]?.title || '',
    }
  })
}

function draw() {
  const el = canvas.value
  if (!el) return
  const ctx = el.getContext('2d')
  ctx.clearRect(0, 0, 400, 400)

  const nodes = buildNodes(props.memoryList)

  // 连线
  ctx.strokeStyle = 'rgba(167,139,250,0.28)'
  ctx.lineWidth = 1
  for (let i = 0; i < nodes.length; i++) {
    const a = nodes[i]
    const b = nodes[(i + 1) % nodes.length]
    ctx.beginPath()
    ctx.moveTo(a.x, a.y)
    ctx.lineTo(b.x, b.y)
    ctx.stroke()
  }

  // 星点
  nodes.forEach((n) => {
    const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r * 4)
    g.addColorStop(0, 'rgba(200,190,255,0.95)')
    g.addColorStop(1, 'rgba(167,139,250,0)')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(n.x, n.y, n.r * 4, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#cfc7ff'
    ctx.beginPath()
    ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2)
    ctx.fill()
  })
}

onMounted(draw)
watch(() => props.memoryList, draw, { deep: true })
</script>

<style scoped>
.star {
  width: 100%;
  max-width: 400px;
  aspect-ratio: 1 / 1;
  background: radial-gradient(circle at center, #14142a 0%, #0b0b14 70%);
  border-radius: 50%;
  border: 1px solid rgba(167, 139, 250, 0.18);
}
</style>