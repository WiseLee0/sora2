import apiClient from './client'
import type {
  VideoGenerationRequest,
  VideoGenerationResponse,
  TaskQueryResponse,
  VideoResponse,
  RemixRequest,
  CreateCharacterRequest,
  CreateCharacterResponse,
} from './types'

// ============ V2 API (逆向) ============

/**
 * 文生视频 / 图生视频 / 故事板视频 / 角色客串
 * POST /v2/videos/generations
 */
export async function generateVideo(params: VideoGenerationRequest): Promise<VideoGenerationResponse> {
  const response = await apiClient.post<VideoGenerationResponse>('/v2/videos/generations', params)
  return response.data
}

/**
 * 查询任务状态 (v2)
 * GET /v2/videos/generations/{task_id}
 */
export async function queryTaskV2(taskId: string): Promise<TaskQueryResponse> {
  const response = await apiClient.get<TaskQueryResponse>(`/v2/videos/generations/${taskId}`)
  return response.data
}

// ============ V1 API (官方) ============

/**
 * 创建视频 (官方API)
 * POST /v1/videos
 */
export async function createVideoV1(params: {
  model: string
  prompt: string
  size?: string
  seconds?: string
  watermark?: boolean
}): Promise<VideoResponse> {
  const response = await apiClient.post<VideoResponse>('/v1/videos', params)
  return response.data
}

/**
 * 查询视频进度 (v1)
 * GET /v1/videos/{task_id}
 */
export async function queryVideoV1(taskId: string): Promise<VideoResponse> {
  const response = await apiClient.get<VideoResponse>(`/v1/videos/${taskId}`)
  return response.data
}

/**
 * Remix 编辑视频
 * POST /v1/videos/{task_id}/remix
 */
export async function remixVideo(taskId: string, params: RemixRequest): Promise<VideoResponse> {
  const response = await apiClient.post<VideoResponse>(`/v1/videos/${taskId}/remix`, params)
  return response.data
}

// ============ 角色 API ============

/**
 * 创建角色
 * POST /sora/v1/characters
 */
export async function createCharacter(params: CreateCharacterRequest): Promise<CreateCharacterResponse> {
  const response = await apiClient.post<CreateCharacterResponse>('/sora/v1/characters', params)
  return response.data
}

// ============ 辅助函数 ============

/**
 * 格式化故事板提示词
 */
export function formatStoryboardPrompt(
  shots: Array<{ duration: number; scene: string }>
): string {
  return shots
    .map(
      (shot, index) =>
        `Shot ${index + 1}:\nduration: ${shot.duration}\nScene: ${shot.scene}`
    )
    .join('\n\n')
}

/**
 * 将文件转换为 base64
 */
export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = (error) => reject(error)
  })
}
