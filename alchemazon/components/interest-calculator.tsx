"use client"

import { useState } from "react"
import { Calculator } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface InterestCalculatorProps { targetAmount: number; currency: "BRL" | "USD" }

export function InterestCalculator({ targetAmount, currency }: InterestCalculatorProps) {
  const [interestRate, setInterestRate] = useState<number>(5)
  const [deposit, setDeposit] = useState<number>(100)
  const [days, setDays] = useState<number>(7)
  const [isTimeMode, setIsTimeMode] = useState<boolean>(false)

  const totalAmount = targetAmount * 1.1

  const calculateTimeNeeded = (principal: number, rate: number): number => {
    if (rate <= 0 || principal <= 0) return Number.POSITIVE_INFINITY
    const dailyRate = rate / 100 / 365
    return Math.round((Math.log(totalAmount / principal + 1) / Math.log(1 + dailyRate)) * 10) / 10
  }

  const calculateDepositNeeded = (numDays: number, rate: number): number => {
    if (rate <= 0 || numDays <= 0) return Number.POSITIVE_INFINITY
    const dailyRate = rate / 100 / 365
    return Math.ceil((totalAmount / (Math.pow(1 + dailyRate, numDays) - 1)) * 100) / 100
  }

  const formatCurrency = (amount: number): string => new Intl.NumberFormat(currency === "BRL" ? "pt-BR" : "en-US", {
    style: "currency", currency, minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).format(amount)

  const formatTime = (time: number, isSliderValue = false): string => {
    if (!Number.isFinite(time)) return "∞ dias"
    if (time === 0) return "0 dias"
    return `${isSliderValue ? Math.round(time) : time.toFixed(1)} dias`
  }

  const timeNeeded = calculateTimeNeeded(deposit, interestRate)
  const depositNeeded = calculateDepositNeeded(days, interestRate)
  const isAchievable = isTimeMode
    ? Number.isFinite(depositNeeded) && depositNeeded > 0
    : timeNeeded <= 1095 && Number.isFinite(timeNeeded)

  const handleDeposit = () => console.log(`Estimativa: ${isTimeMode ? depositNeeded : deposit} ${currency}`)

  return (
    <Card className="relative overflow-hidden rounded-2xl border-0 shadow-lg ring-1 ring-black/5 bg-white/80 backdrop-blur-sm h-full flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Calculator className="w-5 h-5" />Calculadora de rendimento</CardTitle>
        <div className="space-y-1">
          <CardDescription>Estime o tempo necessário para gerar {formatCurrency(totalAmount)} em rendimento</CardDescription>
          <span className="text-xs text-muted-foreground">(Inclui uma margem adicional de 10%)</span>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 flex-1">
        <div className="flex items-center justify-between">
          <Label htmlFor="calculation-mode">Calcular pelo prazo em vez do valor inicial</Label>
          <Switch id="calculation-mode" checked={isTimeMode} onCheckedChange={setIsTimeMode} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="interest-rate">Taxa anual de rendimento (%)</Label>
          <Input id="interest-rate" type="number" min={0} max={100} step={0.1} value={interestRate || ""} onChange={(e) => setInterestRate(e.target.value === "" ? 0 : Number(e.target.value))} />
        </div>
        {isTimeMode ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between"><Label>Prazo</Label><span className="text-sm text-muted-foreground">{formatTime(days, true)}</span></div>
              <Slider min={7} max={1095} step={1} value={[days]} onValueChange={([value]) => setDays(value)} />
            </div>
            <div className="p-4 bg-muted rounded-lg">
              {isAchievable ? <p>Você precisaria aplicar {formatCurrency(depositNeeded)} para gerar {formatCurrency(totalAmount)} em rendimento</p> : <p className="text-destructive">{interestRate === 0 ? "Não é possível calcular com taxa de rendimento de 0%" : "Não é possível calcular o valor inicial para este prazo"}</p>}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-2"><Label htmlFor="deposit">Valor inicial</Label><Input id="deposit" type="number" min={0} step={100} value={deposit || ""} onChange={(e) => setDeposit(e.target.value === "" ? 0 : Number(e.target.value))} /></div>
            <div className="p-4 bg-muted rounded-lg">
              {isAchievable ? <p>A meta de {formatCurrency(totalAmount)} será alcançada em {formatTime(timeNeeded)}</p> : <p className="text-destructive">{interestRate === 0 ? "Não é possível calcular com taxa de rendimento de 0%" : "O prazo ultrapassa 1.095 dias (3 anos)"}</p>}
            </div>
          </div>
        )}
        {isAchievable && (
          <div className="space-y-2">
            <Button className="w-full bg-gradient-to-r from-primary-gradient-from to-primary-gradient-to text-white hover:opacity-90 transition-opacity" onClick={handleDeposit}>Valor calculado: {formatCurrency(isTimeMode ? depositNeeded : deposit)}</Button>
            <p className="text-sm text-muted-foreground text-center px-2">É apenas uma estimativa. Nenhuma transação é realizada.</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
