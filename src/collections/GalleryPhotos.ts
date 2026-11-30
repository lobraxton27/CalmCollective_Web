import { revalidateTag } from 'next/cache'
import type { Access, CollectionConfig } from 'payload'

const isPayloadAdmin: Access = ({ req }) => req.user?.collection === 'admins'

function invalidateGallery() {
  revalidateTag('gallery-photos', { expire: 0 })
}

export const GalleryPhotos: CollectionConfig = {
  slug: 'gallery-photos',
  access: {
    create: isPayloadAdmin,
    delete: isPayloadAdmin,
    read: () => true,
    update: isPayloadAdmin,
  },
  admin: {
    defaultColumns: ['title', 'photo', 'displaySize', 'sortOrder'],
    group: 'Community',
    useAsTitle: 'title',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'photo',
      type: 'upload',
      relationTo: 'media',
      required: true,
    },
    {
      name: 'displaySize',
      type: 'select',
      defaultValue: 'standard',
      options: [
        { label: 'Standard', value: 'standard' },
        { label: 'Tall', value: 'tall' },
      ],
    },
    {
      name: 'sortOrder',
      type: 'number',
      defaultValue: 0,
      admin: {
        description: 'Lower numbers appear first in the gallery.',
        position: 'sidebar',
      },
    },
  ],
  hooks: {
    afterChange: [() => invalidateGallery()],
    afterDelete: [() => invalidateGallery()],
  },
}
