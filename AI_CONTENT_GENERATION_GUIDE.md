# AI-Powered Content Generation for Products

## Overview
This admin panel now includes AI-powered content generation using OpenAI's GPT-4o-mini model. You can automatically generate:
- **Product Descriptions** (SEO-optimized, 150-200 words)
- **Meta Descriptions** (150-160 characters for search engines)
- **SEO Keywords** (10-15 relevant keywords)

## Setup Instructions

### 1. Get OpenAI API Key
1. Go to [OpenAI Platform](https://platform.openai.com/api-keys)
2. Sign in or create an account
3. Click "Create new secret key"
4. Copy the API key (starts with `sk-`)

### 2. Add API Key to Environment
Open `.env.local` and add your OpenAI API key:
```env
OPENAI_API_KEY=sk-your-actual-api-key-here
```

### 3. Restart Development Server
After adding the API key, restart your Next.js server:
```bash
pnpm dev
```

## How to Use

### In the Admin Panel:

1. **Go to Products Page**
   - Navigate to `/products` in your admin panel

2. **Add or Edit a Product**
   - Click "Add Product" or edit an existing product
   - Fill in the basic information:
     - Product Name (required for AI generation)
     - Weight (optional, helps AI)
     - Price (optional, helps AI)

3. **Generate AI Content**
   - Click the "✨ Generate with AI" button above the Description field
   - Wait 5-10 seconds while AI generates content
   - The following fields will be auto-filled:
     - **Description**: Full product description with paragraphs
     - **Meta Description**: SEO-optimized summary
     - **Meta Keywords**: Comma-separated keywords

4. **Review and Edit**
   - Review the generated content
   - Make any necessary edits
   - Save the product

## Features

### Smart Content Generation
- **Context-Aware**: Uses product name, weight, and price to generate relevant content
- **Pakistani Market**: Optimized for Pakistan's dry fruits market
- **SEO-Friendly**: Includes health benefits, usage suggestions, and keywords
- **Natural Language**: Authentic, not overly promotional

### Cost-Effective
- Uses `gpt-4o-mini` model (very affordable)
- Only generates when you click the button
- Typical cost: ~$0.001-0.003 per generation

### Safety Features
- Requires product name before generating
- Shows loading state during generation
- Error handling with user-friendly messages
- Can edit AI-generated content before saving

## Example Generated Content

### For Product: "Premium Almonds 250g - Rs. 850"

**Description:**
```
Indulge in the finest quality premium almonds, carefully sourced and 
packed to preserve their natural goodness. These crunchy, nutrient-rich 
almonds are packed with protein, healthy fats, and essential vitamins, 
making them a perfect snack for health-conscious individuals.

Rich in vitamin E and magnesium, our almonds support heart health, 
improve brain function, and help maintain healthy skin. Whether you 
enjoy them raw, roasted, or as an addition to your favorite dishes, 
these almonds bring both flavor and nutrition to your table.

Perfect for daily snacking, adding to salads, baking desserts, or 
making homemade almond butter. Store in a cool, dry place to maintain 
freshness and enjoy the wholesome taste of nature's superfood.
```

**Meta Description:**
```
Premium quality almonds (250g) packed with protein, vitamins, and healthy 
fats. Perfect for daily snacking and cooking. Fresh and nutritious. Rs. 850
```

**Keywords:**
```
premium almonds, badam, almonds 250g, healthy snacks pakistan, dry fruits, 
almond benefits, vitamin E rich foods, brain food, heart healthy nuts, 
protein snacks, online dry fruits, buy almonds pakistan, fresh almonds, 
natural almonds, badaam price
```

## Troubleshooting

### "Failed to generate AI content"
- **Check API Key**: Ensure `OPENAI_API_KEY` is correctly set in `.env.local`
- **Check Balance**: Verify you have credits in your OpenAI account
- **Restart Server**: Try restarting the development server

### "OpenAI API quota exceeded"
- Your OpenAI account has run out of credits
- Add payment method at [OpenAI Billing](https://platform.openai.com/account/billing)

### AI Button Disabled
- Make sure you've entered a **Product Name** first
- The button won't work without a product name

## API Costs

Using `gpt-4o-mini` model:
- **Input**: ~$0.15 per 1M tokens
- **Output**: ~$0.60 per 1M tokens
- **Per Generation**: ~$0.001-0.003 (very cheap!)

Example: 1000 products × $0.002 = **$2.00 total**

## Best Practices

1. **Fill Basic Info First**
   - Add product name, weight, and price before generating
   - More info = better AI results

2. **Review Before Saving**
   - Always review AI-generated content
   - Edit for your brand voice
   - Add specific details AI might miss

3. **Use for Bulk Products**
   - Great for adding many products quickly
   - Maintains consistency across products
   - Saves hours of manual writing

4. **Customize Keywords**
   - AI generates general keywords
   - Add specific local terms or brand names
   - Include Urdu romanized terms if relevant

## Technical Details

### Files Added
- `/lib/ai-generator.ts` - Client-side AI generation functions
- `/app/api/generate-ai-content/route.ts` - Server API endpoint
- Updated `/app/products/page.tsx` - UI with AI button

### Model Used
- **gpt-4o-mini**: Cost-effective, fast, high-quality
- **Temperature**: 0.7 (balanced creativity)
- **Max Tokens**: 500-800 depending on content type

### Security
- API key stored server-side only (not exposed to client)
- Requests authenticated through Next.js API route
- Rate limiting handled by OpenAI

## Support

Need help? Check:
- [OpenAI Documentation](https://platform.openai.com/docs)
- [Next.js API Routes](https://nextjs.org/docs/api-routes/introduction)
- Your `.env.local` file configuration

---

**Happy AI-powered content creation! 🚀✨**
