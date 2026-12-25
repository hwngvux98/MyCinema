'use client'
import { useSyncExternalStore } from 'react'
import { EMPTY, parse, type Library } from './library'

const KEY = 'mycinema:v1'
let current: Library | null = null
const listeners = new Set<() => void>()

function read(): Library {
  if (!current) {
    try {
      current = parse(localStorage.getItem(KEY))
    } catch {
      current = EMPTY // trình duyệt chặn lưu trữ: vẫn dùng được tới khi đóng tab
    }
  }
  return current
}

export function updateLibrary(change: (lib: Library) => Library) {
  current = change(read())
  try {
    localStorage.setItem(KEY, JSON.stringify(current))
  } catch {}
  listeners.forEach(l => l())
}

function onStorage(e: StorageEvent) {
  if (e.key !== KEY && e.key !== null) return
  current = null
  listeners.forEach(l => l())
}

function subscribe(listener: () => void) {
  if (!listeners.size) addEventListener('storage', onStorage)
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (!listeners.size) removeEventListener('storage', onStorage)
  }
}

/** null khi trang chưa chạy xong trên trình duyệt */
export const useLibrary = () => useSyncExternalStore<Library | null>(subscribe, read, () => null)
export const readLibrary = read
