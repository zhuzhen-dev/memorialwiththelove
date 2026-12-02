/**
 * 星空星球场景
 * 漂浮的金色星球 + 用户照片 + 粒子星空背景
 * 支持：拖拽、悬停放大、位置持久化
 */

import * as THREE from 'three';
import { getPhoto, updatePhotoPosition } from '../storage.js';

export class StarFieldScene {
  constructor(scene, camera) {
    this.parentScene = scene;
    this.camera = camera;
    this.group = new THREE.Group();
    this.visible = false;
    
    // 星空粒子
    this.stars = null;
    this.starCount = 3000;
    
    // 星球
    this.planets = [];
    this.planetGroup = new THREE.Group();
    this.group.add(this.planetGroup);
    
    // 光标投射器
    this.raycaster = new THREE.Raycaster();
    this.mouseNDC = new THREE.Vector2(-10, -10); // 屏幕归一化坐标
    
    // 交互状态
    this.dragging = null; // 当前正在拖拽的星球
    this.hovered = null;  // 当前悬停的星球
    this.dragPlane = new THREE.Plane(); // 拖拽平面
    this.tempVector = new THREE.Vector3();
    
    // 回调
    this.onPhotoHover = null;
    this.onPhotoClick = null;
    this.planetCount = 0;
    
    // 动画状态
    this.time = 0;
    
    this.init();
  }
  
  async init() {
    // 创建星空背景粒子
    this.createStarField();
  }
  
  createStarField() {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(this.starCount * 3);
    const colors = new Float32Array(this.starCount * 3);
    const sizes = new Float32Array(this.starCount);
    
    for (let i = 0; i < this.starCount; i++) {
      // 球面分布，半径 50~80
      const r = 50 + Math.random() * 30;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      
      positions[i*3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i*3+1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i*3+2] = r * Math.cos(phi);
      
      // 金色/白色星星
      const colorChoice = Math.random();
      if (colorChoice < 0.6) {
        colors[i*3] = 1; colors[i*3+1] = 0.85 + Math.random()*0.15; colors[i*3+2] = 0.4;
      } else if (colorChoice < 0.85) {
        colors[i*3] = 0.9; colors[i*3+1] = 0.95; colors[i*3+2] = 1;
      } else {
        colors[i*3] = 1; colors[i*3+1] = 1; colors[i*3+2] = 1;
      }
      
      sizes[i] = 0.5 + Math.random() * 2;
    }
    
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    
    // 使用 Points + 自定义 shader
    const material = new THREE.PointsMaterial({
      size: 0.8,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
      depthWrite: false
    });
    
    this.stars = new THREE.Points(geometry, material);
    this.group.add(this.stars);
    
    // 一些更亮的十字星星
    this.createCrossStars();
  }
  
  createCrossStars() {
    const crossCount = 80;
    const positions = [];
    const color = new THREE.Color(0xffd700);
    
    for (let i = 0; i < crossCount; i++) {
      const r = 40 + Math.random() * 40;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      
      positions.push(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi)
      );
    }
    
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    
    const material = new THREE.PointsMaterial({
      size: 2.5,
      color: 0xffd700,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      map: this.createStarTexture(),
      alphaTest: 0.1
    });
    
    this.crossStars = new THREE.Points(geometry, material);
    this.group.add(this.crossStars);
  }
  
  createStarTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    
    // 画十字星星
    ctx.fillStyle = 'rgba(255, 215, 0, 1)';
    ctx.beginPath();
    // 上
    ctx.moveTo(32, 4); ctx.lineTo(36, 28); ctx.lineTo(60, 32); ctx.lineTo(36, 36); ctx.lineTo(32, 60); ctx.lineTo(28, 36); ctx.lineTo(4, 32); ctx.lineTo(28, 28);
    ctx.closePath();
    ctx.fill();
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }
  
  show() {
    this.visible = true;
    this.parentScene.add(this.group);
    this.group.visible = true;
  }
  
  hide() {
    this.visible = false;
    this.group.visible = false;
    if (this.parentScene.children.includes(this.group)) {
      this.parentScene.remove(this.group);
    }
  }
  
  /**
   * 加载照片，创建星球
   */
  async loadPhotos(photos) {
    // 清除旧星球
    for (const p of this.planets) {
      this.planetGroup.remove(p.mesh);
      p.dispose();
    }
    this.planets = [];
    
    for (const photo of photos) {
      const planet = await this.createPlanet(photo);
      if (planet) {
        this.planetGroup.add(planet.mesh);
        this.planets.push(planet);
      }
    }
    
    this.planetCount = this.planets.length;
  }
  
  async createPlanet(photoData) {
    // 获取 photo 的 dataUrl
    let dataUrl = photoData.dataUrl;
    if (!dataUrl) {
      try {
        const full = await getPhoto(photoData.id);
        dataUrl = full?.dataUrl;
      } catch (e) {
        console.warn('获取照片失败:', photoData.id);
        return null;
      }
    }
    
    // 创建纹理
    const texture = await this.loadTexture(dataUrl);
    if (!texture) return null;
    
    // 创建星球（圆形平面 + 金色光晕）
    const planetGroup = new THREE.Group();
    
    // 大小随机化
    const size = 2 + Math.random() * 1.5;
    
    // 主平面（照片）
    const planeGeom = new THREE.CircleGeometry(size, 32);
    const planeMat = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      side: THREE.DoubleSide
    });
    const plane = new THREE.Mesh(planeGeom, planeMat);
    planetGroup.add(plane);
    
    // 金色光晕边缘（外圈发光）
    const haloGeom = new THREE.RingGeometry(size * 1.0, size * 1.3, 32);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0xffd700,
      transparent: true,
      opacity: 0.6,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const halo = new THREE.Mesh(haloGeom, haloMat);
    planetGroup.add(halo);
    
    // 外圈星光辉光
    const glowGeom = new THREE.RingGeometry(size * 1.3, size * 1.8, 32);
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0xffd700,
      transparent: true,
      opacity: 0.2,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const glow = new THREE.Mesh(glowGeom, glowMat);
    planetGroup.add(glow);
    
    // 位置
    let pos;
    const saved = photoData.scenePositions?.starfield;
    if (saved && Array.isArray(saved)) {
      pos = new THREE.Vector3(saved[0], saved[1], saved[2]);
    } else {
      // 随机分布在相机前方一个区域
      const spreadX = 30;
      const spreadY = 18;
      pos = new THREE.Vector3(
        (Math.random() - 0.5) * spreadX,
        (Math.random() - 0.5) * spreadY,
        (Math.random() - 0.5) * 20
      );
    }
    
    planetGroup.position.copy(pos);
    
    // 随机漂浮方向
    const floatSpeed = 0.3 + Math.random() * 0.5;
    const floatPhase = Math.random() * Math.PI * 2;
    const floatRadius = 0.5 + Math.random() * 1;
    
    // 随机旋转速度
    const rotSpeed = (Math.random() - 0.5) * 0.5;
    
    const planet = {
      id: photoData.id,
      mesh: planetGroup,
      photoData,
      plane,
      halo,
      glow,
      size,
      basePosition: pos.clone(),
      floatSpeed,
      floatPhase,
      floatRadius,
      rotSpeed,
      hoveredScale: 1,
      targetScale: 1,
      dispose: () => {
        planeGeom.dispose();
        planeMat.dispose();
        haloGeom.dispose();
        haloMat.dispose();
        glowGeom.dispose();
        glowMat.dispose();
        texture.dispose();
      }
    };
    
    return planet;
  }
  
  loadTexture(dataUrl) {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const tex = new THREE.Texture(img);
        tex.needsUpdate = true;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        resolve(tex);
      };
      img.onerror = () => {
        console.warn('照片加载失败');
        resolve(null);
      };
      img.src = dataUrl;
    });
  }
  
  /**
   * ===== 交互方法 =====
   */
  
  // 把屏幕坐标转为 NDC
  screenToNDC(x, y) {
    return new THREE.Vector2(
      (x / window.innerWidth) * 2 - 1,
      -(y / window.innerHeight) * 2 + 1
    );
  }
  
  onPointerMove(pointer) {
    if (!this.visible) return;
    
    const ndc = this.screenToNDC(pointer.x, pointer.y);
    this.mouseNDC.copy(ndc);
    
    // 如果正在拖拽
    if (this.dragging) {
      // 射线与平面相交
      this.raycaster.setFromCamera(ndc, this.camera);
      const target = new THREE.Vector3();
      if (this.raycaster.ray.intersectPlane(this.dragPlane, target)) {
        this.dragging.mesh.position.copy(target);
      }
      return;
    }
    
    // 射线检测悬停
    this.raycaster.setFromCamera(ndc, this.camera);
    
    // 用所有星球的平面做检测
    const meshes = this.planets.map(p => p.plane);
    const intersects = this.raycaster.intersectObjects(meshes);
    
    if (intersects.length > 0) {
      // 找到对应的 planet
      const hitMesh = intersects[0].object;
      const planet = this.planets.find(p => p.plane === hitMesh);
      
      if (planet !== this.hovered) {
        // 之前的恢复
        if (this.hovered) {
          this.hovered.targetScale = 1;
        }
        this.hovered = planet;
        this.hovered.targetScale = 1.3;
        
        // 触发悬停回调（显示大图）
        if (this.onPhotoHover) {
          this.onPhotoHover(planet.photoData);
        }
      }
    } else {
      if (this.hovered) {
        this.hovered.targetScale = 1;
        this.hovered = null;
      }
    }
  }
  
  onPointerDown(pointer) {
    if (!this.visible) return;
    
    if (this.hovered) {
      this.dragging = this.hovered;
      
      // 创建拖拽平面（垂直于相机方向，穿过星球当前位置）
      const normal = new THREE.Vector3();
      this.camera.getWorldDirection(normal);
      this.dragPlane.setFromNormalAndCoplanarPoint(normal, this.dragging.mesh.position);
      
      // 让星球漂浮暂停
      this.dragging.basePosition.copy(this.dragging.mesh.position);
    }
  }
  
  async onPointerUp(pointer) {
    if (!this.dragging) return;
    
    const planet = this.dragging;
    
    // 保存位置到存储
    const pos = planet.mesh.position;
    try {
      await updatePhotoPosition(planet.id, 'starfield', [pos.x, pos.y, pos.z]);
    } catch (e) {
      console.warn('保存位置失败:', e);
    }
    
    // 更新 basePosition 让星球继续漂浮
    planet.basePosition.copy(pos);
    
    this.dragging = null;
  }
  
  update(delta, elapsed) {
    if (!this.visible) return;
    
    this.time = elapsed;
    
    // 星星缓慢旋转
    if (this.stars) {
      this.stars.rotation.y += delta * 0.01;
      this.stars.rotation.x = Math.sin(elapsed * 0.05) * 0.05;
    }
    if (this.crossStars) {
      this.crossStars.rotation.y -= delta * 0.008;
    }
    
    // 更新每个星球
    for (const planet of this.planets) {
      // 拖拽时不做漂浮
      if (planet !== this.dragging) {
        // 漂浮动画
        const floatX = Math.sin(elapsed * planet.floatSpeed + planet.floatPhase) * planet.floatRadius;
        const floatY = Math.cos(elapsed * planet.floatSpeed * 0.8 + planet.floatPhase) * planet.floatRadius * 0.7;
        const floatZ = Math.sin(elapsed * planet.floatSpeed * 0.5 + planet.floatPhase * 2) * planet.floatRadius * 0.3;
        
        planet.mesh.position.x = planet.basePosition.x + floatX;
        planet.mesh.position.y = planet.basePosition.y + floatY;
        planet.mesh.position.z = planet.basePosition.z + floatZ;
      }
      
      // 旋转（始终面向相机 + 缓慢自转）
      planet.mesh.lookAt(this.camera.position);
      
      // 大小过渡（悬停放大效果）
      planet.hoveredScale += (planet.targetScale - planet.hoveredScale) * 0.1;
      planet.mesh.scale.setScalar(planet.hoveredScale);
      
      // 光晕闪烁
      const glowPulse = 0.8 + Math.sin(elapsed * 2 + planet.floatPhase) * 0.2;
      if (planet.halo.material) {
        planet.halo.material.opacity = 0.4 * glowPulse;
      }
    }
  }
  
  dispose() {
    for (const p of this.planets) p.dispose();
    if (this.stars) {
      this.stars.geometry.dispose();
      this.stars.material.dispose();
    }
    if (this.crossStars) {
      this.crossStars.geometry.dispose();
      this.crossStars.material.dispose();
    }
  }
}
