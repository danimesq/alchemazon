"use server"

import { getAmazonProduct } from "@/lib/amazon"

export async function fetchProductData(url: string) {
  if (!url) {
    return { error: "URL is required" }
  }

  try {
    // Clean up URL
    url = url.trim()

    // Extract Amazon product URL if it's part of a larger URL (like from a share link)
    const amazonUrlMatch = url.match(/https?:\/\/[^/]*amazon\.com[^\s]+/i)
    if (amazonUrlMatch) {
      url = amazonUrlMatch[0]
    }

    const data = await getAmazonProduct(url)
    if (!data) {
      throw new Error("No product data returned")
    }
    return data
  } catch (error) {
    // Ensure error is serializable
    const errorMessage = error instanceof Error ? error.message : "Failed to fetch product data"
    console.error("Server action error:", errorMessage)
    return { error: errorMessage }
  }
}

export async function fetchYearnRate() {
  try {
    // Fetch from DeFiLlama's yield API using the specific pool endpoint
    const response = await fetch("https://yields.llama.fi/chart/2abd1b2e-1a34-4507-922f-3435d766caf4", {
      headers: {
        Accept: "application/json",
      },
      next: { revalidate: 3600 }, // Cache for 1 hour
    })

    if (!response.ok) {
      throw new Error(`Failed to fetch DeFiLlama data: ${response.status}`)
    }

    const data = await response.json()
    console.log("API Response:", data)

    // Get the most recent APY from the data
    if (!data.data || !data.data.length) {
      throw new Error("No APY data available")
    }

    // Get the most recent entry
    const latestData = data.data[data.data.length - 1]
    console.log("Latest APY data:", latestData)

    // Return APY rounded to 2 decimal places
    return Number((latestData.apy || 5).toFixed(2))
  } catch (error) {
    console.error("Error fetching DeFiLlama rate:", {
      error,
      message: error instanceof Error ? error.message : "Unknown error",
      stack: error instanceof Error ? error.stack : undefined,
    })
    return 5 // Return default 5% if there's an error
  }
}

