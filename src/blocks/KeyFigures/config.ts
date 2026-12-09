import type { Block } from 'payload'

export const KeyFigures: Block = {
  slug: 'keyFigures',
  interfaceName: 'KeyFiguresBlock',
  labels: {
    singular: 'Ključne brojke',
    plural: 'Ključne brojke',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Naslov',
      defaultValue: 'Ključne brojke',
    },
    {
      name: 'items',
      type: 'array',
      label: 'Brojke',
      labels: {
        singular: 'Brojka',
        plural: 'Brojke',
      },
      minRows: 2,
      required: true,
      fields: [
        {
          name: 'label',
          type: 'text',
          label: 'Naziv',
          required: true,
          admin: {
            description: 'Npr. „Javni dug (novembar 2026)“ ili „Pad proizvodnje“.',
          },
        },
        {
          name: 'value',
          type: 'textarea',
          label: 'Vrednost / opis',
          required: true,
          admin: {
            description: 'Npr. „~237,5 milijardi USD (~242% BDP-a)“.',
          },
        },
      ],
    },
  ],
}
