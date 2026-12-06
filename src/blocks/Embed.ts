import type { Block } from 'payload'

/** ტექსტში ჩასასმელი ვიდეო ან პოსტი (YouTube, Facebook, Vimeo, X) */
export const Embed: Block = {
  slug: 'embed',
  labels: { singular: 'ვიდეო / ჩასმა', plural: 'ვიდეო / ჩასმა' },
  fields: [
    { name: 'url', label: 'ბმული', type: 'text', required: true },
    { name: 'caption', label: 'წარწერა', type: 'text' },
  ],
}
