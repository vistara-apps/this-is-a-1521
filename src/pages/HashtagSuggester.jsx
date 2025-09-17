import React, { useState } from 'react'
import { Hash, Copy, TrendingUp } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { generateHashtags } from '../services/openai'
import Card from '../components/Card'
import Button from '../components/Button'
import InputWithLabel from '../components/InputWithLabel'

export default function HashtagSuggester() {
  const { state, dispatch } = useApp()
  const [formData, setFormData] = useState({
    topic: '',
    industry: '',
    targetAudience: ''
  })
  const [generatedHashtags, setGeneratedHashtags] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.topic.trim()) {
      dispatch({ type: 'SET_ERROR', payload: 'Please enter a topic' })
      return
    }

    dispatch({ type: 'SET_LOADING', payload: true })
    dispatch({ type: 'SET_ERROR', payload: null })

    try {
      const hashtags = await generateHashtags(formData.topic, formData.industry, formData.targetAudience)
      setGeneratedHashtags(hashtags)
      
      // Save to context
      const hashtagSuggestion = {
        suggestionId: `hashtag_${Date.now()}`,
        userId: state.user.userId,
        topic: formData.topic,
        industry: formData.industry,
        targetAudience: formData.targetAudience,
        suggestedHashtags: hashtags,
        createdAt: new Date().toISOString()
      }
      
      dispatch({ type: 'ADD_HASHTAG_SUGGESTION', payload: hashtagSuggestion })
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message })
    }
  }

  const copyHashtags = () => {
    // Extract just the hashtags from the generated content
    const hashtagMatches = generatedHashtags.match(/#\w+/g)
    const hashtagsOnly = hashtagMatches ? hashtagMatches.join(' ') : generatedHashtags
    navigator.clipboard.writeText(hashtagsOnly)
    alert('Hashtags copied to clipboard!')
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center">
        <div className="flex items-center justify-center mb-4">
          <Hash className="h-8 w-8 text-primary mr-3" />
          <h1 className="heading text-text-primary">Viral Hashtag Suggester</h1>
        </div>
        <p className="body text-text-secondary">
          Discover trending hashtags to maximize your content's reach and engagement
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Input Form */}
        <Card variant="elevated">
          <h2 className="subheading text-text-primary mb-6">Content Details</h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <InputWithLabel
              label="Topic or Content Theme"
              id="topic"
              placeholder="e.g., Morning workout routine, healthy breakfast recipes"
              value={formData.topic}
              onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
              required
            />

            <InputWithLabel
              label="Industry (optional)"
              id="industry"
              placeholder="e.g., Fitness, Food, Technology, Fashion"
              value={formData.industry}
              onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
            />

            <InputWithLabel
              label="Target Audience (optional)"
              id="targetAudience"
              placeholder="e.g., Young professionals, fitness enthusiasts, new parents"
              value={formData.targetAudience}
              onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value })}
            />

            <Button 
              type="submit" 
              variant="primary" 
              loading={state.loading}
              className="w-full"
              disabled={state.user.subscriptionTier === 'free' && state.hashtagSuggestions.length >= 3}
            >
              <TrendingUp className="h-4 w-4 mr-2" />
              {state.loading ? 'Analyzing...' : 'Generate Hashtags'}
            </Button>

            {state.user.subscriptionTier === 'free' && (
              <p className="caption text-center">
                {3 - state.hashtagSuggestions.length} free hashtag suggestions remaining
              </p>
            )}
          </form>

          {state.error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-600">{state.error}</p>
            </div>
          )}
        </Card>

        {/* Generated Hashtags */}
        <Card variant="elevated">
          <div className="flex items-center justify-between mb-6">
            <h2 className="subheading text-text-primary">Suggested Hashtags</h2>
            {generatedHashtags && (
              <Button variant="outline" size="sm" onClick={copyHashtags}>
                <Copy className="h-4 w-4 mr-1" />
                Copy Hashtags
              </Button>
            )}
          </div>

          {generatedHashtags ? (
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-md border">
                <pre className="whitespace-pre-wrap text-sm text-text-primary font-sans">
                  {generatedHashtags}
                </pre>
              </div>
              
              <div className="flex items-center text-sm text-text-secondary">
                <TrendingUp className="h-4 w-4 mr-1" />
                Optimized for maximum reach and engagement
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-text-secondary">
              <Hash className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Your hashtag suggestions will appear here</p>
            </div>
          )}
        </Card>
      </div>

      {/* Recent Hashtag Suggestions */}
      {state.hashtagSuggestions.length > 0 && (
        <Card variant="elevated">
          <h2 className="subheading text-text-primary mb-6">Recent Hashtag Suggestions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {state.hashtagSuggestions.slice(0, 6).map((suggestion) => (
              <div key={suggestion.suggestionId} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-medium text-text-primary">{suggestion.topic}</h3>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setGeneratedHashtags(suggestion.suggestedHashtags)}
                  >
                    View
                  </Button>
                </div>
                
                {suggestion.industry && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary bg-opacity-10 text-primary mb-2">
                    {suggestion.industry}
                  </span>
                )}
                
                <p className="caption">
                  {new Date(suggestion.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Hashtag Tips */}
      <Card variant="default">
        <h3 className="subheading text-text-primary mb-4">Hashtag Best Practices</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-text-primary mb-2">Instagram</h4>
            <ul className="text-sm text-text-secondary space-y-1">
              <li>• Use 20-30 hashtags for maximum reach</li>
              <li>• Mix popular and niche hashtags</li>
              <li>• Include industry-specific tags</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-text-primary mb-2">Twitter/X</h4>
            <ul className="text-sm text-text-secondary space-y-1">
              <li>• Use 1-3 hashtags per tweet</li>
              <li>• Focus on trending topics</li>
              <li>• Keep hashtags short and relevant</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-text-primary mb-2">LinkedIn</h4>
            <ul className="text-sm text-text-secondary space-y-1">
              <li>• Use 3-5 professional hashtags</li>
              <li>• Include industry keywords</li>
              <li>• Target professional audiences</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-text-primary mb-2">TikTok</h4>
            <ul className="text-sm text-text-secondary space-y-1">
              <li>• Use 3-5 hashtags per video</li>
              <li>• Include trending challenges</li>
              <li>• Mix viral and niche tags</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  )
}