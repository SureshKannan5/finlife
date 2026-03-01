/**
 * useSMSParser — Auto-detect UPI/GPay/Paytm transactions from SMS
 * Reads incoming SMS, extracts amount + merchant, suggests category
 */
import { useEffect, useState } from 'react';
import { NativeModules, NativeEventEmitter, Platform } from 'react-native';
import { SMS_PATTERNS, MERCHANT_CATEGORY_MAP, Category } from '@constants/budget';

export interface ParsedSMS {
  id: string;
  amount: number;
  merchant?: string;
  suggestedCategory: Category;
  rawText: string;
  timestamp: Date;
  source: 'gpay' | 'paytm' | 'upi' | 'bank';
}

export const useSMSParser = () => {
  const [pendingTransactions, setPendingTransactions] = useState<ParsedSMS[]>([]);
  const [isListening, setIsListening] = useState(false);

  const parseAmount = (text: string): number | null => {
    for (const patterns of Object.values(SMS_PATTERNS)) {
      for (const pattern of patterns) {
        const match = text.match(pattern);
        if (match && match[1]) {
          const amount = parseFloat(match[1].replace(',', ''));
          if (!isNaN(amount) && amount > 0) return amount;
        }
      }
    }
    return null;
  };

  const detectSource = (
    text: string
  ): 'gpay' | 'paytm' | 'upi' | 'bank' => {
    const lower = text.toLowerCase();
    if (lower.includes('google pay') || lower.includes('gpay')) return 'gpay';
    if (lower.includes('paytm')) return 'paytm';
    if (lower.includes('upi')) return 'upi';
    return 'bank';
  };

  const extractMerchant = (text: string): string | undefined => {
    // Common UPI patterns: "to XYZ@upi" or "at ABC Store"
    const patterns = [
      /(?:to|paid to|sent to)\s+([A-Za-z\s]{3,30}?)(?:\s*@|\s*upi|\s*\.|$)/i,
      /(?:at|from)\s+([A-Za-z\s]{3,30}?)(?:\s+on|\s+for|\.|$)/i,
      /(?:merchant|store):\s*([A-Za-z\s]{3,30}?)(?:\.|$)/i,
    ];
    for (const p of patterns) {
      const match = text.match(p);
      if (match && match[1]) return match[1].trim();
    }
    return undefined;
  };

  const suggestCategory = (
    merchant?: string,
    text?: string
  ): Category => {
    const searchText = `${merchant ?? ''} ${text ?? ''}`.toLowerCase();
    for (const [keyword, category] of Object.entries(
      MERCHANT_CATEGORY_MAP
    )) {
      if (searchText.includes(keyword)) return category;
    }
    return 'others';
  };

  const parseSMS = (smsText: string, smsId: string): ParsedSMS | null => {
    const lower = smsText.toLowerCase();
    // Only process debit SMS
    if (
      !lower.includes('debit') &&
      !lower.includes('debited') &&
      !lower.includes('paid') &&
      !lower.includes('sent') &&
      !lower.includes('transferred')
    ) {
      return null;
    }

    const amount = parseAmount(smsText);
    if (!amount) return null;

    const merchant = extractMerchant(smsText);
    const source = detectSource(smsText);
    const suggestedCategory = suggestCategory(merchant, smsText);

    return {
      id: smsId,
      amount,
      merchant,
      suggestedCategory,
      rawText: smsText,
      timestamp: new Date(),
      source,
    };
  };

  const startListening = () => {
    if (Platform.OS !== 'android') return;
    setIsListening(true);
    // In production: use react-native-sms-retriever or broadcast receiver
    // This is the hook interface — actual native module integration below
    try {
      const SmsRetriever = NativeModules.SmsRetriever;
      if (SmsRetriever) {
        SmsRetriever.startSmsRetriever();
        const emitter = new NativeEventEmitter(SmsRetriever);
        const subscription = emitter.addListener('onSmsReceived', (event: { message: string }) => {
          const parsed = parseSMS(event.message, `sms_${Date.now()}`);
          if (parsed) {
            setPendingTransactions((prev) => [parsed, ...prev.slice(0, 9)]);
          }
        });
        return () => subscription.remove();
      }
    } catch (err) {
      console.log('SMS Retriever not available:', err);
    }
  };

  const dismissTransaction = (id: string) => {
    setPendingTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  const clearAll = () => setPendingTransactions([]);

  // Manual SMS parse (for testing / direct input)
  const parseManual = (text: string) => {
    return parseSMS(text, `manual_${Date.now()}`);
  };

  return {
    pendingTransactions,
    isListening,
    startListening,
    dismissTransaction,
    clearAll,
    parseManual,
  };
};
