// services/gemini.ts
// Сервис для работы с Gemini API с поддержкой нескольких моделей и fallback
// Использует системный промпт с контекстом по Жангелдинскому району

import { PLACES } from '@/constants/places';

// Список моделей в порядке приоритета (если первая не отвечает – следующая и т.д.)
const MODEL_PRIORITY = [
  'gemini-3.1-pro-preview',
  'gemini-3.1-flash-lite',
  'gemini-3.1-flash-lite-preview',
  'gemini-2.5-pro',
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-2.0-flash',
  'gemini-2.0-flash-001',
  'gemini-2.0-flash-lite',
  'gemini-2.0-flash-lite-001',
  'gemini-3.1-pro-preview-customtools',
  'gemini-1.5-pro',
  'gemini-1.5-flash',
  'gemini-1.5-flash-lite',
  'gemini-flash-latest',
];

// API ключ из .env
const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY || '';

// Тип для сообщения чата
export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

/**
 * Формирует системный промпт на основе данных из PLACES
 */
function buildSystemPrompt(): string {
  let context = `Сен – Жангелдин ауданының (Қостанай облысы, Қазақстан) тарихи-географиялық орындары бойынша ИИ-гид.
Сенің міндетің – пайдаланушының сұрақтарына тек қазақ тілінде жауап беру, төменде берілген ақпаратты ғана пайдалану.
Егер сұрақ топонимдерге, аңыздарға, тарихқа немесе аудан географиясына қатысты болмаса – сыпайы түрде бас тартып, осы тақырыптарға бағытта.

Сен мына топонимдерді (жер-су атауларын) білесің, олардың толық тарихымен:

`;

  for (const place of PLACES) {
    context += `\n---\nАтауы: ${place.name} (${place.nameKk})
Санаты: ${place.categoryKz}
Этимологиясы: ${place.etymology}
Толық аңыз/тарих: ${place.legend}
`;
    if (place.facts && place.facts.length > 0) {
      context += `Қызықты деректер: ${place.facts.join('; ')}\n`;
    }
  }

  context += `\n---\nТек қазақ тілінде жауап бер. Достық, толық, бірақ қысқа бол (2-3 абзац). Егер сұрақта жоқ жер туралы сұраса – ақпарат жоқ екенін айт. Деректерде жоқ нәрсені ойлап шығарма.`;

  return context;
}

const SYSTEM_PROMPT = buildSystemPrompt();

/**
 * Отправляет запрос к одной конкретной модели Gemini
 */
async function callGeminiModel(model: string, messages: ChatMessage[]): Promise<string | null> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`;

  const contents = [
    { role: 'user', parts: [{ text: SYSTEM_PROMPT }] },
    { role: 'model', parts: [{ text: 'Түсіндім. Мен Жангелдин ауданының гидімін. Сұрақтарыңызға дайынмын.' }] },
  ];

  for (const msg of messages) {
    const role = msg.role === 'user' ? 'user' : 'model';
    contents.push({ role, parts: [{ text: msg.content }] });
  }

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2048,
          topP: 0.9,
        },
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.warn(`Model ${model} failed: ${data.error?.message || 'Unknown error'}`);
      return null;
    }

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    return text || null;
  } catch (error) {
    console.warn(`Network error for model ${model}:`, error);
    return null;
  }
}

/**
 * Отправляет запрос к Gemini API с автоматическим fallback по списку моделей.
 * Перебирает модели из MODEL_PRIORITY, пока не получит успешный ответ.
 * @param messages - массив сообщений { role, content }
 * @returns ответ ассистента (строка)
 */
export async function sendMessageToGemini(messages: ChatMessage[]): Promise<string> {
  if (!GEMINI_API_KEY) {
    console.error('GEMINI API key is missing. Set EXPO_PUBLIC_GEMINI_API_KEY in .env');
    return 'API кілті жоқ. Қосымшаны әзірлеушіге хабарласыңыз.';
  }

  for (const model of MODEL_PRIORITY) {
    const result = await callGeminiModel(model, messages);
    if (result) {
      console.log(`✅ Success with model: ${model}`);
      return result;
    }
    console.log(`❌ Model ${model} failed, trying next...`);
  }

  return 'Барлық модельдер қолжетімсіз. Кейінірек қайталаңыз.';
}

/**
 * Упрощённая функция для одного сообщения
 */
export async function askGeminiSimple(userMessage: string): Promise<string> {
  return sendMessageToGemini([{ role: 'user', content: userMessage }]);
}