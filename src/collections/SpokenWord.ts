import { revalidateTag } from 'next/cache'
import type { CollectionConfig } from 'payload'
import { isPayloadAdmin } from '@/access/isPayloadAdmin'

/* Kass's spoken word videos, shown on the Poetry page (Emmi, 8 Dec: "she
   wants to be able to just upload spoken word videos"). A video, a title
   and a few optional lines; Save puts it on the website. */
const refresh = () => {
  revalidateTag('spoken-word', { expire: 0 })
}

export const SpokenWord: CollectionConfig = {
  slug: 'spoken-word',
  labels: {
    singular: { en: 'Spoken word video', ru: 'Видео со стихами' },
    plural: { en: 'Spoken word', ru: 'Стихи на видео' },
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
      en: 'Your spoken word videos, shown on the Poetry page. Drag the rows to change their order.',
      ru: 'Ваши видео со стихами на странице «Поэзия». Перетаскивайте строки, чтобы изменить порядок.',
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
      name: 'about',
      type: 'textarea',
      label: { en: 'A few words (optional)', ru: 'Несколько слов (необязательно)' },
      admin: {
        rows: 3,
        description: {
          en: 'Shown under the title. Leave empty if you like.',
          ru: 'Показывается под названием. Можно оставить пустым.',
        },
      },
    },
  ],
}
