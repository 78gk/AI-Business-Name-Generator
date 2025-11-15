'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Copy, Heart, Sparkles, Globe, Lightbulb, TrendingUp } from 'lucide-react'
import { toast } from 'sonner'

interface GeneratedName {
  id: string
  amharic: string
  english: string
  meaning: string
  culturalContext: string
  industry: string
  pronunciation?: string
}

export default function Home() {
  const [isGenerating, setIsGenerating] = useState(false)
  const [businessType, setBusinessType] = useState('')
  const [industry, setIndustry] = useState('')
  const [keywords, setKeywords] = useState('')
  const [generatedNames, setGeneratedNames] = useState<GeneratedName[]>([])
  const [favorites, setFavorites] = useState<string[]>([])

  const industries = [
    'Technology', 'Restaurant', 'Fashion', 'Healthcare', 'Education',
    'Agriculture', 'Manufacturing', 'Retail', 'Services', 'Entertainment',
    'Real Estate', 'Transportation', 'Finance', 'Media', 'Consulting'
  ]

  const businessTypes = [
    'Startup', 'Family Business', 'Social Enterprise', 'Online Business',
    'Local Business', 'Franchise', 'Non-Profit', 'Partnership'
  ]

  const generateNames = async () => {
    if (!businessType || !industry) {
      toast.error('Please fill in all required fields')
      return
    }

    setIsGenerating(true)
    try {
      const response = await fetch('/api/generate-names', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessType,
          industry,
          keywords: keywords || undefined
        })
      })

      if (!response.ok) throw new Error('Failed to generate names')

      const data = await response.json()
      setGeneratedNames(data.names)
      toast.success('Names generated successfully!')
    } catch (error) {
      toast.error('Failed to generate names. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast.success('Copied to clipboard!')
  }

  const toggleFavorite = (nameId: string) => {
    setFavorites(prev => 
      prev.includes(nameId) 
        ? prev.filter(id => id !== nameId)
        : [...prev, nameId]
    )
    toast.success(favorites.includes(nameId) ? 'Removed from favorites' : 'Added to favorites')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <header className="text-center mb-12">
          <div className="flex justify-center items-center gap-3 mb-4">
            <Globe className="h-8 w-8 text-primary" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              AI Business Name Generator
            </h1>
          </div>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Generate culturally appropriate business names in both Amharic and English, 
            complete with meanings and cultural context.
          </p>
        </header>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Input Form */}
          <Card className="h-fit">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5" />
                Business Details
              </CardTitle>
              <CardDescription>
                Tell us about your business to generate personalized names
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="business-type">Business Type *</Label>
                <Select value={businessType} onValueChange={setBusinessType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select business type" />
                  </SelectTrigger>
                  <SelectContent>
                    {businessTypes.map(type => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="industry">Industry *</Label>
                <Select value={industry} onValueChange={setIndustry}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select industry" />
                  </SelectTrigger>
                  <SelectContent>
                    {industries.map(ind => (
                      <SelectItem key={ind} value={ind}>{ind}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="keywords">Keywords (Optional)</Label>
                <Textarea
                  id="keywords"
                  placeholder="Enter keywords related to your business (e.g., coffee, traditional, modern, community)"
                  value={keywords}
                  onChange={(e) => setKeywords(e.target.value)}
                  rows={3}
                />
              </div>

              <Button 
                onClick={generateNames} 
                disabled={isGenerating || !businessType || !industry}
                className="w-full"
                size="lg"
              >
                {isGenerating ? (
                  <>
                    <Sparkles className="h-4 w-4 mr-2 animate-spin" />
                    Generating Names...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Generate Business Names
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Results */}
          <div className="space-y-6">
            {generatedNames.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Generated Names
                  </CardTitle>
                  <CardDescription>
                    Click on any name to see details and options
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {generatedNames.map((name) => (
                      <Card key={name.id} className="border-l-4 border-l-primary">
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start mb-3">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <Badge variant="secondary">{name.industry}</Badge>
                                {favorites.includes(name.id) && (
                                  <Badge variant="default">Favorite</Badge>
                                )}
                              </div>
                              <div className="space-y-1">
                                <p className="font-semibold text-lg">{name.english}</p>
                                <p className="text-primary font-medium">{name.amharic}</p>
                                {name.pronunciation && (
                                  <p className="text-sm text-muted-foreground italic">
                                    Pronunciation: {name.pronunciation}
                                  </p>
                                )}
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => copyToClipboard(`${name.english} / ${name.amharic}`)}
                              >
                                <Copy className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => toggleFavorite(name.id)}
                                className={favorites.includes(name.id) ? 'text-red-500' : ''}
                              >
                                <Heart className={`h-4 w-4 ${favorites.includes(name.id) ? 'fill-current' : ''}`} />
                              </Button>
                            </div>
                          </div>
                          
                          <Separator className="my-3" />
                          
                          <div className="space-y-2 text-sm">
                            <div>
                              <span className="font-medium">Meaning:</span>
                              <p className="text-muted-foreground mt-1">{name.meaning}</p>
                            </div>
                            <div>
                              <span className="font-medium">Cultural Context:</span>
                              <p className="text-muted-foreground mt-1">{name.culturalContext}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Empty State */}
            {generatedNames.length === 0 && (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                  <Sparkles className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Names Generated Yet</h3>
                  <p className="text-muted-foreground max-w-sm">
                    Fill in your business details and click "Generate Business Names" to get started with culturally appropriate name suggestions.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Features Section */}
        <div className="mt-16 grid md:grid-cols-3 gap-6">
          <Card>
            <CardContent className="p-6 text-center">
              <Globe className="h-8 w-8 text-primary mx-auto mb-3" />
              <h3 className="font-semibold mb-2">Bilingual Names</h3>
              <p className="text-sm text-muted-foreground">
                Every name comes in both Amharic and English with pronunciation guides
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 text-center">
              <Lightbulb className="h-8 w-8 text-primary mx-auto mb-3" />
              <h3 className="font-semibold mb-2">Cultural Context</h3>
              <p className="text-sm text-muted-foreground">
                Understand the meaning and cultural significance of each name
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 text-center">
              <TrendingUp className="h-8 w-8 text-primary mx-auto mb-3" />
              <h3 className="font-semibold mb-2">Industry Specific</h3>
              <p className="text-sm text-muted-foreground">
                Names tailored to your specific industry and business type
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}