import ProductCard from "@/product-card"
import Image from "next/image"

export default function Page() {
  return (
    <main className="min-h-screen">
      <header className="bg-[#131921] px-2 pt-6 pb-4">
        <div className="max-w-6xl mx-auto flex items-center justify-center">
          <Image
            src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Untitled-R3VM7Z8XbUjMxWZrYpmqFkisv63bqG.png"
            alt="Alchemazon"
            width={300}
            height={75}
            className="h-14 w-auto"
            priority
          />
        </div>
      </header>
      <div className="p-4 sm:p-8 lg:p-12">
        <ProductCard />
      </div>
    </main>
  )
}

