"use client"

import { useEffect, useMemo, useState } from "react"
import Image from "next/image"
import { Search, ExternalLink, ShoppingBag, Info, Loader2 } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { useToast } from "@/components/ui/use-toast"
import { InterestCalculator } from "./components/interest-calculator"

// GitHub Pages is a build-time target. All other deployments retain Amazon mode.
const IS_GITHUB_PAGES = process.env.NEXT_PUBLIC_GITHUB_PAGES === "true"
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ?? ""

interface Product {
  name: string
  price: string
  image: string
}

const marketplaces = [
  {
    id: "amazon",
    name: "Amazon",
    description: "Pesquisar na Amazon Brasil",
    buildUrl: (query: string) => `https://www.amazon.com.br/s?k=${encodeURIComponent(query)}`,
  },
  {
    id: "mercadolivre",
    name: "Mercado Livre",
    description: "Pesquisar no Mercado Livre",
    buildUrl: (query: string) => `https://lista.mercadolivre.com.br/${encodeURIComponent(query.trim()).replace(/%20/g, "-")}`,
  },
  {
    id: "shopee",
    name: "Shopee",
    description: "Pesquisar na Shopee",
    buildUrl: (query: string) => `https://shopee.com.br/search?keyword=${encodeURIComponent(query)}`,
  },
  {
    id: "temu",
    name: "Temu",
    description: "Pesquisar na Temu",
    buildUrl: (query: string) => `https://www.temu.com/br/search_result.html?search_key=${encodeURIComponent(query)}`,
  },
]

function StaticMarketplaceMode() {
  const [query, setQuery] = useState("")
  const [selectedMarketplace, setSelectedMarketplace] = useState("amazon")
  const [price, setPrice] = useState("")
  const [currency, setCurrency] = useState<"BRL" | "USD">("BRL")
  const [initialDeposit, setInitialDeposit] = useState<number | undefined>(undefined)

  // Read product and financing values supplied by links from other apps.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const productParam = params.get("product")
    const amountParam = params.get("amount")
    const depositParam = params.get("deposit")
    if (productParam) setQuery(productParam)
    if (amountParam && Number.isFinite(Number(amountParam)) && Number(amountParam) > 0) {
      setPrice(Number(amountParam).toFixed(2))
    }
    if (depositParam && Number.isFinite(Number(depositParam)) && Number(depositParam) > 0) {
      setInitialDeposit(Number(depositParam))
    }
  }, [])

  const searchLinks = useMemo(
    () => marketplaces.map((marketplace) => ({
      ...marketplace,
      url: query.trim() ? marketplace.buildUrl(query.trim()) : "",
    })),
    [query],
  )

  // Accept Brazilian decimal commas and US decimal points.
  const normalizedPrice = price.trim().includes(",") ? price.trim().replace(/\./g, "").replace(",", ".") : price.trim()
  const numericPrice = Number(normalizedPrice)
  const hasValidPrice = Number.isFinite(numericPrice) && numericPrice > 0

  function openSearch(url: string) {
    if (url) window.open(url, "_blank", "noopener,noreferrer")
  }

  const selected = searchLinks.find((marketplace) => marketplace.id === selectedMarketplace) ?? searchLinks[0]

  return (
    <div className="w-full max-w-6xl mx-auto p-4 space-y-6">
      <Card className="overflow-hidden rounded-2xl border-0 shadow-lg ring-1 ring-black/5 bg-white/90">
        <CardContent className="p-5 sm:p-7 space-y-6">
          <div className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight">Compare onde comprar</h1>
            <p className="text-sm text-muted-foreground">
              Pesquise o mesmo produto em vários marketplaces, sem depender de um servidor intermediário.
            </p>
          </div>

          <form className="flex flex-col sm:flex-row gap-2" onSubmit={(event) => {
            event.preventDefault()
            openSearch(selected.url)
          }}>
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input value={query} onChange={(event) => setQuery(event.target.value)}
                placeholder="Ex.: Galaxy A16 128 GB" aria-label="Produto para pesquisar" className="pl-9 h-11" />
            </div>
            <Button type="submit" disabled={!query.trim()} className="h-11">
              <Search className="h-4 w-4 mr-2" />Pesquisar
            </Button>
          </form>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2" role="tablist" aria-label="Marketplaces">
            {searchLinks.map((marketplace) => {
              const active = selectedMarketplace === marketplace.id
              return (
                <button key={marketplace.id} type="button" role="tab" aria-selected={active}
                  onClick={() => setSelectedMarketplace(marketplace.id)}
                  className={`rounded-xl border p-3 text-left transition-colors ${active
                    ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                    : "border-border bg-background hover:bg-muted/60"}`}>
                  <span className="block font-semibold text-sm">{marketplace.name}</span>
                  <span className="block text-xs text-muted-foreground mt-1">{active ? "Selecionado" : "Abrir pesquisa"}</span>
                </button>
              )
            })}
          </div>

          <div className="rounded-xl bg-muted/50 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="space-y-1">
              <p className="font-medium">{selected.name}</p>
              <p className="text-sm text-muted-foreground">
                {query.trim() ? `Pesquisar “${query.trim()}” neste marketplace.` : selected.description}
              </p>
            </div>
            <Button onClick={() => openSearch(selected.url)} disabled={!query.trim()} className="shrink-0">
              Abrir resultados<ExternalLink className="h-4 w-4 ml-2" />
            </Button>
          </div>

          <div className="flex items-start gap-2 text-xs text-muted-foreground">
            <Info className="h-4 w-4 mt-0.5 shrink-0" />
            <p>Os resultados e preços são fornecidos por cada loja. Esta versão não coleta nem compara preços automaticamente.</p>
          </div>

          <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm">
            <p className="font-medium">ℹ️💡 Compras na Amazon também podem render uma prova zkEmail!</p>
            <p className="mt-1 text-muted-foreground">
              Confirmações de envio da Amazon e recibos de corridas da Uber podem ser verificados pelo selo ZK Email do Human Passport, sem revelar o conteúdo dos e-mails. Guarde essas mensagens na sua caixa de entrada ou arquivo.
            </p>
            <a href="https://app.passport.xyz/" target="_blank" rel="noopener noreferrer"
              className="mt-2 inline-flex items-center font-medium text-primary hover:underline">
              Conhecer o Human Passport <ExternalLink className="ml-1 h-3 w-3" />
            </a>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-0 shadow-lg ring-1 ring-black/5 bg-white/90">
        <CardContent className="p-5 sm:p-7 space-y-3">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5" />
            <h2 className="font-semibold text-lg">Calcular rendimento para uma compra</h2>
          </div>
          <p className="text-sm text-muted-foreground">Informe manualmente o preço que encontrou para estimar o rendimento necessário.</p>
          <div className="max-w-sm space-y-2">
            <Label htmlFor="product-currency">Moeda do preço</Label>
            <select id="product-currency" value={currency}
              onChange={(event) => setCurrency(event.target.value as "BRL" | "USD")}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
              <option value="BRL">BRL · Real brasileiro (R$)</option>
              <option value="USD">USD · Dólar americano (US$)</option>
            </select>
            <Label htmlFor="product-price">Preço do produto ({currency})</Label>
            <Input id="product-price" inputMode="decimal" type="text"
              placeholder={currency === "BRL" ? "Ex.: 199,90" : "Ex.: 49.90"}
              value={price} onChange={(event) => setPrice(event.target.value)} />
          </div>
        </CardContent>
      </Card>

      {hasValidPrice && <InterestCalculator targetAmount={numericPrice} currency={currency} initialDeposit={initialDeposit} />}
    </div>
  )
}

function AmazonBackendMode() {
  const [url, setUrl] = useState("")
  const [loading, setLoading] = useState(false)
  const [product, setProduct] = useState<Product | null>(null)
  const [imageError, setImageError] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [linkedAmount, setLinkedAmount] = useState<number | undefined>(undefined)
  const [initialDeposit, setInitialDeposit] = useState<number | undefined>(undefined)
  const { toast } = useToast()

  // Backend deployments also accept direct product/amount links.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const productParam = params.get("product")
    const amountParam = params.get("amount")
    const depositParam = params.get("deposit")
    if (productParam) setSearchQuery(productParam)
    if (amountParam && Number.isFinite(Number(amountParam)) && Number(amountParam) > 0) {
      setLinkedAmount(Number(amountParam))
    }
    if (depositParam && Number.isFinite(Number(depositParam)) && Number(depositParam) > 0) {
      setInitialDeposit(Number(depositParam))
    }
  }, [])

  async function handleFetch() {
    if (!url.trim()) {
      toast({ variant: "destructive", title: "Erro", description: "Informe a URL de um produto da Amazon." })
      return
    }
    if (!API_BASE_URL) {
      toast({ variant: "destructive", title: "Backend não configurado", description: "Defina NEXT_PUBLIC_API_BASE_URL com a URL do backend Alchemazon." })
      return
    }

    setLoading(true)
    setImageError(false)
    try {
      const response = await fetch(`${API_BASE_URL}/api/product?url=${encodeURIComponent(url)}`)
      const data = await response.json()
      if (!response.ok || data.error) throw new Error(data.error || `Falha na requisição (${response.status})`)
      if (!data.name || !data.price || !data.image) throw new Error("Os dados recebidos do produto estão incompletos.")
      setProduct(data as Product)
    } catch (error) {
      toast({ variant: "destructive", title: "Erro ao buscar produto", description: error instanceof Error ? error.message : "Não foi possível buscar os dados." })
      setProduct(null)
    } finally {
      setLoading(false)
    }
  }

  // Amazon prices are returned as localized strings; normalize the numeric portion for the calculator.
  const numericPrice = product ? Number(product.price.replace(/[^0-9.,]/g, "").replace(/\.(?=\d{3}(?:\D|$))/g, "").replace(",", ".")) : 0

  return (
    <div className="w-full max-w-6xl mx-auto p-4 space-y-6 lg:space-y-0">
      <div className="relative mb-6">
        <div className="absolute inset-0 bg-gradient-to-r from-primary-gradient-from to-primary-gradient-to blur-xl opacity-10 rounded-2xl" />
        <div className="relative bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg ring-1 ring-black/5">
          <div className="flex flex-col sm:flex-row gap-2">
            <Input type="url" placeholder="Cole a URL do produto da Amazon" value={url}
              onChange={(event) => setUrl(event.target.value)}
              className="flex-1 bg-white/50 backdrop-blur-sm transition-all focus-visible:bg-white" />
            <Button variant="outline" onClick={handleFetch} disabled={loading}
              className="bg-white/50 backdrop-blur-sm hover:bg-white transition-all">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Carregar"}
            </Button>
          </div>
          {searchQuery && <a className="mt-3 inline-flex items-center text-sm font-medium text-primary hover:underline" href={`https://www.amazon.com.br/s?k=${encodeURIComponent(searchQuery)}`} target="_blank" rel="noopener noreferrer">Pesquisar “{searchQuery}” na Amazon <ExternalLink className="ml-1 h-4 w-4" /></a>}\n          {!API_BASE_URL && <p className="mt-3 text-xs text-muted-foreground">Configure NEXT_PUBLIC_API_BASE_URL para conectar ao backend e habilitar a busca de produtos.</p>}
          <div className="mt-4 rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm">
            <p className="font-medium">ℹ️💡 Comprar na Amazon pode ajudar a construir sua prova zkEmail!</p>
            <p className="mt-1 text-muted-foreground">
              Confirmações de envio da Amazon e recibos de corridas da Uber podem contar para o selo ZK Email do Human Passport. A verificação usa provas de conhecimento zero para comprovar a atividade sem expor o conteúdo dos e-mails.
            </p>
            <a href="https://app.passport.xyz/" target="_blank" rel="noopener noreferrer"
              className="mt-2 inline-flex items-center font-medium text-primary hover:underline">
              Abrir Human Passport <ExternalLink className="ml-1 h-3 w-3" />
            </a>
          </div>
        </div>
      </div>

      {linkedAmount && !product && <InterestCalculator targetAmount={linkedAmount} currency="BRL" initialDeposit={initialDeposit} />}\n\n      {product && (
        <div className="grid lg:grid-cols-2 gap-6 h-full">
          <Card className="relative overflow-hidden rounded-2xl border-0 shadow-lg ring-1 ring-black/5 h-full flex flex-col">
            <CardContent className="p-6 flex-1 flex flex-col">
              <div className="flex-1 flex items-center justify-center">
                <div className="relative w-[300px] aspect-square">
                  <Image src={imageError ? "/placeholder.svg" : product.image} alt={product.name} fill priority
                    className="object-contain transition-transform" sizes="(max-width: 768px) 100vw, 300px"
                    onError={() => setImageError(true)} unoptimized />
                </div>
              </div>
              <div className="relative mt-6 space-y-3">
                <h2 className="font-semibold line-clamp-2 text-lg">{product.name}</h2>
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold">{product.price}</span>
                  <Button variant="outline" size="icon" className="rounded-xl" asChild>
                    <a href={url} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-4 w-4" /><span className="sr-only">Ver na Amazon</span>
                    </a>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
          {Number.isFinite(numericPrice) && numericPrice > 0 && <InterestCalculator targetAmount={numericPrice} currency="BRL" initialDeposit={initialDeposit} />}
        </div>
      )}
    </div>
  )
}

export default function ProductCard() {
  return IS_GITHUB_PAGES || !API_BASE_URL ? <StaticMarketplaceMode /> : <AmazonBackendMode />
}
