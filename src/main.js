/**
 * 拾光圣诞 · 主入口
 * 串联存储层、交互系统、Three.js 场景
 */

import { initDB, getAllPhotos, savePhoto, deletePhoto, clearAllData, getActiveScene, saveActiveScene, getStorageUsage } from './js/storage.js';
import { InteractionManager } from './js/interaction.js';
import { SceneManager } from './js/sceneManager.js';

// ===== 全局状态 =====
let sceneManager = null;
let interaction = null;
let currentPhotos = [];
let animationId = null;

// ===== DOM 引用 =====
const $ = (id) => document.getElementById(id);

// ===== 启动流程 =====
async function boot() {
  try {
    updateLoadingText('正在初始化存储...');
    await initDB();
    
    updateLoadingText('正在加载 Three.js...');
    initThree();
    
    updateLoadingText('正在加载交互系统...');
    initInteraction();
    
    updateLoadingText('正在恢复你的回忆...');
    await loadPhotos();
    
    updateLoadingText('正在准备好星光...');
    
    // 恢复上次的场景
    const savedScene = getActiveScene();
    sceneManager.activateScene(savedScene);
    
    updateLoadingText('');
    fadeOutLoading();
    
    // 启动渲染循环
    animate();
    
    // 绑定 UI 事件
    bindUIEvents();
    
    // 启动存储大小定时更新
    setInterval(updateStorageInfo, 5000);
    
  } catch (error) {
    console.error('启动失败:', error);
    $('loading-text').textContent = '启动失败: ' + error.message;
    $('loading-text').style.color = '#ff6b6b';
  }
}

function updateLoadingText(text) {
  $('loading-text').textContent = text;
}

function fadeOutLoading() {
  const overlay = $('loading-overlay');
  overlay.classList.add('fade-out');
  setTimeout(() => { overlay.style.display = 'none'; }, 800);
}

// ===== Three.js 初始化 =====
function initThree() {
  const canvas = $('three-canvas');
  interaction = new InteractionManager();
  sceneManager = new SceneManager(canvas, interaction);
  
  // FPS 更新回调
  sceneManager.onFpsUpdate = (fps) => {
    $('fps-value').textContent = fps;
  };
  
  // 星球数量更新
  setInterval(() => {
    const scene = sceneManager.getCurrentScene();
    if (scene?.planetCount !== undefined) {
      $('planet-count').textContent = scene.planetCount;
    } else {
      $('planet-count').textContent = currentPhotos.length;
    }
  }, 1000);
}

// ===== 交互系统初始化 =====
function initInteraction() {
  interaction.on('onPointerMove', (pointer) => {
    // 更新光标准星位置
    updateCursorTarget(pointer);
    
    // 转发给当前场景
    sceneManager.getCurrentScene()?.onPointerMove(pointer);
  });
  
  interaction.on('onPointerDown', (pointer) => {
    sceneManager.getCurrentScene()?.onPointerDown(pointer);
  });
  
  interaction.on('onPointerUp', (pointer) => {
    sceneManager.getCurrentScene()?.onPointerUp(pointer);
  });
  
  interaction.on('onGestureChange', (gesture) => {
    $('gesture-text').textContent = gestureLabel(gesture);
  });
  
  interaction.on('onStatusChange', (state, msg) => {
    updateHandStatus(state, msg);
  });
}

function gestureLabel(g) {
  const map = {
    'open_palm': '张开',
    'pinch': '捏合',
    'fist': '握拳',
    'none': '-'
  };
  return map[g] || g;
}

function updateHandStatus(state, msg) {
  const indicator = $('hand-status');
  const text = indicator.querySelector('.status-text');
  indicator.className = 'status-indicator' + (state === 'active' ? ' active' : state === 'loading' ? ' loading' : '');
  text.textContent = msg;
}

function updateCursorTarget(pointer) {
  const target = $('cursor-target');
  if (!target) return;
  
  if (pointer.isInside) {
    target.classList.remove('hidden');
    target.style.left = pointer.x + 'px';
    target.style.top = pointer.y + 'px';
  } else {
    target.classList.add('hidden');
  }
}

// ===== 照片管理 =====
async function loadPhotos() {
  currentPhotos = await getAllPhotos();
  
  // 通知所有场景
  await sceneManager.loadPhotos(currentPhotos);
  
  // 更新 UI
  renderPhotoList();
}

function renderPhotoList() {
  const list = $('photos-list');
  const count = $('photo-count');
  
  list.innerHTML = '';
  count.textContent = currentPhotos.length;
  
  if (currentPhotos.length === 0) {
    list.innerHTML = '<div style="color:#666;font-size:11px;">还没有照片，点击上方按钮上传</div>';
    return;
  }
  
  for (const photo of currentPhotos) {
    const container = document.createElement('div');
    container.className = 'photo-thumb-container';
    
    const thumb = document.createElement('img');
    thumb.className = 'photo-thumb';
    thumb.src = photo.dataUrl;
    thumb.title = photo.name || photo.id;
    
    // 点击缩略图也可以放大
    thumb.addEventListener('click', () => showPhotoModal(photo));
    
    // 删除按钮
    const del = document.createElement('button');
    del.className = 'photo-thumb-delete';
    del.textContent = '✕';
    del.title = '删除';
    del.addEventListener('click', async (e) => {
      e.stopPropagation();
      if (confirm('确定要删除这张照片吗？')) {
        await deletePhoto(photo.id);
        currentPhotos = currentPhotos.filter(p => p.id !== photo.id);
        await sceneManager.loadPhotos(currentPhotos);
        renderPhotoList();
        updateStorageInfo();
      }
    });
    
    container.appendChild(thumb);
    container.appendChild(del);
    list.appendChild(container);
  }
}

async function handleFileUpload(files) {
  if (!files || files.length === 0) return;
  
  const uploaded = [];
  for (const file of files) {
    if (!file.type.startsWith('image/')) continue;
    try {
      const record = await savePhoto(file, { name: file.name });
      uploaded.push(record);
    } catch (e) {
      console.error('保存照片失败:', e);
    }
  }
  
  if (uploaded.length > 0) {
    currentPhotos = await getAllPhotos();
    await sceneManager.loadPhotos(currentPhotos);
    renderPhotoList();
    updateStorageInfo();
  }
}

// ===== 照片放大模态 =====
function showPhotoModal(photo) {
  const modal = $('photo-modal');
  const img = $('modal-image');
  img.src = photo.dataUrl;
  $('modal-caption').textContent = photo.name || '· 拾光圣诞 ·';
  modal.classList.remove('hidden');
  
  // 触发淡出动画
  const cursorTarget = $('cursor-target');
  if (cursorTarget) cursorTarget.classList.add('hidden');
}

function hidePhotoModal() {
  const modal = $('photo-modal');
  modal.classList.add('hidden');
  
  // 恢复光标
  if (interaction.mode === 'hand') {
    const target = $('cursor-target');
    if (target) target.classList.remove('hidden');
  }
}

// ===== 存储信息更新 =====
async function updateStorageInfo() {
  const info = await getStorageUsage();
  $('storage-info').textContent = info.kb + ' KB';
}

// ===== UI 事件绑定 =====
function bindUIEvents() {
  // 文件上传
  const fileInput = $('file-input');
  $('upload-btn').addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', (e) => handleFileUpload(e.target.files));
  
  // 拖拽上传
  document.addEventListener('dragover', (e) => {
    e.preventDefault();
    $('upload-btn').style.borderColor = '#ffd700';
  });
  document.addEventListener('dragleave', () => {
    $('upload-btn').style.borderColor = '';
  });
  document.addEventListener('drop', (e) => {
    e.preventDefault();
    $('upload-btn').style.borderColor = '';
    handleFileUpload(e.dataTransfer.files);
  });
  
  // 场景切换
  document.querySelectorAll('.scene-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const scene = btn.dataset.scene;
      document.querySelectorAll('.scene-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      sceneManager.activateScene(scene);
      saveActiveScene(scene);
    });
  });
  
  // 交互模式切换
  document.querySelectorAll('.toggle-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const mode = btn.dataset.mode;
      
      if (mode === 'hand') {
        // 请求摄像头权限
        $('hand-permission-modal').classList.remove('hidden');
      } else {
        interaction.disableHandTracking();
        document.querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('active'));
        document.querySelector('.toggle-btn[data-mode="mouse"]').classList.add('active');
        $('cursor-target').classList.add('hidden');
      }
    });
  });
  
  // 摄像头权限按钮
  $('enable-hand-btn').addEventListener('click', async () => {
    $('hand-permission-modal').classList.add('hidden');
    const success = await interaction.enableHandTracking();
    if (success) {
      document.querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('active'));
      document.querySelector('.toggle-btn[data-mode="hand"]').classList.add('active');
      $('hand-controls').style.display = 'block';
      $('cursor-target').classList.remove('hidden');
    }
  });
  
  $('cancel-hand-btn').addEventListener('click', () => {
    $('hand-permission-modal').classList.add('hidden');
  });
  
  // 照片模态关闭
  $('modal-close').addEventListener('click', hidePhotoModal);
  $('photo-modal').addEventListener('click', (e) => {
    if (e.target.id === 'photo-modal') hidePhotoModal();
  });
  
  // ESC 关闭模态
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') hidePhotoModal();
  });
  
  // 清除所有数据
  $('clear-all-btn').addEventListener('click', async () => {
    if (confirm('确定要清除所有数据吗？这将删除所有照片和场景状态，且不可恢复。')) {
      await clearAllData();
      currentPhotos = [];
      await sceneManager.loadPhotos([]);
      renderPhotoList();
      updateStorageInfo();
    }
  });
  
  // 移动端左侧面板折叠
  const leftPanel = $('left-panel');
  if ('ontouchstart' in window) {
    // 点击提示区域展开
    const tips = $('tips');
    if (tips) {
      tips.addEventListener('click', () => {
        leftPanel.classList.toggle('expanded');
      });
    }
  }
}

// ===== 渲染循环 =====
function animate() {
  animationId = requestAnimationFrame(animate);
  sceneManager.render();
  
  // 让相机轻微漂移增加沉浸感
  if (sceneManager.currentSceneName === 'starfield') {
    const t = performance.now() * 0.0001;
    sceneManager.camera.position.x = Math.sin(t) * 2;
    sceneManager.camera.position.y = Math.cos(t * 0.7) * 1;
    sceneManager.camera.lookAt(0, 0, 0);
  }
}

// ===== 启动 =====
boot().catch(console.error);
