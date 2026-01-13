import { useState, useRef } from 'react'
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Loader2, Image, Sparkles, Upload, X, Link } from 'lucide-react'
import { generateVideo, fileToBase64 } from '@/api/sora'
import { useTaskStore } from '@/store/taskStore'
import type { SoraModel, AspectRatio, Duration } from '@/api/types'

export function ImageToVideo() {
  const navigate = useNavigate()
  const { addTask } = useTaskStore()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [prompt, setPrompt] = useState('')
  const [model, setModel] = useState<SoraModel>('sora-2')
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('9:16')
  const [duration, setDuration] = useState<Duration>('10')
  const [hd, setHd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // 图片相关
  const [imageTab, setImageTab] = useState<'upload' | 'url'>('upload')
  const [imageUrl, setImageUrl] = useState('')
  const [uploadedImage, setUploadedImage] = useState<{
    file: File
    preview: string
  } | null>(null)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const preview = URL.createObjectURL(file)
      setUploadedImage({ file, preview })
    }
  }

  const clearImage = () => {
    setUploadedImage(null)
    setImageUrl('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleSubmit = async () => {
    if (!prompt.trim()) {
      setError('请输入提示词')
      return
    }

    const hasImage =
      (imageTab === 'upload' && uploadedImage) ||
      (imageTab === 'url' && imageUrl.trim())

    if (!hasImage) {
      setError('请上传图片或输入图片 URL')
      return
    }

    setLoading(true)
    setError('')

    try {
      let images: string[] = []

      if (imageTab === 'upload' && uploadedImage) {
        const base64 = await fileToBase64(uploadedImage.file)
        images = [base64]
      } else if (imageTab === 'url' && imageUrl.trim()) {
        images = [imageUrl.trim()]
      }

      const result = await generateVideo({
        prompt: prompt.trim(),
        model,
        aspect_ratio: aspectRatio,
        duration: model === 'sora-2-pro' ? duration : '10',
        hd: model === 'sora-2-pro' ? hd : undefined,
        images,
      })

      addTask({
        id: result.task_id,
        type: 'image-to-video',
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
          <Image className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">图生视频</h1>
          <p className="text-muted-foreground">上传图片，让它动起来</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            图片转视频
          </CardTitle>
          <CardDescription>
            上传一张图片，描述您希望图片如何运动
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* 图片输入 */}
          <div className="space-y-2">
            <Label>参考图片</Label>
            <Tabs value={imageTab} onValueChange={(v) => setImageTab(v as 'upload' | 'url')}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="upload">
                  <Upload className="h-4 w-4 mr-2" />
                  上传图片
                </TabsTrigger>
                <TabsTrigger value="url">
                  <Link className="h-4 w-4 mr-2" />
                  图片 URL
                </TabsTrigger>
              </TabsList>

              <TabsContent value="upload" className="mt-4">
                {uploadedImage ? (
                  <div className="relative">
                    <img
                      src={uploadedImage.preview}
                      alt="Preview"
                      className="w-full max-h-64 object-contain rounded-lg bg-muted"
                    />
                    <Button
                      size="icon"
                      variant="destructive"
                      className="absolute top-2 right-2"
                      onClick={clearImage}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <div
                    className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">
                      点击上传图片，支持 JPG、PNG 格式
                    </p>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileSelect}
                />
              </TabsContent>

              <TabsContent value="url" className="mt-4">
                <Input
                  placeholder="输入图片 URL..."
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                />
                {imageUrl && (
                  <img
                    src={imageUrl}
                    alt="Preview"
                    className="mt-4 w-full max-h-64 object-contain rounded-lg bg-muted"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none'
                    }}
                  />
                )}
              </TabsContent>
            </Tabs>
          </div>

          {/* 提示词 */}
          <div className="space-y-2">
            <Label htmlFor="prompt">提示词</Label>
            <Textarea
              id="prompt"
              placeholder="描述图片中的内容如何运动，例如：人物缓缓转头微笑，背景轻微晃动..."
              className="min-h-[100px]"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
          </div>

          {/* 设置选项 */}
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
