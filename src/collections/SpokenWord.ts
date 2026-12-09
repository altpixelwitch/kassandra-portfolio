import { revalidateTag } from 'next/cache'
import type { CollectionConfig } from 'payload'
import { isPayloadAdmin } from '@/access/isPayloadAdmin'

/* Kass's spoken word videos, shown on the Poetry page (Emmi, 8 Dec: "she
   wants to be able to just upload spoken word videos"). Just a video, a
   title and a synopsis (Emmi, 8 Dec); Save puts it on the website. */
const refresh = () => {
  revalidateTag('spoken-word', { expire: 0 })
}

export const SpokenWord: CollectionConfig = {
  slug: 'spoken-word',
  labels: {
    singular: { en: 'Poem', ru: 'Стихотворение' },
    plural: { en: 'Poetry', ru: 'Поэзия' },
  },
  access: {
    create: isPayloadAdmin,
    delete: isPayloadAdmin,
    /* no drafts: Save puts a video straight on the website */
    read: () => true,
    update: isPayloadAdmin,
  },
  admin: {
    defaultColumns: ['title', 'updatedAt'],
    description: {
      en: 'Upload a video, give it a title and a synopsis, and press Save. It goes straight onto the Poetry page.',
      ru: 'Загрузите видео, добавьте название и описание и нажмите «Сохранить». Оно сразу появится на странице «Поэзия».',
    },
    group: 'My Website',
    useAsTitle: 'title',
  },
  defaultSort: '_order',
  orderable: true,
  hooks: {
    afterChange: [refresh],
    afterDelete: [refresh],
  },
  fields: [
    {
      name: 'video',
      type: 'upload',
      relationTo: 'media',
      required: true,
      label: { en: 'Video', ru: 'Видео' },
      filterOptions: { mimeType: { contains: 'video' } },
      admin: {
        description: {
          en: 'Upload the video (MP4 works everywhere).',
          ru: 'Загрузите видео (MP4 работает везде).',
        },
      },
    },
    {
      name: 'title',
      type: 'text',
      required: true,
      label: { en: 'Title', ru: 'Название' },
    },
    {
      name: 'synopsis',
      type: 'textarea',
      label: { en: 'Synopsis', ru: 'Описание' },
      admin: { rows: 4 },
    },
  ],
}
