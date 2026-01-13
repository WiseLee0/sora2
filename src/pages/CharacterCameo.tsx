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
import { Loader2, Users, Sparkles, UserPlus } from 'lucide-react'
import { generateVideo } from '@/api/sora'
import { useTaskStore } from '@/store/taskStore'
import { useCharacterStore } from '@/store/characterStore'
import type { SoraModel, AspectRatio, Duration } from '@/api/types'
import { Link } from 'react-router-dom'

export function CharacterCameo() {
  const navigate = useNavigate()
  const { addTask } = useTaskStore()
  const { characters } = useCharacterStore()

  const [prompt, setPrompt] = useState('')
  const [model, setModel] = useState<SoraModel>('sora-2')
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('9:16')
  const [duration, setDuration] = useState<Duration>('10')
  const [selectedCharacters, setSelectedCharacters] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const insertCharacter = (username: string) => {
    const tag = `@{${username}} `
    setPrompt((prev) => prev + tag)
    if (!selectedCharacters.includes(username)) {
      setSelectedCharacters((prev) => [...prev, username])
    }
  }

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
      })

      addTask({
        id: result.task_id,
        type: 'character-cameo',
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

  if (characters.length === 0) {
    return (
      <div>
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 rounded-lg bg-primary/10">
            <Users className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">角色客串</h1>
            <p className="text-muted-foreground">
              使用已创建的角色生成视频
            </p>
          </div>
        </div>

        <Card>
          <CardContent className="py-12 text-center">
            <UserPlus className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">暂无可用角色</h2>
            <p className="text-muted-foreground mb-6">
              请先创建角色，然后才能使用角色客串功能
            </p>
            <Button asChild>
              <Link to="/characters">
                <UserPlus className="h-4 w-4 mr-2" />
                创建角色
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
          <Users className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">角色客串</h1>
          <p className="text-muted-foreground">
            使用已创建的角色生成视频
          </p>
        </div>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>选择角色</CardTitle>
          <CardDescription>
            点击角色头像可直接插入到提示词中
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            {characters.map((char) => (
              <div
                key={char.id}
                className={`flex flex-col items-center gap-2 p-3 rounded-lg cursor-pointer transition-colors ${
                  selectedCharacters.includes(char.username)
                    ? 'bg-primary/10 ring-2 ring-primary'
                    : 'bg-muted/50 hover:bg-muted'
                }`}
                onClick={() => insertCharacter(char.username)}
              >
                <img
                  src={char.profilePictureUrl}
                  alt={char.username}
                  className="w-16 h-16 rounded-lg object-cover"
                />
                <span className="text-xs font-medium">@{char.username}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            生成设置
          </CardTitle>
          <CardDescription>
            在提示词中使用 @{'{角色名}'} 格式引用选中的角色
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="prompt">提示词</Label>
            <Textarea
              id="prompt"
              placeholder="描述视频内容，使用 @{角色名} 引用角色..."
              className="min-h-[120px]"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
            {selectedCharacters.length > 0 && (
              <p className="text-xs text-muted-foreground">
                已选择角色: {selectedCharacters.map((u) => `@${u}`).join(', ')}
              </p>
            )}
          </div>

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

          {model === 'sora-2-pro' && (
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
          )}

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
