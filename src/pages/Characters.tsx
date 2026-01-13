import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Loader2, UserPlus, Sparkles, Link, Hash, Trash2, Copy } from 'lucide-react'
import { createCharacter } from '@/api/sora'
import { useCharacterStore } from '@/store/characterStore'
import { useTaskStore } from '@/store/taskStore'

export function Characters() {
  const { characters, addCharacter, removeCharacter } = useCharacterStore()
  const { tasks } = useTaskStore()

  const [sourceType, setSourceType] = useState<'url' | 'task'>('task')
  const [videoUrl, setVideoUrl] = useState('')
  const [selectedTaskId, setSelectedTaskId] = useState('')
  const [startTime, setStartTime] = useState('1')
  const [endTime, setEndTime] = useState('3')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // 获取已完成的任务
  const completedTasks = tasks.filter(
    (t) => t.status === 'SUCCESS' || t.status === 'completed'
  )

  const handleCreate = async () => {
    const start = parseInt(startTime)
    const end = parseInt(endTime)

    if (end - start > 3 || end - start < 1) {
      setError('时间范围差值必须在 1-3 秒之间')
      return
    }

    if (sourceType === 'url' && !videoUrl.trim()) {
      setError('请输入视频 URL')
      return
    }

    if (sourceType === 'task' && !selectedTaskId) {
      setError('请选择一个任务')
      return
    }

    setLoading(true)
    setError('')

    try {
      const result = await createCharacter({
        url: sourceType === 'url' ? videoUrl.trim() : undefined,
        from_task: sourceType === 'task' ? selectedTaskId : undefined,
        timestamps: `${start},${end}`,
      })

      addCharacter({
        id: result.id,
        username: result.username,
        permalink: result.permalink,
        profilePictureUrl: result.profile_picture_url,
      })

      // 重置表单
      setVideoUrl('')
      setSelectedTaskId('')
      setStartTime('1')
      setEndTime('3')
    } catch (err) {
      setError(err instanceof Error ? err.message : '创建失败')
    } finally {
      setLoading(false)
    }
  }

  const copyUsername = (username: string) => {
    navigator.clipboard.writeText(`@{${username}}`)
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg bg-primary/10">
          <UserPlus className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">角色管理</h1>
          <p className="text-muted-foreground">
            从视频中提取角色，用于角色客串
          </p>
        </div>
      </div>

      {/* 创建角色 */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            创建角色
          </CardTitle>
          <CardDescription>
            从视频中提取非人物角色（物品、宠物、虚拟生物等）
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <Tabs value={sourceType} onValueChange={(v) => setSourceType(v as 'url' | 'task')}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="task">
                <Hash className="h-4 w-4 mr-2" />
                已有任务
              </TabsTrigger>
              <TabsTrigger value="url">
                <Link className="h-4 w-4 mr-2" />
                视频 URL
              </TabsTrigger>
            </TabsList>

            <TabsContent value="url" className="mt-4 space-y-4">
              <div className="space-y-2">
                <Label>视频 URL</Label>
                <Input
                  placeholder="输入包含角色的视频链接..."
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  注意：视频中不能包含真人，仅支持物品类角色
                </p>
              </div>
            </TabsContent>

            <TabsContent value="task" className="mt-4 space-y-4">
              <div className="space-y-2">
                <Label>选择任务</Label>
                {completedTasks.length > 0 ? (
                  <div className="grid gap-2 max-h-48 overflow-y-auto">
                    {completedTasks.map((task) => (
                      <div
                        key={task.id}
                        className={`p-3 rounded-lg border cursor-pointer transition-colors ${selectedTaskId === task.id
                            ? 'border-primary bg-primary/5'
                            : 'hover:border-muted-foreground'
                          }`}
                        onClick={() => setSelectedTaskId(task.id)}
                      >
                        <p className="text-sm font-medium truncate">
                          {task.prompt}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(task.createdAt).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground py-4 text-center">
                    暂无已完成的任务
                  </p>
                )}
              </div>
            </TabsContent>
          </Tabs>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>开始时间 (秒)</Label>
              <Input
                type="number"
                min={0}
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>结束时间 (秒)</Label>
              <Input
                type="number"
                min={1}
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
              />
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            选择角色在视频中出现的时间范围，差值必须在 1-3 秒之间
          </p>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <Button
            className="w-full"
            size="lg"
            onClick={handleCreate}
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                创建中...
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4 mr-2" />
                创建角色
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* 角色列表 */}
      <Card>
        <CardHeader>
          <CardTitle>我的角色</CardTitle>
          <CardDescription>
            在提示词中使用 @{'{username}'} 格式引用角色
          </CardDescription>
        </CardHeader>

        <CardContent>
          {characters.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              {characters.map((char) => (
                <div
                  key={char.id}
                  className="flex items-center gap-4 p-4 rounded-lg border"
                >
                  <img
                    src={char.profilePictureUrl}
                    alt={char.username}
                    className="w-16 h-16 rounded-lg object-cover bg-muted"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium">@{char.username}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {new Date(char.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => copyUsername(char.username)}
                      title="复制引用"
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-destructive hover:text-destructive"
                      onClick={() => removeCharacter(char.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <UserPlus className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>暂无角色</p>
              <p className="text-sm">创建角色后可在此查看和管理</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
