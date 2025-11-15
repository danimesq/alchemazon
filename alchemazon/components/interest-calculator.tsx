"use client"

import { useState, useEffect } from "react"
import { Calculator } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { fetchYearnRate } from "@/app/actions"

interface InterestCalculatorProps {
  targetAmount: number
}

export function InterestCalculator({ targetAmount }: InterestCalculatorProps) {
  const [interestRate, setInterestRate] = useState<number>(5)
  const [deposit, setDeposit] = useState<number>(100)
  const [days, setDays] = useState<number>(7)
  const [isTimeMode, setIsTimeMode] = useState<boolean>(false)
  const [isLoadingRate, setIsLoadingRate] = useState(true)

  // Calculate total amount including 10% fee
  const totalAmount = targetAmount * 1.1

  useEffect(() => {
    const loadYearnRate = async () => {
      try {
        const rate = await fetchYearnRate()
        setInterestRate(rate)
      } catch (error) {
        console.error("Failed to fetch Yearn rate:", error)
      } finally {
        setIsLoadingRate(false)
      }
    }

    loadYearnRate()
  }, [])

  // Calculate time needed to reach target amount from interest earned
  const calculateTimeNeeded = (principal: number, rate: number): number => {
    if (rate === 0) return Number.POSITIVE_INFINITY

    const dailyRate = rate / 100 / 365
    // Using compound interest formula: target = P((1 + r)^t - 1)
    // Solved for t: t = ln(target/P + 1)/ln(1 + r)
    const timeInDays = Math.log(totalAmount / principal + 1) / Math.log(1 + dailyRate)

    return Math.round(timeInDays * 10) / 10
  }

  // Calculate initial deposit needed for target time
  const calculateDepositNeeded = (numDays: number, rate: number): number => {
    if (rate === 0) return Number.POSITIVE_INFINITY

    const dailyRate = rate / 100 / 365

    // Using compound interest formula solved for P
    // P = target / ((1 + r)^t - 1)
    const deposit = totalAmount / (Math.pow(1 + dailyRate, numDays) - 1)

    return Math.ceil(deposit * 100) / 100
  }

  // Format currency
  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount)
  }

  // Format time
  const formatTime = (time: number, isSliderValue = false): string => {
    if (!Number.isFinite(time)) return "∞ days"
    if (time === 0) return "0 days"
    return `${isSliderValue ? Math.round(time) : time.toFixed(1)} days`
  }

  // Calculate results based on mode
  const timeNeeded = calculateTimeNeeded(deposit, interestRate)
  const depositNeeded = calculateDepositNeeded(days, interestRate)
  const isAchievable = isTimeMode
    ? Number.isFinite(depositNeeded) && depositNeeded > 0
    : timeNeeded <= 1095 && Number.isFinite(timeNeeded)

  const handleDeposit = () => {
    // This is where you would handle the deposit action
    console.log(`Depositing ${isTimeMode ? depositNeeded : deposit} USDC`)
  }

  return (
    <Card className="relative overflow-hidden rounded-2xl border-0 shadow-lg ring-1 ring-black/5 bg-white/80 backdrop-blur-sm h-full flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="w-5 h-5" />
          Interest Calculator
        </CardTitle>
        <div className="space-y-1">
          <CardDescription>
            Calculate how long your deposit will take to earn {formatCurrency(totalAmount)} in interest
          </CardDescription>
          <span className="text-xs text-muted-foreground">(Inc 10% fee)</span>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 flex-1">
        <div className="flex items-center justify-between">
          <Label htmlFor="calculation-mode">Calculate by time instead of deposit</Label>
          <Switch id="calculation-mode" checked={isTimeMode} onCheckedChange={setIsTimeMode} />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="interest-rate">Annual Interest Rate (%)</Label>
            {isLoadingRate && (
              <span className="text-xs text-muted-foreground animate-pulse">Loading Yearn rate...</span>
            )}
          </div>
          <Input
            id="interest-rate"
            type="number"
            min={0}
            max={100}
            step={0.1}
            value={interestRate || ""}
            onChange={(e) => setInterestRate(e.target.value === "" ? 0 : Number(e.target.value))}
          />
        </div>

        {isTimeMode ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label>Time to wait</Label>
                <span className="text-sm text-muted-foreground">{formatTime(days, true)}</span>
              </div>
              <Slider min={7} max={1095} step={1} value={[days]} onValueChange={([value]) => setDays(value)} />
            </div>
            <div className="p-4 bg-muted rounded-lg">
              {isAchievable ? (
                <p>
                  You need to deposit {formatCurrency(depositNeeded)} to earn {formatCurrency(totalAmount)} in interest
                </p>
              ) : (
                <p className="text-destructive">
                  {interestRate === 0
                    ? "Cannot calculate deposit needed with 0% interest rate"
                    : "Cannot calculate required deposit for this timeframe"}
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="deposit">Initial Deposit</Label>
              <Input
                id="deposit"
                type="number"
                min={0}
                step={100}
                value={deposit || ""}
                onChange={(e) => setDeposit(e.target.value === "" ? 0 : Number(e.target.value))}
              />
            </div>
            <div className="p-4 bg-muted rounded-lg">
              {isAchievable ? (
                <p>
                  Your {formatCurrency(totalAmount)} loan will be repaid in {formatTime(timeNeeded)}
                </p>
              ) : (
                <p className="text-destructive">
                  {interestRate === 0
                    ? "Cannot calculate time needed with 0% interest rate"
                    : "It will take longer than 1,095 days (3 years) to earn the target amount in interest"}
                </p>
              )}
            </div>
          </div>
        )}

        {isAchievable && (
          <div className="space-y-2">
            <Button
              className="w-full bg-gradient-to-r from-primary-gradient-from to-primary-gradient-to text-white hover:opacity-90 transition-opacity"
              onClick={handleDeposit}
            >
              Deposit {isTimeMode ? depositNeeded : deposit} USDC To Purchase Product
            </Button>
            <p className="text-sm text-muted-foreground text-center px-2">
              Your deposit remains under your control on Alchemix
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

