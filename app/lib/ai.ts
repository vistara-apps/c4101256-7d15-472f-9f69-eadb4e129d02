import OpenAI from 'openai';

function getOpenAIClient() {
  return new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || process.env.OPENROUTER_API_KEY || 'placeholder',
    baseURL: "https://openrouter.ai/api/v1",
    dangerouslyAllowBrowser: true,
  });
}

export async function generateAdCopy(productDescription: string, variations: number = 3) {
  try {
    const openai = getOpenAIClient();
    const response = await openai.chat.completions.create({
      model: 'google/gemini-2.0-flash-001',
      messages: [
        {
          role: 'system',
          content: `You are an expert social media ad copywriter. Create engaging, scroll-stopping ad copy for social media platforms. Each variation should be unique in tone, approach, and hook. Focus on benefits, urgency, and emotional triggers.`
        },
        {
          role: 'user',
          content: `Create ${variations} distinct ad copy variations for this product: ${productDescription}. 
          
          For each variation, provide:
          1. Hook (attention-grabbing opening)
          2. Benefit statement
          3. Call to action
          
          Make them diverse in style (e.g., question-based, urgency-driven, benefit-focused, problem-solution).
          Keep each under 100 words and optimized for TikTok/Instagram.`
        }
      ],
      temperature: 0.9,
    });

    const content = response.choices[0]?.message?.content || '';
    
    // Parse the response into individual variations
    const variations_list = content.split(/Variation \d+:|###|\n\n---/).filter(v => v.trim().length > 20);
    
    return variations_list.slice(0, variations).map((copy, index) => ({
      id: `copy_${index + 1}`,
      text: copy.trim()
    }));
  } catch (error) {
    console.error('Error generating ad copy:', error);
    return [];
  }
}

export async function generateImageVariations(originalImageUrl: string, variations: number = 3) {
  try {
    const openai = getOpenAIClient();
    // For now, we'll generate new images based on the product description
    // In a real implementation, you'd use image-to-image generation
    const response = await openai.images.generate({
      model: "dall-e-3",
      prompt: `Create a modern, eye-catching social media ad visual based on this product. Style should be clean, professional, and optimized for mobile viewing. Include vibrant colors and clear product focus.`,
      n: 1,
      size: "1024x1024",
      quality: "standard",
    });

    // Generate multiple variations by calling the API multiple times
    const imagePromises = Array.from({ length: variations }, (_, index) => 
      openai.images.generate({
        model: "dall-e-3",
        prompt: `Create a social media ad visual variation ${index + 1}. Style: ${
          index === 0 ? 'minimalist and clean' : 
          index === 1 ? 'bold and energetic' : 
          'elegant and premium'
        }. Mobile-optimized, vibrant colors, clear product focus.`,
        n: 1,
        size: "1024x1024",
        quality: "standard",
      })
    );

    const results = await Promise.all(imagePromises);
    
    return results.map((result, index) => ({
      id: `image_${index + 1}`,
      url: result.data?.[0]?.url || originalImageUrl
    }));
  } catch (error) {
    console.error('Error generating image variations:', error);
    // Return placeholder variations
    return Array.from({ length: variations }, (_, index) => ({
      id: `image_${index + 1}`,
      url: originalImageUrl
    }));
  }
}

export async function analyzeImageForDescription(imageFile: File): Promise<string> {
  try {
    const openai = getOpenAIClient();
    // Convert file to base64
    const base64 = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        resolve(result.split(',')[1]);
      };
      reader.readAsDataURL(imageFile);
    });

    const response = await openai.chat.completions.create({
      model: 'google/gemini-2.0-flash-001',
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: 'Analyze this product image and provide a detailed description for creating social media ads. Include product features, target audience, and key selling points.'
            },
            {
              type: 'image_url',
              image_url: {
                url: `data:image/jpeg;base64,${base64}`
              }
            }
          ]
        }
      ],
      max_tokens: 300,
    });

    return response.choices[0]?.message?.content || 'Product image analysis';
  } catch (error) {
    console.error('Error analyzing image:', error);
    return 'Product for social media advertising';
  }
}
