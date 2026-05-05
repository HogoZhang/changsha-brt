<template>
  <header class="top-header">
    <div class="header-left">
      <div class="logo-icon">
        <Monitor class="logo-icon-svg" />
      </div>
      <h1 class="title">长沙市BRT监控平台</h1>
    </div>
    
    <div class="header-center">
      <div class="system-status">
        <span class="status-dot animate-pulse-glow"></span>
        <span class="status-text">系统运行正常</span>
      </div>
    </div>
    
    <div class="header-right">
      <div class="weather-info">
        <Sunny class="weather-icon" />
        <span class="weather-text">17℃ 晴</span>
      </div>
      <div class="time-info">
        <span class="time-text">{{ formattedTime }}</span>
        <span class="date-text">{{ formattedDate }}</span>
      </div>
    </div>
    
    <div class="decorative-line top-line"></div>
  </header>
</template>

<script setup>
import { computed, onMounted, onUnmounted } from 'vue'
import { useAppStore } from '@/stores/appStore'
import { Monitor, Sunny } from '@element-plus/icons-vue'

const store = useAppStore()
let timeInterval = null

const formattedTime = computed(() => {
  return store.currentTime.toLocaleTimeString('zh-CN', { 
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
})

const formattedDate = computed(() => {
  return store.currentTime.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).replace(/\//g, '-')
})

onMounted(() => {
  timeInterval = setInterval(() => {
    store.updateTime()
  }, 1000)
})

onUnmounted(() => {
  if (timeInterval) {
    clearInterval(timeInterval)
  }
})
</script>

<style scoped>
.top-header {
  position: relative;
  height: 70px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 30px;
  background: linear-gradient(180deg, rgba(10, 25, 47, 0.95) 0%, rgba(26, 58, 92, 0.9) 100%);
  border-bottom: 1px solid rgba(0, 255, 255, 0.4);
  box-shadow: 0 2px 20px rgba(0, 255, 255, 0.1);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo-icon {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, rgba(0, 255, 255, 0.2), rgba(0, 136, 255, 0.2));
  border: 1px solid rgba(0, 255, 255, 0.5);
  border-radius: 8px;
  box-shadow: 0 0 15px rgba(0, 255, 255, 0.2);
}

.logo-icon-svg {
  width: 24px;
  height: 24px;
  color: #00ffff;
}

.title {
  font-size: 22px;
  font-weight: 600;
  color: #00ffff;
  letter-spacing: 4px;
  text-shadow: 0 0 15px rgba(0, 255, 255, 0.5);
  background: linear-gradient(90deg, #00ffff, #00ccff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.header-center {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
}

.system-status {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 16px;
  background: rgba(0, 255, 0, 0.1);
  border: 1px solid rgba(0, 255, 0, 0.3);
  border-radius: 20px;
}

.status-dot {
  width: 8px;
  height: 8px;
  background: #00ff00;
  border-radius: 50%;
  box-shadow: 0 0 10px #00ff00;
}

.status-text {
  font-size: 13px;
  color: #00ff00;
  letter-spacing: 1px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 30px;
}

.weather-info {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: rgba(0, 255, 255, 0.05);
  border: 1px solid rgba(0, 255, 255, 0.2);
  border-radius: 8px;
}

.weather-icon {
  width: 20px;
  height: 20px;
  color: #ffcc00;
}

.weather-text {
  font-size: 14px;
  color: #fff;
  letter-spacing: 1px;
}

.time-info {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
}

.time-text {
  font-size: 24px;
  font-weight: 700;
  color: #00ffff;
  letter-spacing: 2px;
  font-family: 'Courier New', monospace;
  text-shadow: 0 0 15px rgba(0, 255, 255, 0.5);
}

.date-text {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
  letter-spacing: 1px;
}

.decorative-line {
  position: absolute;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, #00ffff, #00ccff, #00ffff, transparent);
}

.top-line {
  bottom: 0;
}

@media (max-width: 1400px) {
  .title {
    font-size: 18px;
    letter-spacing: 2px;
  }
  
  .header-center {
    display: none;
  }
}
</style>
