import { NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

// Initialize Gemini client
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '')

export async function POST(request: Request) {
  try {
    const { prompt, type } = await request.json()

    if (!prompt) {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      )
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY is not configured. Please add it to .env.local' },
        { status: 500 }
      )
    }

    // Get the Gemini model - gemini-1.5-pro works with v1beta API
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })

    // Create the full prompt with system instruction
    const fullPrompt = `You are an expert e-commerce copywriter specializing in dry fruits and healthy foods for the Pakistani market. Generate engaging, SEO-optimized content that is authentic and persuasive.

${prompt}`

    // Retry logic for overloaded API
    let retries = 3
    let lastError: any
    
    while (retries > 0) {
      try {
        // Generate content using Gemini
        const result = await model.generateContent(fullPrompt)
        const response = await result.response
        const content = response.text()

        return NextResponse.json({
          content,
        })
      } catch (error: any) {
        lastError = error
        
        // Check if it's a 503 (overloaded) error
        if (error?.message?.includes('503') || error?.message?.includes('overloaded')) {
          retries--
          if (retries > 0) {
            // Wait 2 seconds before retrying
            await new Promise(resolve => setTimeout(resolve, 2000))
            continue
          }
        } else {
          // For non-503 errors, throw immediately
          throw error
        }
      }
    }
    
    // If we get here, all retries failed
    throw lastError

  } catch (error: any) {
    console.error('Gemini API Error:', error)

    // Handle specific error types
    if (error?.message?.includes('503') || error?.message?.includes('overloaded')) {
      return NextResponse.json(
        { error: 'Gemini API is temporarily overloaded. Please wait a moment and try again.' },
        { status: 503 }
      )
    }

    return NextResponse.json(
      { error: error?.message || 'Failed to generate content' },
      { status: 500 }
    )
  }
}
