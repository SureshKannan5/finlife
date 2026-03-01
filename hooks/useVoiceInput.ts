/**
 * useVoiceInput — Voice expense logging
 * Parses natural language: "Spent 150 on food at Swiggy"
 * Returns structured expense data
 */
import { useState, useCallback } from 'react';
import Voice, {
  SpeechResultsEvent,
  SpeechErrorEvent,
} from '@react-native-voice/voice';
import { MERCHANT_CATEGORY_MAP, Category } from '@constants/budget';

export interface VoiceParsedExpense {
  amount: number;
  category: Category;
  note: string;
  merchant?: string;
  confidence: 'high' | 'medium' | 'low';
}

export const useVoiceInput = () => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [parsed, setParsed] = useState<VoiceParsedExpense | null>(null);
  const [error, setError] = useState<string | null>(null);

  const parseTranscript = (text: string): VoiceParsedExpense | null => {
    const lower = text.toLowerCase();

    // Extract amount
    // Patterns: "150", "one fifty", "spent 250", "₹300"
    const amountPatterns = [
      /(?:spent|paid|rs\.?|₹|rupees?)\s*(\d+(?:\.\d+)?)/i,
      /(\d+(?:\.\d+)?)\s*(?:rs\.?|₹|rupees?)/i,
      /\b(\d{2,6})\b/,
    ];

    let amount: number | null = null;
    for (const p of amountPatterns) {
      const match = lower.match(p);
      if (match && match[1]) {
        amount = parseFloat(match[1]);
        if (!isNaN(amount) && amount > 0) break;
      }
    }

    if (!amount) return null;

    // Extract category from keyword matching
    let category: Category = 'others';
    let confidence: 'high' | 'medium' | 'low' = 'low';

    const categoryKeywords: Record<string, string[]> = {
      food: [
        'food', 'eat', 'lunch', 'dinner', 'breakfast', 'snack',
        'restaurant', 'swiggy', 'zomato', 'biryani', 'coffee',
        'tea', 'hotel', 'canteen', 'mess',
      ],
      shopping: [
        'shopping', 'bought', 'purchase', 'amazon', 'flipkart',
        'clothes', 'shirt', 'shoes', 'dress',
      ],
      rent: ['rent', 'eb', 'electricity', 'water', 'bill'],
      gym: ['gym', 'fitness', 'workout'],
      chit: ['chit', 'savings', 'fund'],
    };

    for (const [cat, keywords] of Object.entries(categoryKeywords)) {
      if (keywords.some((kw) => lower.includes(kw))) {
        category = cat as Category;
        confidence = 'high';
        break;
      }
    }

    // Check merchant map
    for (const [merchant, cat] of Object.entries(MERCHANT_CATEGORY_MAP)) {
      if (lower.includes(merchant)) {
        category = cat;
        confidence = 'high';
        break;
      }
    }

    if (confidence === 'low') confidence = 'medium';

    return {
      amount,
      category,
      note: text,
      confidence,
    };
  };

  const startListening = useCallback(async () => {
    try {
      setError(null);
      setTranscript('');
      setParsed(null);

      Voice.onSpeechResults = (e: SpeechResultsEvent) => {
        const text = e.value?.[0] ?? '';
        setTranscript(text);
        const result = parseTranscript(text);
        setParsed(result);
        setIsListening(false);
      };

      Voice.onSpeechError = (e: SpeechErrorEvent) => {
        setError(e.error?.message ?? 'Voice error');
        setIsListening(false);
      };

      await Voice.start('en-IN');
      setIsListening(true);
    } catch (err: any) {
      setError(err.message ?? 'Could not start voice');
      setIsListening(false);
    }
  }, []);

  const stopListening = useCallback(async () => {
    await Voice.stop();
    setIsListening(false);
  }, []);

  const reset = () => {
    setTranscript('');
    setParsed(null);
    setError(null);
  };

  return {
    isListening,
    transcript,
    parsed,
    error,
    startListening,
    stopListening,
    reset,
  };
};
