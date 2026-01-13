import { useRef, useState, useEffect } from 'react'
import { cn } from '@/lib/utils'

interface LazyVideoProps {
  src: string
  className?: string
}

export function LazyVideo({ src, className }: LazyVideoProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
          observer.disconnect()
        }
      },
      {
        rootMargin: '100px',
        threshold: 0,
      }
    )

    if (containerRef.current) {
      observer.observe(containerRef.current)
    }

    return () => observer.disconnect()
  }, [])

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      {isVisible ? (
        <video
          src={src}
          controls
          className="w-full rounded-lg max-h-64 object-contain bg-black"
        />
      ) : (
        <div className="w-full h-40 bg-muted rounded-lg flex items-center justify-center">
          <span className="text-muted-foreground text-sm">滚动加载视频...</span>
        </div>
      )}
    </div>
  )
}
