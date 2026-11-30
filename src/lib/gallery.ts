import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

export interface PublicGalleryPhoto {
  id: string
  title: string
  alt: string
  url: string
  width: number
  height: number
  tall: boolean
}

export const getGalleryPhotos = unstable_cache(
  async (): Promise<PublicGalleryPhoto[]> => {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection: 'gallery-photos',
      depth: 1,
      limit: 100,
      overrideAccess: false,
      sort: 'sortOrder',
    })

    return docs.flatMap((item) => {
      const media = typeof item.photo === 'object' ? item.photo : null
      if (!media?.url) return []

      return [{
        id: String(item.id),
        title: item.title,
        alt: media.alt || item.title,
        url: media.url,
        width: media.width || 1200,
        height: media.height || 800,
        tall: item.displaySize === 'tall',
      }]
    })
  },
  ['gallery-photos-v1'],
  { tags: ['gallery-photos'] },
)
