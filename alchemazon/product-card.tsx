"use client"

import { useState } from "react"
import Image from "next/image"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { ExternalLink, Loader2 } from "lucide-react"
import { fetchProductData } from "./app/actions"
import { useToast } from "@/components/ui/use-toast"
import { InterestCalculator } from "./components/interest-calculator"

interface Product {
  name: string
  price: string
  image: string
}

export default function ProductCard() {
  const [url, setUrl] = useState("")
  const [loading, setLoading] = useState(false)
  const [product, setProduct] = useState<Product | null>(null)
  const { toast } = useToast()
  const [imageError, setImageError] = useState(false)

  async function handleFetch() {
    if (!url) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please enter an Amazon product URL",
      })
      return
    }

    setLoading(true)
    setImageError(false)
    try {
      const data = await fetchProductData(url)
      if ("error" in data) {
        throw new Error(data.error)
      }
      if (!data.name || !data.price || !data.image) {
        throw new Error("Incomplete product data received")
      }
      setProduct(data as Product)
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to fetch product data",
      })
      setProduct(null)
    } finally {
      setLoading(false)
    }
  }

  // Extract numeric price value for calculations
  const getNumericPrice = (priceStr: string): number => {
    return Number(priceStr.replace(/[^0-9.]/g, ""))
  }

  return (
    <div className="w-full max-w-6xl mx-auto p-4 space-y-6 lg:space-y-0">
      <div className="relative mb-6">
        <div className="absolute inset-0 bg-gradient-to-r from-primary-gradient-from to-primary-gradient-to blur-xl opacity-10 rounded-2xl" />
        <div className="relative bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg ring-1 ring-black/5">
          <div className="flex gap-2">
            <Input
              type="url"
              placeholder="Paste Amazon product URL here"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="flex-1 bg-white/50 backdrop-blur-sm transition-all focus-visible:bg-white"
            />
            <Button
              variant="outline"
              onClick={handleFetch}
              disabled={loading}
              className="bg-white/50 backdrop-blur-sm hover:bg-white transition-all"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Load"}
            </Button>
          </div>
        </div>
      </div>

      {product && (
        <div className="grid lg:grid-cols-2 gap-6 h-full">
          <div className="relative h-full">
            <div className="absolute inset-0 bg-gradient-to-r from-primary-gradient-from to-primary-gradient-to blur-xl opacity-10 rounded-2xl" />
            <Card className="relative overflow-hidden rounded-2xl border-0 shadow-lg ring-1 ring-black/5 h-full flex flex-col">
              <CardContent className="p-6 flex-1 flex flex-col">
                <div className="flex-1 flex items-center justify-center">
                  <div className="relative w-[300px] aspect-square">
                    <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-white/50" />
                    <Image
                      src={imageError ? "/placeholder.svg" : product.image}
                      alt={product.name}
                      fill
                      priority
                      className="object-contain transition-transform"
                      sizes="(max-width: 768px) 100vw, 300px"
                      onError={() => setImageError(true)}
                      unoptimized={product.image.includes("amazon.com")}
                    />
                  </div>
                </div>
                <div className="relative mt-6 space-y-3">
                  <h2 className="font-semibold line-clamp-2 text-lg">{product.name}</h2>
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold bg-gradient-to-r from-primary-gradient-from to-primary-gradient-to bg-clip-text text-transparent">
                      {product.price}
                    </span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="rounded-xl hover:scale-105 transition-transform"
                      asChild
                    >
                      <a href={url} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="h-4 w-4" />
                        <span className="sr-only">View on Amazon</span>
                      </a>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="relative h-full">
            <div className="absolute inset-0 bg-gradient-to-r from-primary-gradient-from to-primary-gradient-to blur-xl opacity-10 rounded-2xl" />
            <div className="relative h-full">
              <InterestCalculator targetAmount={getNumericPrice(product.price)} />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

