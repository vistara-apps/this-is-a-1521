import React, { useState } from 'react'
import { Calendar, Copy, Plus } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { generateSocialMediaContent } from '../services/openai'
import Card from '../components/Card'
import Button from '../components/Button'
import InputWithLabel from '../components/InputWithLabel'

const platforms = [
  { value: 'general', label: 'All Platforms' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'twitter', label: 'Twitter/X' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'tiktok', label: 'TikTok' }
]

const styles = [
  { value: 'engaging', label: 'Engaging' },
  { value: 'professional', label: 'Professional' },
  { value: 'casual', label: 'Casual' },
  { value: 'humorous', label: 'Humorous' },
  { value: 'inspirational', label: 'Inspirational' }
]

export default function SocialCalendar() {
  const { state, dispatch } = useApp()
  const [formData, setFormData] = useState({
    topic: '',
    platform: 'general',
    style: 'engaging'
  })
  const [isGenerating, setIsGenerating] = useState(false)

  const generatePost = async () => {
    if (!formData.topic.trim()) {
      dispatch({ type: 'SET_ERROR', payload: 'Please enter a topic' })
      return
    }

    setIsGenerating(true)
    dispatch({ type: 'SET_ERROR', payload: null })

    try {
      const content = await generateSocialMediaContent(formData.topic, formData.platform, formData.style)
      
      const socialPost = {
        postId: `post_${Date.now()}`,
        userId: state.user.userId,
        topic: formData.topic,
        platform: formData.platform,
        content: content,
        style: formData.style,
        createdAt: new Date().toISOString()
      }
      
      dispatch({ type: 'ADD_SOCIAL_MEDIA_POST', payload: socialPost })
      setFormData({ ...formData, topic: '' })
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message })
    } finally {
      setIsGenerating(false)
    }
  }

  const copyPost = (content) => {
    navigator.clipboard.writeText(content)
    alert('Post copied to clipboard!')
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="text-center">
        <div className="flex items-center justify-center mb-4">
          <Calendar className="h-8 w-8 text-primary mr-3" />
          <h1 className="heading text-text-primary">Social Media Content Calendar</h1>
        </div>
        <p className="body text-text-secondary">
          Plan and generate a month's worth of engaging social media posts
        </p>
      </div>

      {/* Content Generator */}
      <Card variant="elevated">
        <h2 className="subheading text-text-primary mb-6">Generate New Post</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <InputWithLabel
            label="Topic"
            id="topic"
            placeholder="e.g., Morning motivation tips"
            value={formData.topic}
            onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
            className="md:col-span-2"
          />

          <div>
            <label htmlFor="platform" className="block text-sm font-medium text-text-primary mb-2">
              Platform
            </label>
            <select
              id="platform"
              value={formData.platform}
              onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
            >
              {platforms.map((platform) => (
                <option key={platform.value} value={platform.value}>
                  {platform.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="style" className="block text-sm font-medium text-text-primary mb-2">
              Style
            </label>
            <select
              id="style"
              value={formData.style}
              onChange={(e) => setFormData({ ...formData, style: e.target.value })}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
            >
              {styles.map((style) => (
                <option key={style.value} value={style.value}>
                  {style.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <Button 
          onClick={generatePost}
          variant="primary" 
          loading={isGenerating}
          disabled={state.user.subscriptionTier === 'free' && state.socialMediaPosts.length >= 5}
          className="w-full md:w-auto"
        >
          <Plus className="h-4 w-4 mr-2" />
          {isGenerating ? 'Generating...' : 'Generate Post'}
        </Button>

        {state.user.subscriptionTier === 'free' && (
          <p className="caption mt-2">
            {5 - state.socialMediaPosts.length} free posts remaining
          </p>
        )}

        {state.error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-600">{state.error}</p>
          </div>
        )}
      </Card>

      {/* Generated Posts */}
      {state.socialMediaPosts.length > 0 && (
        <div className="space-y-6">
          <h2 className="subheading text-text-primary">Your Content Calendar</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {state.socialMediaPosts.map((post) => (
              <Card key={post.postId} variant="elevated" className="hover:shadow-lg transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary text-white">
                      {platforms.find(p => p.value === post.platform)?.label}
                    </span>
                    <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-text-secondary">
                      {styles.find(s => s.value === post.style)?.label}
                    </span>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => copyPost(post.content)}>
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
                
                <h3 className="font-medium text-text-primary mb-2">{post.topic}</h3>
                
                <div className="bg-gray-50 p-3 rounded-md mb-3">
                  <pre className="whitespace-pre-wrap text-sm text-text-primary font-sans">
                    {post.content.substring(0, 200)}
                    {post.content.length > 200 && '...'}
                  </pre>
                </div>
                
                <p className="caption">
                  {new Date(post.createdAt).toLocaleDateString()}
                </p>
              </Card>
            ))}
          </div>
        </div>
      )}

      {state.socialMediaPosts.length === 0 && (
        <Card variant="elevated" className="text-center py-12">
          <Calendar className="h-12 w-12 mx-auto mb-4 text-text-secondary opacity-50" />
          <h3 className="subheading text-text-primary mb-2">No Posts Generated Yet</h3>
          <p className="body text-text-secondary">
            Start by generating your first social media post above
          </p>
        </Card>
      )}
    </div>
  )
}