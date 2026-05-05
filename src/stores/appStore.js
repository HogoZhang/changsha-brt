import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAppStore = defineStore('app', () => {
  const currentDevice = ref('总览')
  const selectedSchedule = ref(null)
  const highlightDevice = ref(null)
  const currentTime = ref(new Date())
  const heatmapIntensity = ref(0.5)

  const deviceList = computed(() => [
    '总览', '闸机', '安全门1', '安全门2', 
    '安全门3', '安全门4', '安全门5', '安全门6'
  ])

  const scheduleData = ref([
    { id: 1, route: 'K106路', mileage: '336km', arriveTime: '16:02:03', status: 'running' },
    { id: 2, route: 'K106路', mileage: '320km', arriveTime: '16:18:16', status: 'arriving' },
    { id: 3, route: 'K209路', mileage: '352km', arriveTime: '16:18:05', status: 'waiting' },
    { id: 4, route: 'E25路', mileage: '397km', arriveTime: '16:18:05', status: 'delayed' }
  ])

  const passengerData = ref({
    peakHours: [
      { value: 30, name: '06:00' },
      { value: 50, name: '12:00' },
      { value: 40, name: '18:00' },
      { value: 20, name: '其他' }
    ],
    trendData: {
      times: ['00:00', '02:00', '04:00', '06:00', '08:00', '10:00', '12:00', '14:00'],
      counts: [20, 30, 25, 50, 40, 35, 60, 45]
    }
  })

  function setCurrentDevice(device) {
    currentDevice.value = device
    highlightDevice.value = device === '总览' ? null : device
  }

  function setSelectedSchedule(schedule) {
    selectedSchedule.value = schedule
  }

  function updateTime() {
    currentTime.value = new Date()
  }

  function updateHeatmapIntensity() {
    heatmapIntensity.value = 0.3 + Math.random() * 0.5
  }

  return {
    currentDevice,
    selectedSchedule,
    highlightDevice,
    currentTime,
    heatmapIntensity,
    deviceList,
    scheduleData,
    passengerData,
    setCurrentDevice,
    setSelectedSchedule,
    updateTime,
    updateHeatmapIntensity
  }
})
