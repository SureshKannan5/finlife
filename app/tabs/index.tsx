/**
 * Dashboard Screen — FinLife
 * Hero: BalancePill → Pie Chart → Category Progress Bars → Recent Expenses
 * Tactile Maximalism design
 */
import React, { useMemo } from 'react';
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { BalancePill } from '@components/BalancePill';
import { CategoryPieChart } from '@components/CategoryPieChart';
import { BudgetProgressBar } from '@components/BudgetProgressBar';
import { GlossCard } from '@components/GlossCard';
import { useStore } from '@hooks/useStore';
import { Colors, Fonts, Spacing, Radii } from '@constants/theme';
import { CategoryConfig } from '@constants/theme';
import { format } from 'date-fns';

export default function DashboardScreen() {
  const { budgetConfig, getMonthExpenses, getTotalSpend, getBalance, getPieChartData } =
    useStore();

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;

  const totalSpend = getTotalSpend(year, month);
  const balance = getBalance(year, month);
  const pieData = getPieChartData(year, month);
  const recentExpenses = getMonthExpenses(year, month).slice(0, 8);

  const categoryBudgets = useMemo(
    () => ({
      rent: { budget: budgetConfig.rentMax, category: 'rent' },
      food: { budget: budgetConfig.foodBudget, category: 'food' },
      shopping: { budget: null, category: 'shopping' },
      others: { budget: budgetConfig.othersBudget, category: 'others' },
    }),
    [budgetConfig]
  );

  const getCategorySpend = (cat: string) =>
    recentExpenses
      .concat(getMonthExpenses(year, month))
      .filter((e) => e.category === cat)
      .reduce((sum, e) => sum + e.amount, 0);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>
              {now.getHours() < 12
                ? 'Good morning'
                : now.getHours() < 17
                ? 'Good afternoon'
                : 'Good evening'}{' '}
              👋
            </Text>
            <Text style={styles.name}>Suresh</Text>
          </View>
          <TouchableOpacity style={styles.notifBtn}>
            <Text style={styles.notifIcon}>🔔</Text>
          </TouchableOpacity>
        </View>

        {/* Balance Pill */}
        <BalancePill
          balance={balance}
          totalSpent={totalSpend}
          salary={budgetConfig.salary}
          currency="₹"
        />

        {/* Fixed Deductions Summary */}
        <GlossCard style={styles.card}>
          <Text style={styles.sectionTitle}>🔒 Fixed Deductions</Text>
          <View style={styles.fixedRow}>
            <View style={styles.fixedItem}>
              <Text style={styles.fixedEmoji}>🏦</Text>
              <Text style={styles.fixedLabel}>Chit Fund</Text>
              <Text style={[styles.fixedAmount, { color: Colors.chit }]}>
                ₹{budgetConfig.chit.toLocaleString('en-IN')}
              </Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.fixedItem}>
              <Text style={styles.fixedEmoji}>💪</Text>
              <Text style={styles.fixedLabel}>Gym</Text>
              <Text style={[styles.fixedAmount, { color: Colors.gym }]}>
                ₹{budgetConfig.gym.toLocaleString('en-IN')}
              </Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.fixedItem}>
              <Text style={styles.fixedEmoji}>💰</Text>
              <Text style={styles.fixedLabel}>After Fixed</Text>
              <Text style={[styles.fixedAmount, { color: Colors.neonGreen }]}>
                ₹
                {(
                  budgetConfig.salary -
                  budgetConfig.chit -
                  budgetConfig.gym
                ).toLocaleString('en-IN')}
              </Text>
            </View>
          </View>
        </GlossCard>

        {/* Pie Chart */}
        <GlossCard style={styles.card}>
          <Text style={styles.sectionTitle}>📊 Spending Breakdown</Text>
          <CategoryPieChart data={pieData} size={260} currency="₹" />
        </GlossCard>

        {/* Budget Progress */}
        <GlossCard style={styles.card}>
          <Text style={styles.sectionTitle}>📈 Budget Tracker</Text>
          {Object.entries(categoryBudgets).map(([cat, cfg], i) => (
            <BudgetProgressBar
              key={cat}
              category={cat}
              spent={getCategorySpend(cat)}
              budget={cfg.budget}
              currency="₹"
              delay={i * 100}
            />
          ))}
        </GlossCard>

        {/* Recent Expenses */}
        <GlossCard style={styles.card}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>🕐 Recent</Text>
            <TouchableOpacity onPress={() => router.push('/reports')}>
              <Text style={styles.viewAll}>View all →</Text>
            </TouchableOpacity>
          </View>
          {recentExpenses.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>🧾</Text>
              <Text style={styles.emptyText}>No expenses yet this month</Text>
              <Text style={styles.emptySubtext}>Tap + to add your first one</Text>
            </View>
          ) : (
            recentExpenses.slice(0, 5).map((expense) => {
              const config = CategoryConfig[expense.category];
              return (
                <View key={expense.id} style={styles.expenseRow}>
                  <View
                    style={[
                      styles.expenseIcon,
                      { backgroundColor: config?.color + '22' },
                    ]}
                  >
                    <Text style={styles.expenseEmoji}>{config?.emoji}</Text>
                  </View>
                  <View style={styles.expenseInfo}>
                    <Text style={styles.expenseNote} numberOfLines={1}>
                      {expense.note || config?.label}
                    </Text>
                    <Text style={styles.expenseDate}>
                      {format(new Date(expense.date), 'dd MMM, hh:mm a')}
                      {'  '}
                      <Text style={styles.expenseSource}>
                        {expense.source === 'voice'
                          ? '🎙️'
                          : expense.source === 'sms'
                          ? '📱'
                          : expense.source === 'ocr'
                          ? '📷'
                          : '✏️'}
                      </Text>
                    </Text>
                  </View>
                  <Text
                    style={[styles.expenseAmount, { color: config?.color }]}
                  >
                    -₹{expense.amount.toLocaleString('en-IN')}
                  </Text>
                </View>
              );
            })
          )}
        </GlossCard>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: Spacing.md,
    gap: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  greeting: {
    color: Colors.textSecondary,
    fontSize: Fonts.sizes.sm,
  },
  name: {
    color: Colors.textPrimary,
    fontSize: Fonts.sizes.xxl,
    fontWeight: Fonts.weights.black,
    letterSpacing: -0.5,
  },
  notifBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  notifIcon: { fontSize: 20 },
  card: {
    marginVertical: 0,
  },
  sectionTitle: {
    color: Colors.textPrimary,
    fontSize: Fonts.sizes.md,
    fontWeight: Fonts.weights.bold,
    marginBottom: Spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  viewAll: {
    color: Colors.neonGreen,
    fontSize: Fonts.sizes.sm,
    fontWeight: Fonts.weights.medium,
  },
  fixedRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  fixedItem: {
    alignItems: 'center',
    flex: 1,
    gap: 4,
  },
  fixedEmoji: { fontSize: 22 },
  fixedLabel: {
    color: Colors.textSecondary,
    fontSize: Fonts.sizes.xs,
  },
  fixedAmount: {
    fontSize: Fonts.sizes.md,
    fontWeight: Fonts.weights.bold,
  },
  divider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignSelf: 'stretch',
  },
  expenseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.04)',
    gap: Spacing.sm,
  },
  expenseIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  expenseEmoji: { fontSize: 18 },
  expenseInfo: {
    flex: 1,
  },
  expenseNote: {
    color: Colors.textPrimary,
    fontSize: Fonts.sizes.sm,
    fontWeight: Fonts.weights.medium,
  },
  expenseDate: {
    color: Colors.textMuted,
    fontSize: Fonts.sizes.xs,
    marginTop: 2,
  },
  expenseSource: { fontSize: 10 },
  expenseAmount: {
    fontSize: Fonts.sizes.md,
    fontWeight: Fonts.weights.bold,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    gap: 8,
  },
  emptyEmoji: { fontSize: 40 },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: Fonts.sizes.md,
    fontWeight: Fonts.weights.medium,
  },
  emptySubtext: {
    color: Colors.textMuted,
    fontSize: Fonts.sizes.sm,
  },
});
