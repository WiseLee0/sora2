import { useTaskStore } from '@/store/taskStore'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { LazyVideo } from '@/components/LazyVideo'
import {
  Video,
  Image,
  LayoutGrid,
  Users,
  Wand2,
  Trash2,
  Download,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
} from 'lucide-react'
import type { LocalTask } from '@/api/types'

const typeIcons = {
  'text-to-video': Video,
  'image-to-video': Image,
  storyboard: LayoutGrid,
  'character-cameo': Users,
  remix: Wand2,
}

const typeLabels = {
  'text-to-video': '文生视频',
  'image-to-video': '图生视频',
  storyboard: '故事板',
  'character-cameo': '角色客串',
  remix: 'Remix',
}

function getStatusInfo(task: LocalTask) {
  const status = task.status
  if (status === 'SUCCESS' || status === 'completed') {
    return {
      icon: CheckCircle,
      label: '已完成',
      color: 'text-green-500',
    }
  }
  if (status === 'FAILURE' || status === 'failed') {
    return {
      icon: XCircle,
      label: '失败',
      color: 'text-red-500',
    }
  }
  if (status === 'IN_PROGRESS' || status === 'in_progress') {
    return {
      icon: Loader2,
      label: '生成中',
      color: 'text-blue-500',
      spin: true,
    }
  }
  return {
    icon: Clock,
    label: '排队中',
    color: 'text-yellow-500',
  }
}

export function Home() {
  const { tasks, removeTask } = useTaskStore()
  console.log(tasks);
  

  const handleDownload = (url: string) => {
    window.open(url, '_blank')
  }

  if (tasks.length === 0) {
    return (
      <div className="text-center py-20">
        <Video className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold mb-2">暂无任务</h2>
        <p className="text-muted-foreground">
          使用左侧菜单开始创建视频
        </p>
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">任务列表</h1>

      <div className="grid gap-4">
        {tasks.map((task) => {
          const TypeIcon = typeIcons[task.type]
          const statusInfo = getStatusInfo(task)
          const StatusIcon = statusInfo.icon

          return (
            <Card key={task.id}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-muted">
                      <TypeIcon className="h-4 w-4" />
                    </div>
                    <div>
                      <CardTitle className="text-base">
                        {typeLabels[task.type]}
                      </CardTitle>
                      <p className="text-xs text-muted-foreground">
                        {new Date(task.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className={`flex items-center gap-1 ${statusInfo.color}`}>
                      <StatusIcon
                        className={`h-4 w-4 ${statusInfo.spin ? 'animate-spin' : ''}`}
                      />
                      <span className="text-sm">{statusInfo.label}</span>
                    </div>
                  </div>
                </div>
              </CardHeader>

              <CardContent>
                <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                  {task.prompt}
                </p>

                {(task.status === 'IN_PROGRESS' || task.status === 'in_progress') && (
                  <div className="mb-3">
                    <Progress value={task.progress} className="h-2" />
                    <p className="text-xs text-muted-foreground mt-1">
                      {task.progress}%
                    </p>
                  </div>
                )}

                {task.failReason && (
                  <p className="text-sm text-red-500 mb-3">{task.failReason}</p>
                )}

                {task.videoUrl && (
                  <div className="mb-3">
                    <LazyVideo
                      src={task.videoUrl}
                      className="w-full max-h-64"
                    />
                  </div>
                )}

                <div className="flex gap-2">
                  {task.videoUrl && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDownload(task.videoUrl!)}
                      >
                        <Download className="h-4 w-4 mr-1" />
                        下载
                      </Button>
                    </>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-destructive hover:text-destructive"
                    onClick={() => removeTask(task.id)}
                  >
                    <Trash2 className="h-4 w-4 mr-1" />
                    删除
                  </Button>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
