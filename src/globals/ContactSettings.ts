import { revalidateTag } from 'next/cache'
import type { GlobalConfig } from 'payload'
import { isPayloadAdminGlobal } from '@/access/isPayloadAdmin'

export const ContactSettings: GlobalConfig = {
  slug: 'contact-settings',
  label: { en: 'Contact', ru: 'Контакты' },
  access: {
    read: () => true,
    update: isPayloadAdminGlobal,
  },
  admin: {
    description: {
      en: 'Your email, telephone, the message form and your social links.',
      ru: 'Почта, телефон, форма сообщений и ваши соцсети.',
    },
    group: 'My Website',
    preview: () => '/preview/contact',
  },
  fields: [
    {
      name: 'introduction',
      type: 'textarea',
      label: 'Contact introduction',
      admin: {
        description: 'Optional text shown above your contact details.',
      },
    },
    {
      name: 'email',
      type: 'email',
      label: 'Professional email',
    },
    {
      name: 'showEmail',
      type: 'checkbox',
      defaultValue: false,
      label: 'Show email on my website',
    },
    {
      name: 'telephone',
      type: 'text',
      label: 'Telephone number',
    },
    {
      name: 'showTelephone',
      type: 'checkbox',
      defaultValue: false,
      label: 'Show telephone number on my website',
    },
    {
      name: 'allowForm',
      type: 'checkbox',
      defaultValue: false,
      label: 'Allow visitors to send me a message',
      admin: {
        description: 'Messages are stored privately in the Messages section.',
      },
    },
    /* The icons in the menu and the footers (components/SocialLinks.tsx).
       Only these seven, because each needs its own drawn icon in
       public/brand. The migration fills in the profiles the site had. */
    {
      name: 'socialLinks',
      type: 'array',
      label: { en: 'Social links', ru: 'Соцсети' },
      labels: { singular: { en: 'Social link', ru: 'Соцсеть' }, plural: { en: 'Social links', ru: 'Соцсети' } },
      maxRows: 7,
      admin: {
        description: {
          en: 'The little icons in the menu and at the bottom of every page. Drag to change the order, or remove one to hide it.',
          ru: 'Маленькие значки в меню и внизу каждой страницы. Перетащите, чтобы изменить порядок, или удалите, чтобы скрыть.',
        },
        initCollapsed: true,
        components: { RowLabel: '/components/admin/SocialRowLabel' },
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'platform',
              type: 'select',
              required: true,
              label: { en: 'Where', ru: 'Где' },
              options: [
                { label: 'IMDb', value: 'imdb' },
                { label: 'Vimeo', value: 'vimeo' },
                { label: 'YouTube', value: 'youtube' },
                { label: 'Instagram', value: 'instagram' },
                { label: 'Letterboxd', value: 'letterboxd' },
                { label: 'Stage 32', value: 'stage32' },
                { label: 'X', value: 'x' },
              ],
              admin: { width: '30%' },
            },
            {
              name: 'url',
              type: 'text',
              required: true,
              label: { en: 'Link to your page', ru: 'Ссылка на вашу страницу' },
              admin: { width: '70%', placeholder: 'https://' },
              validate: (value: unknown) =>
                typeof value === 'string' && /^https:\/\/\S+$/.test(value.trim())
                  ? true
                  : 'Paste the full link, starting with https://',
            },
          ],
        },
      ],
    },
    {
      name: 'messageRetentionDays',
      type: 'number',
      defaultValue: 180,
      label: 'Message retention period in days',
      min: 1,
      max: 730,
      admin: {
        description:
          'Messages receive a review-by date based on this period. Deletion remains a deliberate administrator action.',
        position: 'sidebar',
      },
    },
  ],
  hooks: {
    afterChange: [() => revalidateTag('contact-settings', { expire: 0 })],
  },
  versions: {
    drafts: {
      autosave: true,
      validate: false,
    },
  },
}
