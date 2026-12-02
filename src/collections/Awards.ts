import { revalidateTag } from 'next/cache'
import type { CollectionConfig } from 'payload'
import { isPayloadAdmin, publicOrAdminRead } from '@/access/isPayloadAdmin'

const revalidateAwards = () => {
  revalidateTag('awards-list', 'max')
  revalidateTag('works-list', 'max')
}

export const Awards: CollectionConfig = {
  slug: 'awards',
  labels: {
    singular: { en: 'Festival or Award', ru: 'Фестиваль или награда' },
    plural: { en: 'Festivals & Awards', ru: 'Фестивали и награды' },
  },
  access: {
    create: isPayloadAdmin,
    delete: isPayloadAdmin,
    read: publicOrAdminRead,
    update: isPayloadAdmin,
  },
  admin: {
    defaultColumns: ['festivalName', 'year', 'recognition', 'film', '_status'],
    description: { en: 'Add festival selections, nominations, wins, and professional recognition.', ru: 'Добавляйте участие в фестивалях, номинации, победы и признание.' },
    group: 'My Website',
    listSearchableFields: ['festivalName', 'awardName', 'location'],
    useAsTitle: 'festivalName',
  },
  defaultSort: ['-year', 'sortOrder'],
  orderable: true,
  fields: [
    {
      name: 'festivalName',
      type: 'text',
      label: { en: 'Festival or recognition', ru: 'Фестиваль или признание' },
      required: true,
      admin: {
        description: { en: 'What is the festival, organisation, or recognition called?', ru: 'Как называется фестиваль, организация или награда?' },
      },
    },
    {
      name: 'location',
      type: 'text',
      label: { en: 'Location', ru: 'Место' },
      admin: {
        description: { en: 'Where did it take place? Optional.', ru: 'Где это было? Необязательно.' },
      },
    },
    {
      name: 'year',
      type: 'text',
      label: { en: 'Year', ru: 'Год' },
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'recognition',
      type: 'select',
      label: { en: 'Recognition', ru: 'Признание' },
      options: [
        { label: { en: 'Official Selection', ru: 'Официальный отбор' }, value: 'official-selection' },
        { label: { en: 'Nominee', ru: 'Номинант' }, value: 'nominee' },
        { label: { en: 'Winner', ru: 'Победитель' }, value: 'winner' },
        { label: { en: 'Honourable Mention', ru: 'Почётное упоминание' }, value: 'honourable-mention' },
        { label: { en: 'Other', ru: 'Другое' }, value: 'other' },
      ],
      admin: {
        description: { en: 'Choose the closest description.', ru: 'Выберите самое близкое описание.' },
        position: 'sidebar',
      },
    },
    {
      name: 'customRecognition',
      type: 'text',
      label: { en: 'Custom wording', ru: 'Свой вариант' },
      admin: {
        condition: (_, siblingData) => siblingData?.recognition === 'other',
        description: { en: 'Use your own wording.', ru: 'Напишите своими словами.' },
      },
    },
    {
      name: 'awardName',
      type: 'text',
      label: { en: 'Award name', ru: 'Название награды' },
      admin: {
        description: { en: 'For example, Best Director. Optional.', ru: 'Например: лучший режиссёр. Необязательно.' },
      },
    },
    {
      name: 'result',
      type: 'text',
      label: { en: 'Result or supporting detail', ru: 'Результат или подробность' },
      // hidden: not shown on the website, keeps the form short (Emmi)
      admin: { hidden: true },
    },
    {
      name: 'laurel',
      type: 'upload',
      relationTo: 'media',
      label: { en: 'Festival laurel or logo', ru: 'Лавры или логотип фестиваля' },
      // hidden: not shown on the website, keeps the form short (Emmi)
      admin: { hidden: true },
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      label: { en: 'Supporting image', ru: 'Дополнительное фото' },
      // hidden: not shown on the website, keeps the form short (Emmi)
      admin: { hidden: true },
    },
    {
      name: 'film',
      type: 'relationship',
      relationTo: 'works',
      label: { en: 'Related film', ru: 'Связанный фильм' },
      admin: {
        description: { en: 'Optional. Choose a film only when this recognition belongs to it.', ru: 'Необязательно. Выберите фильм, только если награда относится к нему.' },
      },
    },
    {
      name: 'showOnFilmPage',
      type: 'checkbox',
      defaultValue: true,
      label: { en: 'Show this on the related film page', ru: 'Показать на странице фильма' },
      admin: {
        condition: (_, siblingData) => Boolean(siblingData?.film),
      },
    },
    {
      name: 'website',
      type: 'text',
      label: { en: 'Festival website', ru: 'Сайт фестиваля' },
      validate: (value: null | string | undefined) => {
        if (!value) return true
        try {
          const url = new URL(value)
          return ['http:', 'https:'].includes(url.protocol) || 'Use a full http or https link.'
        } catch {
          return 'Use a full http or https link.'
        }
      },
      // hidden: not shown on the website, keeps the form short (Emmi)
      admin: { hidden: true },
    },
    {
      name: 'sortOrder',
      type: 'number',
      defaultValue: 0,
      label: { en: 'Display order', ru: 'Порядок' },
      // hidden to keep the form simple; the value is kept
      admin: { hidden: true },
    },
  ],
  hooks: {
    afterChange: [revalidateAwards],
    afterDelete: [revalidateAwards],
  },
  versions: {
    /* No autosave: with it, opening "Create new" first saves an empty draft,
       which the database refuses (no title yet), so the page stayed blank.
       Kass saves with Save draft or Publish instead, like Poetry & Writing. */
    drafts: {
      validate: false,
    },
    maxPerDoc: 50,
  },
}
