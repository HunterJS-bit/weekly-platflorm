import type { Block } from 'payload'

export const Timeline: Block = {
  slug: 'timeline',
  interfaceName: 'TimelineBlock',
  labels: {
    singular: 'Hronološka tabela',
    plural: 'Hronološke tabele',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Naslov',
      defaultValue: 'Vremenska linija',
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'Uvodni opis',
      admin: {
        description: 'Opcionalno. Kratko objasnite šta tabela prikazuje.',
      },
    },
    {
      name: 'entries',
      type: 'array',
      label: 'Unosi',
      labels: {
        singular: 'Unos',
        plural: 'Unosi',
      },
      minRows: 2,
      required: true,
      fields: [
        {
          name: 'year',
          type: 'text',
          label: 'Godina / period',
          required: true,
          admin: {
            description: 'Npr. „1922–1976“ ili „2026“.',
          },
        },
        {
          name: 'milestone',
          type: 'text',
          label: 'Prekretnica',
          required: true,
        },
        {
          name: 'impact',
          type: 'textarea',
          label: 'Ekonomski / naftni efekat',
        },
      ],
    },
  ],
}
