import CalmCollectiveApp from './CalmCollectiveApp'
import { getGalleryPhotos } from '@/lib/gallery'

export default async function HomePage() {
  const galleryPhotos = await getGalleryPhotos()
  return <CalmCollectiveApp galleryPhotos={galleryPhotos} />
}
