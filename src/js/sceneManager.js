/**
 * 场景管理器
 * 管理 Three.js 渲染器、场景、相机，以及三个子场景的切换
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { StarFieldScene } from './scenes/starField.js';
import { ChristmasTreeScene } from './scenes/christmasTree.js';
import { WreathScene } from './scenes/wreath.js';

export class SceneManager {
  constructor(canvas, interactionManager) {
    this.canvas = canvas;
    this.interaction = interactionManager;
    
    // Three.js 核心对象
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.clock = new THREE.Clock();
    
    // 当前激活的场景
    this.currentSceneName = 'starfield';
    this.scenes = {};
    
    // FPS 计算
    this.frameCount = 0;
    this.fpsTime = 0;
    this.fps = 0;
    this.onFpsUpdate = null;
    
    // 初始化
    this.init();
    this.initInteraction();
  }
  
  init() {
    // 创建渲染器
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setClearColor(0x0a0a1a, 1);
    
    // 创建场景
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x0a0a1a, 0.015);
    
    // 创建相机（透视）
    const aspect = window.innerWidth / window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(60, aspect, 0.1, 1000);
    this.camera.position.set(0, 0, 60);
    
    // 添加环境光
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
    this.scene.add(ambientLight);
    
    // 金色主光源
    const goldLight = new THREE.PointLight(0xffd700, 1.5, 200);
    goldLight.position.set(30, 30, 30);
    this.scene.add(goldLight);
    
    // 额外的补光
    const fillLight = new THREE.PointLight(0x4488ff, 0.5, 200);
    fillLight.position.set(-30, -10, 20);
    this.scene.add(fillLight);
    
    // 初始化三个场景
    this.scenes.starfield = new StarFieldScene(this.scene, this.camera);
    this.scenes.tree = new ChristmasTreeScene(this.scene, this.camera);
    this.scenes.wreath = new WreathScene(this.scene, this.camera);
    
    // 默认激活星空场景
    this.activateScene('starfield');
    
    // 窗口 resize
    window.addEventListener('resize', () => this.onResize());
  }
  
  initInteraction() {
    const im = this.interaction;
    
    // 把交互事件转发给当前场景
    im.on('onPointerMove', (pointer) => {
      this.scenes[this.currentSceneName]?.onPointerMove(pointer);
    });
    
    im.on('onPointerDown', (pointer) => {
      this.scenes[this.currentSceneName]?.onPointerDown(pointer);
    });
    
    im.on('onPointerUp', (pointer) => {
      this.scenes[this.currentSceneName]?.onPointerUp(pointer);
    });
  }
  
  activateScene(name) {
    // 隐藏所有场景
    Object.values(this.scenes).forEach(s => s.hide());
    
    // 激活目标场景
    if (this.scenes[name]) {
      this.scenes[name].show();
      this.currentSceneName = name;
      
      // 相机过渡到合适位置
      const targetPos = this.getCameraTargetPosition(name);
      this.animateCamera(targetPos, name);
    }
    
    this.updateSlogan(name);
  }
  
  getCameraTargetPosition(sceneName) {
    switch (sceneName) {
      case 'tree': return { pos: new THREE.Vector3(0, 5, 40), lookAt: new THREE.Vector3(0, 5, 0) };
      case 'wreath': return { pos: new THREE.Vector3(0, 0, 35), lookAt: new THREE.Vector3(0, 0, 0) };
      case 'starfield':
      default: return { pos: new THREE.Vector3(0, 0, 60), lookAt: new THREE.Vector3(0, 0, 0) };
    }
  }
  
  animateCamera(target, sceneName) {
    const startPos = this.camera.position.clone();
    const startLookAt = new THREE.Vector3();
    this.camera.getWorldDirection(startLookAt);
    
    let t = 0;
    const duration = 1.0;
    const animate = () => {
      t += 0.016 / duration;
      if (t >= 1) {
        this.camera.position.copy(target.pos);
        return;
      }
      const ease = 1 - Math.pow(1 - t, 3); // easeOutCubic
      this.camera.position.lerpVectors(startPos, target.pos, ease);
      this.camera.lookAt(target.lookAt);
      requestAnimationFrame(animate);
    };
    animate();
  }
  
  updateSlogan(sceneName) {
    const slogans = {
      starfield: '每一颗星，都有故事',
      tree: '让美好，慢慢聚拢',
      wreath: '把祝福，编成花环',
      heart: '心中有光'
    };
    const el = document.getElementById('scene-slogan');
    if (el) el.textContent = slogans[sceneName] || '';
  }
  
  onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }
  
  /**
   * 主渲染循环
   */
  render() {
    const delta = this.clock.getDelta();
    const elapsed = this.clock.getElapsedTime();
    
    // FPS 统计
    this.frameCount++;
    this.fpsTime += delta;
    if (this.fpsTime >= 0.5) {
      this.fps = Math.round(this.frameCount / this.fpsTime);
      this.frameCount = 0;
      this.fpsTime = 0;
      if (this.onFpsUpdate) this.onFpsUpdate(this.fps);
    }
    
    // 更新当前场景
    this.scenes[this.currentSceneName]?.update(delta, elapsed);
    
    this.renderer.render(this.scene, this.camera);
  }
  
  getCurrentScene() {
    return this.scenes[this.currentSceneName];
  }
  
  async loadPhotos(photos) {
    // 给所有场景加载照片
    for (const scene of Object.values(this.scenes)) {
      if (scene.loadPhotos) {
        await scene.loadPhotos(photos);
      }
    }
  }
  
  dispose() {
    window.removeEventListener('resize', this.onResize);
    Object.values(this.scenes).forEach(s => s.dispose());
    this.renderer.dispose();
  }
}
