import { revalidateTag } from 'next/cache'
import type { GlobalConfig } from 'payload'
import { isPayloadAdminGlobal } from '@/access/isPayloadAdmin'
import { HOMEPAGE_ABOUT_DEFAULT } from './homepageAboutDefault'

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
      label: 'About page',
      admin: {
        // hidden (Emmi): About me is just the photo, where she's based and the words
        condition: () => false,
        description:
          'The longer, more personal portrait shown only on the About page. Until these are filled in, the page shows gentle placeholders.',
        initCollapsed: false,
      },
      fields: [
        {
          name: 'aboutStandfirst',
          type: 'text',
          label: 'Line beneath the About heading',
          admin: { description: 'A short line, for example: In her own words' },
        },
        {
          name: 'aboutOpening',
          type: 'textarea',
          label: 'Opening paragraph',
          admin: { description: 'Shown first, beneath the portrait.' },
        },
        {
          name: 'aboutChapters',
          type: 'array',
          label: 'Biography sections',
          labels: { singular: 'Section', plural: 'Sections' },
          maxRows: 8,
          admin: {
            description:
              'For example: who you are beyond your titles, your artistic philosophy, film, writing and performance, the questions in your work, and how you tell a story.',
          },
          fields: [
            { name: 'heading', type: 'text', label: 'Heading', required: true },
            { name: 'body', type: 'textarea', label: 'Text', required: true },
          ],
        },
        {
          name: 'aboutQuote',
          type: 'textarea',
          label: 'A line in your own words (optional)',
          admin: { description: 'Shown as a large quotation. Leave empty to hide it.' },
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
