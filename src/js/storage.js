/**
 * 数据持久化层
 * 使用 IndexedDB 存储照片（Blob）和场景状态
 * 预留后端 API 接口，方便后续切换到云服务
 */

import { openDB } from 'idb';

const DB_NAME = 'ChristmasMemoriesDB';
const DB_VERSION = 1;
const STORE_PHOTOS = 'photos';
const STORE_SCENE = 'scene_state';

let dbInstance = null;

/**
 * 初始化数据库
 */
export async function initDB() {
  if (dbInstance) return dbInstance;
  
  dbInstance = await openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // 照片存储：key 为 photoId，value 包含 blob 和元信息
      if (!db.objectStoreNames.contains(STORE_PHOTOS)) {
        const photosStore = db.createObjectStore(STORE_PHOTOS, { keyPath: 'id' });
        photosStore.createIndex('createdAt', 'createdAt');
      }
      // 场景状态存储：key 为 sceneName，value 包含星球位置等
      if (!db.objectStoreNames.contains(STORE_SCENE)) {
        db.createObjectStore(STORE_SCENE, { keyPath: 'scene' });
      }
    }
  });
  
  return dbInstance;
}

/**
 * 将 Blob 转换为 base64
 */
function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * 将 base64 转换为 Blob
 */
function base64ToBlob(base64) {
  const arr = base64.split(',');
  const mime = arr[0].match(/:(.*?);/)[1];
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new Blob([u8arr], { type: mime });
}

/**
 * ===== 照片 CRUD =====
 */

/**
 * 保存一张照片
 * @param {File|Blob} file - 照片文件
 * @param {Object} metadata - 额外元数据
 * @returns {Object} 保存的记录 { id, blob, dataUrl, createdAt, ... }
 */
export async function savePhoto(file, metadata = {}) {
  await initDB();
  
  const id = metadata.id || `photo_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const dataUrl = await blobToBase64(file);
  
  const record = {
    id,
    blob: file instanceof Blob ? file : new Blob([file]),
    dataUrl,
    name: metadata.name || file.name || 'photo',
    type: metadata.type || file.type || 'image/jpeg',
    createdAt: Date.now(),
    // 星球位置（在场景中的位置，由场景模块更新）
    scenePositions: metadata.scenePositions || {},
    rotation: metadata.rotation || 0,
    scale: metadata.scale || 1,
    ...metadata
  };
  
  await dbInstance.put(STORE_PHOTOS, record);
  return record;
}

/**
 * 获取所有照片（轻量版本，不含 blob）
 */
export async function getAllPhotos() {
  await initDB();
  const records = await dbInstance.getAll(STORE_PHOTOS);
  // 只返回 dataUrl 和元信息，不返回大 Blob
  return records.map(r => ({
    id: r.id,
    dataUrl: r.dataUrl,
    name: r.name,
    createdAt: r.createdAt,
    scenePositions: r.scenePositions || {},
    rotation: r.rotation || 0,
    scale: r.scale || 1
  }));
}

/**
 * 根据 ID 获取单张照片的完整信息
 */
export async function getPhoto(id) {
  await initDB();
  return await dbInstance.get(STORE_PHOTOS, id);
}

/**
 * 更新照片的场景位置
 */
export async function updatePhotoPosition(id, scene, position) {
  await initDB();
  const record = await dbInstance.get(STORE_PHOTOS, id);
  if (!record) return false;
  
  record.scenePositions = record.scenePositions || {};
  record.scenePositions[scene] = position;
  
  await dbInstance.put(STORE_PHOTOS, record);
  return true;
}

/**
 * 更新照片属性（旋转、缩放等）
 */
export async function updatePhotoTransform(id, transform) {
  await initDB();
  const record = await dbInstance.get(STORE_PHOTOS, id);
  if (!record) return false;
  
  Object.assign(record, transform);
  await dbInstance.put(STORE_PHOTOS, record);
  return true;
}

/**
 * 删除一张照片
 */
export async function deletePhoto(id) {
  await initDB();
  await dbInstance.delete(STORE_PHOTOS, id);
  return true;
}

/**
 * ===== 场景状态 CRUD =====
 */

/**
 * 保存场景全局状态
 */
export async function saveSceneState(scene, state) {
  await initDB();
  await dbInstance.put(STORE_SCENE, {
    scene,
    state,
    updatedAt: Date.now()
  });
}

/**
 * 获取场景全局状态
 */
export async function getSceneState(scene) {
  await initDB();
  const record = await dbInstance.get(STORE_SCENE, scene);
  return record ? record.state : null;
}

/**
 * ===== 全局操作 =====
 */

/**
 * 保存当前激活场景
 */
export async function saveActiveScene(sceneName) {
  localStorage.setItem('activeScene', sceneName);
}

export function getActiveScene() {
  return localStorage.getItem('activeScene') || 'starfield';
}

/**
 * 获取存储使用量估算（KB）
 */
export async function getStorageUsage() {
  try {
    const photos = await getAllPhotos();
    // 粗略估算 base64 数据大小
    let total = 0;
    photos.forEach(p => {
      if (p.dataUrl) {
        // base64 转储估算
        total += Math.round((p.dataUrl.length * 3) / 4);
      }
    });
    
    // 加上 localStorage
    let lsSize = 0;
    for (let key in localStorage) {
      lsSize += localStorage[key].length;
    }
    
    total += lsSize;
    return {
      bytes: total,
      kb: (total / 1024).toFixed(1),
      mb: (total / 1024 / 1024).toFixed(2)
    };
  } catch (e) {
    return { bytes: 0, kb: '0', mb: '0' };
  }
}

/**
 * 清除所有数据
 */
export async function clearAllData() {
  await initDB();
  await dbInstance.clear(STORE_PHOTOS);
  await dbInstance.clear(STORE_SCENE);
  localStorage.removeItem('activeScene');
  return true;
}

/**
 * ===== 后端 API 接口（预留） =====
 * 可以后续实现真正的云同步
 */

export const BackendAPI = {
  // 这些函数是占位符，后续可以接入真实后端
  async syncPhotos(photos) {
    // TODO: 实现与后端同步照片
    console.log('[BackendAPI] syncPhotos', photos.length, 'photos (placeholder)');
    return { success: true };
  },
  
  async uploadPhoto(file) {
    // TODO: 实现照片上传到后端
    console.log('[BackendAPI] uploadPhoto (placeholder)');
    return { url: '', id: '' };
  },
  
  async fetchPhotos() {
    // TODO: 实现从后端拉取照片
    console.log('[BackendAPI] fetchPhotos (placeholder)');
    return [];
  }
};
