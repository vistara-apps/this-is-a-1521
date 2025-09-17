import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import AppShell from './components/AppShell'
import Dashboard from './pages/Dashboard'
import BlogGenerator from './pages/BlogGenerator'
import SocialCalendar from './pages/SocialCalendar'
import CommentResponder from './pages/CommentResponder'
import HashtagSuggester from './pages/HashtagSuggester'

function App() {
  return (
    <AppProvider>
      <div className="min-h-screen bg-bg">
        <AppShell>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/blog-generator" element={<BlogGenerator />} />
            <Route path="/social-calendar" element={<SocialCalendar />} />
            <Route path="/comment-responder" element={<CommentResponder />} />
            <Route path="/hashtag-suggester" element={<HashtagSuggester />} />
          </Routes>
        </AppShell>
      </div>
    </AppProvider>
  )
}

export default App