import React, { useState } from 'react'
import { FileText, Copy, Download } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { generateBlogPost } from '../services/openai'
import Card from '../components/Card'
import Button from '../components/Button'
import InputWithLabel from '../components/InputWithLabel'
import TextArea from '../components/TextArea'

export default function BlogGenerator() {
  const { state, dispatch } = useApp()
  const [formData, setFormData] = useState({
    prompt: '',
    keywords: '',
    tone: 'professional'
  })
  const [generatedContent, setGeneratedContent] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.prompt.trim()) {
      dispatch({ type: 'SET_ERROR', payload: 'Please enter a topic or prompt' })
      return
    }

    dispatch({ type: 'SET_LOADING', payload: true })
    dispatch({ type: 'SET_ERROR', payload: null })

    try {
      const content = await generateBlogPost(formData.prompt, formData.keywords, formData.tone)
      setGeneratedContent(content)
      
      // Save to context
      const contentCreation = {
        contentId: `content_${Date.now()}`,
        userId: state.user.userId,
        prompt: formData.prompt,
        generatedText: content,
        type: 'blog',
        createdAt: new Date().toISOString()
      }
      
      dispatch({ type: 'ADD_CONTENT_CREATION', payload: contentCreation })
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message })
    }
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedContent)
    alert('Content copied to clipboard!')
  }

  const downloadAsText = () => {
    const element = document.createElement('a')
    const file = new Blob([generatedContent], { type: 'text/plain' })
    element.href = URL.createObjectURL(file)
    element.download = 'blog-post.txt'
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center">
        <div className="flex items-center justify-center mb-4">
          <FileText className="h-8 w-8 text-primary mr-3" />
          <h1 className="heading text-text-primary">AI Blog Post Generator</h1>
        </div>
        <p className="body text-text-secondary">
          Create SEO-optimized, engaging blog posts in minutes with AI assistance
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Input Form */}
        <Card variant="elevated">
          <h2 className="subheading text-text-primary mb-6">Content Settings</h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <TextArea
              label="Topic or Prompt"
              id="prompt"
              placeholder="e.g., How to increase website conversion rates using A/B testing"
              value={formData.prompt}
              onChange={(e) => setFormData({ ...formData, prompt: e.target.value })}
              rows={3}
              required
            />

            <InputWithLabel
              label="Keywords (optional)"
              id="keywords"
              placeholder="e.g., conversion rate, A/B testing, website optimization"
              value={formData.keywords}
              onChange={(e) => setFormData({ ...formData, keywords: e.target.value })}
            />

            <div>
              <label htmlFor="tone" className="block text-sm font-medium text-text-primary mb-2">
                Tone
              </label>
              <select
                id="tone"
                value={formData.tone}
                onChange={(e) => setFormData({ ...formData, tone: e.target.value })}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
              >
                <option value="professional">Professional</option>
                <option value="casual">Casual</option>
                <option value="friendly">Friendly</option>
                <option value="authoritative">Authoritative</option>
                <option value="conversational">Conversational</option>
              </select>
            </div>

            <Button 
              type="submit" 
              variant="primary" 
              loading={state.loading}
              className="w-full"
              disabled={state.user.subscriptionTier === 'free' && state.contentCreations.length >= 3}
            >
              {state.loading ? 'Generating...' : 'Generate Blog Post'}
            </Button>

            {state.user.subscriptionTier === 'free' && (
              <p className="caption text-center">
                {3 - state.contentCreations.length} free generations remaining
              </p>
            )}
          </form>

          {state.error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-600">{state.error}</p>
            </div>
          )}
        </Card>

        {/* Generated Content */}
        <Card variant="elevated">
          <div className="flex items-center justify-between mb-6">
            <h2 className="subheading text-text-primary">Generated Content</h2>
            {generatedContent && (
              <div className="flex space-x-2">
                <Button variant="outline" size="sm" onClick={copyToClipboard}>
                  <Copy className="h-4 w-4 mr-1" />
                  Copy
                </Button>
                <Button variant="outline" size="sm" onClick={downloadAsText}>
                  <Download className="h-4 w-4 mr-1" />
                  Download
                </Button>
              </div>
            )}
          </div>

          {generatedContent ? (
            <div className="prose max-w-none">
              <div className="bg-gray-50 p-4 rounded-md border">
                <pre className="whitespace-pre-wrap text-sm text-text-primary font-sans">
                  {generatedContent}
                </pre>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-text-secondary">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Your generated blog post will appear here</p>
            </div>
          )}
        </Card>
      </div>

      {/* Recent Blog Posts */}
      {state.contentCreations.filter(c => c.type === 'blog').length > 0 && (
        <Card variant="elevated">
          <h2 className="subheading text-text-primary mb-6">Recent Blog Posts</h2>
          <div className="space-y-4">
            {state.contentCreations
              .filter(c => c.type === 'blog')
              .slice(0, 5)
              .map((content) => (
                <div key={content.contentId} className="border-b border-gray-100 pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-text-primary">
                        {content.prompt.substring(0, 80)}...
                      </p>
                      <p className="caption">{new Date(content.createdAt).toLocaleDateString()}</p>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setGeneratedContent(content.generatedText)}
                    >
                      View
                    </Button>
                  </div>
                </div>
              ))}
          </div>
        </Card>
      )}
    </div>
  )
}