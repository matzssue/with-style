import { getProduct } from '@/data/products/get-product'
import { notFound } from 'next/navigation'

import { EditProductForm } from '../../../(components)/EditProductForm'

export default async function EditProduct({
  params,
}: {
  params: Promise<{ editId: string }>
}) {
  const { editId } = await params
  const product = await getProduct(editId)
  if (!product) notFound()

  return <EditProductForm product={product} />
}
