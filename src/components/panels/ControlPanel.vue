<template>
  <div class="control-panel tech-panel">
    <div class="corner-decoration corner-tl"></div>
    <div class="corner-decoration corner-tr"></div>
    <div class="corner-decoration corner-bl"></div>
    <div class="corner-decoration corner-br"></div>
    
    <div class="panel-header">
      <span class="header-icon">
        <SwitchButton />
      </span>
      <h3 class="panel-title">转换切换</h3>
    </div>
    
    <div class="button-grid">
      <el-button
        v-for="device in deviceList"
        :key="device"
        :class="['device-btn', { active: isActive(device) }]"
        @click="selectDevice(device)"
      >
        <span class="btn-text">{{ device }}</span>
        <span v-if="isActive(device)" class="active-indicator"></span>
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAppStore } from '@/stores/appStore'
import { SwitchButton } from '@element-plus/icons-vue'

const store = useAppStore()

const deviceList = computed(() => store.deviceList)

const isActive = (device) => {
  return store.currentDevice === device
}

const selectDevice = (device) => {
  store.setCurrentDevice(device)
}
</script>

<style scoped>
.control-panel {
  position: relative;
  padding: 16px;
  border-radius: 4px;
}

.panel-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(0, 255, 255, 0.2);
}

.header-icon {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, rgba(0, 255, 255, 0.2), rgba(0, 136, 255, 0.1));
  border-radius: 6px;
  color: #00ffff;
}

.panel-title {
  font-size: 15px;
  font-weight: 600;
  color: #00ffff;
  letter-spacing: 1px;
  margin: 0;
}

.button-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.device-btn {
  position: relative;
  height: 42px;
  font-size: 13px;
  font-weight: 500;
  background: linear-gradient(135deg, rgba(10, 25, 47, 0.9), rgba(26, 58, 92, 0.9));
  border: 1px solid rgba(0, 255, 255, 0.3);
  color: #aaccff;
  border-radius: 6px;
  transition: all 0.3s ease;
  box-shadow: 0 0 5px rgba(0, 255, 255, 0.1);
  overflow: hidden;
}

.device-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(0, 255, 255, 0.1), transparent);
  transition: left 0.5s ease;
}

.device-btn:hover {
  background: linear-gradient(135deg, rgba(26, 58, 92, 0.9), rgba(42, 90, 140, 0.9));
  border-color: rgba(0, 255, 255, 0.6);
  color: #00ffff;
  box-shadow: 0 0 15px rgba(0, 255, 255, 0.3);
  transform: translateY(-1px);
}

.device-btn:hover::before {
  left: 100%;
}

.device-btn.active {
  background: linear-gradient(135deg, rgba(0, 255, 255, 0.2), rgba(0, 136, 255, 0.2));
  border-color: #00ffff;
  color: #00ffff;
  box-shadow: 
    0 0 20px rgba(0, 255, 255, 0.4),
    inset 0 0 20px rgba(0, 255, 255, 0.05);
}

.btn-text {
  position: relative;
  z-index: 1;
}

.active-indicator {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 6px;
  height: 6px;
  background: #00ff00;
  border-radius: 50%;
  box-shadow: 0 0 8px #00ff00;
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.6;
    transform: scale(1.2);
  }
}
</style>
