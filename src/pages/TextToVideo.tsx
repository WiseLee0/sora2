import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Loader2, Video, Sparkles } from 'lucide-react'
import { generateVideo } from '@/api/sora'
import { useTaskStore } from '@/store/taskStore'
import type { SoraModel, AspectRatio, Duration } from '@/api/types'

export function TextToVideo() {
  const navigate = useNavigate()
  const { addTask } = useTaskStore()

  const [prompt, setPrompt] = useState('')
  const [model, setModel] = useState<SoraModel>('sora-2')
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('9:16')
  const [duration, setDuration] = useState<Duration>('10')
  const [hd, setHd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async () => {
    if (!prompt.trim()) {
      setError('请输入提示词')
      return
    }

    setLoading(true)
    setError('')

    try {
      const result = await generateVideo({
        prompt: prompt.trim(),
        model,
        aspect_ratio: aspectRatio,
        duration: model === 'sora-2-pro' ? duration : '10',
        hd: model === 'sora-2-pro' ? hd : undefined,
      })

      addTask({
        id: result.task_id,
        type: 'text-to-video',
        prompt: prompt.trim(),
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
          <Video className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">文生视频</h1>
          <p className="text-muted-foreground">输入提示词，生成 AI 视频</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            创建视频
          </CardTitle>
          <CardDescription>
            详细描述您想要生成的视频内容，包括场景、动作、风格等
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* 提示词 */}
          <div className="space-y-2">
            <Label htmlFor="prompt">提示词</Label>
            <Textarea
              id="prompt"
              placeholder="例如：一只可爱的金毛犬在阳光明媚的草地上奔跑，背景是蓝天白云..."
              className="min-h-[120px]"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
          </div>

          {/* 模型和比例 */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>模型</Label>
              <Select value={model} onValueChange={(v) => setModel(v as SoraModel)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sora-2">Sora 2 (标准)</SelectItem>
                  <SelectItem value="sora-2-pro">Sora 2 Pro (高级)</SelectItem>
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

          {/* Pro 专属选项 */}
          {model === 'sora-2-pro' && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>视频时长</Label>
                <Select value={duration} onValueChange={(v) => setDuration(v as Duration)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">10 秒</SelectItem>
                    <SelectItem value="15">15 秒</SelectItem>
                    <SelectItem value="25">25 秒</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>清晰度</Label>
                <Select
                  value={hd ? 'hd' : 'sd'}
                  onValueChange={(v) => setHd(v === 'hd')}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sd">标准清晰度</SelectItem>
                    <SelectItem value="hd">高清 (HD)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {error && (
            <p className="text-sm text-red-500">{error}</p>
          )}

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
