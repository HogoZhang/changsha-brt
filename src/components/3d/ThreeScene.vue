<template>
  <div ref="sceneContainer" class="three-scene"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { useAppStore } from '@/stores/appStore'

const sceneContainer = ref(null)
const store = useAppStore()

let scene = null
let camera = null
let renderer = null
let controls = null
let animationId = null
let buses = []
let hologramCars = []
let workers = []
let stationGroup = null
let heatmapMesh = null
let heatmapCanvas = null
let heatmapContext = null
let heatmapTexture = null
let heatmapPoints = []
let deviceGroups = {}
let time = 0

function initScene() {
  scene = new THREE.Scene()
  scene.background = new THREE.Color(0x0a192f)
  scene.fog = new THREE.Fog(0x0a192f, 50, 150)

  const aspect = sceneContainer.value.clientWidth / sceneContainer.value.clientHeight
  camera = new THREE.PerspectiveCamera(60, aspect, 0.1, 1000)
  camera.position.set(25, 10, 35)
  camera.lookAt(0, 0, 0)

  renderer = new THREE.WebGLRenderer({ 
    antialias: true,
    alpha: true
  })
  renderer.setSize(sceneContainer.value.clientWidth, sceneContainer.value.clientHeight)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  sceneContainer.value.appendChild(renderer.domElement)

  controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.dampingFactor = 0.05
  controls.maxPolarAngle = Math.PI / 2.2
  controls.minDistance = 10
  controls.maxDistance = 80
  controls.target.set(0, 2, 0)
}

function initLights() {
  const ambientLight = new THREE.AmbientLight(0x404080, 0.4)
  scene.add(ambientLight)

  const mainLight = new THREE.DirectionalLight(0xffffff, 0.6)
  mainLight.position.set(20, 40, 20)
  mainLight.castShadow = true
  mainLight.shadow.mapSize.width = 2048
  mainLight.shadow.mapSize.height = 2048
  mainLight.shadow.camera.near = 0.5
  mainLight.shadow.camera.far = 100
  mainLight.shadow.camera.left = -50
  mainLight.shadow.camera.right = 50
  mainLight.shadow.camera.top = 50
  mainLight.shadow.camera.bottom = -50
  scene.add(mainLight)

  const blueLight1 = new THREE.PointLight(0x00ffff, 0.8, 50)
  blueLight1.position.set(-20, 15, -20)
  scene.add(blueLight1)

  const blueLight2 = new THREE.PointLight(0x0088ff, 0.6, 40)
  blueLight2.position.set(20, 10, 20)
  scene.add(blueLight2)

  const warmLight = new THREE.PointLight(0xffcc66, 0.4, 30)
  warmLight.position.set(0, 20, 0)
  scene.add(warmLight)
}

function createGround() {
  const groundGeometry = new THREE.PlaneGeometry(150, 150)
  const groundMaterial = new THREE.MeshStandardMaterial({
    color: 0x050d1a,
    roughness: 0.9,
    metalness: 0.1
  })
  const ground = new THREE.Mesh(groundGeometry, groundMaterial)
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  scene.add(ground)

  const gridHelper = new THREE.GridHelper(150, 100, 0x00ffff, 0x1a3a5c)
  gridHelper.position.y = 0.01
  scene.add(gridHelper)

  createArrowMarkers()
  createRoadLines()
}

function createArrowMarkers() {
  const arrowShape = new THREE.Shape()
  arrowShape.moveTo(0, 1.5)
  arrowShape.lineTo(1, 0)
  arrowShape.lineTo(0.5, 0)
  arrowShape.lineTo(0.5, -1.5)
  arrowShape.lineTo(-0.5, -1.5)
  arrowShape.lineTo(-0.5, 0)
  arrowShape.lineTo(-1, 0)
  arrowShape.closePath()

  const arrowGeometry = new THREE.ShapeGeometry(arrowShape)
  const arrowMaterial = new THREE.MeshBasicMaterial({
    color: 0x00ffff,
    transparent: true,
    opacity: 0.6
  })

  const positions = [
    { x: -10, z: -5, rotation: 0 },
    { x: -10, z: 0, rotation: 0 },
    { x: -10, z: 5, rotation: 0 },
    { x: -5, z: -5, rotation: 0 },
    { x: -5, z: 0, rotation: 0 },
    { x: -5, z: 5, rotation: 0 },
    { x: 0, z: -5, rotation: 0 },
    { x: 0, z: 0, rotation: 0 },
    { x: 0, z: 5, rotation: 0 }
  ]

  positions.forEach(pos => {
    const arrow = new THREE.Mesh(arrowGeometry, arrowMaterial.clone())
    arrow.position.set(pos.x, 0.02, pos.z)
    arrow.rotation.x = -Math.PI / 2
    arrow.rotation.z = pos.rotation
    scene.add(arrow)
  })
}

function createRoadLines() {
  const lineMaterial = new THREE.MeshBasicMaterial({
    color: 0xffff00,
    transparent: true,
    opacity: 0.8
  })

  const yellowLine = new THREE.Mesh(
    new THREE.PlaneGeometry(0.3, 80),
    lineMaterial
  )
  yellowLine.position.set(-15, 0.02, 0)
  yellowLine.rotation.x = -Math.PI / 2
  scene.add(yellowLine)

  const blueLine = new THREE.Mesh(
    new THREE.PlaneGeometry(0.2, 80),
    new THREE.MeshBasicMaterial({
      color: 0x00ffff,
      transparent: true,
      opacity: 0.6
    })
  )
  blueLine.position.set(15, 0.02, 0)
  blueLine.rotation.x = -Math.PI / 2
  scene.add(blueLine)
}

function createHeatmap() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  heatmapCanvas = canvas
  heatmapContext = ctx

  heatmapPoints = []
  for (let i = 0; i < 8; i++) {
    heatmapPoints.push({
      x: Math.random() * 512,
      y: Math.random() * 256,
      radius: 30 + Math.random() * 40,
      intensity: 0.3 + Math.random() * 0.7,
      speed: 0.5 + Math.random() * 1
    })
  }

  updateHeatmapTexture()

  heatmapTexture = new THREE.CanvasTexture(canvas)
  heatmapTexture.needsUpdate = true

  const heatmapGeometry = new THREE.PlaneGeometry(25, 12)
  const heatmapMaterial = new THREE.MeshBasicMaterial({
    map: heatmapTexture,
    transparent: true,
    opacity: 0.7,
    depthWrite: false
  })

  heatmapMesh = new THREE.Mesh(heatmapGeometry, heatmapMaterial)
  heatmapMesh.rotation.x = -Math.PI / 2
  heatmapMesh.position.set(8, 0.05, 0)
  scene.add(heatmapMesh)
}

function updateHeatmapTexture() {
  const ctx = heatmapContext
  const width = heatmapCanvas.width
  const height = heatmapCanvas.height

  ctx.fillStyle = 'rgba(0, 0, 0, 0)'
  ctx.clearRect(0, 0, width, height)

  heatmapPoints.forEach(point => {
    point.x += (Math.random() - 0.5) * point.speed
    point.y += (Math.random() - 0.5) * point.speed
    point.x = Math.max(50, Math.min(width - 50, point.x))
    point.y = Math.max(30, Math.min(height - 30, point.y))

    const gradient = ctx.createRadialGradient(
      point.x, point.y, 0,
      point.x, point.y, point.radius
    )
    gradient.addColorStop(0, `rgba(255, 0, 0, ${point.intensity * 0.8})`)
    gradient.addColorStop(0.4, `rgba(255, 255, 0, ${point.intensity * 0.5})`)
    gradient.addColorStop(0.7, `rgba(0, 255, 0, ${point.intensity * 0.3})`)
    gradient.addColorStop(1, 'rgba(0, 255, 0, 0)')

    ctx.fillStyle = gradient
    ctx.beginPath()
    ctx.arc(point.x, point.y, point.radius, 0, Math.PI * 2)
    ctx.fill()
  })
}

function createStation() {
  stationGroup = new THREE.Group()

  const platformGeometry = new THREE.BoxGeometry(25, 0.8, 12)
  const platformMaterial = new THREE.MeshStandardMaterial({
    color: 0x2a3a4a,
    roughness: 0.8,
    metalness: 0.2
  })
  const platform = new THREE.Mesh(platformGeometry, platformMaterial)
  platform.position.y = 0.4
  platform.castShadow = true
  platform.receiveShadow = true
  stationGroup.add(platform)

  const platformEdge = new THREE.Mesh(
    new THREE.BoxGeometry(25.2, 0.1, 12.2),
    new THREE.MeshStandardMaterial({
      color: 0xffff00,
      roughness: 0.5,
      metalness: 0.1,
      emissive: 0xffff00,
      emissiveIntensity: 0.1
    })
  )
  platformEdge.position.y = 0.85
  stationGroup.add(platformEdge)

  createPillars()
  createPlatformRoof()
  createBenches()
  createGates()
  createSafetyDoors()
  createSignage()

  stationGroup.position.set(8, 0, 0)
  scene.add(stationGroup)
}

function createPillars() {
  const pillarGeometry = new THREE.CylinderGeometry(0.3, 0.4, 8, 8)
  const pillarMaterial = new THREE.MeshStandardMaterial({
    color: 0x3a4a5a,
    roughness: 0.6,
    metalness: 0.4
  })

  const pillarPositions = [
    { x: -10, z: -4.5 },
    { x: -10, z: 4.5 },
    { x: -3, z: -4.5 },
    { x: -3, z: 4.5 },
    { x: 3, z: -4.5 },
    { x: 3, z: 4.5 },
    { x: 10, z: -4.5 },
    { x: 10, z: 4.5 }
  ]

  deviceGroups.pillars = []

  pillarPositions.forEach(pos => {
    const pillar = new THREE.Mesh(pillarGeometry, pillarMaterial.clone())
    pillar.position.set(pos.x, 4.4, pos.z)
    pillar.castShadow = true
    stationGroup.add(pillar)

    const pillarLight = new THREE.PointLight(0x00ffff, 0.3, 5)
    pillarLight.position.set(pos.x, 8.2, pos.z)
    stationGroup.add(pillarLight)

    deviceGroups.pillars.push(pillar)
  })
}

function createPlatformRoof() {
  const roofGeometry = new THREE.BoxGeometry(27, 0.3, 14)
  const roofMaterial = new THREE.MeshStandardMaterial({
    color: 0x1a2a3a,
    roughness: 0.7,
    metalness: 0.3
  })
  const roof = new THREE.Mesh(roofGeometry, roofMaterial)
  roof.position.set(0, 8.4, 0)
  roof.castShadow = true
  stationGroup.add(roof)

  const roofLightGeometry = new THREE.BoxGeometry(2, 0.1, 0.5)
  const roofLightMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.8
  })

  const lightPositions = [
    { x: -8, z: 0 },
    { x: -4, z: 0 },
    { x: 0, z: 0 },
    { x: 4, z: 0 },
    { x: 8, z: 0 }
  ]

  lightPositions.forEach(pos => {
    const light = new THREE.Mesh(roofLightGeometry, roofLightMaterial)
    light.position.set(pos.x, 8.25, pos.z)
    stationGroup.add(light)

    const pointLight = new THREE.PointLight(0xffffff, 0.4, 8)
    pointLight.position.set(pos.x, 8, pos.z)
    stationGroup.add(pointLight)
  })
}

function createBenches() {
  const benchGeometry = new THREE.BoxGeometry(3, 0.1, 0.5)
  const benchMaterial = new THREE.MeshStandardMaterial({
    color: 0x4a5a6a,
    roughness: 0.8,
    metalness: 0.2
  })

  const benchPositions = [
    { x: -6, z: -2 },
    { x: -6, z: 2 },
    { x: 0, z: -2 },
    { x: 0, z: 2 },
    { x: 6, z: -2 },
    { x: 6, z: 2 }
  ]

  benchPositions.forEach(pos => {
    const bench = new THREE.Mesh(benchGeometry, benchMaterial)
    bench.position.set(pos.x, 1, pos.z)
    stationGroup.add(bench)

    const legGeometry = new THREE.CylinderGeometry(0.05, 0.05, 1, 8)
    const legMaterial = new THREE.MeshStandardMaterial({
      color: 0x2a3a4a,
      metalness: 0.6
    })

    const legs = [
      { x: pos.x - 1.4, z: pos.z - 0.2 },
      { x: pos.x + 1.4, z: pos.z - 0.2 },
      { x: pos.x - 1.4, z: pos.z + 0.2 },
      { x: pos.x + 1.4, z: pos.z + 0.2 }
    ]

    legs.forEach(leg => {
      const legMesh = new THREE.Mesh(legGeometry, legMaterial)
      legMesh.position.set(leg.x, 0.5, leg.z)
      stationGroup.add(legMesh)
    })
  })
}

function createGates() {
  deviceGroups.gates = []

  const gateBodyGeometry = new THREE.BoxGeometry(1.5, 1.8, 0.3)
  const gateBodyMaterial = new THREE.MeshStandardMaterial({
    color: 0x2a3a4a,
    roughness: 0.6,
    metalness: 0.4
  })

  const gateTopMaterial = new THREE.MeshStandardMaterial({
    color: 0x00ff88,
    emissive: 0x00ff88,
    emissiveIntensity: 0.3,
    roughness: 0.3,
    metalness: 0.7
  })

  const gatePositions = [
    { x: -2, z: 5.5 },
    { x: 2, z: 5.5 }
  ]

  gatePositions.forEach((pos, index) => {
    const gateGroup = new THREE.Group()

    const body = new THREE.Mesh(gateBodyGeometry, gateBodyMaterial)
    body.position.y = 0.9
    gateGroup.add(body)

    const top = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 0.15, 0.4),
      gateTopMaterial
    )
    top.position.y = 1.85
    gateGroup.add(top)

    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.8, 0.5),
      new THREE.MeshBasicMaterial({
        color: 0x00ff88,
        transparent: true,
        opacity: 0.8
      })
    )
    screen.position.set(0, 1.2, 0.16)
    gateGroup.add(screen)

    gateGroup.position.set(pos.x, 0, pos.z)
    gateGroup.name = `gate-${index + 1}`
    stationGroup.add(gateGroup)
    deviceGroups.gates.push(gateGroup)
  })
}

function createSafetyDoors() {
  deviceGroups.safetyDoors = []

  const doorFrameGeometry = new THREE.BoxGeometry(2.2, 2.5, 0.2)
  const doorFrameMaterial = new THREE.MeshStandardMaterial({
    color: 0x1a2a3a,
    roughness: 0.5,
    metalness: 0.5
  })

  const doorPanelGeometry = new THREE.BoxGeometry(0.9, 2.2, 0.05)
  const doorPanelMaterial = new THREE.MeshStandardMaterial({
    color: 0x88aacc,
    transparent: true,
    opacity: 0.7,
    roughness: 0.2,
    metalness: 0.3
  })

  const doorPositions = [
    { x: -9, z: -6 },
    { x: -5, z: -6 },
    { x: -1, z: -6 },
    { x: 3, z: -6 },
    { x: 7, z: -6 }
  ]

  doorPositions.forEach((pos, index) => {
    const doorGroup = new THREE.Group()

    const frame = new THREE.Mesh(doorFrameGeometry, doorFrameMaterial)
    frame.position.y = 1.25
    doorGroup.add(frame)

    const doorLeft = new THREE.Mesh(doorPanelGeometry, doorPanelMaterial)
    doorLeft.position.set(-0.55, 1.1, 0)
    doorLeft.name = 'doorLeft'
    doorGroup.add(doorLeft)

    const doorRight = new THREE.Mesh(doorPanelGeometry, doorPanelMaterial)
    doorRight.position.set(0.55, 1.1, 0)
    doorRight.name = 'doorRight'
    doorGroup.add(doorRight)

    const indicator = new THREE.Mesh(
      new THREE.BoxGeometry(2, 0.08, 0.1),
      new THREE.MeshBasicMaterial({
        color: 0x00ff00,
        transparent: true,
        opacity: 0.8
      })
    )
    indicator.position.set(0, 2.55, 0)
    doorGroup.add(indicator)

    doorGroup.position.set(pos.x, 0, pos.z)
    doorGroup.name = `safetyDoor-${index + 1}`
    stationGroup.add(doorGroup)
    deviceGroups.safetyDoors.push(doorGroup)
  })
}

function createSignage() {
  const signGeometry = new THREE.PlaneGeometry(4, 1.5)
  const signMaterial = new THREE.MeshBasicMaterial({
    color: 0x0a192f,
    transparent: true,
    opacity: 0.9
  })

  const sign = new THREE.Mesh(signGeometry, signMaterial)
  sign.position.set(0, 6, 5.5)
  stationGroup.add(sign)

  const border = new THREE.Mesh(
    new THREE.BoxGeometry(4.1, 1.6, 0.05),
    new THREE.MeshBasicMaterial({
      color: 0x00ffff,
      transparent: true,
      opacity: 0.6
    })
  )
  border.position.set(0, 6, 5.48)
  stationGroup.add(border)
}

function createFallbackBus() {
  const busGroup = new THREE.Group()

  const bodyGeometry = new THREE.BoxGeometry(12, 3, 2.8)
  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: 0x1a7acc,
    roughness: 0.4,
    metalness: 0.2
  })
  const body = new THREE.Mesh(bodyGeometry, bodyMaterial)
  body.position.y = 2
  body.castShadow = true
  busGroup.add(body)

  const stripeGeometry = new THREE.BoxGeometry(12.2, 0.8, 2.85)
  const stripeMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.5
  })
  const stripe = new THREE.Mesh(stripeGeometry, stripeMaterial)
  stripe.position.y = 1.8
  busGroup.add(stripe)

  const roofGeometry = new THREE.BoxGeometry(11.5, 0.4, 2.5)
  const roofMaterial = new THREE.MeshStandardMaterial({
    color: 0x1565a8,
    roughness: 0.5
  })
  const roof = new THREE.Mesh(roofGeometry, roofMaterial)
  roof.position.y = 3.7
  busGroup.add(roof)

  const acGeometry = new THREE.BoxGeometry(2, 0.3, 1.5)
  const acMaterial = new THREE.MeshStandardMaterial({
    color: 0xcccccc,
    roughness: 0.6,
    metalness: 0.3
  })
  const ac = new THREE.Mesh(acGeometry, acMaterial)
  ac.position.set(-2, 3.95, 0)
  busGroup.add(ac)

  const windowGeometry = new THREE.BoxGeometry(1.8, 1.2, 0.05)
  const windowMaterial = new THREE.MeshStandardMaterial({
    color: 0x88ccff,
    transparent: true,
    opacity: 0.7,
    roughness: 0.1,
    metalness: 0.5
  })

  for (let i = 0; i < 5; i++) {
    const windowLeft = new THREE.Mesh(windowGeometry, windowMaterial)
    windowLeft.position.set(-4 + i * 2, 2.2, 1.43)
    busGroup.add(windowLeft)

    const windowRight = new THREE.Mesh(windowGeometry, windowMaterial.clone())
    windowRight.position.set(-4 + i * 2, 2.2, -1.43)
    busGroup.add(windowRight)
  }

  const frontWindowGeometry = new THREE.BoxGeometry(0.05, 1.8, 2.4)
  const frontWindow = new THREE.Mesh(frontWindowGeometry, windowMaterial)
  frontWindow.position.set(6.03, 2.2, 0)
  busGroup.add(frontWindow)

  const wheelGeometry = new THREE.CylinderGeometry(0.6, 0.6, 0.4, 16)
  const wheelMaterial = new THREE.MeshStandardMaterial({
    color: 0x111111,
    roughness: 0.8,
    metalness: 0.1
  })

  const wheelPositions = [
    { x: -4.5, y: 0.6, z: 1.4, rotation: Math.PI / 2 },
    { x: -4.5, y: 0.6, z: -1.4, rotation: Math.PI / 2 },
    { x: 4.5, y: 0.6, z: 1.4, rotation: Math.PI / 2 },
    { x: 4.5, y: 0.6, z: -1.4, rotation: Math.PI / 2 }
  ]

  wheelPositions.forEach(pos => {
    const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial)
    wheel.position.set(pos.x, pos.y, pos.z)
    wheel.rotation.z = pos.rotation
    wheel.castShadow = true
    busGroup.add(wheel)
  })

  busGroup.position.set(-8, 0, -10)
  busGroup.rotation.y = Math.PI / 6
  scene.add(busGroup)
  buses.push(busGroup)
}

function loadBusModel() {
  const loader = new GLTFLoader()
  
  const blueBusConfigs = [
    { 
      position: { x: 2, y: 0, z: 18 }, 
      rotation: Math.PI / 1,
      scale: 1
    },
    { 
      position: { x: -18, y: 0, z: 8 }, 
      rotation: Math.PI / 2,
      scale: 1
    }
  ]
  
  const redBusConfigs = [
    {
      position: { x: 15, y: -0.3, z: 10 },
      rotation: -Math.PI / 4,
      scale: 1
    }
  ]
  
  console.log('=== 开始加载蓝色公交车模型 ===')
  console.log('模型路径:', '/bus-model/scene.gltf')
  
  loader.load(
    '/bus-model/scene.gltf',
    (gltf) => {
      console.log('=== 蓝色公交车模型加载成功 ===')
      
      const originalModel = gltf.scene.clone()
      
      const box = new THREE.Box3().setFromObject(originalModel)
      const size = box.getSize(new THREE.Vector3())
      const center = box.getCenter(new THREE.Vector3())
      
      console.log('蓝色公交车原始尺寸:', size)
      console.log('蓝色公交车原始中心点:', center)
      
      const targetLength = 12
      const scale = (size.x > size.z) ? (targetLength / size.x) : (targetLength / size.z)
      
      console.log('蓝色公交车缩放比例:', scale)
      
      blueBusConfigs.forEach((config, index) => {
        createBusInstance(originalModel, scale, center, config, '蓝色')
      })
    },
    undefined,
    (error) => {
      console.warn('蓝色公交车模型加载失败，使用备用几何体:', error)
      createFallbackBus()
    }
  )
  
  console.log('=== 开始加载红色公交车模型 ===')
  console.log('模型路径:', '/school_bus/scene.gltf')

  loader.load(
    '/school_bus/scene.gltf',
    (gltf) => {
      console.log('=== 红色公交车模型加载成功 ===')
      
      const originalModel = gltf.scene.clone()
      
      const box = new THREE.Box3().setFromObject(originalModel)
      const size = box.getSize(new THREE.Vector3())
      const center = box.getCenter(new THREE.Vector3())
      
      console.log('红色公交车原始尺寸:', size)
      console.log('红色公交车原始中心点:', center)
      
      const targetLength = 12
      const scale = (size.x > size.z) ? (targetLength / size.x) : (targetLength / size.z)
      
      console.log('红色公交车缩放比例:', scale)
      
      redBusConfigs.forEach((config, index) => {
        createBusInstance(originalModel, scale, center, config, '红色')
      })
    },
    undefined,
    (error) => {
      console.warn('红色公交车模型加载失败:', error)
    }
  )
}

function createBusInstance(originalModel, scale, center, config, busType) {
  const bus = new THREE.Group()
  const model = originalModel.clone()
  
  model.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true
      child.receiveShadow = true
      
      if (child.material) {
        child.material = child.material.clone()
        child.material.needsUpdate = true
        
        if (child.material.emissive) {
          child.material.emissiveIntensity = 2
          child.material.emissive.setHex(0x00ffff)
        }
      }
    }
  })
  
  model.scale.set(scale * config.scale, scale * config.scale, scale * config.scale)
  
  const scaledBox = new THREE.Box3().setFromObject(model)
  const scaledMin = scaledBox.min.clone()
  
  const yOffset = -scaledMin.y
  
  model.position.x = -center.x * scale * config.scale
  model.position.y = yOffset
  model.position.z = -center.z * scale * config.scale
  
  bus.add(model)
  
  bus.position.set(config.position.x, config.position.y, config.position.z)
  bus.rotation.y = config.rotation
  
  scene.add(bus)
  buses.push(bus)
  
  console.log(`${busType}公交车创建成功，位置:`, bus.position, '旋转:', bus.rotation.y * 180 / Math.PI, '度')
}

function loadWorkerModels() {
  const workerConfigs = [
    {
      position: { x: -6, y: 0, z: -3 },
      rotation: 0,
      scale: 1.0
    },
    {
      position: { x: -2, y: 0, z: 3 },
      rotation: Math.PI / 2,
      scale: 1.0
    }
  ]

  console.log('=== 使用备用几何体创建工人 ===')
  createFallbackWorkers(workerConfigs)
}

function createFallbackWorkers(configs) {
  console.log('=== 创建备用工人几何体 ===')
  
  configs.forEach((config, index) => {
    const worker = new THREE.Group()
    
    const bodyGeometry = new THREE.CylinderGeometry(0.25, 0.3, 1.2, 8)
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: 0x4a6b3a,
      roughness: 0.7,
      metalness: 0.1
    })
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial)
    body.position.y = 1.4
    body.castShadow = true
    worker.add(body)
    
    const headGeometry = new THREE.SphereGeometry(0.2, 16, 16)
    const headMaterial = new THREE.MeshStandardMaterial({
      color: 0xd4a574,
      roughness: 0.8
    })
    const head = new THREE.Mesh(headGeometry, headMaterial)
    head.position.y = 2.2
    head.castShadow = true
    worker.add(head)
    
    const hatGeometry = new THREE.CylinderGeometry(0.25, 0.35, 0.15, 8)
    const hatMaterial = new THREE.MeshStandardMaterial({
      color: 0xff6600,
      roughness: 0.5
    })
    const hat = new THREE.Mesh(hatGeometry, hatMaterial)
    hat.position.y = 2.5
    hat.castShadow = true
    worker.add(hat)
    
    const legGeometry = new THREE.CylinderGeometry(0.08, 0.08, 0.8, 8)
    const legMaterial = new THREE.MeshStandardMaterial({
      color: 0x2a3a4a,
      roughness: 0.6
    })
    
    const leftLeg = new THREE.Mesh(legGeometry, legMaterial)
    leftLeg.position.set(-0.1, 0.4, 0)
    leftLeg.castShadow = true
    worker.add(leftLeg)
    
    const rightLeg = new THREE.Mesh(legGeometry, legMaterial)
    rightLeg.position.set(0.1, 0.4, 0)
    rightLeg.castShadow = true
    worker.add(rightLeg)
    
    const baseGeometry = new THREE.CylinderGeometry(0.8, 0.8, 0.1, 16)
    const baseMaterial = new THREE.MeshBasicMaterial({
      color: 0x00ffff,
      transparent: true,
      opacity: 0.7
    })
    const base = new THREE.Mesh(baseGeometry, baseMaterial)
    base.position.y = 0.05
    worker.add(base)
    
    const ringGeometry = new THREE.RingGeometry(0.9, 1.0, 32)
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: 0x00ffff,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide
    })
    const ring = new THREE.Mesh(ringGeometry, ringMaterial)
    ring.rotation.x = -Math.PI / 2
    ring.position.y = 0.1
    worker.add(ring)
    
    worker.position.set(
      8 + config.position.x,
      0.8,
      config.position.z
    )
    worker.rotation.y = config.rotation
    
    const workerBox = new THREE.Box3().setFromObject(worker)
    console.log(`备用工人 ${index + 1} 创建成功，位置:`, worker.position, '实际边界框:', workerBox.min, '->', workerBox.max)
    
    scene.add(worker)
    workers.push(worker)
  })
}

function createHologramCars() {
  const carPositions = [
    { x: 5, z: 8, scale: 1 },
    { x: -15, z: 10, scale: 0.8 },
    { x: 12, z: -8, scale: 0.9 }
  ]

  carPositions.forEach((pos, index) => {
    const carGroup = new THREE.Group()

    const bodyGeometry = new THREE.BoxGeometry(4, 1.2, 1.8)
    const bodyMaterial = createHologramMaterial()
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial)
    body.position.y = 0.9
    carGroup.add(body)

    const bodyEdges = new THREE.EdgesGeometry(bodyGeometry)
    const bodyLineMaterial = new THREE.LineBasicMaterial({
      color: 0x00ffff,
      transparent: true,
      opacity: 0.8
    })
    const bodyWireframe = new THREE.LineSegments(bodyEdges, bodyLineMaterial)
    bodyWireframe.position.y = 0.9
    carGroup.add(bodyWireframe)

    const cabinGeometry = new THREE.BoxGeometry(2.5, 0.9, 1.6)
    const cabinMaterial = createHologramMaterial(0.5)
    const cabin = new THREE.Mesh(cabinGeometry, cabinMaterial)
    cabin.position.set(-0.3, 1.95, 0)
    carGroup.add(cabin)

    const cabinEdges = new THREE.EdgesGeometry(cabinGeometry)
    const cabinWireframe = new THREE.LineSegments(cabinEdges, bodyLineMaterial.clone())
    cabinWireframe.position.set(-0.3, 1.95, 0)
    carGroup.add(cabinWireframe)

    const wheelGeometry = new THREE.CylinderGeometry(0.4, 0.4, 0.25, 12)
    const wheelMaterial = createHologramMaterial(0.4)

    const wheelPositions = [
      { x: -1.4, y: 0.4, z: 0.9 },
      { x: -1.4, y: 0.4, z: -0.9 },
      { x: 1.4, y: 0.4, z: 0.9 },
      { x: 1.4, y: 0.4, z: -0.9 }
    ]

    wheelPositions.forEach(wPos => {
      const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial)
      wheel.position.set(wPos.x, wPos.y, wPos.z)
      wheel.rotation.z = Math.PI / 2
      carGroup.add(wheel)
    })

    const scanRingGeometry = new THREE.RingGeometry(2.5, 2.7, 32)
    const scanRingMaterial = new THREE.MeshBasicMaterial({
      color: 0x00ffff,
      transparent: true,
      opacity: 0.4,
      side: THREE.DoubleSide
    })
    const scanRing = new THREE.Mesh(scanRingGeometry, scanRingMaterial)
    scanRing.rotation.x = -Math.PI / 2
    scanRing.position.y = 0.02
    carGroup.add(scanRing)

    carGroup.position.set(pos.x, 0, pos.z)
    carGroup.scale.set(pos.scale, pos.scale, pos.scale)
    carGroup.name = `hologramCar-${index}`
    hologramCars.push(carGroup)
    scene.add(carGroup)
  })
}

function createHologramMaterial(opacity = 0.3) {
  return new THREE.MeshStandardMaterial({
    color: 0x00ffff,
    transparent: true,
    opacity: opacity,
    roughness: 0.1,
    metalness: 0.9,
    emissive: 0x00ffff,
    emissiveIntensity: 0.5,
    side: THREE.DoubleSide
  })
}

function createCameraIcons() {
  const cameraPositions = [
    { x: -11, z: -4 },
    { x: -11, z: 4 },
    { x: 11, z: -4 },
    { x: 11, z: 4 },
    { x: -3, z: -5 },
    { x: -3, z: 5 },
    { x: 3, z: -5 },
    { x: 3, z: 5 }
  ]

  const cameraBaseGeometry = new THREE.CylinderGeometry(0.2, 0.2, 3, 8)
  const cameraBaseMaterial = new THREE.MeshStandardMaterial({
    color: 0x3a4a5a,
    metalness: 0.6
  })

  const cameraHeadGeometry = new THREE.SphereGeometry(0.3, 16, 16)
  const cameraHeadMaterial = new THREE.MeshStandardMaterial({
    color: 0x00ff88,
    emissive: 0x00ff88,
    emissiveIntensity: 0.5
  })

  cameraPositions.forEach(pos => {
    const pole = new THREE.Mesh(cameraBaseGeometry, cameraBaseMaterial)
    pole.position.set(pos.x, 1.5, pos.z)
    stationGroup.add(pole)

    const head = new THREE.Mesh(cameraHeadGeometry, cameraHeadMaterial)
    head.position.set(pos.x, 3.2, pos.z)
    stationGroup.add(head)
  })
}

function animate() {
  animationId = requestAnimationFrame(animate)
  time += 0.016

  if (controls) {
    controls.update()
  }

  if (hologramCars.length > 0) {
    hologramCars.forEach((car, index) => {
      car.rotation.y += 0.005
      const bobOffset = Math.sin(time * 2 + index) * 0.1
      car.position.y = bobOffset
    })
  }

  if (buses.length > 0) {
    buses.forEach((bus, index) => {
      bus.position.x += Math.sin(time * 0.3 + index) * 0.005
    })
  }

  if (heatmapTexture && heatmapMesh) {
    updateHeatmapTexture()
    heatmapTexture.needsUpdate = true
  }

  if (renderer && scene && camera) {
    renderer.render(scene, camera)
  }
}

function onWindowResize() {
  if (camera && renderer && sceneContainer.value) {
    camera.aspect = sceneContainer.value.clientWidth / sceneContainer.value.clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(sceneContainer.value.clientWidth, sceneContainer.value.clientHeight)
  }
}

function handleDeviceHighlight(device) {
  if (!device || device === '总览') {
    resetAllHighlights()
    return
  }

  resetAllHighlights()

  const highlightMaterial = new THREE.MeshStandardMaterial({
    color: 0xffff00,
    emissive: 0xffff00,
    emissiveIntensity: 0.8,
    roughness: 0.3
  })

  if (device === '闸机' && deviceGroups.gates) {
    deviceGroups.gates.forEach(gate => {
      gate.traverse(child => {
        if (child.isMesh) {
          child._originalMaterial = child.material
          child.material = highlightMaterial.clone()
        }
      })
    })
  } else if (device.startsWith('安全门') && deviceGroups.safetyDoors) {
    const doorIndex = parseInt(device.replace('安全门', '')) - 1
    if (doorIndex >= 0 && doorIndex < deviceGroups.safetyDoors.length) {
      deviceGroups.safetyDoors[doorIndex].traverse(child => {
        if (child.isMesh) {
          child._originalMaterial = child.material
          child.material = highlightMaterial.clone()
        }
      })
    }
  }
}

function resetAllHighlights() {
  const restoreMaterial = (group) => {
    if (group) {
      group.forEach(item => {
        item.traverse(child => {
          if (child.isMesh && child._originalMaterial) {
            child.material = child._originalMaterial
            delete child._originalMaterial
          }
        })
      })
    }
  }

  restoreMaterial(deviceGroups.gates)
  restoreMaterial(deviceGroups.safetyDoors)
}

watch(() => store.highlightDevice, (newDevice) => {
  handleDeviceHighlight(newDevice)
})

onMounted(() => {
  initScene()
  initLights()
  createGround()
  createHeatmap()
  createStation()
  createCameraIcons()
  loadBusModel()
  loadWorkerModels()
  createHologramCars()

  window.addEventListener('resize', onWindowResize)

  animate()
})

onUnmounted(() => {
  window.removeEventListener('resize', onWindowResize)

  if (animationId) {
    cancelAnimationFrame(animationId)
  }

  if (renderer) {
    renderer.dispose()
    if (renderer.domElement && sceneContainer.value) {
      sceneContainer.value.removeChild(renderer.domElement)
    }
  }
})
</script>

<style scoped>
.three-scene {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
}

.three-scene :deep(canvas) {
  display: block;
  width: 100% !important;
  height: 100% !important;
}
</style>
