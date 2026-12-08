import { revalidateTag } from 'next/cache'
import type { CollectionConfig, Where } from 'payload'
import { isPayloadAdmin } from '@/access/isPayloadAdmin'

const publicOrAdminWorkRead: NonNullable<CollectionConfig['access']>['read'] = ({ req }) => {
  if (req.user?.collection === 'admins') return true

  const published: Where = { _status: { equals: 'published' } }
  const notArchived: Where = { archived: { not_equals: true } }
  return { and: [published, notArchived] }
}

const revalidateWorks = ({
  doc,
  previousDoc,
}: {
  doc?: { slug?: null | string }
  previousDoc?: { slug?: null | string }
}) => {
  revalidateTag('works-list', { expire: 0 })
  revalidateTag('homepage', { expire: 0 })
  if (previousDoc?.slug) revalidateTag(`work:${previousDoc.slug}`, { expire: 0 })
  if (doc?.slug) revalidateTag(`work:${doc.slug}`, { expire: 0 })
}

export const Works: CollectionConfig = {
  slug: 'works',
  labels: {
    singular: { en: 'Film', ru: 'Фильм' },
    plural: { en: 'Films', ru: 'Фильмы' },
  },
  access: {
    create: isPayloadAdmin,
    delete: isPayloadAdmin,
    read: publicOrAdminWorkRead,
    update: isPayloadAdmin,
  },
  admin: {
    defaultColumns: ['title', 'year', 'featured', 'archived', '_status', 'updatedAt'],
    description: { en: 'Add a film, save a draft, preview it, and publish when it is ready.', ru: 'Добавьте фильм, сохраните черновик, посмотрите его и опубликуйте, когда будет готово.' },
    group: 'My Website',
    preview: (data) =>
      data?.id ? `/preview/film/${data.id}` : data?.slug ? `/films/${data.slug}` : '/films',
    useAsTitle: 'title',
  },
  orderable: true,
  /* The film form, in the order Kass fills it in, with plain words and an
     example under each box (Emma: "like a five year old could use it").
     Field names are unchanged, so nothing in the database moves; Sort order
     and the private files are hidden from the form but kept. */
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      label: { en: 'Film title', ru: 'Название фильма' },
      admin: { description: { en: 'For example: Alive', ru: 'Например: Alive' } },
    },
    {
      name: 'slug',
      type: 'slug',
      useAsSlug: 'title',
    },
    {
      name: 'poster',
      type: 'upload',
      relationTo: 'media',
      label: { en: 'Picture', ru: 'Картинка' },
      admin: { description: { en: 'A poster or a still from the film. Click Upload.', ru: 'Постер или кадр из фильма. Нажмите «Загрузить».' } },
    },
    {
      name: 'trailerFile',
      type: 'upload',
      relationTo: 'media',
      label: { en: 'Trailer video', ru: 'Видео трейлера' },
      admin: {
        description: { en: 'The trailer. It plays on the website. Click Upload.', ru: 'Загрузите трейлер сюда. Он будет играть на сайте. Нажмите «Загрузить».' },
      },
    },
    {
      name: 'watchUrl',
      type: 'text',
      label: { en: 'Watch film link', ru: 'Ссылка на фильм' },
      admin: {
        description:
          { en: 'Paste the web address where people can watch the whole film (Vimeo, YouTube…). It makes a WATCH FILM button. Leave empty if it isn’t online.', ru: 'Вставьте адрес, где можно посмотреть весь фильм (Vimeo, YouTube…). Появится кнопка WATCH FILM. Оставьте пустым, если фильма нет в интернете.' },
      },
    },
    {
      name: 'type',
      type: 'text',
      label: { en: 'Type of film', ru: 'Тип фильма' },
      admin: { description: { en: 'For example: Short film', ru: 'Например: короткометражный фильм' } },
    },
    {
      name: 'status',
      type: 'text',
      label: { en: 'Status', ru: 'Статус' },
      // hidden (Emmi): not needed on the film form
      admin: { hidden: true },
    },
    {
      name: 'duration',
      type: 'text',
      label: { en: 'Length', ru: 'Длительность' },
      admin: { description: { en: 'For example: 12 min', ru: 'Например: 12 мин' } },
    },
    {
      name: 'synopsis',
      type: 'textarea',
      label: { en: 'Synopsis', ru: 'Синопсис' },
      admin: { description: { en: 'What the film is about, in a few sentences.', ru: 'О чём фильм, в нескольких предложениях.' } },
    },
    {
      name: 'credits',
      type: 'array',
      label: { en: 'Credits', ru: 'Титры' },
      labels: { singular: { en: 'Credit', ru: 'Строка титров' }, plural: { en: 'Credits', ru: 'Титры' } },
      // the website shows the credits as one row of three (Emmi, 8 Dec:
      // a fourth started a second row and pushed the layout out of shape)
      maxRows: 3,
      admin: {
        description:
          { en: 'Up to three, shown side by side under the film. For example: Director – Kassandra Stanley Shostle, Writer – …, Format – Short film', ru: 'До трёх, в одну строку под фильмом. Например: Режиссёр – Kassandra Stanley Shostle, Сценарист – …, Формат – Short film' },
      },
      fields: [
        {
          name: 'label',
          type: 'text',
          required: true,
          label: { en: 'Job', ru: 'Роль' },
          admin: { description: { en: 'For example: Director', ru: 'Например: режиссёр' } },
        },
        {
          name: 'value',
          type: 'text',
          required: true,
          label: { en: 'Name', ru: 'Имя' },
          admin: { description: { en: 'For example: Kassandra Stanley Shostle', ru: 'Например: Kassandra Stanley Shostle' } },
        },
      ],
    },
    {
      name: 'description',
      type: 'textarea',
      label: { en: 'More about the film', ru: 'Подробнее о фильме' },
      // hidden (Emmi): the home page film shows only title, picture/trailer, type, length, year, synopsis and credits
      admin: { hidden: true },
    },
    {
      name: 'awards',
      type: 'array',
      label: { en: 'Awards for this film', ru: 'Награды фильма' },
      labels: { singular: { en: 'Award', ru: 'Награда' }, plural: { en: 'Awards', ru: 'Награды' } },
      // hidden: awards are added under Festivals & Awards (pick the film
      // there), so the film form stays about the film (Emma). Kept, not lost.
      admin: { hidden: true },
      fields: [
        {
          name: 'text',
          type: 'text',
          required: true,
          label: { en: 'Award', ru: 'Награда' },
        },
      ],
    },
    {
      name: 'gallery',
      type: 'array',
      label: { en: 'More pictures', ru: 'Ещё картинки' },
      labels: { singular: { en: 'Picture', ru: 'Картинка' }, plural: { en: 'Pictures', ru: 'Картинки' } },
      // hidden (Emmi): the home page film shows only title, picture/trailer, type, length, year, synopsis and credits
      admin: { hidden: true },
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          required: true,
          label: { en: 'Picture', ru: 'Картинка' },
        },
        {
          name: 'caption',
          type: 'text',
          label: { en: 'Caption', ru: 'Подпись' },
          admin: { description: { en: 'Optional.', ru: 'Необязательно.' } },
        },
      ],
    },
    {
      name: 'trailerUrl',
      type: 'text',
      label: { en: 'Trailer link (instead of a video)', ru: 'Ссылка на трейлер (вместо видео)' },
      // hidden (Emmi): the home page film shows only title, picture/trailer, type, length, year, synopsis and credits
      admin: { hidden: true },
    },
    {
      name: 'additionalInformation',
      type: 'textarea',
      label: { en: 'Anything else', ru: 'Что-нибудь ещё' },
      // hidden (Emmi): the home page film shows only title, picture/trailer, type, length, year, synopsis and credits
      admin: { hidden: true },
    },
    {
      name: 'privateMaterials',
      type: 'upload',
      relationTo: 'private-media',
      hasMany: true,
      label: { en: 'Private films and production materials', ru: 'Личные фильмы и рабочие материалы' },
      admin: { hidden: true },
    },
    {
      name: 'year',
      type: 'text',
      label: { en: 'Year', ru: 'Год' },
      admin: { description: { en: 'For example: 2024', ru: 'Например: 2024' }, position: 'sidebar' },
    },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
      label: { en: 'Show on the home page', ru: 'Показать на главной' },
      admin: {
        description: { en: 'Tick to put this film on the home page. Tick only one film.', ru: 'Отметьте, чтобы фильм был на главной странице. Отмечайте только один фильм.' },
        position: 'sidebar',
      },
    },
    {
      name: 'sortOrder',
      type: 'number',
      defaultValue: 0,
      admin: { hidden: true },
    },
    {
      name: 'archived',
      type: 'checkbox',
      defaultValue: false,
      label: { en: 'Hide this film', ru: 'Скрыть фильм' },
      // hidden (Emmi): the home page film shows only title, picture/trailer, type, length, year, synopsis and credits
      admin: { hidden: true },
    },
  ],
  hooks: {
    afterChange: [revalidateWorks],
    afterDelete: [revalidateWorks],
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
