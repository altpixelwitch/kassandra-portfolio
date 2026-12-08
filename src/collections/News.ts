import { revalidateTag } from 'next/cache'
import type { CollectionConfig } from 'payload'
import { isPayloadAdmin, publicOrAdminRead } from '@/access/isPayloadAdmin'

const revalidateNews = ({
  doc,
  previousDoc,
}: {
  doc?: { slug?: null | string }
  previousDoc?: { slug?: null | string }
}) => {
  revalidateTag('news-list', { expire: 0 })
  if (previousDoc?.slug) revalidateTag(`news:${previousDoc.slug}`, { expire: 0 })
  if (doc?.slug) revalidateTag(`news:${doc.slug}`, { expire: 0 })
}

export const News: CollectionConfig = {
  slug: 'news',
  labels: {
    singular: { en: 'News Post', ru: 'Новость' },
    plural: { en: 'News', ru: 'Новости' },
  },
  access: {
    create: isPayloadAdmin,
    delete: isPayloadAdmin,
    read: publicOrAdminRead,
    update: isPayloadAdmin,
  },
  admin: {
    defaultColumns: ['headline', 'date', 'featured', '_status', 'updatedAt'],
    description: { en: 'Edit your existing news or drag the rows to change their display order.', ru: 'Редактируйте новости или перетаскивайте строки, чтобы изменить порядок.' },
    group: 'My Website',
    listSearchableFields: ['headline', 'summary'],
    preview: (data) =>
      data?.id ? `/preview/news/${data.id}` : data?.slug ? `/news/${data.slug}` : '/news',
    useAsTitle: 'headline',
  },
  defaultSort: '_order',
  orderable: true,
  fields: [
    {
      name: 'date',
      type: 'date',
      label: { en: 'Date', ru: 'Дата' },
      defaultValue: () => new Date().toISOString(),
      admin: {
        date: {
          displayFormat: 'dd MMMM yyyy',
          pickerAppearance: 'dayOnly',
        },
      },
    },
    {
      name: 'headline',
      type: 'text',
      required: true,
      label: { en: 'News', ru: 'Новость' },
      admin: {
        description: { en: 'One line. For example: Developing feature', ru: 'Одна строка. Например: работаю над полнометражным фильмом' },
      },
    },
    {
      name: 'slug',
      type: 'slug',
      useAsSlug: 'headline',
    },
    {
      name: 'mainImage',
      type: 'upload',
      relationTo: 'media',
      label: { en: 'Main image', ru: 'Главное фото' },
      // hidden (Emmi): the News table shows only the date and the news
      admin: { hidden: true },
    },
    {
      name: 'summary',
      type: 'textarea',
      label: { en: 'Short introduction', ru: 'Короткое вступление' },
      // hidden (Emmi): the site uses the start of the news itself instead
      admin: { hidden: true },
    },
    {
      name: 'body',
      type: 'textarea',
      label: { en: 'Your news', ru: 'Ваша новость' },
      // hidden (Emmi): the News table shows only the date and the news
      admin: { hidden: true },
    },
    {
      name: 'relatedFilm',
      type: 'relationship',
      relationTo: 'works',
      label: { en: 'Related film', ru: 'Связанный фильм' },
      // hidden: not shown on the website, keeps the form short (Emmi)
      admin: { hidden: true },
    },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
      label: { en: 'Feature this update', ru: 'Выделить эту новость' },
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
    afterChange: [revalidateNews],
    afterDelete: [revalidateNews],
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
