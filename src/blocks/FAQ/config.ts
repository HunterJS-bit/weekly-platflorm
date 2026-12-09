import type { Block } from 'payload'

export const FAQ: Block = {
  slug: 'faq',
  interfaceName: 'FAQBlock',
  labels: {
    singular: 'Česta pitanja',
    plural: 'Česta pitanja',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Naslov',
      defaultValue: 'Česta pitanja',
    },
    {
      name: 'items',
      type: 'array',
      label: 'Pitanja',
      labels: {
        singular: 'Pitanje',
        plural: 'Pitanja',
      },
      minRows: 2,
      required: true,
      fields: [
        {
          name: 'question',
          type: 'text',
          label: 'Pitanje',
          required: true,
        },
        {
          name: 'answer',
          type: 'textarea',
          label: 'Odgovor',
          required: true,
        },
      ],
    },
  ],
}
