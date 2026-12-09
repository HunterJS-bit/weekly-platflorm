import type { Block } from 'payload'

export const Steps: Block = {
  slug: 'steps',
  interfaceName: 'StepsBlock',
  labels: {
    singular: 'Koraci',
    plural: 'Koraci',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Naslov',
      admin: {
        description: 'Opcionalno. Npr. „Kako prijaviti problem u 4 koraka“.',
      },
    },
    {
      name: 'steps',
      type: 'array',
      label: 'Koraci',
      labels: {
        singular: 'Korak',
        plural: 'Koraci',
      },
      minRows: 2,
      required: true,
      fields: [
        {
          name: 'title',
          type: 'text',
          label: 'Naziv koraka',
          required: true,
        },
        {
          name: 'description',
          type: 'textarea',
          label: 'Opis',
        },
      ],
    },
  ],
}
