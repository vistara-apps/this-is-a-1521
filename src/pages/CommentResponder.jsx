import React, { useState } from 'react'
import { MessageSquare, Copy, Send } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { generateCommentReply } from '../services/openai'
import Card from '../components/Card'
import Button from '../components/Button'
import TextArea from '../components/TextArea'
import InputWithLabel from '../components/InputWithLabel'

const tones = [
  { value: 'friendly', label: 'Friendly' },
  { value: 'professional', label: 'Professional' },
  { value: 'casual', label: 'Casual' },
  { value: 'enthusiastic', label: 'Enthusiastic' },
  { value: 'helpful', label: 'Helpful' }
]

export default function CommentResponder() {
  const { state, dispatch } = useApp()
  const [formData, setFormData] = useState({
    originalComment: '',
    context: '',
    tone: 'friendly'
  })
  const [generatedReply, setGeneratedReply] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.originalComment.trim()) {
      dispatch({ type: 'SET_ERROR', payload: 'Please enter the original comment' })
      return
    }

    dispatch({ type: 'SET_LOADING', payload: true })
    dispatch({ type: 'SET_ERROR', payload: null })

    try {
      const reply = await generateCommentReply(formData.originalComment, formData.context, formData.tone)
      setGeneratedReply(reply)
      
      // Save to context
      const commentReply = {
        replyId: `reply_${Date.now()}`,
        userId: state.user.userId,
        originalComment: formData.originalComment,
        generatedReply: reply,
        context: formData.context,
        tone: formData.tone,
        createdAt: new Date().toISOString()
      }
      
      dispatch({ type: 'ADD_COMMENT_REPLY', payload: commentReply })
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message })
    }
  }

  const copyReply = () => {
    navigator.clipboard.writeText(generatedReply)
    alert('Reply copied to clipboard!')
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center">
        <div className="flex items-center justify-center mb-4">
          <MessageSquare className="h-8 w-8 text-primary mr-3" />
          <h1 className="heading text-text-primary">AI Comment Responder</h1>
        </div>
        <p className="body text-text-secondary">
          Generate personalized, engaging replies to social media comments
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Input Form */}
        <Card variant="elevated">
          <h2 className="subheading text-text-primary mb-6">Comment Details</h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <TextArea
              label="Original Comment"
              id="originalComment"
              placeholder="e.g., Love this post! Can you share more tips on this topic?"
              value={formData.originalComment}
              onChange={(e) => setFormData({ ...formData, originalComment: e.target.value })}
              rows={4}
              required
            />

            <TextArea
              label="Context (optional)"
              id="context"
              placeholder="e.g., This is about a blog post on productivity tips for remote workers"
              value={formData.context}
              onChange={(e) => setFormData({ ...formData, context: e.target.value })}
              rows={2}
            />

            <div>
              <label htmlFor="tone" className="block text-sm font-medium text-text-primary mb-2">
                Reply Tone
              </label>
              <select
                id="tone"
                value={formData.tone}
                onChange={(e) => setFormData({ ...formData, tone: e.target.value })}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
              >
                {tones.map((tone) => (
                  <option key={tone.value} value={tone.value}>
                    {tone.label}
                  </option>
                ))}
              </select>
            </div>

            <Button 
              type="submit" 
              variant="primary" 
              loading={state.loading}
              className="w-full"
              disabled={state.user.subscriptionTier === 'free' && state.commentReplies.length >= 5}
            >
              <Send className="h-4 w-4 mr-2" />
              {state.loading ? 'Generating...' : 'Generate Reply'}
            </Button>

            {state.user.subscriptionTier === 'free' && (
              <p className="caption text-center">
                {5 - state.commentReplies.length} free replies remaining
              </p>
            )}
          </form>

          {state.error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-600">{state.error}</p>
            </div>
          )}
        </Card>

        {/* Generated Reply */}
        <Card variant="elevated">
          <div className="flex items-center justify-between mb-6">
            <h2 className="subheading text-text-primary">Generated Reply</h2>
            {generatedReply && (
              <Button variant="outline" size="sm" onClick={copyReply}>
                <Copy className="h-4 w-4 mr-1" />
                Copy
              </Button>
            )}
          </div>

          {generatedReply ? (
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-md border">
                <p className="text-sm text-text-primary whitespace-pre-wrap">
                  {generatedReply}
                </p>
              </div>
              <div className="flex items-center text-sm text-text-secondary">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary text-white mr-2">
                  {tones.find(t => t.value === formData.tone)?.label}
                </span>
                Tone
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-text-secondary">
              <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Your generated reply will appear here</p>
            </div>
          )}
        </Card>
      </div>

      {/* Recent Replies */}
      {state.commentReplies.length > 0 && (
        <Card variant="elevated">
          <h2 className="subheading text-text-primary mb-6">Recent Replies</h2>
          <div className="space-y-6">
            {state.commentReplies.slice(0, 5).map((reply) => (
              <div key={reply.replyId} className="border border-gray-200 rounded-lg p-4">
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-medium text-text-primary mb-1">Original Comment:</p>
                    <p className="text-sm text-text-secondary bg-gray-50 p-2 rounded">
                      "{reply.originalComment}"
                    </p>
                  </div>
                  
                  <div>
                    <p className="text-sm font-medium text-text-primary mb-1">Your Reply:</p>
                    <p className="text-sm text-text-primary bg-primary bg-opacity-5 p-2 rounded">
                      {reply.generatedReply}
                    </p>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-text-secondary">
                      {tones.find(t => t.value === reply.tone)?.label} tone
                    </span>
                    <div className="flex items-center space-x-2">
                      <span className="caption">{new Date(reply.createdAt).toLocaleDateString()}</span>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setGeneratedReply(reply.generatedReply)}
                      >
                        View
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}