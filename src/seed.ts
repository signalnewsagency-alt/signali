/**
 * სატესტო მონაცემები ლოკალური შემოწმებისთვის.
 * გაშვება: npm run seed
 * ქმნის 6 კატეგორიას, ავტორებს, ჰეშთეგებს, სატესტო ფოტოებს, ~20 სტატიას და ნახვებს.
 * კატეგორიები რეალურ საიტზეც საჭიროა; დანარჩენი სატესტოა და მოგვიანებით უნდა წაიშალოს.
 */
import { getPayload } from 'payload'
import sharp from 'sharp'

import config from './payload.config'
import type { Tag } from './payload-types'
import { dayKey } from './lib/format'

const CATEGORIES = ['პოლიტიკა', 'საზოგადოება', 'ეკონომიკა', 'საერთაშორისო ამბები', 'კრიმინალი', 'კულტურა']

const AUTHORS = [
  { name: 'ნინო ბერიძე', position: 'პოლიტიკის ჟურნალისტი' },
  { name: 'გიორგი მაისურაძე', position: 'ეკონომიკის რედაქტორი' },
  { name: 'ანა კაპანაძე', position: 'კულტურის მიმომხილველი' },
  { name: 'ლევან ჯაფარიძე', position: 'რეპორტიორი' },
]

const TAGS = ['თბილისი', 'არჩევნები', 'ბიუჯეტი', 'ევროკავშირი', 'განათლება', 'თეატრი', 'ტრანსპორტი', 'პოლიცია']

// [კატეგორიის ინდექსი, სათაური, ლიდი, ჰეშთეგების ინდექსები]
const NEWS: [number, string, string, number[]][] = [
  [0, 'პარლამენტმა ადგილობრივი თვითმმართველობის ახალი კანონპროექტი პირველი მოსმენით განიხილა', 'კანონპროექტი მუნიციპალიტეტებს ბიუჯეტის განკარგვაში მეტ დამოუკიდებლობას აძლევს.', [1]],
  [0, 'ოპოზიციურმა პარტიებმა საარჩევნო კოდექსში ცვლილებების ერთობლივი პაკეტი წარადგინეს', 'პაკეტი საარჩევნო ადმინისტრაციის დაკომპლექტების წესს ეხება.', [1]],
  [0, 'მთავრობამ რეგიონული განვითარების ოთხწლიანი სტრატეგია დაამტკიცა', 'სტრატეგიის მთავარი მიმართულებები ინფრასტრუქტურა და მცირე ბიზნესია.', [2]],
  [1, 'თბილისში ოთხი ახალი ავტობუსის ხაზი ამოქმედდა', 'ახალი მარშრუტები გარეუბნებს ქალაქის ცენტრთან დააკავშირებს.', [0, 6]],
  [1, 'სკოლებში ზამთრის არდადეგები 25 დეკემბრიდან დაიწყება', 'განათლების სამინისტრომ სასწავლო კალენდარი გამოაქვეყნა.', [4]],
  [1, 'ქალაქის პარკებში 2 000 ახალი ხე დაირგვება', 'გამწვანების პროექტში მოხალისეებიც მიიღებენ მონაწილეობას.', [0]],
  [2, 'ლარის კურსი კვირის განმავლობაში სტაბილური დარჩა', 'ანალიტიკოსები სტაბილურობას ტურისტული სეზონის შემოსავლებს უკავშირებენ.', [2]],
  [2, 'მცირე ბიზნესისთვის შეღავათიანი სესხების ახალი პროგრამა იწყება', 'პროგრამაში მონაწილეობა რეგიონებში მოქმედ საწარმოებს შეეძლებათ.', [2]],
  [2, 'ექსპორტი წლის პირველ ათ თვეში 9%-ით გაიზარდა', 'ზრდის უდიდესი წილი სასოფლო-სამეურნეო პროდუქციაზე მოდის.', []],
  [3, 'ევროკავშირის საგარეო საქმეთა მინისტრები ბრიუსელში შეხვდნენ', 'შეხვედრაზე აღმოსავლეთ პარტნიორობის საკითხები განიხილეს.', [3]],
  [3, 'გაეროს კლიმატის კონფერენცია ახალი შეთანხმებით დასრულდა', 'ქვეყნები ემისიების შემცირების ვადებზე შეთანხმდნენ.', []],
  [3, 'მეზობელ ქვეყნებს შორის ახალი სარკინიგზო დერეფანი გაიხსნება', 'დერეფანი ტვირთების გადაზიდვის დროს თითქმის ნახევრით შეამცირებს.', [6]],
  [4, 'პოლიციამ თბილისში ქურდობის სერიის ეჭვმიტანილი დააკავა', 'გამოძიება ბინების ქურდობის რამდენიმე ფაქტზე მიმდინარეობს.', [0, 7]],
  [4, 'შსს: საგზაო შემთხვევების რაოდენობა წინა წელთან შედარებით შემცირდა', 'სამინისტრო კლების მიზეზად ახალ ვიდეოკონტროლს ასახელებს.', [7, 6]],
  [4, 'სასამართლომ თაღლითობის საქმეზე განაჩენი გამოაცხადა', 'საქმე ონლაინ ინვესტიციის ყალბ პლატფორმას ეხებოდა.', [7]],
  [5, 'მარჯანიშვილის თეატრი ახალ სეზონს პრემიერით ხსნის', 'სპექტაკლი თანამედროვე ქართულ დრამატურგიას ეფუძნება.', [5]],
  [5, 'ეროვნულ გალერეაში XX საუკუნის ქართული გრაფიკის გამოფენა გაიხსნა', 'გამოფენაზე 150-ზე მეტი ნამუშევარია წარმოდგენილი.', [0]],
  [5, 'თბილისის კინოფესტივალის გამარჯვებულები გამოვლინდნენ', 'მთავარი პრიზი ახალგაზრდა რეჟისორის სადებიუტო ფილმმა მიიღო.', []],
]

const BLOGS: [number, string, string][] = [
  [1, 'რატომ გვჭირდება ქალაქი, რომელიც ფეხით მოსიარულისთვისაა აშენებული', 'ტროტუარი ქალაქის ყველაზე დემოკრატიული სივრცეა.'],
  [2, 'ინფლაცია სამზარეულოდან: რას გვეუბნება საყიდლების კალათა', 'ფასების ზრდა ციფრებზე ადრე მაღაზიის თაროზე ჩანს.'],
  [5, 'წიგნი, რომელიც ზამთარში უნდა წაიკითხო', 'ზოგი წიგნი თავის დროს ელოდება.'],
]

const PALETTES = [
  ['#2b2d42', '#8d99ae'], ['#3d405b', '#e07a5f'], ['#264653', '#2a9d8f'], ['#1d3557', '#457b9d'],
  ['#5f0f40', '#9a031e'], ['#283618', '#606c38'], ['#22223b', '#9a8c98'], ['#3c096c', '#7b2cbf'],
  ['#14213d', '#fca311'], ['#463f3a', '#8a817c'], ['#0b3954', '#bfd7ea'], ['#540b0e', '#e09f3e'],
]

function placeholderSvg(i: number) {
  const [a, b] = PALETTES[i % PALETTES.length]
  const cx = 300 + ((i * 137) % 900)
  const cy = 200 + ((i * 89) % 500)
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
    <rect width="1600" height="1000" fill="url(#g)"/>
    <circle cx="${cx}" cy="${cy}" r="${260 + (i % 4) * 60}" fill="#fff" opacity="0.08"/>
    <circle cx="${1600 - cx}" cy="${1000 - cy}" r="${180 + (i % 3) * 70}" fill="#000" opacity="0.12"/>
    <rect x="0" y="${640 + (i % 5) * 40}" width="1600" height="6" fill="#fff" opacity="0.15"/>
  </svg>`)
}

function lexical(paragraphs: string[]) {
  return {
    root: {
      type: 'root', format: '', indent: 0, version: 1, direction: 'ltr',
      children: paragraphs.map((text) => ({
        type: 'paragraph', format: '', indent: 0, version: 1, direction: 'ltr', textFormat: 0, textStyle: '',
        children: [{ type: 'text', text, format: 0, detail: 0, mode: 'normal', style: '', version: 1 }],
      })),
    },
  }
}

const BODY = (lead: string) =>
  lexical([
    'ეს სატესტო სტატიაა და მხოლოდ საიტის შესამოწმებლად შეიქმნა.',
    lead,
    'რედაქცია ამ ტექსტის ნაცვლად რეალურ მასალას ადმინ პანელიდან დაამატებს: ტექსტს, ფოტოებს, ვიდეოს, ჰეშთეგებსა და ავტორს.',
    'სტატიის გამოქვეყნების შემდეგ ის მთავარ გვერდზე ქრონოლოგიურ ლენტაში და თავის კატეგორიაში გამოჩნდება, ნახვები კი ავტომატურად დაითვლება.',
  ])

async function run() {
  const payload = await getPayload({ config: await config })
  const ctx = { disableRevalidate: true }

  // 1. კატეგორიები (რეალურ საიტზეც ესენი იქნება)
  const cats = []
  for (const [i, name] of CATEGORIES.entries()) {
    const found = await payload.find({ collection: 'categories', where: { name: { equals: name } }, limit: 1 })
    cats.push(found.docs[0] || (await payload.create({ collection: 'categories', data: { name, order: (i + 1) * 10 } as never, context: ctx })))
  }
  payload.logger.info(`კატეგორიები: ${cats.length}`)

  // 2. ცალკე გვერდები: ჩვენ შესახებ, კონტაქტი (ტექსტი ადმინიდან შეიცვლება)
  const PAGES = [
    {
      slug: 'chven-shesakheb',
      title: 'ჩვენ შესახებ',
      intro: 'სიგნალი: შენი საინფორმაციო სივრცე.',
      showContact: false,
      body: lexical([
        'ეს სანიმუშო ტექსტია. შეცვალეთ ადმინ პანელში: შინაარსი → გვერდები → ჩვენ შესახებ.',
        'აქ დაწერეთ, ვინ ხართ, რა არის რედაქციის მისია და რა პრინციპებით მუშაობთ.',
      ]),
    },
    {
      slug: 'kontaqti',
      title: 'კონტაქტი',
      intro: 'მოგვწერეთ ამბავი, შენიშვნა ან შეკითხვა.',
      showContact: true,
      body: lexical([
        'ეს სანიმუშო ტექსტია. ელფოსტა, ტელეფონი, მისამართი და სოციალური ქსელები იცვლება: პარამეტრები → საიტის პარამეტრები.',
      ]),
    },
  ]
  for (const p of PAGES) {
    const found = await payload.find({ collection: 'pages', where: { slug: { equals: p.slug } }, limit: 1 })
    if (!found.docs[0]) await payload.create({ collection: 'pages', data: p as never, context: ctx })
  }

  // 3. საიტის პარამეტრები: სანიმუშო მონაცემები, რეალურით უნდა შეიცვალოს
  const settings = await payload.findGlobal({ slug: 'site-settings' })
  if (!settings.contact?.email) {
    await payload.updateGlobal({
      slug: 'site-settings',
      data: {
        socials: {
          facebook: 'https://www.facebook.com/',
          instagram: 'https://www.instagram.com/',
          youtube: 'https://www.youtube.com/',
          tiktok: 'https://www.tiktok.com/',
        },
        contact: { email: 'info@signali.com.ge', hours: 'ორშ–პარ, 10:00–19:00' },
      } as never,
      context: ctx,
    })
  }

  const existing = await payload.count({ collection: 'articles' })
  if (existing.totalDocs > 0) {
    payload.logger.info('სტატიები უკვე არსებობს, სატესტო სტატიებს აღარ ვამატებ.')
  } else {
    const authors = []
    for (const a of AUTHORS) authors.push(await payload.create({ collection: 'authors', data: { ...a, bio: 'სატესტო ავტორი.' } as never, context: ctx }))
    const tags: Tag[] = []
    for (const name of TAGS) tags.push(await payload.create({ collection: 'tags', data: { name } as never, context: ctx }))

    const images = []
    for (let i = 0; i < 21; i++) {
      const data = await sharp(placeholderSvg(i)).jpeg({ quality: 80 }).toBuffer()
      images.push(
        await payload.create({
          collection: 'media',
          data: { alt: 'სატესტო ფოტო', credit: 'სიგნალი' },
          file: { data, mimetype: 'image/jpeg', name: `test-${i + 1}.jpg`, size: data.length },
          context: ctx,
        }),
      )
    }

    const now = Date.now()
    const created = []
    for (const [i, [cat, title, lead, tagIdx]] of NEWS.entries()) {
      created.push(
        await payload.create({
          collection: 'articles',
          context: ctx,
          data: {
            title, lead, type: 'news', body: BODY(lead),
            category: cats[cat].id,
            hashtags: tagIdx.map((t) => TAGS[t]),
            authors: [authors[cat % authors.length].id],
            cover: images[i].id,
            publishedAt: new Date(now - (i * 95 + 7) * 60 * 1000).toISOString(),
            _status: 'published',
            stage: 'review',
          } as never,
        }),
      )
    }
    for (const [i, [cat, title, lead]] of BLOGS.entries()) {
      await payload.create({
        collection: 'articles',
        context: ctx,
        data: {
          title, lead, type: 'blog', body: BODY(lead),
          category: cats[cat].id,
          authors: [authors[(i + 2) % authors.length].id],
          cover: images[NEWS.length + i].id,
          publishedAt: new Date(now - (i * 300 + 60) * 60 * 1000).toISOString(),
          _status: 'published',
        } as never,
      })
    }

    // ნახვები: ტოპ-5-ის შესამოწმებლად
    const today = dayKey()
    for (const [i, a] of created.entries()) {
      const count = Math.round(1200 / (1 + ((i * 7) % 18)))
      await payload.create({ collection: 'article-views', data: { article: a.id, day: today, count } as never, overrideAccess: true })
    }
    payload.logger.info(`სატესტო სტატიები: ${NEWS.length + BLOGS.length}`)
  }

  // სატესტო ბლოგებს სანიმუშო წყაროები
  for (const [, title] of BLOGS) {
    const { docs } = await payload.find({ collection: 'articles', where: { title: { equals: title } }, limit: 1, depth: 0 })
    const doc = docs[0]
    if (doc && !doc.sources?.length) {
      await payload.update({
        collection: 'articles',
        id: doc.id,
        data: { sources: [{ title: 'საქსტატი (სანიმუშო წყარო)', url: 'https://www.geostat.ge' }, { title: 'რედაქციის საკუთარი მასალა' }] } as never,
        context: ctx,
      })
    }
  }

  // სატესტო რედაქტორის ანგარიში (მონაცემები .env-შია)
  const email = process.env.SEED_ADMIN_EMAIL
  const password = process.env.SEED_ADMIN_PASSWORD
  if (email && password) {
    const u = await payload.find({ collection: 'users', where: { email: { equals: email } }, limit: 1 })
    if (!u.docs[0]) {
      await payload.create({ collection: 'users', data: { email, password, name: 'სატესტო ადმინი', role: 'admin' } as never })
      payload.logger.info(`სატესტო ადმინი შეიქმნა: ${email}`)
    }
  }
  process.exit(0)
}

try {
  await run()
} catch (e) {
  console.error(e)
  process.exit(1)
}
