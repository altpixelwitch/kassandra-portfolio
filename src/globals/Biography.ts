import { revalidateTag } from 'next/cache'
import type { GlobalConfig } from 'payload'
import { isPayloadAdminGlobal } from '@/access/isPayloadAdmin'
import { ABOUT_QUESTIONS_DEFAULT, HOMEPAGE_ABOUT_DEFAULT } from './homepageAboutDefault'

export const Biography: GlobalConfig = {
  slug: 'biography',
  label: { en: 'About me', ru: 'Обо мне' },
  access: {
    read: () => true,
    update: isPayloadAdminGlobal,
  },
  admin: {
    description: {
      en: 'Your photo in the gold frame, your words, what you do, and the questions on the About page.',
      ru: 'Фото в золотой раме, ваш текст, чем вы занимаетесь и вопросы на странице «Обо мне».',
    },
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
    /* shown again (Emmi, 8 Dec): the line under her name, in the menus and
       on the Films page. The built-in translator only knows the original
       wording, so a changed line shows in English in every language. */
    {
      name: 'roles',
      type: 'text',
      label: { en: 'What you do', ru: 'Чем вы занимаетесь' },
      admin: {
        placeholder: 'Filmmaker · Poet · Performance Artist · Actor · Writer',
        description: {
          en: 'The line under your name and in the menu. Leave it empty to keep “Filmmaker · Poet · Performance Artist · Actor · Writer”. If you change it, it shows in English in the other languages.',
          ru: 'Строка под вашим именем и в меню. Оставьте пустой, чтобы осталось «Filmmaker · Poet · Performance Artist · Actor · Writer». Если её изменить, на других языках она будет по-английски.',
        },
      },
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
            // folded, each showing its question, so the page stays short
            initCollapsed: true,
            components: { RowLabel: '/components/admin/QuestionRowLabel' },
            description: {
              en: 'Each one is a question with its answer, shown on the About page in this order. Click a question to open it. Change the words, drag to reorder, or add and remove questions.',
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
    afterChange: [() => revalidateTag('biography', { expire: 0 })],
  },
  versions: {
    drafts: {
      autosave: true,
      validate: false,
    },
  },
}
