/**
 * 圣诞花环场景
 * 绿色环形 + 红色蝴蝶结 + 装饰礼物 + 用户照片
 */

import * as THREE from 'three';
import { getPhoto } from '../storage.js';

export class WreathScene {
  constructor(scene, camera) {
    this.parentScene = scene;
    this.camera = camera;
    this.group = new THREE.Group();
    this.visible = false;
    
    this.wreathRings = [];
    this.bow = null;
    this.gifts = [];
    this.photoDisks = [];
    
    this.raycaster = new THREE.Raycaster();
    this.hovered = null;
    this.onPhotoHover = null;
    
    this.time = 0;
  }
  
  async init() {
    this.createWreath();
    this.createBow();
    this.createGifts();
  }
  
  createWreath() {
    // 多层绿色花环（用 torus + 节点）
    const wreathRadius = 8;
    const tubeRadius = 1.2;
    
    // 主环
    const torusGeom = new THREE.TorusGeometry(wreathRadius, tubeRadius, 16, 64);
    const torusMat = new THREE.MeshStandardMaterial({
      color: 0x1a5c2e,
      roughness: 0.8,
      metalness: 0.1,
      emissive: 0x0d2e15,
      emissiveIntensity: 0.3
    });
    const mainTorus = new THREE.Mesh(torusGeom, torusMat);
    mainTorus.rotation.x = Math.PI / 2;
    this.group.add(mainTorus);
    
    // 外层装饰球（松果感）
    const noduleCount = 32;
    for (let i = 0; i < noduleCount; i++) {
      const angle = (i / noduleCount) * Math.PI * 2;
      const offset = (Math.random() - 0.5) * 0.5;
      
      const noduleGeom = new THREE.SphereGeometry(0.4 + Math.random() * 0.3, 8, 8);
      const greenChoices = [0x1a5c2e, 0x2d7a3f, 0x0f4018, 0x8b6914];
      const noduleMat = new THREE.MeshStandardMaterial({
        color: greenChoices[i % greenChoices.length],
        roughness: 0.9,
        metalness: 0.1
      });
      const nodule = new THREE.Mesh(noduleGeom, noduleMat);
      
      const r = wreathRadius + offset * 0.5;
      nodule.position.set(
        Math.cos(angle) * r,
        offset * 0.3,
        Math.sin(angle) * r
      );
      nodule.userData.angle = angle;
      this.wreathRings.push(nodule);
      this.group.add(nodule);
    }
    
    // 金色点缀
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2 + Math.PI / 16;
      const goldGeom = new THREE.SphereGeometry(0.15, 8, 8);
      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xffd700,
        metalness: 0.9,
        roughness: 0.2,
        emissive: 0xffd700,
        emissiveIntensity: 0.3
      });
      const gold = new THREE.Mesh(goldGeom, goldMat);
      const r = wreathRadius + tubeRadius * 0.6;
      gold.position.set(
        Math.cos(angle) * r,
        (Math.random() - 0.5) * 0.3,
        Math.sin(angle) * r
      );
      this.group.add(gold);
    }
  }
  
  createBow() {
    // 红色蝴蝶结（在顶部偏一点的位置）
    const bowGroup = new THREE.Group();
    
    // 左边
    const bowGeom = new THREE.SphereGeometry(1.5, 16, 12);
    bowGeom.scale(1, 0.7, 0.5);
    const bowMat = new THREE.MeshStandardMaterial({
      color: 0xc41e3a,
      roughness: 0.5,
      metalness: 0.2,
      emissive: 0x620f1d,
      emissiveIntensity: 0.2
    });
    
    const left = new THREE.Mesh(bowGeom, bowMat);
    left.position.x = -1.2;
    bowGroup.add(left);
    
    const right = new THREE.Mesh(bowGeom, bowMat);
    right.position.x = 1.2;
    bowGroup.add(right);
    
    // 中间结
    const knotGeom = new THREE.CylinderGeometry(0.5, 0.5, 0.8, 12);
    const knot = new THREE.Mesh(knotGeom, bowMat);
    knot.rotation.z = Math.PI / 2;
    bowGroup.add(knot);
    
    // 彩带
    const ribbonGeom = new THREE.BoxGeometry(0.2, 2.5, 0.15);
    const ribbonLeft = new THREE.Mesh(ribbonGeom, bowMat);
    ribbonLeft.position.set(-0.5, -2, 0);
    ribbonLeft.rotation.z = 0.3;
    bowGroup.add(ribbonLeft);
    
    const ribbonRight = new THREE.Mesh(ribbonGeom, bowMat);
    ribbonRight.position.set(0.5, -2, 0);
    ribbonRight.rotation.z = -0.3;
    bowGroup.add(ribbonRight);
    
    // 放到顶部（-90度位置，偏上）
    bowGroup.position.set(0, -7.8, 8);
    bowGroup.rotation.x = Math.PI / 2;
    bowGroup.rotation.z = Math.PI;
    
    this.bow = bowGroup;
    this.group.add(bowGroup);
  }
  
  createGifts() {
    // 散落的小礼物盒
    const giftColors = [0xc41e3a, 0x1a5c2e, 0xffd700, 0x2a4a8a];
    
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2 + Math.PI / 12;
      const boxGeom = new THREE.BoxGeometry(0.8, 0.8, 0.8);
      const color = giftColors[i % giftColors.length];
      const boxMat = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.6,
        metalness: 0.1
      });
      const box = new THREE.Mesh(boxGeom, boxMat);
      
      const r = 9.5;
      box.position.set(
        Math.cos(angle) * r,
        (Math.random() - 0.5) * 0.5,
        Math.sin(angle) * r * 0.9
      );
      box.rotation.y = Math.random() * Math.PI;
      box.userData.angle = angle;
      
      // 金色丝带
      const ribbonGeom = new THREE.BoxGeometry(0.82, 0.1, 0.82);
      const ribbonMat = new THREE.MeshStandardMaterial({
        color: 0xffd700,
        metalness: 0.8,
        roughness: 0.2
      });
      const ribbonH = new THREE.Mesh(ribbonGeom, ribbonMat);
      ribbonH.position.y = 0;
      box.add(ribbonH);
      
      const ribbonV = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.82, 0.82),
        ribbonMat
      );
      box.add(ribbonV);
      
      this.gifts.push(box);
      this.group.add(box);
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
    for (const p of this.photoDisks) {
      this.group.remove(p.mesh);
      p.dispose();
    }
    this.photoDisks = [];
    
    // 在花环圆环上放置照片
    const maxPhotos = Math.min(photos.length, 16);
    
    for (let i = 0; i < maxPhotos; i++) {
      const photo = photos[i];
      let dataUrl = photo.dataUrl;
      if (!dataUrl) {
        const full = await getPhoto(photo.id);
        dataUrl = full?.dataUrl;
      }
      if (!dataUrl) continue;
      
      const texture = await this.loadTexture(dataUrl);
      if (!texture) continue;
      
      const wreathRadius = 8;
      const angle = (i / maxPhotos) * Math.PI * 2 + Math.PI / maxPhotos;
      const r = wreathRadius + 0.3;
      
      const diskSize = 0.9;
      const geom = new THREE.CircleGeometry(diskSize, 32);
      const mat = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        side: THREE.DoubleSide
      });
      const disk = new THREE.Mesh(geom, mat);
      
      disk.position.set(Math.cos(angle) * r, (Math.random() - 0.5) * 0.4, Math.sin(angle) * r);
      disk.lookAt(0, 0, 0);
      
      // 金色边框
      const borderGeom = new THREE.RingGeometry(diskSize, diskSize * 1.12, 32);
      const borderMat = new THREE.MeshBasicMaterial({
        color: 0xffd700,
        transparent: true,
        opacity: 0.7,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const border = new THREE.Mesh(borderGeom, borderMat);
      disk.add(border);
      
      this.photoDisks.push({
        id: photo.id,
        mesh: disk,
        photoData: photo,
        baseAngle: angle,
        dispose: () => { geom.dispose(); mat.dispose(); borderGeom.dispose(); borderMat.dispose(); texture.dispose(); }
      });
      this.group.add(disk);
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
    
    const meshes = this.photoDisks.map(p => p.mesh);
    const intersects = this.raycaster.intersectObjects(meshes);
    
    if (intersects.length > 0) {
      const hit = intersects[0].object;
      const disk = this.photoDisks.find(p => p.mesh === hit);
      
      if (disk !== this.hovered) {
        if (this.hovered) this.hovered.mesh.scale.setScalar(1);
        this.hovered = disk;
        disk.mesh.scale.setScalar(1.2);
        if (this.onPhotoHover) this.onPhotoHover(disk.photoData);
      }
    } else {
      if (this.hovered) {
        this.hovered.mesh.scale.setScalar(1);
        this.hovered = null;
      }
    }
  }
  
  onPointerDown() {}
  onPointerUp() {}
  
  update(delta, elapsed) {
    if (!this.visible) return;
    this.time = elapsed;
    
    // 花环整体轻微摇摆
    this.group.rotation.x = Math.sin(elapsed * 0.3) * 0.02;
    this.group.rotation.z = Math.sin(elapsed * 0.2) * 0.015;
    
    // 蝴蝶结轻微晃动
    if (this.bow) {
      this.bow.rotation.z = Math.PI + Math.sin(elapsed * 1.2) * 0.08;
    }
    
    // 礼物盒旋转
    for (const gift of this.gifts) {
      gift.rotation.y += delta * 0.3;
    }
    
    // 照片缓慢自转
    for (const disk of this.photoDisks) {
      disk.mesh.rotation.z += delta * 0.15;
    }
  }
  
  dispose() {
    for (const p of this.photoDisks) p.dispose();
    for (const b of this.wreathRings) {
      b.geometry.dispose();
      b.material.dispose();
    }
  }
}
