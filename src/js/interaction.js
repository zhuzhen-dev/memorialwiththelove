/**
 * 手势追踪系统
 * 使用 MediaPipe Hands 实现手部关键点检测
 * 支持两种模式：hand（摄像头手势）和 mouse（鼠标/触摸回退）
 */

import { Hands } from '@mediapipe/hands';
import { Camera } from '@mediapipe/camera_utils';
import { drawConnectors, drawLandmarks } from '@mediapipe/drawing_utils';
import { HAND_CONNECTIONS } from '@mediapipe/hands';

export class InteractionManager {
  constructor() {
    this.mode = 'mouse'; // 'hand' | 'mouse'
    this.callbacks = {
      onPointerMove: null,
      onPointerDown: null,
      onPointerUp: null,
      onGestureChange: null,
      onStatusChange: null
    };
    
    // 光标状态
    this.pointer = {
      x: 0,
      y: 0,
      isPressed: false,
      isInside: false
    };
    
    // 手势状态
    this.currentGesture = 'none'; // 'open_palm' | 'pinch' | 'fist' | 'none'
    
    // MediaPipe 相关
    this.hands = null;
    this.camera = null;
    this.videoElement = null;
    this.canvasElement = null;
    this.canvasCtx = null;
    this.isHandTracking = false;
    
    // 平滑过滤用的历史位置
    this.smoothX = 0;
    this.smoothY = 0;
    this.smoothing = 0.5; // 0~1, 越小越平滑
    
    // 初始化鼠标/触摸监听
    this.initMouseListeners();
  }
  
  /**
   * 设置回调函数
   */
  on(event, callback) {
    if (this.callbacks.hasOwnProperty(event)) {
      this.callbacks[event] = callback;
    }
  }
  
  /**
   * ===== 鼠标/触摸回退模式 =====
   */
  initMouseListeners() {
    const canvas = document.getElementById('three-canvas');
    
    // 桌面端鼠标
    canvas.addEventListener('mousemove', (e) => {
      if (this.mode !== 'mouse') return;
      const rect = canvas.getBoundingClientRect();
      this.pointer.x = e.clientX - rect.left;
      this.pointer.y = e.clientY - rect.top;
      this.pointer.isInside = true;
      
      this.emitMove();
    });
    
    canvas.addEventListener('mouseleave', () => {
      this.pointer.isInside = false;
      this.emitMove();
    });
    
    canvas.addEventListener('mousedown', (e) => {
      if (this.mode !== 'mouse') return;
      this.pointer.isPressed = true;
      this.currentGesture = 'pinch';
      this.emitPress();
      this.emitGesture();
    });
    
    canvas.addEventListener('mouseup', (e) => {
      if (this.mode !== 'mouse') return;
      this.pointer.isPressed = false;
      this.currentGesture = 'open_palm';
      this.emitPress();
      this.emitGesture();
    });
    
    // 移动端触摸
    canvas.addEventListener('touchstart', (e) => {
      if (this.mode !== 'mouse') return;
      e.preventDefault();
      if (e.touches.length > 0) {
        const t = e.touches[0];
        const rect = canvas.getBoundingClientRect();
        this.pointer.x = t.clientX - rect.left;
        this.pointer.y = t.clientY - rect.top;
        this.pointer.isPressed = true;
        this.pointer.isInside = true;
        this.currentGesture = 'pinch';
        this.emitMove();
        this.emitPress();
        this.emitGesture();
      }
    }, { passive: false });
    
    canvas.addEventListener('touchmove', (e) => {
      if (this.mode !== 'mouse') return;
      e.preventDefault();
      if (e.touches.length > 0) {
        const t = e.touches[0];
        const rect = canvas.getBoundingClientRect();
        this.pointer.x = t.clientX - rect.left;
        this.pointer.y = t.clientY - rect.top;
        this.pointer.isInside = true;
        this.emitMove();
      }
    }, { passive: false });
    
    canvas.addEventListener('touchend', (e) => {
      if (this.mode !== 'mouse') return;
      this.pointer.isPressed = false;
      this.currentGesture = 'open_palm';
      this.emitPress();
      this.emitGesture();
    });
  }
  
  /**
   * ===== 切换到手势模式 =====
   */
  async enableHandTracking() {
    try {
      this.emitStatus('loading', '正在初始化手部追踪...');
      
      // 获取摄像头预览元素
      this.videoElement = document.getElementById('camera-video');
      this.canvasElement = document.getElementById('hand-overlay');
      this.canvasCtx = this.canvasElement.getContext('2d');
      
      // 显示摄像头预览
      document.getElementById('camera-preview').classList.remove('hidden');
      
      // 初始化 MediaPipe Hands
      this.hands = new Hands({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
      });
      
      this.hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 0, // 0 = 轻量, 1 = 平衡, 2 = 精确
        minDetectionConfidence: 0.6,
        minTrackingConfidence: 0.5
      });
      
      this.hands.onResults((results) => this.onHandResults(results));
      
      // 启动摄像头
      this.camera = new Camera(this.videoElement, {
        onFrame: async () => {
          if (this.hands) {
            await this.hands.send({ image: this.videoElement });
          }
        },
        width: 320,
        height: 240
      });
      
      await this.camera.start();
      this.isHandTracking = true;
      this.mode = 'hand';
      
      // 让光标可见
      const target = document.getElementById('cursor-target');
      if (target) target.classList.remove('hidden');
      
      this.emitStatus('active', '手部追踪已启动');
      return true;
      
    } catch (error) {
      console.error('手势追踪初始化失败:', error);
      this.emitStatus('error', '摄像头访问失败: ' + error.message);
      
      // 回退到鼠标模式
      this.disableHandTracking();
      return false;
    }
  }
  
  /**
   * 禁用手势追踪
   */
  disableHandTracking() {
    if (this.camera) {
      this.camera.stop();
      this.camera = null;
    }
    if (this.hands) {
      this.hands.close();
      this.hands = null;
    }
    this.isHandTracking = false;
    this.mode = 'mouse';
    
    // 隐藏摄像头预览
    const preview = document.getElementById('camera-preview');
    if (preview) preview.classList.add('hidden');
    
    this.emitStatus('inactive', '已切换到鼠标/触摸模式');
  }
  
  /**
   * 处理 MediaPipe 返回的手部结果
   */
  onHandResults(results) {
    // 绘制覆盖层（小窗内）
    if (this.canvasElement && this.canvasCtx) {
      this.canvasElement.width = this.videoElement.videoWidth || 320;
      this.canvasElement.height = this.videoElement.videoHeight || 240;
      this.canvasCtx.save();
      this.canvasCtx.clearRect(0, 0, this.canvasElement.width, this.canvasElement.height);
      this.canvasCtx.drawImage(results.image, 0, 0, this.canvasElement.width, this.canvasElement.height);
      
      if (results.multiHandLandmarks) {
        for (const landmarks of results.multiHandLandmarks) {
          drawConnectors(this.canvasCtx, landmarks, HAND_CONNECTIONS, {
            color: '#ffd700',
            lineWidth: 2
          });
          drawLandmarks(this.canvasCtx, landmarks, {
            color: '#ff6b6b',
            lineWidth: 1,
            radius: 3
          });
        }
      }
      this.canvasCtx.restore();
    }
    
    // 处理手部关键点
    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      const landmarks = results.multiHandLandmarks[0];
      this.processHandLandmarks(landmarks);
    } else {
      // 没有检测到手
      if (this.pointer.isInside) {
        this.pointer.isInside = false;
        this.emitMove();
      }
    }
  }
  
  /**
   * 处理手部关键点，计算光标位置和手势
   */
  processHandLandmarks(landmarks) {
    // landmarks 是 21 个手部关键点，归一化坐标 (0~1)
    
    // 使用食指指尖(8)作为光标位置
    const tip = landmarks[8];
    const dip = landmarks[6]; // 食指近端
    
    // 由于视频是镜像的，x 坐标需要反转
    const canvas = document.getElementById('three-canvas');
    const rect = canvas.getBoundingClientRect();
    
    // 映射到 Canvas 尺寸
    const rawX = (1 - tip.x) * rect.width; // 反转 x
    const rawY = tip.y * rect.height;
    
    // 平滑处理
    this.smoothX = this.smoothX * this.smoothing + rawX * (1 - this.smoothing);
    this.smoothY = this.smoothY * this.smoothing + rawY * (1 - this.smoothing);
    
    this.pointer.x = this.smoothX;
    this.pointer.y = this.smoothY;
    this.pointer.isInside = true;
    
    // 识别手势
    const newGesture = this.detectGesture(landmarks);
    if (newGesture !== this.currentGesture) {
      // 松手/捏合
      if (newGesture === 'pinch' && this.currentGesture !== 'pinch') {
        this.pointer.isPressed = true;
        this.emitPress();
      } else if (newGesture !== 'pinch' && this.currentGesture === 'pinch') {
        this.pointer.isPressed = false;
        this.emitPress();
      }
      this.currentGesture = newGesture;
      this.emitGesture();
    }
    
    this.emitMove();
  }
  
  /**
   * 检测手势类型
   */
  detectGesture(lm) {
    // 指尖: 4(拇指), 8(食指), 12(中指), 16(无名指), 20(小指)
    // PIP: 3, 6, 10, 14, 18
    // MCP: 2, 5, 9, 13, 17
    
    // 判断每个手指是否伸直（指尖 y < PIP y 表示向上）
    const fingers = [];
    
    // 食指（8 < 6）
    fingers.push(lm[8].y < lm[6].y);
    // 中指（12 < 10）
    fingers.push(lm[12].y < lm[10].y);
    // 无名指（16 < 14）
    fingers.push(lm[16].y < lm[14].y);
    // 小指（20 < 18）
    fingers.push(lm[20].y < lm[18].y);
    
    const extendedCount = fingers.filter(f => f).length;
    
    // 拇指：使用 x 坐标判断（因为拇指方向因人而异）
    // 简化：检查拇指尖端到食指 MCP 的距离
    const thumbTip = lm[4];
    const indexMCP = lm[5];
    const thumbExtended = Math.hypot(thumbTip.x - indexMCP.x, thumbTip.y - indexMCP.y) > 0.05;
    
    // 拇指和食指捏合检测
    const pinchDistance = Math.hypot(lm[4].x - lm[8].x, lm[4].y - lm[8].y);
    // 用手部大小做归一化
    const handSize = Math.hypot(lm[0].x - lm[9].x, lm[0].y - lm[9].y);
    const normalizedPinch = pinchDistance / handSize;
    
    // 手势判断
    if (normalizedPinch < 0.3 && extendedCount <= 2) {
      return 'pinch'; // 捏合
    }
    
    if (extendedCount === 0) {
      return 'fist'; // 握拳
    }
    
    if (extendedCount >= 3) {
      return 'open_palm'; // 张开手掌
    }
    
    return 'none';
  }
  
  /**
   * ===== 事件发射 =====
   */
  emitMove() {
    if (this.callbacks.onPointerMove) {
      this.callbacks.onPointerMove({ ...this.pointer, mode: this.mode });
    }
  }
  
  emitPress() {
    if (this.pointer.isPressed) {
      if (this.callbacks.onPointerDown) {
        this.callbacks.onPointerDown({ ...this.pointer, mode: this.mode });
      }
    } else {
      if (this.callbacks.onPointerUp) {
        this.callbacks.onPointerUp({ ...this.pointer, mode: this.mode });
      }
    }
  }
  
  emitGesture() {
    if (this.callbacks.onGestureChange) {
      this.callbacks.onGestureChange(this.currentGesture);
    }
  }
  
  emitStatus(state, message) {
    if (this.callbacks.onStatusChange) {
      this.callbacks.onStatusChange(state, message);
    }
  }
  
  /**
   * 获取当前指针位置
   */
  getPointer() {
    return { ...this.pointer };
  }
  
  /**
   * 销毁
   */
  dispose() {
    this.disableHandTracking();
    this.callbacks = {};
  }
}
