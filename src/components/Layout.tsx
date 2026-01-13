import { NavLink, Outlet } from 'react-router-dom'
import {
  Video,
  Image,
  LayoutGrid,
  Users,
  Wand2,
  UserPlus,
  List,
  Trash2,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useTaskPolling } from '@/hooks/useTaskPolling'
import { Button } from './ui/button'
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
} from './ui/alert-dialog'

const navItems = [
  { to: '/', icon: List, label: '任务列表' },
  { to: '/text-to-video', icon: Video, label: '文生视频' },
  { to: '/image-to-video', icon: Image, label: '图生视频' },
  { to: '/storyboard', icon: LayoutGrid, label: '故事板' },
  { to: '/character-cameo', icon: Users, label: '角色客串' },
  { to: '/remix', icon: Wand2, label: 'Remix 编辑' },
  { to: '/characters', icon: UserPlus, label: '角色管理' },
]

export function Layout() {
  // 启动任务轮询
  useTaskPolling()

  const handleClearData = () => {
    localStorage.clear()
    window.location.reload()
  }

  return (
    <div className="flex h-screen bg-background">
      {/* 侧边栏 */}
      <aside className="w-64 border-r bg-card flex flex-col">
        <div className="p-6 border-b">
          <h1 className="text-xl font-bold">Sora2 创作</h1>
          <p className="text-sm text-muted-foreground mt-1">AI 视频生成平台</p>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )
              }
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" size="sm" className="w-full">
                <Trash2 className="h-4 w-4 mr-2" />
                一键清空数据
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>确认清空数据？</AlertDialogTitle>
                <AlertDialogDescription>
                  此操作将清空所有本地存储的任务记录和角色数据，且无法恢复。确定要继续吗？
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>取消</AlertDialogCancel>
                <AlertDialogAction onClick={handleClearData}>
                  确认清空
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </aside>

      {/* 主内容区 */}
      <main className="flex-1 overflow-auto">
        <div className="container max-w-5xl mx-auto p-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
