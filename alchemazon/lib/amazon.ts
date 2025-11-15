import * as cheerio from "cheerio"

export async function getAmazonProduct(url: string) {
  try {
    // Validate and clean Amazon URL
    if (!url.includes("amazon.com")) {
      throw new Error("Please provide a valid Amazon URL")
    }

    // Clean up URL to get the basic product page
    const cleanUrl = url.split("?")[0].split("#")[0]

    const response = await fetch(cleanUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
        "Accept-Encoding": "gzip, deflate, br",
        "Cache-Control": "no-cache",
        Pragma: "no-cache",
        "Sec-Ch-Ua": '"Not_A Brand";v="8", "Chromium";v="120"',
        "Sec-Ch-Ua-Mobile": "?0",
        "Sec-Ch-Ua-Platform": '"macOS"',
        "Sec-Fetch-Dest": "document",
        "Sec-Fetch-Mode": "navigate",
        "Sec-Fetch-Site": "none",
        "Sec-Fetch-User": "?1",
        "Upgrade-Insecure-Requests": "1",
      },
      cache: "no-store",
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const html = await response.text()
    if (!html) {
      throw new Error("Received empty response from Amazon")
    }

    const $ = cheerio.load(html)

    // Extract product information using multiple possible selectors
    let name = ""
    const nameSelectors = [
      "#productTitle",
      ".product-title-word-break",
      "#title",
      '.a-text-normal[data-a-color="secondary"]',
    ]

    for (const selector of nameSelectors) {
      const nameElement = $(selector).first()
      if (nameElement.length) {
        name = nameElement.text().trim()
        if (name) break
      }
    }

    // Try different price selectors
    let price = ""
    const priceSelectors = [
      ".a-price .a-offscreen",
      "#priceblock_ourprice",
      "#priceblock_dealprice",
      ".a-price-whole",
      "#price_inside_buybox",
      ".a-price",
      ".a-color-price",
      "#price",
      ".offer-price",
    ]

    for (const selector of priceSelectors) {
      const priceElement = $(selector).first()
      if (priceElement.length) {
        price = priceElement.text().trim()
        if (price) break
      }
    }

    // Clean up price string
    if (price) {
      // Extract first valid price if multiple found
      const priceMatch = price.match(/\$?\d+([.,]\d{1,2})?/)
      if (priceMatch) {
        price = priceMatch[0]
        if (!price.startsWith("$")) {
          price = `$${price}`
        }
      }
    }

    // Try different image selectors
    let image = ""
    const imageSelectors = [
      "#landingImage",
      "#imgBlkFront",
      "#main-image",
      ".a-dynamic-image",
      "#prodImage",
      "#product-image",
    ]

    for (const selector of imageSelectors) {
      const imgElement = $(selector)
      if (imgElement.length) {
        // Try different attribute names
        const srcAttributes = ["src", "data-a-dynamic-image", "data-old-hires", "data-src"]
        for (const attr of srcAttributes) {
          const src = imgElement.attr(attr)
          if (src) {
            if (src.startsWith("{")) {
              try {
                const imageUrls = JSON.parse(src)
                image = Object.keys(imageUrls)[0]
                break
              } catch (e) {
                console.error("Failed to parse dynamic image JSON:", e)
              }
            } else {
              image = src
              break
            }
          }
        }
        if (image) break
      }
    }

    // Log what we found for debugging
    console.log("Extracted data:", { name, price, image })

    if (!name || !price || !image) {
      const missing = []
      if (!name) missing.push("name")
      if (!price) missing.push("price")
      if (!image) missing.push("image")
      throw new Error(
        `Could not extract complete product information. Missing: ${missing.join(", ")}. This might be due to Amazon's anti-bot protection.`,
      )
    }

    return {
      name,
      price,
      image,
    }
  } catch (error) {
    // Ensure error is serializable
    const errorMessage =
      error instanceof Error
        ? `${error.message} (You may need to open the Amazon page in your browser first)`
        : "An unknown error occurred"
    console.error("Error fetching product:", errorMessage)
    throw new Error(errorMessage)
  }
}

