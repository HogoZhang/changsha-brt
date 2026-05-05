<template>
  <div class="decor-lines">
    <div class="corner-decoration corner-tl"></div>
    <div class="corner-decoration corner-tr"></div>
    <div class="corner-decoration corner-bl"></div>
    <div class="corner-decoration corner-br"></div>
    
    <div class="border-line top-border"></div>
    <div class="border-line bottom-border"></div>
    <div class="border-line left-border"></div>
    <div class="border-line right-border"></div>
    
    <div class="scan-line" v-if="showScanLine"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  position: {
    type: String,
    default: 'absolute'
  },
  showScanLine: {
    type: Boolean,
    default: false
  },
  borderWidth: {
    type: String,
    default: '1px'
  },
  cornerSize: {
    type: String,
    default: '15px'
  }
})

const scanLineStyle = ref({
  top: '0px'
})

let scanInterval = null

onMounted(() => {
  if (props.showScanLine) {
    scanInterval = setInterval(() => {
      const currentTop = parseInt(scanLineStyle.value.top)
      scanLineStyle.value.top = currentTop >= 100 ? '0px' : `${currentTop + 0.5}%`
    }, 50)
  }
})

onUnmounted(() => {
  if (scanInterval) {
    clearInterval(scanInterval)
  }
})
</script>

<style scoped>
.decor-lines {
  position: v-bind(position);
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  z-index: 1;
}

.corner-decoration {
  position: absolute;
  border-color: rgba(0, 255, 255, 0.6);
}

.corner-tl {
  top: 0;
  left: 0;
  width: v-bind(cornerSize);
  height: v-bind(cornerSize);
  border-top: 2px solid;
  border-left: 2px solid;
}

.corner-tr {
  top: 0;
  right: 0;
  width: v-bind(cornerSize);
  height: v-bind(cornerSize);
  border-top: 2px solid;
  border-right: 2px solid;
}

.corner-bl {
  bottom: 0;
  left: 0;
  width: v-bind(cornerSize);
  height: v-bind(cornerSize);
  border-bottom: 2px solid;
  border-left: 2px solid;
}

.corner-br {
  bottom: 0;
  right: 0;
  width: v-bind(cornerSize);
  height: v-bind(cornerSize);
  border-bottom: 2px solid;
  border-right: 2px solid;
}

.border-line {
  position: absolute;
  background: linear-gradient(90deg, transparent, rgba(0, 255, 255, 0.3), transparent);
}

.top-border {
  top: 0;
  left: 20%;
  right: 20%;
  height: v-bind(borderWidth);
}

.bottom-border {
  bottom: 0;
  left: 20%;
  right: 20%;
  height: v-bind(borderWidth);
}

.left-border {
  left: 0;
  top: 20%;
  bottom: 20%;
  width: v-bind(borderWidth);
  background: linear-gradient(180deg, transparent, rgba(0, 255, 255, 0.3), transparent);
}

.right-border {
  right: 0;
  top: 20%;
  bottom: 20%;
  width: v-bind(borderWidth);
  background: linear-gradient(180deg, transparent, rgba(0, 255, 255, 0.3), transparent);
}

.scan-line {
  position: absolute;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, rgba(0, 255, 255, 0.8), transparent);
  box-shadow: 0 0 10px rgba(0, 255, 255, 0.5);
  animation: scan-move 3s linear infinite;
}

@keyframes scan-move {
  0% {
    top: 0;
    opacity: 0;
  }
  10% {
    opacity: 1;
  }
  90% {
    opacity: 1;
  }
  100% {
    top: 100%;
    opacity: 0;
  }
}
</style>
