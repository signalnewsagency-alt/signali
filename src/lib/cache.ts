import { unstable_cache } from 'next/cache'

/**
 * ქეში: საიტის მონაცემები (სტატიები, კატეგორიები, პარამეტრები) ბაზიდან ერთხელ იკითხება
 * და CACHE_SECONDS-ის განმავლობაში ასლიდან იხსნება. ასე ვიზიტორების უმეტესობა ბაზას არ ეხება.
 * ადმინში შენახვისას (გამოქვეყნება, კატეგორია, პარამეტრები) ქეში მაშინვე იშლება: refreshSite().
 */
export const CONTENT_TAG = 'content'

/** 5 წუთი: დაგეგმილი სტატია და „ყველაზე კითხვადი“ მაქსიმუმ ამდენ ხანში განახლდება */
export const CACHE_SECONDS = 300

/** ფუნქციის შედეგს ინახავს; არგუმენტები გასაღების ნაწილია, ამიტომ თითო კომბინაციას თავისი ასლი აქვს */
export function cached<A extends unknown[], R>(name: string, fn: (...args: A) => Promise<R>) {
  return unstable_cache(fn, [name], { tags: [CONTENT_TAG], revalidate: CACHE_SECONDS })
}

/** მთელი საიტის ქეშს შლის: შემდეგი ვიზიტორი უკვე ახალ ვერსიას ნახავს */
export async function refreshSite() {
  try {
    const { revalidatePath, revalidateTag } = await import('next/cache')
    revalidateTag(CONTENT_TAG, { expire: 0 })
    revalidatePath('/', 'layout')
  } catch {
    // Next.js-ის გარეთ (მაგ. seed სკრიპტში) ქეში არ არსებობს
  }
}
