import React, { createContext, useContext, useReducer, useEffect } from 'react'

const AppContext = createContext()

const initialState = {
  user: {
    userId: 'user_1',
    email: 'user@example.com',
    subscriptionTier: 'free', // 'free' or 'pro'
    createdAt: new Date().toISOString()
  },
  contentCreations: [],
  commentReplies: [],
  hashtagSuggestions: [],
  socialMediaPosts: [],
  loading: false,
  error: null
}

function appReducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload }
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false }
    case 'ADD_CONTENT_CREATION':
      return {
        ...state,
        contentCreations: [action.payload, ...state.contentCreations],
        loading: false
      }
    case 'ADD_COMMENT_REPLY':
      return {
        ...state,
        commentReplies: [action.payload, ...state.commentReplies],
        loading: false
      }
    case 'ADD_HASHTAG_SUGGESTION':
      return {
        ...state,
        hashtagSuggestions: [action.payload, ...state.hashtagSuggestions],
        loading: false
      }
    case 'ADD_SOCIAL_MEDIA_POST':
      return {
        ...state,
        socialMediaPosts: [action.payload, ...state.socialMediaPosts],
        loading: false
      }
    case 'UPGRADE_SUBSCRIPTION':
      return {
        ...state,
        user: { ...state.user, subscriptionTier: 'pro' }
      }
    default:
      return state
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState)

  // Load data from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('viralflow-data')
    if (saved) {
      try {
        const data = JSON.parse(saved)
        Object.keys(data).forEach(key => {
          if (key !== 'loading' && key !== 'error') {
            dispatch({ type: `SET_${key.toUpperCase()}`, payload: data[key] })
          }
        })
      } catch (error) {
        console.error('Failed to load saved data:', error)
      }
    }
  }, [])

  // Save data to localStorage
  useEffect(() => {
    const { loading, error, ...dataToSave } = state
    localStorage.setItem('viralflow-data', JSON.stringify(dataToSave))
  }, [state])

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useApp must be used within an AppProvider')
  }
  return context
}