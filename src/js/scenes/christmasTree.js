/**
 * 粒子圣诞树场景
 * 由发光粒子组成的 3D 圣诞树 + 顶部星星 + 装饰球 + 用户照片
 */

import * as THREE from 'three';
import { getPhoto, updatePhotoPosition } from '../storage.js';

export class ChristmasTreeScene {
  constructor(scene, camera) {
    this.parentScene = scene;
    this.camera = camera;
    this.group = new THREE.Group();
    this.visible = false;
    
    // 圣诞树
    this.tree = null;
    this.treeParticles = null;
    this.decorationBalls = [];
    this.topStar = null;
    this.base = null;
    
    // 照片星球
    this.photoOrbs = [];
    
    this.raycaster = new THREE.Raycaster();
    this.hovered = null;
    this.dragging = null;
    this.dragPlane = new THREE.Plane();
    
    this.onPhotoHover = null;
    
    this.time = 0;
  }
  
  async init() {
    this.createTree();
    this.createTopStar();
    this.createBase();
    this.createDecorationBalls();
  }
  
  createTree() {
    // 生成 3D 圣诞树形状的粒子
    const height = 20;
    const baseRadius = 6;
    const particleCount = 8000;
    
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const randomness = new Float32Array(particleCount);
    
    for (let i = 0; i < particleCount; i++) {
      // 树上的位置
      const t = Math.random(); // 0~1, 1=顶部
      const y = -height * 0.5 + t * height;
      
      // 锥形半径（从底部 baseRadius 线性减小到顶部 0）
      const radius = baseRadius * (1 - t * 0.95);
      
      // 在圆形内随机分布（加一点噪声让树更蓬松）
      const angle = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * radius;
      const noise = (Math.random() - 0.5) * 0.8;
      
      positions[i*3] = r * Math.cos(angle) + noise * Math.cos(angle);
      positions[i*3+1] = y + noise * 0.3;
      positions[i*3+2] = r * Math.sin(angle) + noise * Math.sin(angle);
      
      // 颜色：绿色渐变 + 一些金色点缀
      const colorRand = Math.random();
      if (colorRand < 0.1) {
        // 金色点缀
        colors[i*3] = 1; colors[i*3+1] = 0.85; colors[i*3+2] = 0.3;
      } else if (colorRand < 0.85) {
        // 绿色渐变（越靠上越亮）
        const g = 0.4 + t * 0.3 + Math.random() * 0.2;
        colors[i*3] = 0.1 + Math.random() * 0.1;
        colors[i*3+1] = g;
        colors[i*3+2] = 0.2 + Math.random() * 0.1;
      } else {
        // 白色闪光
        colors[i*3] = 1; colors[i*3+1] = 1; colors[i*3+2] = 1;
      }
      
      randomness[i] = Math.random();
    }
    
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('random', new THREE.BufferAttribute(randomness, 1));
    
    const material = new THREE.PointsMaterial({
      size: 0.25,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true
    });
    
    this.treeParticles = new THREE.Points(geometry, material);
    this.group.add(this.treeParticles);
  }
  
  createTopStar() {
    // 顶部星星（大粒子 + 核心）
    const starGroup = new THREE.Group();
    
    // 星星主体（五芒星形状粒子）
    const starGeom = new THREE.SphereGeometry(0.8, 16, 16);
    const starMat = new THREE.MeshBasicMaterial({
      color: 0xffd700,
      transparent: true,
      opacity: 0.9
    });
    const starCore = new THREE.Mesh(starGeom, starMat);
    starGroup.add(starCore);
    
    // 外发光
    const glowGeom = new THREE.SphereGeometry(1.5, 16, 16);
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0xffd700,
      transparent: true,
      opacity: 0.3,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const glow = new THREE.Mesh(glowGeom, glowMat);
    starGroup.add(glow);
    
    // 射线
    const rayCount = 5;
    for (let i = 0; i < rayCount; i++) {
      const rayGeom = new THREE.CylinderGeometry(0.03, 0.03, 2, 4);
      const rayMat = new THREE.MeshBasicMaterial({
        color: 0xffd700,
        transparent: true,
        opacity: 0.7,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const ray = new THREE.Mesh(rayGeom, rayMat);
      ray.rotation.z = (i / rayCount) * Math.PI * 2;
      ray.position.y = 0.7;
      starGroup.add(ray);
    }
    
    starGroup.position.set(0, 10.5, 0);
    this.topStar = { group: starGroup, core: starCore, glow, rays: starGroup.children.slice(2) };
    this.group.add(starGroup);
  }
  
  createBase() {
    const baseGeom = new THREE.CylinderGeometry(1.5, 1.8, 1, 32);
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x4a3728,
      roughness: 0.8,
      metalness: 0.2
    });
    this.base = new THREE.Mesh(baseGeom, baseMat);
    this.base.position.set(0, -10.5, 0);
    this.group.add(this.base);
    
    // 底座装饰
    const rimGeom = new THREE.TorusGeometry(1.8, 0.1, 8, 32);
    const rimMat = new THREE.MeshBasicMaterial({ color: 0xffd700 });
    const rim = new THREE.Mesh(rimGeom, rimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(0, -9.9, 0);
    this.group.add(rim);
  }
  
  createDecorationBalls() {
    // 在树上均匀放置一些装饰球（给照片用）
    const colors = [0xffd700, 0xff4444, 0x44ff44, 0x4488ff, 0xff8844];
    const count = 12;
    
    for (let i = 0; i < count; i++) {
      const geom = new THREE.SphereGeometry(0.5, 16, 16);
      const mat = new THREE.MeshStandardMaterial({
        color: colors[i % colors.length],
        metalness: 0.6,
        roughness: 0.3,
        emissive: colors[i % colors.length],
        emissiveIntensity: 0.3
      });
      const ball = new THREE.Mesh(geom, mat);
      
      // 挂在树上随机位置
      const t = Math.random() * 0.85 + 0.1;
      const y = -10 + t * 18;
      const radius = 5.5 * (1 - t * 0.9);
      const angle = Math.random() * Math.PI * 2;
      
      ball.position.set(
        radius * Math.cos(angle) + (Math.random() - 0.5),
        y,
        radius * Math.sin(angle) + (Math.random() - 0.5)
      );
      ball.userData.originalPos = ball.position.clone();
      ball.userData.angle = angle;
      ball.userData.isDecor = true;
      
      this.decorationBalls.push(ball);
      this.group.add(ball);
    }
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
  
  async loadPhotos(photos) {
    // 清除旧照片
    for (const p of this.photoOrbs) {
      this.group.remove(p.mesh);
      p.dispose();
    }
    this.photoOrbs = [];
    
    // 把照片放在装饰球上
    const maxPhotos = Math.min(photos.length, this.decorationBalls.length);
    
    for (let i = 0; i < maxPhotos; i++) {
      const photo = photos[i];
      const ball = this.decorationBalls[i];
      
      let dataUrl = photo.dataUrl;
      if (!dataUrl) {
        const full = await getPhoto(photo.id);
        dataUrl = full?.dataUrl;
      }
      if (!dataUrl) continue;
      
      const texture = await this.loadTexture(dataUrl);
      if (!texture) continue;
      
      // 照片覆盖层（贴在装饰球上）
      const size = 1.0;
      const geom = new THREE.PlaneGeometry(size, size);
      const mat = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        side: THREE.DoubleSide
      });
      const plane = new THREE.Mesh(geom, mat);
      
      plane.position.copy(ball.position);
      plane.position.z += 0.35; // 稍微凸出
      
      const orb = {
        id: photo.id,
        mesh: plane,
        photoData: photo,
        dispose: () => { geom.dispose(); mat.dispose(); texture.dispose(); }
      };
      
      this.photoOrbs.push(orb);
      this.group.add(plane);
    }
  }
  
  loadTexture(dataUrl) {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const tex = new THREE.Texture(img);
        tex.needsUpdate = true;
        resolve(tex);
      };
      img.onerror = () => resolve(null);
      img.src = dataUrl;
    });
  }
  
  onPointerMove(pointer) {
    if (!this.visible) return;
    
    const ndc = new THREE.Vector2(
      (pointer.x / window.innerWidth) * 2 - 1,
      -(pointer.y / window.innerHeight) * 2 + 1
    );
    this.raycaster.setFromCamera(ndc, this.camera);
    
    // 检测照片平面
    const meshes = this.photoOrbs.map(p => p.mesh);
    const intersects = this.raycaster.intersectObjects(meshes);
    
    if (intersects.length > 0) {
      const hit = intersects[0].object;
      const orb = this.photoOrbs.find(p => p.mesh === hit);
      
      if (orb !== this.hovered) {
        if (this.hovered) this.hovered.mesh.scale.setScalar(1);
        this.hovered = orb;
        orb.mesh.scale.setScalar(1.2);
        if (this.onPhotoHover) this.onPhotoHover(orb.photoData);
      }
    } else {
      if (this.hovered) {
        this.hovered.mesh.scale.setScalar(1);
        this.hovered = null;
      }
    }
  }
  
  onPointerDown(pointer) { /* 圣诞树场景暂不支持拖拽 */ }
  onPointerUp(pointer) {}
  
  update(delta, elapsed) {
    if (!this.visible) return;
    this.time = elapsed;
    
    // 圣诞树整体缓慢旋转
    if (this.treeParticles) {
      this.treeParticles.rotation.y = Math.sin(elapsed * 0.1) * 0.1;
    }
    
    // 顶部星星闪烁
    if (this.topStar) {
      const twinkle = 0.7 + Math.sin(elapsed * 3) * 0.3;
      this.topStar.core.material.opacity = twinkle;
      this.topStar.glow.material.opacity = 0.25 * twinkle;
      this.topStar.group.rotation.y += delta * 0.5;
    }
    
    // 装饰球轻微摆动
    for (const ball of this.decorationBalls) {
      const sway = Math.sin(elapsed * 0.8 + ball.userData.angle) * 0.15;
      ball.position.x = ball.userData.originalPos.x + sway;
    }
    
    // 照片跟随装饰球
    for (let i = 0; i < this.photoOrbs.length && i < this.decorationBalls.length; i++) {
      const orb = this.photoOrbs[i];
      const ball = this.decorationBalls[i];
      orb.mesh.position.copy(ball.position);
      orb.mesh.position.z += 0.35;
      orb.mesh.lookAt(this.camera.position);
    }
  }
  
  dispose() {
    if (this.treeParticles) {
      this.treeParticles.geometry.dispose();
      this.treeParticles.material.dispose();
    }
    for (const p of this.photoOrbs) p.dispose();
    for (const b of this.decorationBalls) {
      b.geometry.dispose();
      b.material.dispose();
    }
    if (this.base) {
      this.base.geometry.dispose();
      this.base.material.dispose();
    }
  }
}
