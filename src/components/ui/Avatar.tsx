import { useEffect, useState } from 'react'
import { db } from '@/db/database'

interface AvatarProps {
  name: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}

const sizeMap = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-11 h-11 text-sm',
  lg: 'w-16 h-16 text-lg',
  xl: 'w-24 h-24 text-2xl',
}

export function Avatar({ name, size = 'md', className = '' }: AvatarProps) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null)

  useEffect(() => {
    let url: string
    db.profile.get(1).then((profile) => {
      if (profile?.avatarBlob) {
        url = URL.createObjectURL(profile.avatarBlob)
        setBlobUrl(url)
      }
    })
    return () => {
      if (url) URL.revokeObjectURL(url)
    }
  }, [])

  const initials = name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('')

  const classes = `${sizeMap[size]} rounded-full flex items-center justify-center flex-shrink-0 font-semibold ${className}`

  if (blobUrl) {
    return (
      <img
        src={blobUrl}
        alt={name}
        className={`${classes} object-cover`}
      />
    )
  }

  return (
    <div
      className={`${classes} bg-accent-glow border border-accent/30 text-accent`}
    >
      {initials || '?'}
    </div>
  )
}
