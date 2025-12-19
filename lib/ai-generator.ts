/**
 * AI-powered content generation for product descriptions and keywords
 * Uses Google Gemini for generating SEO-optimized content
 */

interface GenerateDescriptionParams {
  productName: string
  weight?: string
  price?: number
  category?: string
}

interface GenerateKeywordsParams {
  productName: string
  description?: string
  category?: string
}

interface GenerateImageAltTextParams {
  productName: string
  weight?: string
  imageContext?: string
}

interface GenerateFAQParams {
  productName: string
  description?: string
  weight?: string
  price?: number
}

interface GenerateSchemaParams {
  productName: string
  description?: string
  price?: number
  weight?: string
  image?: string
  inStock?: boolean
}

/**
 * Generate alt text for product image
 */
export async function generateImageAltText(
  params: GenerateImageAltTextParams
): Promise<string> {
  try {
    const { productName, weight, imageContext } = params

    const prompt = `Generate SEO-optimized alt text for a product image.

Product: ${productName}
${weight ? `Weight: ${weight}` : ''}
${imageContext ? `Context: ${imageContext}` : ''}

Requirements:
- Maximum 125 characters
- Include product name and key visual attributes
- Be descriptive but concise
- Focus on what's visible in the image
- Include relevant keywords naturally

Generate ONLY the alt text, nothing else.`

    const response = await fetch('/api/generate-ai-content', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt,
        type: 'alt-text',
      }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
      throw new Error(errorData.error || 'Failed to generate alt text')
    }

    const data = await response.json()
    return data.content.trim()
  } catch (error) {
    console.error('Error generating alt text:', error)
    throw error
  }
}

/**
 * Generate a compelling product description using AI
 */
export async function generateProductDescription(
  params: GenerateDescriptionParams
): Promise<string> {
  try {
    const { productName, weight, price, category } = params

    const prompt = `Generate a compelling and SEO-optimized product description for an e-commerce dry fruits website.

Product Name: ${productName}
${weight ? `Weight: ${weight}` : ''}
${price ? `Price: Rs. ${price}` : ''}
${category ? `Category: ${category}` : ''}

Requirements:
- Write 2-3 paragraphs (150-200 words)
- Focus on health benefits, quality, and taste
- Include usage suggestions
- Make it engaging and persuasive for Pakistani market
- Use proper formatting with paragraphs
- Be natural and authentic, not overly promotional

Generate only the description text, no additional commentary.`

    const response = await fetch('/api/generate-ai-content', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt,
        type: 'description',
      }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
      throw new Error(errorData.error || 'Failed to generate description')
    }

    const data = await response.json()
    return data.content
  } catch (error) {
    console.error('Error generating description:', error)
    throw error
  }
}

/**
 * Generate SEO keywords for a product using AI
 */
export async function generateProductKeywords(
  params: GenerateKeywordsParams
): Promise<string[]> {
  try {
    const { productName, description, category } = params

    const prompt = `Generate SEO keywords for an e-commerce dry fruits product.

Product Name: ${productName}
${description ? `Description: ${description.substring(0, 200)}...` : ''}
${category ? `Category: ${category}` : ''}

Requirements:
- Generate 10-15 relevant keywords
- Include product name variations
- Add health-related keywords
- Include Pakistani market terms (urdu romanized words if relevant)
- Mix short and long-tail keywords
- Focus on search intent keywords

Return ONLY a comma-separated list of keywords, nothing else.`

    const response = await fetch('/api/generate-ai-content', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt,
        type: 'keywords',
      }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
      throw new Error(errorData.error || 'Failed to generate keywords')
    }

    const data = await response.json()
    // Split by comma and clean up
    const keywords = data.content
      .split(',')
      .map((k: string) => k.trim())
      .filter((k: string) => k.length > 0)

    return keywords
  } catch (error) {
    console.error('Error generating keywords:', error)
    throw error
  }
}

/**
 * Generate both description and keywords in one call (more efficient)
 */
export async function generateProductContent(
  params: GenerateDescriptionParams
): Promise<{
  description: string
  keywords: string[]
  metaDescription: string
  metaTitle: string
}> {
  try {
    const { productName, weight, price, category } = params

    const prompt = `Generate complete SEO-optimized content for a dry fruits e-commerce product in Pakistan.

Product Name: ${productName}
${weight ? `Weight: ${weight}` : ''}
${price ? `Price: Rs. ${price}` : ''}
${category ? `Category: ${category}` : ''}

Generate comprehensive on-page SEO content:

1. META TITLE (50-60 characters maximum):
   - Include product name + benefit/feature + brand
   - Example: "Premium Almonds 500g | Healthy & Fresh | DryFruits.pk"

2. PRODUCT DESCRIPTION (180-220 words, 2-3 engaging paragraphs):
   - Paragraph 1: Product introduction, quality, and appeal
   - Paragraph 2: Health benefits, nutritional value, uses
   - Paragraph 3: Call-to-action, value proposition, freshness guarantee
   - Use Pakistani context (rupees, local usage, delivery across Pakistan)
   - Be natural, authentic, persuasive

3. META DESCRIPTION (150-160 characters exactly):
   - Compelling summary for search results
   - Include: product, weight, key benefit, price, call-to-action
   - Example: "Buy premium almonds 500g at Rs. 1000. Fresh, nutritious & delicious. Free delivery in Pakistan. Order healthy snacks online today!"

4. SEO KEYWORDS (20 keywords):
   - Mix of short-tail and long-tail keywords
   - Include: product variations, health terms, Pakistani terms
   - Example: dry fruits, badam, almonds Pakistan, healthy snacks, etc.

IMPORTANT: Format your response EXACTLY as shown:

META_TITLE:
[Your 50-60 character SEO title here]

DESCRIPTION:
[Your engaging 2-3 paragraph description here]

META_DESCRIPTION:
[Your 150-160 character meta description here]

KEYWORDS:
[keyword1, keyword2, keyword3, ... 20 keywords total]`

    const response = await fetch('/api/generate-ai-content', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt,
        type: 'complete',
      }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
      throw new Error(errorData.error || 'Failed to generate content')
    }

    const data = await response.json()
    const content = data.content

    console.log('AI Generated Content:', content) // Debug log

    // Parse the response with flexible regex
    const metaTitleMatch = content.match(/META_TITLE:\s*([\s\S]*?)\s*(?=DESCRIPTION:|$)/i)
    const descMatch = content.match(/DESCRIPTION:\s*([\s\S]*?)\s*(?=META_DESCRIPTION:|$)/i)
    const metaMatch = content.match(/META_DESCRIPTION:\s*([\s\S]*?)\s*(?=KEYWORDS:|$)/i)
    const keywordsMatch = content.match(/KEYWORDS:\s*([\s\S]*?)$/i)

    const metaTitle = metaTitleMatch?.[1]?.trim() || `${productName} - Premium Quality | DryFruits.pk`
    const description = descMatch?.[1]?.trim() || content.substring(0, 500) || ''
    const metaDescription = metaMatch?.[1]?.trim() || description.substring(0, 160) || ''
    const keywordsText = keywordsMatch?.[1]?.trim() || ''
    
    console.log('Parsed Meta Title:', metaTitle) // Debug log
    console.log('Parsed Keywords Text:', keywordsText) // Debug log
    
    const keywords = keywordsText
      .split(',')
      .map((k: string) => k.trim())
      .filter((k: string) => k.length > 0)

    console.log('Final Keywords Array:', keywords) // Debug log

    return {
      metaTitle,
      description,
      metaDescription,
      keywords,
    }
  } catch (error) {
    console.error('Error generating product content:', error)
    throw error
  }
}

/**
 * Generate FAQs for product page
 */
export async function generateProductFAQs(
  params: GenerateFAQParams
): Promise<Array<{ question: string; answer: string }>> {
  try {
    const { productName, description, weight, price } = params

    const prompt = `Generate 5-7 frequently asked questions (FAQs) for a dry fruits product page.

Product: ${productName}
${weight ? `Weight: ${weight}` : ''}
${price ? `Price: Rs. ${price}` : ''}
${description ? `Description: ${description.substring(0, 200)}` : ''}

Generate FAQs covering:
- Product quality and freshness
- Storage and shelf life
- Health benefits
- Usage suggestions
- Delivery and packaging in Pakistan
- Pricing and value

Format EXACTLY as:
Q: [Question here]
A: [Answer here]

Q: [Next question]
A: [Next answer]

(Continue for 5-7 FAQs)`

    const response = await fetch('/api/generate-ai-content', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt,
        type: 'faq',
      }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
      throw new Error(errorData.error || 'Failed to generate FAQs')
    }

    const data = await response.json()
    const content = data.content

    // Parse FAQs
    const faqMatches = content.matchAll(/Q:\s*(.+?)\s*A:\s*(.+?)(?=\n\nQ:|$)/gs)
    const faqs: Array<{ question: string; answer: string }> = []
    
    for (const match of faqMatches) {
      faqs.push({
        question: match[1].trim(),
        answer: match[2].trim(),
      })
    }

    return faqs
  } catch (error) {
    console.error('Error generating FAQs:', error)
    throw error
  }
}

/**
 * Generate JSON-LD Schema markup for product
 */
export async function generateProductSchema(
  params: GenerateSchemaParams
): Promise<string> {
  try {
    const { productName, description, price, weight, image, inStock } = params

    const prompt = `Generate JSON-LD Schema.org markup for a product page (Product type).

Product: ${productName}
${description ? `Description: ${description.substring(0, 200)}` : ''}
${price ? `Price: Rs. ${price}` : ''}
${weight ? `Weight: ${weight}` : ''}
${image ? `Image: ${image}` : ''}
Stock Status: ${inStock ? 'In Stock' : 'Out of Stock'}

Requirements:
- Use schema.org Product type
- Include: name, description, image, offers (price, currency PKR, availability)
- Include brand: "DryFruits.pk"
- Include aggregateRating if applicable
- Valid JSON-LD format
- Currency: PKR (Pakistani Rupee)

Generate ONLY the JSON-LD script content (the JSON object), nothing else.`

    const response = await fetch('/api/generate-ai-content', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt,
        type: 'schema',
      }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
      throw new Error(errorData.error || 'Failed to generate schema')
    }

    const data = await response.json()
    return data.content.trim()
  } catch (error) {
    console.error('Error generating schema:', error)
    throw error
  }
}

/**
 * Generate category description
 */
export async function generateCategoryDescription(
  categoryName: string,
  products?: string[]
): Promise<string> {
  try {
    const prompt = `Generate an SEO-optimized category description for an e-commerce dry fruits website.

Category: ${categoryName}
${products && products.length > 0 ? `Products in this category: ${products.join(', ')}` : ''}

Requirements:
- 150-200 words, 2 paragraphs
- Focus on category benefits and variety
- Include health benefits relevant to the category
- Mention Pakistani context and delivery
- Natural keyword inclusion
- Engaging and persuasive tone

Generate only the description text, no additional commentary.`

    const response = await fetch('/api/generate-ai-content', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt,
        type: 'category',
      }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
      throw new Error(errorData.error || 'Failed to generate category description')
    }

    const data = await response.json()
    return data.content.trim()
  } catch (error) {
    console.error('Error generating category description:', error)
    throw error
  }
}
