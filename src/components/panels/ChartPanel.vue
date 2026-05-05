<template>
  <div class="chart-panel tech-panel">
    <div class="corner-decoration corner-tl"></div>
    <div class="corner-decoration corner-tr"></div>
    <div class="corner-decoration corner-bl"></div>
    <div class="corner-decoration corner-br"></div>
    
    <div class="panel-header">
      <span class="header-icon">
        <DataLine />
      </span>
      <h3 class="panel-title">客流量趋势</h3>
    </div>
    
    <div class="chart-section">
      <div class="chart-label">
        <span class="label-dot"></span>
        <span class="label-text">高峰时段分布</span>
      </div>
      <div ref="ringChartRef" class="chart-container ring-chart"></div>
    </div>
    
    <div class="chart-section">
      <div class="chart-label">
        <span class="label-dot second"></span>
        <span class="label-text">流量趋势</span>
      </div>
      <div ref="lineChartRef" class="chart-container line-chart"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import { useAppStore } from '@/stores/appStore'
import { DataLine } from '@element-plus/icons-vue'

const store = useAppStore()

const ringChartRef = ref(null)
const lineChartRef = ref(null)

let ringChartInstance = null
let lineChartInstance = null

const createRingChart = () => {
  if (!ringChartRef.value) return
  
  ringChartInstance = echarts.init(ringChartRef.value)
  
  const option = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(10, 25, 47, 0.9)',
      borderColor: '#00ffff',
      borderWidth: 1,
      textStyle: {
        color: '#fff'
      },
      formatter: '{b}: {c}%'
    },
    series: [{
      type: 'pie',
      radius: ['45%', '75%'],
      center: ['50%', '50%'],
      avoidLabelOverlap: false,
      itemStyle: {
        borderRadius: 4,
        borderColor: '#0a192f',
        borderWidth: 2
      },
      label: {
        show: true,
        position: 'outside',
        color: '#00ffff',
        fontSize: 11,
        formatter: '{b}\n{c}%'
      },
      labelLine: {
        show: true,
        lineStyle: {
          color: '#00ffff',
          width: 1
        }
      },
      data: [
        { value: 30, name: '06:00', itemStyle: { color: '#00ffff' } },
        { value: 50, name: '12:00', itemStyle: { color: '#00ccff' } },
        { value: 40, name: '18:00', itemStyle: { color: '#0088ff' } },
        { value: 20, name: '其他', itemStyle: { color: '#1a3a5c' } }
      ],
      emphasis: {
        scale: true,
        scaleSize: 5,
        itemStyle: {
          shadowBlur: 15,
          shadowColor: 'rgba(0, 255, 255, 0.5)'
        }
      }
    }]
  }
  
  ringChartInstance.setOption(option)
}

const createLineChart = () => {
  if (!lineChartRef.value) return
  
  lineChartInstance = echarts.init(lineChartRef.value)
  
  const option = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(10, 25, 47, 0.9)',
      borderColor: '#00ffff',
      borderWidth: 1,
      textStyle: {
        color: '#fff'
      },
      axisPointer: {
        type: 'line',
        lineStyle: {
          color: '#00ffff',
          type: 'dashed'
        }
      }
    },
    grid: {
      left: '8%',
      right: '8%',
      top: '15%',
      bottom: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['00:00', '02:00', '04:00', '06:00', '08:00', '10:00', '12:00', '14:00'],
      axisLine: {
        lineStyle: {
          color: 'rgba(0, 255, 255, 0.3)'
        }
      },
      axisTick: {
        show: false
      },
      axisLabel: {
        color: '#aaccff',
        fontSize: 10,
        interval: 1
      },
      splitLine: {
        show: false
      }
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: 80,
      axisLine: {
        show: false
      },
      axisTick: {
        show: false
      },
      axisLabel: {
        color: '#aaccff',
        fontSize: 10
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: 'rgba(0, 255, 255, 0.1)',
          type: 'dashed'
        }
      }
    },
    series: [{
      name: '人流量',
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 6,
      lineStyle: {
        color: '#00ffff',
        width: 2,
        shadowColor: 'rgba(0, 255, 255, 0.5)',
        shadowBlur: 10
      },
      itemStyle: {
        color: '#00ffff',
        borderColor: '#0a192f',
        borderWidth: 2
      },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(0, 255, 255, 0.3)' },
          { offset: 0.5, color: 'rgba(0, 255, 255, 0.15)' },
          { offset: 1, color: 'rgba(0, 255, 255, 0.05)' }
        ])
      },
      data: [20, 30, 25, 50, 40, 35, 60, 45],
      emphasis: {
        itemStyle: {
          shadowBlur: 15,
          shadowColor: 'rgba(0, 255, 255, 0.8)'
        }
      }
    }]
  }
  
  lineChartInstance.setOption(option)
}

const handleResize = () => {
  ringChartInstance?.resize()
  lineChartInstance?.resize()
}

onMounted(() => {
  createRingChart()
  createLineChart()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  ringChartInstance?.dispose()
  lineChartInstance?.dispose()
})
</script>

<style scoped>
.chart-panel {
  position: relative;
  padding: 16px;
  border-radius: 4px;
  margin-top: 16px;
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

.chart-section {
  margin-bottom: 20px;
}

.chart-section:last-child {
  margin-bottom: 0;
}

.chart-label {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.label-dot {
  width: 8px;
  height: 8px;
  background: linear-gradient(135deg, #00ffff, #0088ff);
  border-radius: 50%;
  box-shadow: 0 0 8px rgba(0, 255, 255, 0.5);
}

.label-dot.second {
  background: linear-gradient(135deg, #00ccff, #0088cc);
}

.label-text {
  font-size: 12px;
  color: #aaccff;
  font-weight: 500;
}

.chart-container {
  width: 100%;
}

.ring-chart {
  height: 180px;
}

.line-chart {
  height: 160px;
}
</style>
