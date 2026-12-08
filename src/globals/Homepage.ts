import { revalidateTag } from 'next/cache'
import type { GlobalConfig } from 'payload'
import { isPayloadAdminGlobal } from '@/access/isPayloadAdmin'

export const Homepage: GlobalConfig = {
  slug: 'homepage',
  label: { en: 'Home page', ru: 'Главная страница' },
  access: {
    read: () => true,
    update: isPayloadAdminGlobal,
  },
  admin: {
    description: {
      en: 'The film behind your name on the first screen, and the music that plays across the website. Change either, then press Save.',
      ru: 'Видео за вашим именем на первом экране и музыка сайта. Измените что-нибудь и нажмите «Сохранить».',
    },
    group: 'My Website',
    preview: () => '/preview/home',
  },
  fields: [
    /* the film behind her name on the first screen (HomePageClient). Was
       folded away with the extras; out again at Emmi's request (8 Dec).
       Empty: Emma's montage, with its own portrait cut for phones. */
    {
      name: 'featuredVideo',
      type: 'upload',
      relationTo: 'media',
      label: { en: 'Home page film', ru: 'Видео на главной' },
      filterOptions: { mimeType: { contains: 'video' } },
      admin: {
        description: {
          en: 'The film that loops behind your name when the website opens. Upload an MP4 (no sound needed; it plays silently). Remove it to go back to the montage.',
          ru: 'Видео, которое идёт по кругу за вашим именем, когда открывается сайт. Загрузите MP4 (без звука). Удалите его, чтобы вернуть монтаж.',
        },
      },
    },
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
    /* The Poetry screen on the homepage, after Films (Emmi, 8 Dec): a
       picture, a title beside it and a few lines about the poem, with a
       button to the Poetry & Writing page. Hidden until it has a title or
       a picture. */
    {
      name: 'poetry',
      type: 'group',
      label: { en: 'Poetry on the home page', ru: 'Стихи на главной' },
      admin: {
        description: {
          en: 'Shown after Films: your picture, with the title and a few lines about the poem beside it, and a button to Poetry & Writing.',
          ru: 'Показывается после фильмов: ваша картинка, рядом название и несколько строк о стихотворении, и кнопка «Поэзия и тексты».',
        },
      },
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          label: { en: 'Picture', ru: 'Картинка' },
          filterOptions: { mimeType: { contains: 'image' } },
        },
        {
          name: 'title',
          type: 'text',
          label: { en: 'Title', ru: 'Название' },
        },
        {
          name: 'synopsis',
          type: 'textarea',
          label: { en: 'About the poem', ru: 'О стихотворении' },
          admin: {
            rows: 5,
            description: {
              en: 'A few lines about the poem. Leave an empty line between paragraphs.',
              ru: 'Несколько строк о стихотворении. Между абзацами оставьте пустую строку.',
            },
          },
        },
      ],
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
