import { InventoryItem, AISuggestions, AppSettings, CATEGORIES } from '@/types/inventory';
import { getAICache, setAICache, getSettings } from '@/lib/storage';

const OPENROUTER_BASE_URL = 'https://openrouter.ai/api/v1';

interface OpenRouterMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface OpenRouterResponse {
  choices: Array<{
    message: { content: string };
    finish_reason: string;
  }>;
  usage?: { prompt_tokens: number; completion_tokens: number; total_tokens: number };
}

async function callOpenRouter(messages: OpenRouterMessage[], settings: AppSettings): Promise<string> {
  const response = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${settings.openRouterApiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': window.location.origin,
      'X-Title': 'SecondHand Inventory App',
    },
    body: JSON.stringify({
      model: settings.openRouterModel,
      messages,
      temperature: 0.7,
      max_tokens: 4000,
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error?.message || `OpenRouter API error: ${response.status}`);
  }

  const data: OpenRouterResponse = await response.json();
  return data.choices[0]?.message?.content || '';
}

function buildSystemPrompt(): string {
  const categories = CATEGORIES.map(c => `${c.name}: ${c.subcategories.join(', ')}`).join('\n');
  
  return `You are an expert second-hand reseller assistant. You help users price, describe, and sell their items effectively.

CATEGORIES AND SUBCATEGORIES:
${categories}

CONDITIONS: new (with tags), like-new, good, fair, poor

PLATFORMS: eBay, Facebook Marketplace, Poshmark, Mercari, Depop, Etsy, Local Sale, Other

Your responses must be valid JSON only. No markdown, no explanations outside JSON.`;
}

function buildAnalysisPrompt(item: Partial<InventoryItem>): string {
  const photosInfo = item.photos && item.photos.length > 0 
    ? `\nPhotos provided: ${item.photos.length} image(s)` 
    : '\nNo photos provided';
  
  return `Analyze this item for resale:

Name: ${item.name || 'Unknown'}
Category: ${item.category || 'Unknown'}
Subcategory: ${item.subcategory || 'None'}
Condition: ${item.condition || 'Unknown'}
Purchase Price: ${item.purchasePrice ? `$${item.purchasePrice}` : 'Not provided'}
Current Description: ${item.description || 'None'}
Tags: ${item.tags?.join(', ') || 'None'}
${photosInfo}

Provide a comprehensive analysis as JSON with this exact structure:
{
  "suggestedPrice": {
    "min": number,
    "max": number,
    "recommended": number,
    "reasoning": "string"
  },
  "suggestedDescription": "string - compelling, detailed, SEO-optimized description",
  "suggestedCategory": "string - must match one of the main categories",
  "suggestedSubcategory": "string - must match a subcategory of the suggested category",
  "suggestedTags": ["string", "..."],
  "marketAnalysis": {
    "averagePrice": number,
    "priceRange": { "min": number, "max": number },
    "demandLevel": "high|medium|low",
    "competitionLevel": "high|medium|low",
    "bestPlatforms": ["platform1", "platform2", "..."],
    "seasonalTrends": "string",
    "recentSales": [
      { "platform": "string", "price": number, "condition": "string", "date": "YYYY-MM-DD", "title": "string", "url": "string" }
    ]
  },
  "sellingStrategy": {
    "recommendedPlatform": "string",
    "pricingStrategy": "competitive|premium|quick-sale",
    "timingAdvice": "string",
    "photoTips": ["string", "..."],
    "descriptionTips": ["string", "..."],
    "shippingAdvice": "string"
  }
}

Base your analysis on current market knowledge. For recentSales, provide realistic examples based on typical market data.`;
}

export async function generateAISuggestions(item: Partial<InventoryItem>): Promise<AISuggestions> {
  const settings = await getSettings();
  
  if (!settings.openRouterApiKey) {
    throw new Error('OpenRouter API key not configured. Please add it in Settings.');
  }

  const cacheKey = `analysis-${item.name}-${item.category}-${item.condition}-${item.description?.slice(0, 50)}`;
  const cached = await getAICache(cacheKey);
  if (cached) return cached as AISuggestions;

  const messages: OpenRouterMessage[] = [
    { role: 'system', content: buildSystemPrompt() },
    { role: 'user', content: buildAnalysisPrompt(item) },
  ];

  const response = await callOpenRouter(messages, settings);
  
  let suggestions: AISuggestions;
  try {
    suggestions = JSON.parse(response);
  } catch (e) {
    // Try to extract JSON from response
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      suggestions = JSON.parse(jsonMatch[0]);
    } else {
      throw new Error('Failed to parse AI response');
    }
  }

  const result: AISuggestions = {
    ...suggestions,
    generatedAt: new Date().toISOString(),
  };

  await setAICache(cacheKey, result);
  return result;
}

export async function chatWithAI(messages: OpenRouterMessage[], settings: AppSettings): Promise<string> {
  const systemPrompt = `You are a helpful second-hand reselling assistant. Provide practical, actionable advice for selling items online. Be concise but thorough.`;
  
  const fullMessages = [{ role: 'system' as const, content: systemPrompt }, ...messages];
  return callOpenRouter(fullMessages, settings);
}

export async function testAPIKey(apiKey: string, model: string): Promise<boolean> {
  try {
    const response = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
      method: 'POST: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: 'Test' }],
        max_tokens: 5,
      }),
    });
    return response.ok;
  } catch {
    return false;
  }
}