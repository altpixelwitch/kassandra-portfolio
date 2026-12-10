import { revalidateTag } from 'next/cache'
import type { CollectionAfterChangeHook, CollectionConfig } from 'payload'
import { isPayloadAdmin } from '@/access/isPayloadAdmin'

/* Kass's performance videos, shown on the Performance page (Emma, 10 Dec:
   "a section on the admin page on its own… video upload and a caption option
   and title option"). Built like Poetry (collections/SpokenWord.ts), with the
   same player and automatic subtitles; Save puts it on the website. */
const refresh = () => {
  try {
    revalidateTag('performances', { expire: 0 })
  } catch {
    // saved by the subtitles job, outside a page request: nothing to refresh
  }
}

const idOf = (value: unknown) =>
  value && typeof value === 'object' ? (value as { id?: number | string }).id : (value as number | string | null)

/* a new or changed video gets its subtitles written automatically (Emma, 9 Dec) */
const subtitles: CollectionAfterChangeHook = async ({ doc, previousDoc, context }) => {
  if (context?.captions) return doc
  const video = idOf(doc.video)
  if (video && (video !== idOf(previousDoc?.video) || !String(doc.subtitles ?? '').trim())) {
    const { makeSubtitles } = await import('@/lib/captions')
    makeSubtitles(doc.id, 'performances')
  }
  return doc
}

export const Performances: CollectionConfig = {
  slug: 'performances',
  labels: {
    singular: { en: 'Performance Art', ru: 'Перформанс' },
    plural: { en: 'Performance Art', ru: 'Перформанс' },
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
      en: 'Upload a video, give it a title and a caption, and press Save. It goes straight onto the Performance Art page.',
      ru: 'Загрузите видео, добавьте название и подпись и нажмите «Сохранить». Оно сразу появится на странице «Перформанс».',
    },
    group: 'My Website',
    useAsTitle: 'title',
  },
  defaultSort: '_order',
  orderable: true,
  hooks: {
    afterChange: [refresh, subtitles],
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
      name: 'caption',
      type: 'textarea',
      label: { en: 'Caption', ru: 'Подпись' },
      admin: { rows: 4 },
    },
    {
      name: 'subtitles',
      type: 'textarea',
      label: { en: 'Subtitles (written automatically)', ru: 'Субтитры (создаются автоматически)' },
      admin: {
        rows: 10,
        description: {
          en: 'A few minutes after you save a new video, the website listens to it and writes what is said here, with the times. It is translated into every language for the CC button on the video. If a word is wrong, correct it here and press Save. Change the video, or empty this box and save, to have it written again.',
          ru: 'Через несколько минут после сохранения нового видео сайт прослушает его и запишет здесь сказанное, со временем. Это переводится на все языки для кнопки CC на видео. Если слово неверно, исправьте его здесь и нажмите «Сохранить». Замените видео или очистите поле и сохраните, чтобы записать заново.',
        },
      },
    },
    {
      name: 'subtitlesStatus',
      type: 'text',
      admin: { hidden: true },
    },
  ],
}
