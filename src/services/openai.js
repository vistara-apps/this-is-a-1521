import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY || '',
  baseURL: "https://openrouter.ai/api/v1",
  dangerouslyAllowBrowser: true,
})

export async function generateBlogPost(prompt, keywords = '', tone = 'professional') {
  try {
    const systemPrompt = `You are an expert content writer specializing in SEO-optimized blog posts. Write engaging, well-researched content that ranks well in search engines.`
    
    const userPrompt = `Write a comprehensive blog post about: ${prompt}
    
    ${keywords ? `Include these keywords naturally: ${keywords}` : ''}
    Tone: ${tone}
    
    Structure the post with:
    - Compelling title
    - Introduction
    - Main sections with subheadings
    - Conclusion
    - Suggested meta description
    
    Make it engaging, informative, and SEO-friendly.`

    const completion = await openai.chat.completions.create({
      model: 'google/gemini-2.0-flash-001',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      max_tokens: 2000,
      temperature: 0.7,
    })

    return completion.choices[0].message.content
  } catch (error) {
    console.error('OpenAI API Error:', error)
    throw new Error('Failed to generate blog post. Please check your API key and try again.')
  }
}

export async function generateSocialMediaContent(topic, platform = 'general', style = 'engaging') {
  try {
    const systemPrompt = `You are a social media expert who creates viral, engaging content for various platforms.`
    
    const userPrompt = `Create compelling social media content about: ${topic}
    
    Platform: ${platform}
    Style: ${style}
    
    Please provide:
    1. An attention-grabbing caption
    2. 5-10 relevant hashtags
    3. A call-to-action
    
    Make it ${style} and optimized for ${platform === 'general' ? 'multiple platforms' : platform}.`

    const completion = await openai.chat.completions.create({
      model: 'google/gemini-2.0-flash-001',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      max_tokens: 500,
      temperature: 0.8,
    })

    return completion.choices[0].message.content
  } catch (error) {
    console.error('OpenAI API Error:', error)
    throw new Error('Failed to generate social media content.')
  }
}

export async function generateCommentReply(originalComment, context = '', tone = 'friendly') {
  try {
    const systemPrompt = `You are a community manager who writes thoughtful, engaging replies to social media comments. Always be helpful, authentic, and maintain the brand voice.`
    
    const userPrompt = `Please write a ${tone} reply to this comment: "${originalComment}"
    
    ${context ? `Context: ${context}` : ''}
    
    Make the reply:
    - Authentic and personalized
    - Encouraging engagement
    - Professional yet ${tone}
    - Keep it concise but meaningful`

    const completion = await openai.chat.completions.create({
      model: 'google/gemini-2.0-flash-001',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      max_tokens: 200,
      temperature: 0.7,
    })

    return completion.choices[0].message.content
  } catch (error) {
    console.error('OpenAI API Error:', error)
    throw new Error('Failed to generate comment reply.')
  }
}

export async function generateHashtags(topic, industry = '', targetAudience = '') {
  try {
    const systemPrompt = `You are a social media strategist expert in hashtag research and trend analysis. Suggest hashtags that maximize reach and engagement.`
    
    const userPrompt = `Suggest high-impact hashtags for: ${topic}
    
    ${industry ? `Industry: ${industry}` : ''}
    ${targetAudience ? `Target Audience: ${targetAudience}` : ''}
    
    Provide:
    1. 10-15 hashtags total
    2. Mix of popular and niche hashtags
    3. Brief explanation of why these hashtags work
    4. Categorize as: Trending, Niche, Branded (if applicable)
    
    Focus on hashtags that will increase visibility and engagement.`

    const completion = await openai.chat.completions.create({
      model: 'google/gemini-2.0-flash-001',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      max_tokens: 600,
      temperature: 0.6,
    })

    return completion.choices[0].message.content
  } catch (error) {
    console.error('OpenAI API Error:', error)
    throw new Error('Failed to generate hashtag suggestions.')
  }
}