"use client"

import { useState } from "react"
import { Calculator } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface InterestCalculatorProps { targetAmount: number }

export function InterestCalculator({ targetAmount }: InterestCalculatorProps) {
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

  const formatCurrency = (amount: number): string => new Intl.NumberFormat("en-US", {
    style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).format(amount)

  const formatTime = (time: number, isSliderValue = false): string => {
    if (!Number.isFinite(time)) return "∞ days"
    if (time === 0) return "0 days"
    return `${isSliderValue ? Math.round(time) : time.toFixed(1)} days`
  }

  const timeNeeded = calculateTimeNeeded(deposit, interestRate)
  const depositNeeded = calculateDepositNeeded(days, interestRate)
  const isAchievable = isTimeMode
    ? Number.isFinite(depositNeeded) && depositNeeded > 0
    : timeNeeded <= 1095 && Number.isFinite(timeNeeded)

  const handleDeposit = () => console.log(`Depositing ${isTimeMode ? depositNeeded : deposit} USDC`)

  return (
    <Card className="relative overflow-hidden rounded-2xl border-0 shadow-lg ring-1 ring-black/5 bg-white/80 backdrop-blur-sm h-full flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Calculator className="w-5 h-5" />Interest Calculator</CardTitle>
        <div className="space-y-1">
          <CardDescription>Estimate the time needed to earn {formatCurrency(totalAmount)} in interest</CardDescription>
          <span className="text-xs text-muted-foreground">(Includes 10% fee)</span>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 flex-1">
        <div className="flex items-center justify-between">
          <Label htmlFor="calculation-mode">Calculate by time instead of deposit</Label>
          <Switch id="calculation-mode" checked={isTimeMode} onCheckedChange={setIsTimeMode} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="interest-rate">Annual Interest Rate (%)</Label>
          <Input id="interest-rate" type="number" min={0} max={100} step={0.1} value={interestRate || ""} onChange={(e) => setInterestRate(e.target.value === "" ? 0 : Number(e.target.value))} />
        </div>
        {isTimeMode ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between"><Label>Time to wait</Label><span className="text-sm text-muted-foreground">{formatTime(days, true)}</span></div>
              <Slider min={7} max={1095} step={1} value={[days]} onValueChange={([value]) => setDays(value)} />
            </div>
            <div className="p-4 bg-muted rounded-lg">
              {isAchievable ? <p>You need to deposit {formatCurrency(depositNeeded)} to earn {formatCurrency(totalAmount)} in interest</p> : <p className="text-destructive">{interestRate === 0 ? "Cannot calculate deposit needed with 0% interest rate" : "Cannot calculate required deposit for this timeframe"}</p>}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-2"><Label htmlFor="deposit">Initial Deposit</Label><Input id="deposit" type="number" min={0} step={100} value={deposit || ""} onChange={(e) => setDeposit(e.target.value === "" ? 0 : Number(e.target.value))} /></div>
            <div className="p-4 bg-muted rounded-lg">
              {isAchievable ? <p>Your {formatCurrency(totalAmount)} target will be reached in {formatTime(timeNeeded)}</p> : <p className="text-destructive">{interestRate === 0 ? "Cannot calculate time needed with 0% interest rate" : "It will take longer than 1,095 days (3 years) to earn the target amount in interest"}</p>}
            </div>
          </div>
        )}
        {isAchievable && (
          <div className="space-y-2">
            <Button className="w-full bg-gradient-to-r from-primary-gradient-from to-primary-gradient-to text-white hover:opacity-90 transition-opacity" onClick={handleDeposit}>Deposit {isTimeMode ? depositNeeded : deposit} USDC</Button>
            <p className="text-sm text-muted-foreground text-center px-2">This is an estimate only. No transaction is submitted.</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
