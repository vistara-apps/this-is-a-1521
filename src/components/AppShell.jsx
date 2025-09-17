import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { 
  Menu, 
  X, 
  Home, 
  FileText, 
  Calendar, 
  MessageSquare, 
  Hash,
  Crown,
  Zap
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import Button from './Button'

const navigation = [
  { name: 'Dashboard', href: '/', icon: Home },
  { name: 'Blog Generator', href: '/blog-generator', icon: FileText },
  { name: 'Social Calendar', href: '/social-calendar', icon: Calendar },
  { name: 'Comment Responder', href: '/comment-responder', icon: MessageSquare },
  { name: 'Hashtag Suggester', href: '/hashtag-suggester', icon: Hash },
]

export default function AppShell({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()
  const { state, dispatch } = useApp()

  const upgradeToPro = () => {
    dispatch({ type: 'UPGRADE_SUBSCRIPTION' })
  }

  return (
    <div className="flex h-screen bg-bg">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-surface shadow-card transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
            <div className="flex items-center">
              <Zap className="h-8 w-8 text-primary" />
              <span className="ml-2 text-xl font-bold text-text-primary">ViralFlow AI</span>
            </div>
            <button
              className="lg:hidden"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-4 space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.href
              
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`
                    flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors
                    ${isActive 
                      ? 'bg-primary text-white' 
                      : 'text-text-secondary hover:text-text-primary hover:bg-gray-100'
                    }
                  `}
                  onClick={() => setSidebarOpen(false)}
                >
                  <Icon className="mr-3 h-5 w-5" />
                  {item.name}
                </Link>
              )
            })}
          </nav>

          {/* Subscription Status */}
          <div className="p-4 border-t border-gray-200">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-text-primary">
                  {state.user.subscriptionTier === 'pro' ? 'Pro Plan' : 'Free Plan'}
                </span>
                {state.user.subscriptionTier === 'pro' && (
                  <Crown className="h-4 w-4 text-accent" />
                )}
              </div>
              {state.user.subscriptionTier === 'free' && (
                <div>
                  <p className="text-xs text-text-secondary mb-2">
                    Limited generations remaining
                  </p>
                  <Button 
                    variant="primary" 
                    size="sm" 
                    onClick={upgradeToPro}
                    className="w-full"
                  >
                    Upgrade to Pro
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Header */}
        <header className="bg-surface shadow-sm border-b border-gray-200">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6">
            <button
              className="lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-6 w-6" />
            </button>
            
            <div className="flex items-center">
              <span className="text-sm text-text-secondary">
                {state.user.email}
              </span>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto">
          <div className="p-4 sm:p-6 lg:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}