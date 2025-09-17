import React from 'react'
import { Link } from 'react-router-dom'
import { FileText, Calendar, MessageSquare, Hash, TrendingUp, Users, Zap } from 'lucide-react'
import { useApp } from '../context/AppContext'
import Card from '../components/Card'
import Button from '../components/Button'

const features = [
  {
    name: 'Blog Post Generator',
    description: 'Generate SEO-optimized blog posts from prompts',
    icon: FileText,
    href: '/blog-generator',
    color: 'text-blue-600'
  },
  {
    name: 'Social Calendar',
    description: 'Plan a month of social media content automatically',
    icon: Calendar,
    href: '/social-calendar',
    color: 'text-green-600'
  },
  {
    name: 'Comment Responder',
    description: 'AI-powered personalized comment replies',
    icon: MessageSquare,
    href: '/comment-responder',
    color: 'text-purple-600'
  },
  {
    name: 'Hashtag Suggester',
    description: 'Discover trending hashtags for maximum reach',
    icon: Hash,
    href: '/hashtag-suggester',
    color: 'text-orange-600'
  }
]

const stats = [
  { name: 'Content Generated', value: '0', icon: TrendingUp },
  { name: 'Comments Replied', value: '0', icon: MessageSquare },
  { name: 'Hashtags Suggested', value: '0', icon: Hash },
]

export default function Dashboard() {
  const { state } = useApp()

  const totalContent = state.contentCreations.length
  const totalReplies = state.commentReplies.length
  const totalHashtags = state.hashtagSuggestions.length

  const updatedStats = [
    { name: 'Content Generated', value: totalContent.toString(), icon: TrendingUp },
    { name: 'Comments Replied', value: totalReplies.toString(), icon: MessageSquare },
    { name: 'Hashtags Suggested', value: totalHashtags.toString(), icon: Hash },
  ]

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="display text-text-primary mb-4">
          Welcome to ViralFlow AI
        </h1>
        <p className="body text-text-secondary max-w-2xl mx-auto">
          Amplify your social media presence with AI-driven content creation and hashtag strategy. 
          Generate engaging content, plan your calendar, and respond to your audience like a pro.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {updatedStats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.name} variant="elevated" className="text-center">
              <Icon className="h-8 w-8 text-primary mx-auto mb-2" />
              <div className="text-2xl font-bold text-text-primary">{stat.value}</div>
              <div className="caption">{stat.name}</div>
            </Card>
          )
        })}
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
        {features.map((feature) => {
          const Icon = feature.icon
          return (
            <Card key={feature.name} variant="elevated" className="hover:shadow-lg transition-shadow">
              <div className="flex items-center mb-4">
                <Icon className={`h-8 w-8 ${feature.color} mr-3`} />
                <h3 className="subheading text-text-primary">{feature.name}</h3>
              </div>
              <p className="body text-text-secondary mb-4">
                {feature.description}
              </p>
              <Link to={feature.href}>
                <Button variant="outline" className="w-full">
                  Get Started
                </Button>
              </Link>
            </Card>
          )
        })}
      </div>

      {/* Recent Activity */}
      {(totalContent > 0 || totalReplies > 0 || totalHashtags > 0) && (
        <Card variant="elevated">
          <h3 className="subheading text-text-primary mb-4">Recent Activity</h3>
          <div className="space-y-3">
            {state.contentCreations.slice(0, 3).map((content) => (
              <div key={content.contentId} className="flex items-center justify-between py-2 border-b border-gray-100">
                <div>
                  <p className="text-sm font-medium text-text-primary">
                    {content.type === 'blog' ? 'Blog Post' : 'Social Media Content'} Generated
                  </p>
                  <p className="caption">{new Date(content.createdAt).toLocaleDateString()}</p>
                </div>
                <FileText className="h-4 w-4 text-text-secondary" />
              </div>
            ))}
            
            {state.commentReplies.slice(0, 2).map((reply) => (
              <div key={reply.replyId} className="flex items-center justify-between py-2 border-b border-gray-100">
                <div>
                  <p className="text-sm font-medium text-text-primary">Comment Reply Generated</p>
                  <p className="caption">{new Date(reply.createdAt).toLocaleDateString()}</p>
                </div>
                <MessageSquare className="h-4 w-4 text-text-secondary" />
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* CTA for Free Users */}
      {state.user.subscriptionTier === 'free' && (
        <Card variant="elevated" className="bg-gradient-to-r from-primary to-accent text-white text-center">
          <Zap className="h-12 w-12 mx-auto mb-4" />
          <h3 className="subheading mb-2">Unlock Unlimited Power</h3>
          <p className="body mb-4 opacity-90">
            Upgrade to Pro for unlimited generation, advanced analytics, and priority support.
          </p>
          <Button 
            variant="secondary" 
            onClick={() => window.alert('Pro upgrade feature coming soon!')}
          >
            Upgrade to Pro - $29/month
          </Button>
        </Card>
      )}
    </div>
  )
}