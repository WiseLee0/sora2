import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Loader2, Wand2, Sparkles, Video } from 'lucide-react'
import { remixVideo } from '@/api/sora'
import { useTaskStore } from '@/store/taskStore'
import { Link } from 'react-router-dom'

export function Remix() {
  const navigate = useNavigate()
  const { tasks, addTask } = useTaskStore()

  const [prompt, setPrompt] = useState('')
  const [selectedTaskId, setSelectedTaskId] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // 获取已完成的任务（使用v1 API的任务）
  const completedTasks = tasks.filter(
    (t) =>
      (t.status === 'SUCCESS' || t.status === 'completed') &&
      t.videoUrl
  )

  const handleSubmit = async () => {
    if (!selectedTaskId) {
      setError('请选择一个视频')
      return
    }

    if (!prompt.trim()) {
      setError('请输入编辑提示词')
      return
    }

    setLoading(true)
    setError('')

    try {
      const result = await remixVideo(selectedTaskId, {
        prompt: prompt.trim(),
      })

      addTask({
        id: result.id,
        type: 'remix',
        prompt: prompt.trim(),
        status: result.status,
        progress: result.progress,
        apiVersion: 'v1',
      })

      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : '提交失败')
    } finally {
      setLoading(false)
    }
  }

  const selectedTask = tasks.find((t) => t.id === selectedTaskId)

  if (completedTasks.length === 0) {
    return (
      <div>
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 rounded-lg bg-primary/10">
            <Wand2 className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Remix 编辑</h1>
            <p className="text-muted-foreground">
              对已生成的视频进行二次编辑
            </p>
          </div>
        </div>

        <Card>
          <CardContent className="py-12 text-center">
            <Video className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">暂无可编辑的视频</h2>
            <p className="text-muted-foreground mb-6">
              请先生成视频，完成后可在此进行 Remix 编辑
            </p>
            <Button asChild>
              <Link to="/text-to-video">
                <Sparkles className="h-4 w-4 mr-2" />
                生成视频
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg bg-primary/10">
          <Wand2 className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Remix 编辑</h1>
          <p className="text-muted-foreground">
            对已生成的视频进行二次编辑
          </p>
        </div>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>选择视频</CardTitle>
          <CardDescription>
            选择一个已生成的视频作为 Remix 的基础
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {completedTasks.map((task) => (
              <div
                key={task.id}
                className={`rounded-lg border overflow-hidden cursor-pointer transition-all ${
                  selectedTaskId === task.id
                    ? 'ring-2 ring-primary'
                    : 'hover:border-muted-foreground'
                }`}
                onClick={() => setSelectedTaskId(task.id)}
              >
                {task.videoUrl && (
                  <video
                    src={task.videoUrl}
                    className="w-full h-32 object-cover bg-black"
                    muted
                  />
                )}
                <div className="p-3">
                  <p className="text-sm font-medium truncate">{task.prompt}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(task.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {selectedTask && selectedTask.videoUrl && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>原始视频</CardTitle>
          </CardHeader>
          <CardContent>
            <video
              src={selectedTask.videoUrl}
              controls
              className="w-full max-h-64 rounded-lg bg-black"
            />
            <p className="mt-2 text-sm text-muted-foreground">
              原始提示词: {selectedTask.prompt}
            </p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            编辑设置
          </CardTitle>
          <CardDescription>
            描述您想要对视频进行的修改
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="prompt">编辑提示词</Label>
            <Textarea
              id="prompt"
              placeholder="描述您想要的修改，例如：将背景换成夜晚、添加下雨效果..."
              className="min-h-[120px]"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <Button
            className="w-full"
            size="lg"
            onClick={handleSubmit}
            disabled={loading || !selectedTaskId}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                提交中...
              </>
            ) : (
              <>
                <Wand2 className="h-4 w-4 mr-2" />
                开始 Remix
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
