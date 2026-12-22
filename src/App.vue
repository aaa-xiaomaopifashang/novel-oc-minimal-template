<template>
  <div class="app">
    <nav class="nav">
      <div class="brand">星眠 · 最小模板</div>
      <div class="links">
        <router-link to="/writer">写作</router-link>
        <router-link to="/oc/create">OC</router-link>
        <router-link to="/plugins">插件</router-link>
      </div>
    </nav>
    <router-view />
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
body {
  background-color: #0b0b14;
  color: #e9e9f0;
  font-family: -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif;
}
a {
  color: inherit;
  text-decoration: none;
}
.app {
  min-height: 100vh;
}
.nav {
  display: flex;
  align-items: center;
  height: 53px;
  gap: 24px;
  padding: 0 24px;
  border-bottom: 1px solid rgba(160, 150, 220, 0.15);
  backdrop-filter: blur(6px);
}
.brand {
  font-size: 15px;
  letter-spacing: 2px;
  color: #b9b2ff;
}
.links {
  display: flex;
  gap: 18px;
  font-size: 14px;
  opacity: 0.8;
}
.links a:hover {
  opacity: 1;
  color: #b9b2ff;
}
</style>