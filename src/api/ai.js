/* OpenAI 兼容请求封装。 */

export async function askAI(prompt, apiKey, baseURL) {
  if (!apiKey || !baseURL) throw new Error('未配置 API Key 或 BaseURL')
  const res = await fetch(`${baseURL.replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
    }),
  })
  if (!res.ok) throw new Error(`AI 请求失败：${res.status}`)
  const data = await res.json()
  return data.choices?.[0]?.message?.content || ''
}