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
  revalidateTag('news-list', 'max')
  if (previousDoc?.slug) revalidateTag(`news:${previousDoc.slug}`, 'max')
  if (doc?.slug) revalidateTag(`news:${doc.slug}`, 'max')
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
    description: { en: 'Write an update, save it as a draft, preview it, and publish when ready.', ru: 'Напишите новость, сохраните черновик, посмотрите её и опубликуйте, когда будет готово.' },
    group: 'My Website',
    listSearchableFields: ['headline', 'summary'],
    preview: (data) =>
      data?.id ? `/preview/news/${data.id}` : data?.slug ? `/news/${data.slug}` : '/news',
    useAsTitle: 'headline',
  },
  defaultSort: ['-featured', '-date', 'sortOrder'],
  orderable: true,
  fields: [
    {
      name: 'headline',
      type: 'text',
      required: true,
      admin: {
        description: { en: 'Give your update a title.', ru: 'Дайте новости заголовок.' },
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
      admin: {
        description: { en: 'Add a photograph if you would like.', ru: 'Добавьте фото, если хотите.' },
      },
    },
    {
      name: 'summary',
      type: 'textarea',
      label: { en: 'Short introduction', ru: 'Короткое вступление' },
      admin: {
        description: { en: 'A short sentence for the News page. Optional.', ru: 'Одно короткое предложение для страницы новостей. Необязательно.' },
      },
    },
    {
      name: 'body',
      type: 'textarea',
      label: { en: 'Your news', ru: 'Ваша новость' },
      admin: {
        description: { en: 'Write your update here.', ru: 'Напишите новость здесь.' },
      },
    },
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
        position: 'sidebar',
      },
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
