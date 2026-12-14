"use client"

import { useMemo, useState } from "react"
import { Search, ExternalLink, ShoppingBag, Info } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { InterestCalculator } from "./components/interest-calculator"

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

export default function ProductCard() {
  const [query, setQuery] = useState("")
  const [selectedMarketplace, setSelectedMarketplace] = useState("amazon")
  const [price, setPrice] = useState("")
  const [currency, setCurrency] = useState<"BRL" | "USD">("BRL")

  const searchLinks = useMemo(
    () => marketplaces.map((marketplace) => ({
      ...marketplace,
      url: query.trim() ? marketplace.buildUrl(query.trim()) : "",
    })),
    [query],
  )

  const numericPrice = Number(price.replace(",", "."))
  const hasValidPrice = Number.isFinite(numericPrice) && numericPrice > 0

  function openSearch(url: string) {
    if (!url) return
    window.open(url, "_blank", "noopener,noreferrer")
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

          <form
            className="flex flex-col sm:flex-row gap-2"
            onSubmit={(event) => {
              event.preventDefault()
              openSearch(selected.url)
            }}
          >
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Ex.: Galaxy A16 128 GB"
                aria-label="Produto para pesquisar"
                className="pl-9 h-11"
              />
            </div>
            <Button type="submit" disabled={!query.trim()} className="h-11">
              <Search className="h-4 w-4 mr-2" />
              Pesquisar
            </Button>
          </form>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2" role="tablist" aria-label="Marketplaces">
            {searchLinks.map((marketplace) => {
              const active = selectedMarketplace === marketplace.id
              return (
                <button
                  key={marketplace.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedMarketplace(marketplace.id)}
                  className={`rounded-xl border p-3 text-left transition-colors ${active
                    ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                    : "border-border bg-background hover:bg-muted/60"}`}
                >
                  <span className="block font-semibold text-sm">{marketplace.name}</span>
                  <span className="block text-xs text-muted-foreground mt-1">
                    {active ? "Selecionado" : "Abrir pesquisa"}
                  </span>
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
              Abrir resultados
              <ExternalLink className="h-4 w-4 ml-2" />
            </Button>
          </div>

          <div className="flex items-start gap-2 text-xs text-muted-foreground">
            <Info className="h-4 w-4 mt-0.5 shrink-0" />
            <p>
              Os resultados e preços são fornecidos por cada loja. Esta versão não coleta nem compara preços automaticamente.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-0 shadow-lg ring-1 ring-black/5 bg-white/90">
        <CardContent className="p-5 sm:p-7 space-y-3">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5" />
            <h2 className="font-semibold text-lg">Calcular rendimento para uma compra</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            Informe manualmente o preço que encontrou para estimar o rendimento necessário.
          </p>
          <div className="max-w-sm space-y-2">
            <Label htmlFor="product-currency">Moeda do preço</Label>
            <select
              id="product-currency"
              value={currency}
              onChange={(event) => setCurrency(event.target.value as "BRL" | "USD")}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="BRL">BRL · Real brasileiro (R$)</option>
              <option value="USD">USD · Dólar americano (US$)</option>
            </select>
            <Label htmlFor="product-price">Preço do produto ({currency})</Label>
            <Input
              id="product-price"
              inputMode="decimal"
              type="number"
              min="0"
              step="0.01"
              placeholder={currency === "BRL" ? "Ex.: 199,90" : "Ex.: 49.90"}
              value={price}
              onChange={(event) => setPrice(event.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {hasValidPrice && <InterestCalculator targetAmount={numericPrice} currency={currency} />}
    </div>
  )
}
