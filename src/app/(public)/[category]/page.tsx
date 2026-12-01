import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { CategoryShowcasePage } from "@/components/products/CategoryShowcasePage"
import { ShopGrid } from "@/components/catalog/ShopGrid"
import { CATEGORY_SHOWCASES } from "@/lib/showcase"
import { TOP_CATEGORIES, getCategory, productsIn, subcategoriesOf, toSlim } from "@/lib/catalog"

interface PageProps {
  params: Promise<{ category: string }>
}

export async function generateStaticParams() {
  return TOP_CATEGORIES.filter((c) => CATEGORY_SHOWCASES[c.slug]).map((c) => ({ category: c.slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { category } = await params
  const cat = getCategory(category)
  if (!cat) return { title: "Not Found" }
  const count = productsIn(category).length
  return {
    title: `${cat.name} in Fort Wayne`,
    description: `Shop ${count} ${cat.name.toLowerCase()} products at Ace Game Room Gallery, Fort Wayne, Indiana. Delivery and setup available.`,
  }
}

export default async function CategoryPage({ params }: PageProps) {
  const { category } = await params
  const cat = getCategory(category)
  const showcase = CATEGORY_SHOWCASES[category]
  if (!cat || cat.parent || !showcase) notFound()

  const products = productsIn(category)
  const subs = subcategoriesOf(category)
    .map((s) => ({ slug: s.slug, name: s.name, count: products.filter((p) => p.category === s.slug).length }))
    .filter((s) => s.count > 0)

  return (
    <CategoryShowcasePage name={cat.name} showcase={showcase}>
      <ShopGrid top={category} subs={subs} initial={products.slice(0, 24).map(toSlim)} total={products.length} />
    </CategoryShowcasePage>
  )
}
