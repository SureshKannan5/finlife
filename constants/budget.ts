// FinLife — Suresh's Pre-configured Budget
// Update these values in Settings anytime

export const SALARY_CONFIG = {
  inHandMonthly: 55000,
  currency: '₹',
  currencyCode: 'INR',
};

export const FIXED_EXPENSES = [
  {
    id: 'chit',
    category: 'chit',
    label: 'Chit Fund',
    amount: 12000,
    isFixed: true,
    deductedOnDay: 1, // deducted on 1st of every month
    icon: '🏦',
  },
  {
    id: 'gym',
    category: 'gym',
    label: 'Gym Fee',
    amount: 700,
    isFixed: true,
    deductedOnDay: 1,
    icon: '💪',
  },
];

// Spendable pool after fixed deductions
// 55000 - 12000 - 700 = 42300
export const SPENDABLE_AFTER_FIXED =
  SALARY_CONFIG.inHandMonthly -
  FIXED_EXPENSES.reduce((sum, e) => sum + e.amount, 0);

export const VARIABLE_BUDGETS = {
  rent: {
    category: 'rent',
    label: 'Rent & Bills',
    maxBudget: 3000,
    alertAt: 0.9, // alert at 90% of max
    icon: '🏠',
    note: 'Includes EB bill & water. Enter actual amount each month.',
  },
  food: {
    category: 'food',
    label: 'Food',
    // Default food budget — user can change in settings
    // Remaining after rent: ~42300 - 3000 = ~39300
    // Suggested food budget
    maxBudget: 8000,
    alertAt: 0.8, // alert at 80%
    icon: '🍱',
    note: 'Primary variable expense. Alert when 80% consumed.',
  },
  shopping: {
    category: 'shopping',
    label: 'Shopping',
    maxBudget: null, // No cap — just tracked
    alertAt: null,
    icon: '🛍️',
    note: 'No budget limit. Tracked for visibility.',
  },
  others: {
    category: 'others',
    label: 'Others',
    maxBudget: 2000,
    alertAt: 0.8,
    icon: '📦',
    note: 'Miscellaneous expenses.',
  },
};

export const CATEGORIES = [
  'chit',
  'gym',
  'rent',
  'food',
  'shopping',
  'others',
] as const;

export type Category = (typeof CATEGORIES)[number];

// SMS keywords for GPay/Paytm/UPI auto-detection
export const SMS_PATTERNS = {
  // GPay / Google Pay
  gpay: [
    /(?:paid|sent|debited).*?(?:rs\.?|inr|₹)\s*(\d+(?:[.,]\d+)?)/i,
    /(?:rs\.?|inr|₹)\s*(\d+(?:[.,]\d+)?).*?(?:paid|sent|debited)/i,
  ],
  // Paytm
  paytm: [
    /paytm.*?(?:rs\.?|₹)\s*(\d+(?:[.,]\d+)?)/i,
    /(?:rs\.?|₹)\s*(\d+(?:[.,]\d+)?).*?paytm/i,
  ],
  // Generic UPI / Bank debit SMS
  upi: [
    /(?:debited|debit).*?(?:rs\.?|inr|₹)\s*(\d+(?:[.,]\d+)?)/i,
    /(?:rs\.?|inr|₹)\s*(\d+(?:[.,]\d+)?).*?(?:debited|upi)/i,
  ],
};

// Keywords to auto-suggest category from SMS merchant name
export const MERCHANT_CATEGORY_MAP: Record<string, Category> = {
  // Food
  swiggy: 'food',
  zomato: 'food',
  bigbasket: 'food',
  dunzo: 'food',
  blinkit: 'food',
  zepto: 'food',
  restaurant: 'food',
  cafe: 'food',
  // Shopping
  amazon: 'shopping',
  flipkart: 'shopping',
  myntra: 'shopping',
  meesho: 'shopping',
  // Rent / Bills
  electricity: 'rent',
  'eb bill': 'rent',
  tneb: 'rent',
  bescom: 'rent',
  water: 'rent',
};
