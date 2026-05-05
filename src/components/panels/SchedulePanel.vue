<template>
  <div class="schedule-panel tech-panel">
    <div class="corner-decoration corner-tl"></div>
    <div class="corner-decoration corner-tr"></div>
    <div class="corner-decoration corner-bl"></div>
    <div class="corner-decoration corner-br"></div>
    
    <div class="panel-header">
      <span class="header-icon">
        <List />
      </span>
      <h3 class="panel-title">班次列表</h3>
    </div>
    
    <div class="table-container">
      <el-table
        :data="scheduleData"
        :row-class-name="tableRowClassName"
        :header-cell-style="headerCellStyle"
        :cell-style="cellStyle"
        :highlight-current-row="true"
        @current-change="handleRowChange"
        style="width: 100%"
        stripe
      >
        <el-table-column prop="route" label="公交班次" width="100">
          <template #default="{ row }">
            <div class="route-cell">
              <span class="route-badge">{{ row.route }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="mileage" label="行驶里程" width="90">
          <template #default="{ row }">
            <div class="mileage-cell">
              <span class="mileage-value">{{ row.mileage }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="arriveTime" label="到站时间">
          <template #default="{ row }">
            <div class="time-cell">
              <span class="time-value">{{ row.arriveTime }}</span>
              <span class="status-indicator" :class="row.status">
                {{ getStatusText(row.status) }}
              </span>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
    
    <div class="table-footer">
      <div class="status-legend">
        <div class="legend-item">
          <span class="legend-dot running"></span>
          <span class="legend-text">运行中</span>
        </div>
        <div class="legend-item">
          <span class="legend-dot arriving"></span>
          <span class="legend-text">到站中</span>
        </div>
        <div class="legend-item">
          <span class="legend-dot waiting"></span>
          <span class="legend-text">待发</span>
        </div>
        <div class="legend-item">
          <span class="legend-dot delayed"></span>
          <span class="legend-text">延误</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAppStore } from '@/stores/appStore'
import { List } from '@element-plus/icons-vue'

const store = useAppStore()

const scheduleData = computed(() => store.scheduleData.value)

const tableRowClassName = ({ rowIndex }) => {
  return rowIndex % 2 === 0 ? 'even-row' : 'odd-row'
}

const headerCellStyle = () => {
  return {
    backgroundColor: 'rgba(0, 255, 255, 0.08)',
    color: '#00ffff',
    fontWeight: '600',
    fontSize: '12px',
    borderBottom: '1px solid rgba(0, 255, 255, 0.2)',
    padding: '10px 8px'
  }
}

const cellStyle = () => {
  return {
    color: '#aaccff',
    fontSize: '12px',
    padding: '12px 8px',
    borderBottom: '1px solid rgba(0, 255, 255, 0.1)'
  }
}

const handleRowChange = (currentRow) => {
  store.setSelectedSchedule(currentRow)
}

const getStatusText = (status) => {
  const statusMap = {
    running: '运行',
    arriving: '到站',
    waiting: '待发',
    delayed: '延误'
  }
  return statusMap[status] || '未知'
}
</script>

<style scoped>
.schedule-panel {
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

.table-container {
  margin-bottom: 12px;
}

:deep(.el-table) {
  background-color: transparent;
}

:deep(.el-table::before) {
  display: none;
}

:deep(.el-table th.el-table__cell) {
  background-color: rgba(0, 255, 255, 0.05) !important;
}

:deep(.el-table .el-table__row:hover > td) {
  background-color: rgba(0, 255, 255, 0.08) !important;
}

:deep(.el-table .el-table__row--striped td.el-table__cell) {
  background-color: rgba(0, 255, 255, 0.03);
}

:deep(.el-table__row.current-row > td.el-table__cell) {
  background-color: rgba(0, 255, 255, 0.15) !important;
}

.route-cell {
  display: flex;
  align-items: center;
}

.route-badge {
  display: inline-block;
  padding: 4px 10px;
  background: linear-gradient(135deg, rgba(0, 255, 255, 0.15), rgba(0, 136, 255, 0.1));
  border: 1px solid rgba(0, 255, 255, 0.3);
  border-radius: 4px;
  color: #00ffff;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.5px;
}

.mileage-cell {
  display: flex;
  align-items: center;
}

.mileage-value {
  color: #aaccff;
  font-size: 12px;
}

.time-cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.time-value {
  color: #00ffff;
  font-family: 'Courier New', monospace;
  font-size: 13px;
  font-weight: 500;
}

.status-indicator {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 10px;
  font-weight: 500;
  width: fit-content;
}

.status-indicator.running {
  background: rgba(0, 255, 0, 0.15);
  color: #00ff00;
  border: 1px solid rgba(0, 255, 0, 0.3);
}

.status-indicator.arriving {
  background: rgba(0, 255, 255, 0.15);
  color: #00ffff;
  border: 1px solid rgba(0, 255, 255, 0.3);
}

.status-indicator.waiting {
  background: rgba(255, 255, 0, 0.15);
  color: #ffff00;
  border: 1px solid rgba(255, 255, 0, 0.3);
}

.status-indicator.delayed {
  background: rgba(255, 0, 0, 0.15);
  color: #ff6666;
  border: 1px solid rgba(255, 0, 0, 0.3);
}

.table-footer {
  padding-top: 12px;
  border-top: 1px solid rgba(0, 255, 255, 0.1);
}

.status-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.legend-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}

.legend-dot.running {
  background: #00ff00;
  box-shadow: 0 0 6px #00ff00;
}

.legend-dot.arriving {
  background: #00ffff;
  box-shadow: 0 0 6px #00ffff;
}

.legend-dot.waiting {
  background: #ffff00;
  box-shadow: 0 0 6px #ffff00;
}

.legend-dot.delayed {
  background: #ff6666;
  box-shadow: 0 0 6px #ff6666;
}

.legend-text {
  font-size: 10px;
  color: rgba(170, 204, 255, 0.7);
}
</style>
