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
    singular: 'Film',
    plural: 'Films',
  },
  access: {
    create: isPayloadAdmin,
    delete: isPayloadAdmin,
    read: publicOrAdminWorkRead,
    update: isPayloadAdmin,
  },
  admin: {
    defaultColumns: ['title', 'year', 'featured', 'archived', '_status', 'updatedAt'],
    description: 'Add a film, save a draft, preview it, and publish when it is ready.',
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
      label: 'Film title',
      admin: { description: 'For example: Alive' },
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
      label: 'Picture',
      admin: { description: 'A poster or a still from the film. Click Create New to upload one.' },
    },
    {
      name: 'trailerFile',
      type: 'upload',
      relationTo: 'media',
      label: 'Trailer video',
      admin: {
        description: 'Upload the trailer here. It plays on the website. Click Create New to upload it.',
      },
    },
    {
      name: 'watchUrl',
      type: 'text',
      label: 'Watch film link',
      admin: {
        description:
          'Paste the web address where people can watch the whole film (Vimeo, YouTube…). It makes a WATCH FILM button. Leave empty if it isn’t online.',
      },
    },
    {
      name: 'type',
      type: 'text',
      label: 'Type of film',
      admin: { description: 'For example: Short film' },
    },
    {
      name: 'status',
      type: 'text',
      label: 'Status',
      admin: { description: 'For example: Completed. Leave empty if you like.' },
    },
    {
      name: 'duration',
      type: 'text',
      label: 'Length',
      admin: { description: 'For example: 12 min' },
    },
    {
      name: 'synopsis',
      type: 'textarea',
      label: 'Synopsis',
      admin: { description: 'What the film is about, in a few sentences.' },
    },
    {
      name: 'credits',
      type: 'array',
      label: 'Credits',
      labels: { singular: 'Credit', plural: 'Credits' },
      admin: {
        description:
          'Who made the film. Click Add Credit for each one. For example: Director – Kassandra Stanley Shostle, Writer – …, Format – 16mm',
      },
      fields: [
        {
          name: 'label',
          type: 'text',
          required: true,
          label: 'Job',
          admin: { description: 'For example: Director' },
        },
        {
          name: 'value',
          type: 'text',
          required: true,
          label: 'Name',
          admin: { description: 'For example: Kassandra Stanley Shostle' },
        },
      ],
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'More about the film',
      admin: { description: 'Optional. Anything longer you would like to say.' },
    },
    {
      name: 'awards',
      type: 'array',
      label: 'Awards for this film',
      labels: { singular: 'Award', plural: 'Awards' },
      // hidden: awards are added under Festivals & Awards (pick the film
      // there), so the film form stays about the film (Emma). Kept, not lost.
      admin: { hidden: true },
      fields: [
        {
          name: 'text',
          type: 'text',
          required: true,
          label: 'Award',
        },
      ],
    },
    {
      name: 'gallery',
      type: 'array',
      label: 'More pictures',
      labels: { singular: 'Picture', plural: 'Pictures' },
      admin: { description: 'Optional. Extra stills from the film.' },
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          required: true,
          label: 'Picture',
        },
        {
          name: 'caption',
          type: 'text',
          label: 'Caption',
          admin: { description: 'Optional.' },
        },
      ],
    },
    {
      name: 'trailerUrl',
      type: 'text',
      label: 'Trailer link (instead of a video)',
      admin: {
        description: 'Optional. Only if the trailer is on YouTube or Vimeo and you didn’t upload it above.',
      },
    },
    {
      name: 'additionalInformation',
      type: 'textarea',
      label: 'Anything else',
      admin: { description: 'Optional.' },
    },
    {
      name: 'privateMaterials',
      type: 'upload',
      relationTo: 'private-media',
      hasMany: true,
      label: 'Private films and production materials',
      admin: { hidden: true },
    },
    {
      name: 'year',
      type: 'text',
      label: 'Year',
      admin: { description: 'For example: 2024', position: 'sidebar' },
    },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
      label: 'Show on the home page',
      admin: {
        description: 'Tick to put this film on the home page. Tick only one film.',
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
      label: 'Hide this film',
      admin: {
        description: 'Tick to take it off the website without deleting it.',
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
