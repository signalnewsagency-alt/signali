import type { Adapter } from '@payloadcms/plugin-cloud-storage/types'

/**
 * ფოტო/ვიდეოს შენახვა Netlify Blobs-ში (Netlify-ზე სერვერის დისკი დროებითია).
 * ფაილი იხსნება ჩვეულ მისამართზე: /api/media/file/<სახელი>.
 * შეზღუდვა: Netlify ფუნქციაში ერთი ატვირთვა მაქს. ~6 MB, ამიტომ დიდი ვიდეო YouTube-ზე ატვირთეთ.
 */
export const netlifyBlobsAdapter =
  (storeName = 'media'): Adapter =>
  ({ prefix = '' }) => {
    const keyOf = (filename: string, docPrefix?: string) =>
      [docPrefix ?? prefix, filename].filter(Boolean).join('/')

    const store = async () => {
      const { getStore } = await import('@netlify/blobs')
      return getStore({ name: storeName, consistency: 'strong' })
    }

    return {
      name: 'netlify-blobs',

      handleUpload: async ({ file, data }) => {
        const s = await store()
        await s.set(keyOf(file.filename, data?.prefix), new Blob([new Uint8Array(file.buffer)]), {
          metadata: { contentType: file.mimeType, size: file.filesize },
        })
      },

      handleDelete: async ({ doc, filename }) => {
        const s = await store()
        await s.delete(keyOf(filename, doc.prefix))
      },

      staticHandler: async (_req, { params }) => {
        const s = await store()
        const found = await s.getWithMetadata(keyOf(params.filename, params.prefix), { type: 'arrayBuffer' })
        if (!found) return new Response('ფაილი ვერ მოიძებნა', { status: 404 })
        const type = (found.metadata?.contentType as string | undefined) || 'application/octet-stream'
        return new Response(found.data, {
          headers: {
            'Content-Type': type,
            'Content-Length': String(found.data.byteLength),
            // ფაილის სახელი უნიკალურია, ამიტომ ბრაუზერი დიდხანს ინახავს
            'Cache-Control': 'public, max-age=31536000, immutable',
          },
        })
      },
    }
  }
