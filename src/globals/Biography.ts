import { revalidateTag } from 'next/cache'
import type { GlobalConfig } from 'payload'
import { isPayloadAdminGlobal } from '@/access/isPayloadAdmin'
import { ABOUT_QUESTIONS_DEFAULT, HOMEPAGE_ABOUT_DEFAULT } from './homepageAboutDefault'

export const Biography: GlobalConfig = {
  slug: 'biography',
  label: { en: 'About Me', ru: 'Обо мне' },
  access: {
    read: () => true,
    update: isPayloadAdminGlobal,
  },
  admin: {
    description: 'Update your biography and the photograph inside the gold frame.',
    group: 'My Website',
    preview: () => '/preview/about',
  },
  fields: [
    {
      name: 'portrait',
      type: 'upload',
      relationTo: 'media',
      label: { en: 'My photo (in the gold frame)', ru: 'Моё фото (в золотой раме)' },
      admin: {
        description: { en: 'Click Upload to put a new photo in the gold frame.', ru: 'Нажмите «Загрузить», чтобы поставить новое фото в золотую раму.' },
      },
    },
    {
      name: 'basedIn',
      type: 'text',
      defaultValue: 'Paris',
      label: { en: 'Based in', ru: 'Где живёте' },
      admin: {
        description: {
          en: 'The city in green above your words. For example: Paris, or Los Angeles',
          ru: 'Город зелёным над вашим текстом. Например: Paris или Los Angeles',
        },
      },
    },
    {
      name: 'homepageAbout',
      type: 'textarea',
      defaultValue: HOMEPAGE_ABOUT_DEFAULT,
      label: { en: 'About me on the home page', ru: 'Обо мне на главной странице' },
      admin: {
        description: {
          en: 'The words about you on the home page. Leave an empty line between paragraphs. The first paragraph is the big one on the left.',
          ru: 'Текст о вас на главной странице. Между абзацами оставляйте пустую строку. Первый абзац — крупный, слева.',
        },
        rows: 14,
      },
    },
    {
      name: 'roles',
      type: 'text',
      label: 'Professional roles',
      // hidden (Emmi: About me is just the photo, where she's based and the words)
      admin: { hidden: true },
    },
    {
      name: 'shortBiography',
      type: 'textarea',
      label: { en: 'Short introduction', ru: 'Короткое вступление' },
      // hidden (Emmi: About me is just the photo, where she's based and the words)
      admin: { hidden: true },
    },
    {
      name: 'fullBiography',
      type: 'textarea',
      label: 'My biography',
      // hidden (Emmi: About me is just the photo, where she's based and the words)
      admin: { hidden: true },
    },
    {
      type: 'collapsible',
      label: { en: 'About page: questions and answers', ru: 'Страница «Обо мне»: вопросы и ответы' },
      admin: {
        initCollapsed: false,
      },
      fields: [
        {
          name: 'aboutStandfirst',
          type: 'text',
          label: 'Line beneath the About heading',
          admin: { hidden: true },
        },
        {
          name: 'aboutOpening',
          type: 'textarea',
          label: 'Opening paragraph',
          admin: { hidden: true },
        },
        {
          name: 'aboutChapters',
          type: 'array',
          label: { en: 'Questions and answers', ru: 'Вопросы и ответы' },
          labels: { singular: { en: 'Question', ru: 'Вопрос' }, plural: { en: 'Questions', ru: 'Вопросы' } },
          maxRows: 12,
          // the seven questions the About page asks now, with the gentle
          // placeholder under each, so Kass can change any of them
          defaultValue: ABOUT_QUESTIONS_DEFAULT,
          admin: {
            description: {
              en: 'Each one is a question with its answer, shown on the About page in this order. Change the words, drag to reorder, or add and remove questions.',
              ru: 'Каждый блок — вопрос и ответ, на странице «Обо мне» в этом порядке. Меняйте слова, перетаскивайте, добавляйте или удаляйте вопросы.',
            },
          },
          fields: [
            { name: 'heading', type: 'text', label: { en: 'Question', ru: 'Вопрос' }, required: true },
            { name: 'body', type: 'textarea', label: { en: 'Answer', ru: 'Ответ' }, required: true },
          ],
        },
        {
          name: 'aboutQuote',
          type: 'textarea',
          label: 'A line in your own words (optional)',
          admin: { hidden: true },
        },
      ],
    },
    {
      name: 'portraitPosition',
      type: 'select',
      defaultValue: 'center',
      label: 'Photograph position',
      options: [
        { label: 'Centre', value: 'center' },
        { label: 'Top', value: 'top' },
        { label: 'Bottom', value: 'bottom' },
      ],
      // hidden (Emmi: About me is just the photo, where she's based and the words)
      admin: { hidden: true },
    },
  ],
  hooks: {
    afterChange: [() => revalidateTag('biography', 'max')],
  },
  versions: {
    drafts: {
      autosave: true,
      validate: false,
    },
  },
}
