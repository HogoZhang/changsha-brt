<template>
  <div class="app-container">
    <TopHeader />
    
    <main class="main-content">
      <div class="scene-wrapper">
        <DecorLines :show-scan-line="true" />
        <ThreeScene />
      </div>
      
      <aside class="panel-wrapper">
        <ControlPanel />
        <ChartPanel />
        <SchedulePanel />
      </aside>
    </main>
    
    <div class="bottom-decoration">
      <div class="decorative-line bottom-line"></div>
      <div class="corner-decoration bottom-left"></div>
      <div class="corner-decoration bottom-right"></div>
    </div>
  </div>
</template>

<script setup>
import TopHeader from '@/components/layout/TopHeader.vue'
import DecorLines from '@/components/layout/DecorLines.vue'
import ThreeScene from '@/components/3d/ThreeScene.vue'
import ControlPanel from '@/components/panels/ControlPanel.vue'
import ChartPanel from '@/components/panels/ChartPanel.vue'
import SchedulePanel from '@/components/panels/SchedulePanel.vue'
</script>

<style scoped>
.app-container {
  width: 100vw;
  height: 100vh;
  background: linear-gradient(180deg, #050d1a 0%, #0a192f 50%, #1a3a5c 100%);
  overflow: hidden;
  position: relative;
  display: flex;
  flex-direction: column;
}

.main-content {
  flex: 1;
  display: flex;
  overflow: hidden;
  position: relative;
}

.scene-wrapper {
  flex: 1;
  position: relative;
  overflow: hidden;
}

.panel-wrapper {
  width: 340px;
  min-width: 340px;
  padding: 16px;
  overflow-y: auto;
  background: linear-gradient(180deg, rgba(10, 25, 47, 0.8) 0%, rgba(5, 13, 26, 0.9) 100%);
  border-left: 1px solid rgba(0, 255, 255, 0.15);
  box-shadow: inset 5px 0 20px rgba(0, 0, 0, 0.3);
}

.panel-wrapper::-webkit-scrollbar {
  width: 4px;
}

.panel-wrapper::-webkit-scrollbar-track {
  background: rgba(10, 25, 47, 0.5);
}

.panel-wrapper::-webkit-scrollbar-thumb {
  background: rgba(0, 255, 255, 0.2);
  border-radius: 2px;
}

.panel-wrapper::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 255, 255, 0.4);
}

.bottom-decoration {
  position: relative;
  height: 4px;
  background: linear-gradient(180deg, transparent, rgba(0, 255, 255, 0.1));
}

.decorative-line {
  position: absolute;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, #00ffff, #00ccff, #00ffff, transparent);
}

.bottom-line {
  bottom: 0;
  height: 1px;
}

.corner-decoration {
  position: absolute;
  border-color: rgba(0, 255, 255, 0.4);
  width: 30px;
  height: 30px;
}

.bottom-left {
  bottom: 0;
  left: 0;
  border-bottom: 2px solid;
  border-left: 2px solid;
}

.bottom-right {
  bottom: 0;
  right: 0;
  border-bottom: 2px solid;
  border-right: 2px solid;
}

@media (max-width: 1400px) {
  .panel-wrapper {
    width: 300px;
    min-width: 300px;
  }
}

@media (max-width: 1200px) {
  .panel-wrapper {
    width: 280px;
    min-width: 280px;
    padding: 12px;
  }
}
</style>
