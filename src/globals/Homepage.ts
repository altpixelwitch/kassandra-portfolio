import { revalidateTag } from 'next/cache'
import type { GlobalConfig } from 'payload'
import { isPayloadAdminGlobal } from '@/access/isPayloadAdmin'

export const Homepage: GlobalConfig = {
  slug: 'homepage',
  label: { en: 'Music', ru: 'Музыка' },
  access: {
    read: () => true,
    update: isPayloadAdminGlobal,
  },
  admin: {
    description: {
      en: 'The music that plays on your website. Upload an MP3, then press Save.',
      ru: 'Музыка на вашем сайте. Загрузите MP3 и нажмите «Сохранить».',
    },
    group: 'My Website',
    preview: () => '/preview/home',
  },
  fields: [
    {
      name: 'music',
      type: 'upload',
      relationTo: 'media',
      label: { en: 'Website music', ru: 'Музыка сайта' },
      admin: {
        description: {
          en: 'Click Upload and choose an MP3. It plays on a loop on your website. Remove it to go back to the music the site has now.',
          ru: 'Нажмите «Загрузить» и выберите MP3. Он играет по кругу. Удалите его, чтобы вернуть нынешнюю музыку.',
        },
      },
    },
    /* Emmi's home page extras, folded away. Careful: a film chosen in
       "Featured film" beats the "Show on the home page" tick. */
    {
      type: 'collapsible',
      label: { en: 'Emmi only: home page extras (leave alone)', ru: 'Только для Эмми (не трогать)' },
      // hidden: the Music page shows only the music (Emmi). Kept, not deleted.
      admin: { initCollapsed: true, condition: () => false },
      fields: [
      {
        name: 'featuredFilm',
        type: 'relationship',
        relationTo: 'works',
        label: 'Featured film',
        filterOptions: {
          and: [{ _status: { equals: 'published' } }, { archived: { not_equals: true } }],
        },
        admin: {
          description: 'Choose a film to feature on the home page.',
        },
      },
      {
        name: 'featuredVideo',
        type: 'upload',
        relationTo: 'media',
        label: 'Featured video',
        admin: {
          description: 'Upload or choose the video shown in the main presentation. Optional.',
        },
      },
      {
        name: 'supportingText',
        type: 'textarea',
        label: 'Supporting text',
        admin: {
          description: 'Optional supporting copy for the featured film.',
        },
      },
      {
        name: 'heroImages',
        type: 'array',
        label: 'Homepage images',
        admin: {
          description: 'Optional. Add or reorder images for the homepage slideshow.',
        },
        fields: [
          {
            name: 'image',
            type: 'upload',
            relationTo: 'media',
            required: true,
          },
        ],
      },
      ],
    },
  ],
  hooks: {
    /* expire the cached copy at once, so the next visit plays the new
       music (the 'max' profile served the old song once more first) */
    afterChange: [() => revalidateTag('homepage', { expire: 0 })],
  },
  /* No drafts here (Emmi): with autosaved drafts an uploaded song sat
     unseen until someone also pressed Publish, which looked like the
     upload hadn't worked. Now Save puts it on the website straight away. */
}
