import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Loader2, LayoutGrid, Sparkles, Plus, Trash2, GripVertical } from 'lucide-react'
import { generateVideo, formatStoryboardPrompt } from '@/api/sora'
import { useTaskStore } from '@/store/taskStore'
import type { SoraModel, AspectRatio } from '@/api/types'

interface Shot {
  id: string
  duration: number
  scene: string
}

export function Storyboard() {
  const navigate = useNavigate()
  const { addTask } = useTaskStore()

  const [model, setModel] = useState<SoraModel>('sora-2')
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('9:16')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [shots, setShots] = useState<Shot[]>([
    { id: '1', duration: 3, scene: '' },
    { id: '2', duration: 3, scene: '' },
  ])

  const addShot = () => {
    const newShot: Shot = {
      id: Date.now().toString(),
      duration: 3,
      scene: '',
    }
    setShots([...shots, newShot])
  }

  const removeShot = (id: string) => {
    if (shots.length > 1) {
      setShots(shots.filter((s) => s.id !== id))
    }
  }

  const updateShot = (id: string, updates: Partial<Shot>) => {
    setShots(
      shots.map((s) => (s.id === id ? { ...s, ...updates } : s))
    )
  }

  const getTotalDuration = () => {
    return shots.reduce((sum, s) => sum + s.duration, 0)
  }

  const handleSubmit = async () => {
    const emptyShots = shots.filter((s) => !s.scene.trim())
    if (emptyShots.length > 0) {
      setError('请填写所有镜头的场景描述')
      return
    }

    const totalDuration = getTotalDuration()
    if (model === 'sora-2' && totalDuration > 10) {
      setError('Sora 2 标准版总时长不能超过 10 秒')
      return
    }
    if (model === 'sora-2-pro' && totalDuration > 25) {
      setError('Sora 2 Pro 版总时长不能超过 25 秒')
      return
    }

    setLoading(true)
    setError('')

    try {
      const prompt = formatStoryboardPrompt(shots)

      const result = await generateVideo({
        prompt,
        model,
        aspect_ratio: aspectRatio,
      })

      addTask({
        id: result.task_id,
        type: 'storyboard',
        prompt,
        status: 'NOT_START',
        progress: 0,
        apiVersion: 'v2',
      })

      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : '提交失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg bg-primary/10">
          <LayoutGrid className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">故事板视频</h1>
          <p className="text-muted-foreground">分镜头创作，精确控制每个场景</p>
        </div>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Sparkles className="h-5 w-5" />
              镜头编辑器
            </span>
            <span className="text-sm font-normal text-muted-foreground">
              总时长: {getTotalDuration()} 秒
            </span>
          </CardTitle>
          <CardDescription>
            每个镜头可设置时长和场景描述，系统会自动拼接生成完整视频
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {shots.map((shot, index) => (
            <div
              key={shot.id}
              className="flex gap-4 p-4 rounded-lg border bg-muted/30"
            >
              <div className="flex items-center text-muted-foreground">
                <GripVertical className="h-5 w-5" />
              </div>

              <div className="flex-1 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium">镜头 {index + 1}</span>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-destructive hover:text-destructive"
                    onClick={() => removeShot(shot.id)}
                    disabled={shots.length === 1}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>

                <div className="grid grid-cols-4 gap-4">
                  <div className="space-y-1">
                    <Label className="text-xs">时长 (秒)</Label>
                    <Input
                      type="number"
                      min={1}
                      max={10}
                      value={shot.duration}
                      onChange={(e) =>
                        updateShot(shot.id, {
                          duration: parseInt(e.target.value) || 1,
                        })
                      }
                    />
                  </div>
                  <div className="col-span-3 space-y-1">
                    <Label className="text-xs">场景描述</Label>
                    <Textarea
                      placeholder="描述这个镜头的内容..."
                      className="min-h-[60px]"
                      value={shot.scene}
                      onChange={(e) =>
                        updateShot(shot.id, { scene: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}

          <Button variant="outline" className="w-full" onClick={addShot}>
            <Plus className="h-4 w-4 mr-2" />
            添加镜头
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>生成设置</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>模型</Label>
              <Select value={model} onValueChange={(v) => setModel(v as SoraModel)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sora-2">Sora 2 (最长 10 秒)</SelectItem>
                  <SelectItem value="sora-2-pro">Sora 2 Pro (最长 25 秒)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>画面比例</Label>
              <Select
                value={aspectRatio}
                onValueChange={(v) => setAspectRatio(v as AspectRatio)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="16:9">横屏 (16:9)</SelectItem>
                  <SelectItem value="9:16">竖屏 (9:16)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <Button
            className="w-full"
            size="lg"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                提交中...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                开始生成
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
