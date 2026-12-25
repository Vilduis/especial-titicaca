import { useSyncExternalStore } from 'react'

// What the story waits for before it opens, weighted by how long each takes.
// Every task is known up front, so the bar never moves backwards; tasks that
// do not apply (no 3D world) are completed by whoever decides that.
const weights = {
  fonts: 1,
  cover: 1,
  world: 1,
  terrain: 3,
  imagery: 4,
  firstFrame: 1,
  street: 1,
} as const
export type LoadingTask = keyof typeof weights

const total = Object.values(weights).reduce((sum, weight) => sum + weight, 0)
const done = new Set<LoadingTask>()
let progress = 0
const listeners = new Set<() => void>()

export function completeTask(...tasks: LoadingTask[]) {
  let changed = false
  for (const task of tasks) if (!done.has(task)) { done.add(task); changed = true }
  if (!changed) return
  progress = [...done].reduce((sum, task) => sum + weights[task], 0) / total
  listeners.forEach((listener) => listener())
}

/** Resolves the task when the promise settles, whatever its outcome. */
export function trackTask<T>(task: LoadingTask, promise: Promise<T>) {
  void promise.finally(() => completeTask(task)).catch(() => undefined)
  return promise
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}
/** Share of the loading work finished, 0 → 1. */
export const useLoadingProgress = () => useSyncExternalStore(subscribe, () => progress, () => 0)
