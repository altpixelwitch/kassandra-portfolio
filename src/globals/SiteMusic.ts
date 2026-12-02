import { revalidateTag } from 'next/cache'
import type { GlobalConfig } from 'payload'
import { isPayloadAdminGlobal } from '@/access/isPayloadAdmin'

/* The website's background music (SiteMusic.tsx). Upload an MP3 here to
   replace the built-in track; remove it to go back to the built-in one. */
export const SiteMusic: GlobalConfig = {
  slug: 'site-music',
  label: { en: 'Music', ru: 'Музыка' },
  access: {
    read: () => true,
    update: isPayloadAdminGlobal,
  },
  admin: {
    description: {
      en: 'The music that plays on your website.',
      ru: 'Музыка, которая играет на вашем сайте.',
    },
    group: 'My Website',
  },
  fields: [
    {
      name: 'music',
      type: 'upload',
      relationTo: 'media',
      label: { en: 'Music file', ru: 'Музыкальный файл' },
      admin: {
        description: {
          en: 'Click Upload and choose an MP3. It plays on a loop. Remove it to go back to the music the site has now.',
          ru: 'Нажмите «Загрузить» и выберите MP3. Он играет по кругу. Удалите его, чтобы вернуть нынешнюю музыку.',
        },
      },
    },
  ],
  hooks: {
    afterChange: [
      () => {
        revalidateTag('site-music', 'max')
      },
    ],
  },
}
