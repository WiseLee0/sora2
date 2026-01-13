// Sora API 类型定义

// 通用类型
export type SoraModel = 'sora-2' | 'sora-2-pro'
export type AspectRatio = '16:9' | '9:16'
export type Duration = '10' | '15' | '25'

// 任务状态
export type TaskStatus = 'NOT_START' | 'IN_PROGRESS' | 'SUCCESS' | 'FAILURE'
export type VideoStatus = 'queued' | 'in_progress' | 'completed' | 'failed'

// 视频生成请求 (v2)
export interface VideoGenerationRequest {
  prompt: string
  model: SoraModel
  aspect_ratio?: AspectRatio
  hd?: boolean
  duration?: Duration
  images?: string[] // URL or base64
  character_url?: string
  character_timestamps?: string // "start,end"
  notify_hook?: string
  watermark?: boolean
  private?: boolean
}

// 视频生成响应 (v2)
export interface VideoGenerationResponse {
  task_id: string
}

// 任务查询响应 (v2)
export interface TaskQueryResponse {
  task_id: string
  platform: string
  action: string
  status: TaskStatus
  fail_reason?: string
  submit_time: number
  start_time?: number
  finish_time?: number
  progress: string
  data?: {
    output?: string | string[] // 视频URL（字符串或数组）
    [key: string]: unknown
  }
}

// 官方API创建视频请求 (v1)
export interface CreateVideoRequest {
  model: SoraModel
  prompt: string
  size?: '1280x720' | '720x1280' | '1792x1024' | '1024x1792'
  input_reference?: File | string
  seconds?: string
  watermark?: boolean
}

// 官方API视频响应 (v1)
export interface VideoResponse {
  id: string
  object: 'video'
  model: SoraModel
  status: VideoStatus
  progress: number
  created_at: number
  size?: string
  seconds?: string
  video_url?: string
  error?: string
  remixed_from_video_id?: string
}

// Remix请求
export interface RemixRequest {
  prompt: string
}

// 创建角色请求
export interface CreateCharacterRequest {
  url?: string
  from_task?: string
  timestamps: string // "start,end"
}

// 创建角色响应
export interface CreateCharacterResponse {
  id: string
  username: string
  permalink: string
  profile_picture_url: string
}

// 本地存储的任务类型
export interface LocalTask {
  id: string
  type: 'text-to-video' | 'image-to-video' | 'storyboard' | 'character-cameo' | 'remix'
  prompt: string
  status: TaskStatus | VideoStatus
  progress: number
  createdAt: number
  updatedAt: number
  videoUrl?: string
  failReason?: string
  apiVersion: 'v1' | 'v2'
}

// 本地存储的角色类型
export interface LocalCharacter {
  id: string
  username: string
  permalink: string
  profilePictureUrl: string
  createdAt: number
}
