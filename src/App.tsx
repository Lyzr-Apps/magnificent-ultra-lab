import { useState } from 'react'
import { Copy, Download, Loader2, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import parseLLMJson from '@/utils/jsonParser'
import { callAIAgent } from '@/utils/aiAgent'

interface PoemResponse {
  result: string
  style: string
  prompt: string
  line_count: string
  confidence: number
  metadata: {
    style_format: string
    mood: string
    generation_notes: string
    processing_time: string
  }
}

const POEM_STYLES = [
  { value: 'haiku', label: 'Haiku' },
  { value: 'sonnet', label: 'Sonnet' },
  { value: 'free_verse', label: 'Free Verse' },
  { value: 'acrostic', label: 'Acrostic' },
  { value: 'limerick', label: 'Limerick' }
]

export default function App() {
  const [prompt, setPrompt] = useState('')
  const [style, setStyle] = useState('haiku')
  const [poem, setPoem] = useState<PoemResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  async function handleGeneratePoem(e: React.FormEvent) {
    e.preventDefault()

    if (!prompt.trim()) {
      setError('Please enter a prompt or theme')
      return
    }

    setLoading(true)
    setError('')
    setCopied(false)

    try {
      const message = `Generate a ${style.replace('_', ' ')} poem with the following prompt: "${prompt}". Make sure to provide the response in the exact JSON format with all required fields including result, style, prompt, line_count, confidence, and metadata.`

      const response = await callAIAgent(message, '68fa1fa5058210757bf6250a')

      const parsedResponse = parseLLMJson(response.response, null)

      if (parsedResponse && parsedResponse.result) {
        setPoem(parsedResponse)
      } else {
        setError('Failed to parse poem response. Please try again.')
        console.error('Invalid response format:', parsedResponse)
      }
    } catch (err) {
      setError('Failed to generate poem. Please try again.')
      console.error('Error:', err)
    } finally {
      setLoading(false)
    }
  }

  function handleCopyPoem() {
    if (poem?.result) {
      navigator.clipboard.writeText(poem.result)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  function handleDownloadPoem() {
    if (poem?.result) {
      const element = document.createElement('a')
      const file = new Blob([poem.result], { type: 'text/plain' })
      element.href = URL.createObjectURL(file)
      element.download = `poem_${poem.style}_${Date.now()}.txt`
      document.body.appendChild(element)
      element.click()
      document.body.removeChild(element)
    }
  }

  function handleClear() {
    setPrompt('')
    setStyle('haiku')
    setPoem(null)
    setError('')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 sm:p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 sm:mb-12">
          <h1 className="text-4xl sm:text-5xl font-light text-slate-900 mb-2">
            Poem Generator
          </h1>
          <p className="text-slate-600">
            Create beautiful poems in your favorite style
          </p>
        </div>

        {/* Input Section */}
        <Card className="border-0 shadow-sm mb-8">
          <CardContent className="p-6 sm:p-8">
            <form onSubmit={handleGeneratePoem} className="space-y-6">
              {/* Prompt Input */}
              <div className="space-y-2">
                <label htmlFor="prompt" className="text-sm font-medium text-slate-700">
                  Theme or Prompt
                </label>
                <Input
                  id="prompt"
                  type="text"
                  placeholder="e.g., A quiet morning, lost love, nature's beauty..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="text-base"
                />
              </div>

              {/* Style Select */}
              <div className="space-y-2">
                <label htmlFor="style" className="text-sm font-medium text-slate-700">
                  Poem Style
                </label>
                <Select value={style} onValueChange={setStyle}>
                  <SelectTrigger id="style">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {POEM_STYLES.map((s) => (
                      <SelectItem key={s.value} value={s.value}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Error Message */}
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
                  {error}
                </div>
              )}

              {/* Generate Button */}
              <div className="flex gap-3 pt-2">
                <Button
                  type="submit"
                  disabled={loading}
                  className="flex-1 h-11 text-base"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    'Generate Poem'
                  )}
                </Button>
                {poem && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleClear}
                    className="h-11"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Poem Display Section */}
        {poem && (
          <div className="space-y-4 animate-in fade-in duration-500">
            {/* Poem Card */}
            <Card className="border-0 shadow-md bg-white">
              <CardHeader className="pb-4">
                <div className="space-y-1">
                  <CardTitle className="text-slate-900">
                    {poem.style.charAt(0).toUpperCase() + poem.style.slice(1)} Poem
                  </CardTitle>
                  <p className="text-sm text-slate-600">
                    {poem.line_count} lines • {poem.metadata.mood}
                  </p>
                </div>
              </CardHeader>
              <Separator />
              <CardContent className="pt-6">
                <div className="bg-slate-50 rounded p-6 mb-6">
                  <pre className="font-serif text-slate-800 leading-relaxed whitespace-pre-wrap">
                    {poem.result}
                  </pre>
                </div>

                {/* Metadata */}
                <div className="grid grid-cols-2 gap-4 text-sm mb-6">
                  <div>
                    <p className="text-slate-600">Format</p>
                    <p className="text-slate-900 font-medium">{poem.metadata.style_format}</p>
                  </div>
                  <div>
                    <p className="text-slate-600">Generation Time</p>
                    <p className="text-slate-900 font-medium">{poem.metadata.processing_time}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-slate-600">Notes</p>
                    <p className="text-slate-900 text-sm">{poem.metadata.generation_notes}</p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <Button
                    onClick={handleCopyPoem}
                    variant="outline"
                    size="sm"
                    className="flex-1"
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    {copied ? 'Copied!' : 'Copy Poem'}
                  </Button>
                  <Button
                    onClick={handleDownloadPoem}
                    variant="outline"
                    size="sm"
                    className="flex-1"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Empty State */}
        {!poem && !loading && (
          <div className="text-center py-12">
            <p className="text-slate-500 text-lg">
              Enter a theme and select a style to begin
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
