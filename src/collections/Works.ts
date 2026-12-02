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
  revalidateTag('works-list', 'max')
  revalidateTag('homepage', 'max')
  if (previousDoc?.slug) revalidateTag(`work:${previousDoc.slug}`, 'max')
  if (doc?.slug) revalidateTag(`work:${doc.slug}`, 'max')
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
      admin: { description: { en: 'A poster or a still from the film. Click Create New to upload one.', ru: 'Постер или кадр из фильма. Нажмите Create New, чтобы загрузить.' } },
    },
    {
      name: 'trailerFile',
      type: 'upload',
      relationTo: 'media',
      label: { en: 'Trailer video', ru: 'Видео трейлера' },
      admin: {
        description: { en: 'Upload the trailer here. It plays on the website. Click Create New to upload it.', ru: 'Загрузите трейлер сюда. Он будет играть на сайте. Нажмите Create New, чтобы загрузить.' },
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
      admin: { description: { en: 'For example: Completed. Leave empty if you like.', ru: 'Например: завершён. Можно оставить пустым.' } },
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
      admin: {
        description:
          { en: 'Who made the film. Click Add Credit for each one. For example: Director – Kassandra Stanley Shostle, Writer – …, Format – 16mm', ru: 'Кто сделал фильм. Нажмите Add Credit для каждого. Например: Режиссёр – Kassandra Stanley Shostle, Сценарист – …, Формат – 16mm' },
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
    /* the optional extras, folded away so the form looks short (Emmi);
       a collapsible only groups boxes on screen, the data is unchanged */
    {
      type: 'collapsible',
      label: { en: 'More (optional): extra text and pictures', ru: 'Ещё (необязательно): текст и картинки' },
      admin: { initCollapsed: true },
      fields: [
      {
        name: 'description',
        type: 'textarea',
        label: { en: 'More about the film', ru: 'Подробнее о фильме' },
        admin: { description: { en: 'Optional. Anything longer you would like to say.', ru: 'Необязательно. Всё, что хотите рассказать подробнее.' } },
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
        admin: { description: { en: 'Optional. Extra stills from the film.', ru: 'Необязательно. Дополнительные кадры из фильма.' } },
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
        admin: {
          description: { en: 'Optional. Only if the trailer is on YouTube or Vimeo and you didn’t upload it above.', ru: 'Необязательно. Только если трейлер на YouTube или Vimeo и вы не загрузили его выше.' },
        },
      },
      {
        name: 'additionalInformation',
        type: 'textarea',
        label: { en: 'Anything else', ru: 'Что-нибудь ещё' },
        admin: { description: { en: 'Optional.', ru: 'Необязательно.' } },
      },
      {
        name: 'privateMaterials',
        type: 'upload',
        relationTo: 'private-media',
        hasMany: true,
        label: { en: 'Private films and production materials', ru: 'Личные фильмы и рабочие материалы' },
        admin: { hidden: true },
      },
      ],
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
      admin: {
        description: { en: 'Tick to take it off the website without deleting it.', ru: 'Отметьте, чтобы убрать фильм с сайта, не удаляя его.' },
        position: 'sidebar',
      },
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
