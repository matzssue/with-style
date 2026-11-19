import { WishlistMenu } from './(components)/WishlistMenu'

type WishlistSearchParams = {
  page: string
}

export default async function Wishlist({
  searchParams,
}: {
  searchParams: Promise<WishlistSearchParams>
}) {
  const { page: currentPage } = await searchParams

  return (
    <section className='mx-[10%] max-md:py-6'>
      <h1 className='py-5 text-center text-3xl '>You&apos;r wishlist</h1>
      <WishlistMenu page={currentPage} />
    </section>
  )
}
