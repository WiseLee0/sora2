import { useEffect, useRef } from 'react'
import { useTaskStore } from '@/store/taskStore'
import { queryTaskV2, queryVideoV1 } from '@/api/sora'

const POLL_INTERVAL = 5000 // 5秒轮询一次

export function useTaskPolling() {
  const { tasks, updateTask, getPendingTasks } = useTaskStore()
  const intervalRef = useRef<number | null>(null)

  useEffect(() => {
    const pollTasks = async () => {
      const pendingTasks = getPendingTasks()

      for (const task of pendingTasks) {
        try {
          if (task.apiVersion === 'v2') {
            const result = await queryTaskV2(task.id)
            const progress = parseInt(result.progress) || 0

            const output = result.data?.output
            const videoUrl = Array.isArray(output) ? output[0] : output

            updateTask(task.id, {
              status: result.status,
              progress,
              failReason: result.fail_reason,
              videoUrl,
            })
          } else {
            const result = await queryVideoV1(task.id)

            updateTask(task.id, {
              status: result.status,
              progress: result.progress,
              failReason: result.error,
              videoUrl: result.video_url,
            })
          }
        } catch (error) {
          console.error(`Failed to poll task ${task.id}:`, error)
        }
      }
    }

    // 立即执行一次
    pollTasks()

    // 设置定时轮询
    intervalRef.current = window.setInterval(pollTasks, POLL_INTERVAL)

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [tasks.length, getPendingTasks, updateTask])
}
