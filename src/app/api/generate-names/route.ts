import { NextRequest, NextResponse } from 'next/server'
import ZAI from 'z-ai-web-dev-sdk'

interface GenerateNameRequest {
  businessType: string
  industry: string
  keywords?: string
}

interface GeneratedName {
  id: string
  amharic: string
  english: string
  meaning: string
  culturalContext: string
  industry: string
  pronunciation?: string
}

export async function POST(request: NextRequest) {
  try {
    const body: GenerateNameRequest = await request.json()
    const { businessType, industry, keywords } = body

    if (!businessType || !industry) {
      return NextResponse.json(
        { error: 'Business type and industry are required' },
        { status: 400 }
      )
    }

    const zai = await ZAI.create()

    const prompt = `Generate 5 culturally appropriate business names in both Amharic and English for a ${businessType} in the ${industry} industry${keywords ? ` with these keywords: ${keywords}` : ''}.

For each name, provide:
1. Amharic name (using Ge'ez script)
2. English translation/transliteration
3. Meaning of the name
4. Cultural context and significance
5. Pronunciation guide (optional)

Requirements:
- Names should be meaningful and positive in both languages
- Amharic names should reflect Ethiopian culture, values, or concepts
- English names should be professional and easy to pronounce
- Consider the specific industry when generating names
- Ensure names are culturally sensitive and appropriate
- Include diverse options from traditional to modern

Format your response as a JSON array with this structure:
[
  {
    "amharic": "አማማሽ",
    "english": "Amamash",
    "meaning": "One who brings prosperity and success",
    "culturalContext": "In Ethiopian culture, this name represents blessing and abundance, making it ideal for businesses that want to convey growth and prosperity.",
    "pronunciation": "ah-mah-mahsh"
  }
]

Only return the JSON array, no additional text.`

    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are an expert in Ethiopian culture, Amharic language, and business naming. Generate culturally appropriate and meaningful business names that work well in both Amharic and English contexts.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 2000
    })

    const responseContent = completion.choices[0]?.message?.content
    if (!responseContent) {
      throw new Error('No response from AI')
    }

    // Parse the JSON response
    let names: GeneratedName[]
    try {
      names = JSON.parse(responseContent)
    } catch (parseError) {
      console.error('Failed to parse AI response:', responseContent)
      throw new Error('Invalid response format from AI')
    }

    // Add IDs and industry to each name
    const processedNames: GeneratedName[] = names.map((name, index) => ({
      ...name,
      id: `name-${Date.now()}-${index}`,
      industry
    }))

    return NextResponse.json({ names: processedNames })

  } catch (error) {
    console.error('Error generating names:', error)
    return NextResponse.json(
      { error: 'Failed to generate business names' },
      { status: 500 }
    )
  }
}