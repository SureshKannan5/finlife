/**
 * Reports Screen — FinLife
 * Monthly overview: Pie chart, category breakdown, expense list
 * Export to PDF & Excel
 */
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Share,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as Print from 'expo-print';
import { format, subMonths, addMonths } from 'date-fns';
import { CategoryPieChart } from '@components/CategoryPieChart';
import { BudgetProgressBar } from '@components/BudgetProgressBar';
import { GlossCard } from '@components/GlossCard';
import { SquishyButton } from '@components/SquishyButton';
import { useStore } from '@hooks/useStore';
import { Colors, Fonts, Spacing, Radii, CategoryConfig } from '@constants/theme';
import { CATEGORIES } from '@constants/budget';
import * as XLSX from 'xlsx';

export default function ReportsScreen() {
  const { budgetConfig, getMonthExpenses, getTotalSpend, getBalance, getPieChartData, getCategorySpend } =
    useStore();

  const [currentDate, setCurrentDate] = useState(new Date());
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth() + 1;

  const expenses = getMonthExpenses(year, month);
  const totalSpend = getTotalSpend(year, month);
  const balance = getBalance(year, month);
  const pieData = getPieChartData(year, month);

  const navigateMonth = (dir: -1 | 1) => {
    setCurrentDate((d) =>
      dir === -1 ? subMonths(d, 1) : addMonths(d, 1)
    );
  };

  const exportExcel = async () => {
    try {
      const wsData = [
        ['FinLife — Monthly Report', format(currentDate, 'MMMM yyyy')],
        [],
        ['Category', 'Spent (₹)', 'Budget (₹)', '% Used'],
        ...CATEGORIES.map((cat) => {
          const spent =
            cat === 'chit'
              ? budgetConfig.chit
              : cat === 'gym'
              ? budgetConfig.gym
              : getCategorySpend(cat, year, month);
          const budget =
            cat === 'chit'
              ? budgetConfig.chit
              : cat === 'gym'
              ? budgetConfig.gym
              : cat === 'food'
              ? budgetConfig.foodBudget
              : cat === 'rent'
              ? budgetConfig.rentMax
              : cat === 'others'
              ? budgetConfig.othersBudget
              : null;
          return [
            `${CategoryConfig[cat].emoji} ${CategoryConfig[cat].label}`,
            spent,
            budget ?? 'No limit',
            budget ? `${((spent / budget) * 100).toFixed(1)}%` : '-',
          ];
        }),
        [],
        ['Total Spent', totalSpend],
        ['Remaining Balance', balance],
        ['Salary', budgetConfig.salary],
        [],
        ['--- Expense Log ---'],
        ['Date', 'Category', 'Amount (₹)', 'Note', 'Source'],
        ...expenses.map((e) => [
          format(new Date(e.date), 'dd MMM yyyy HH:mm'),
          CategoryConfig[e.category]?.label ?? e.category,
          e.amount,
          e.note,
          e.source,
        ]),
      ];

      const ws = XLSX.utils.aoa_to_sheet(wsData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Report');
      const wbout = XLSX.write(wb, { type: 'base64', bookType: 'xlsx' });

      const fileName = `finlife_${format(currentDate, 'MMM_yyyy')}.xlsx`;
      const filePath = `${FileSystem.documentDirectory}${fileName}`;
      await FileSystem.writeAsStringAsync(filePath, wbout, {
        encoding: FileSystem.EncodingType.Base64,
      });

      await Sharing.shareAsync(filePath, {
        mimeType:
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        dialogTitle: `Export ${fileName}`,
      });
    } catch (err) {
      Alert.alert('Export Failed', String(err));
    }
  };

  const exportPDF = async () => {
    try {
      const rows = CATEGORIES.map((cat) => {
        const spent =
          cat === 'chit' ? budgetConfig.chit
          : cat === 'gym' ? budgetConfig.gym
          : getCategorySpend(cat, year, month);
        const config = CategoryConfig[cat];
        return `<tr>
          <td>${config.emoji} ${config.label}</td>
          <td style="text-align:right">₹${spent.toLocaleString('en-IN')}</td>
        </tr>`;
      }).join('');

      const expenseRows = expenses.map((e) => `<tr>
        <td>${format(new Date(e.date), 'dd MMM')}</td>
        <td>${CategoryConfig[e.category]?.emoji} ${CategoryConfig[e.category]?.label}</td>
        <td style="text-align:right">₹${e.amount.toLocaleString('en-IN')}</td>
        <td>${e.note}</td>
      </tr>`).join('');

      const html = `
        <html><head><meta charset="utf-8"/>
        <style>
          body { font-family: sans-serif; padding: 24px; color: #111; }
          h1 { color: #0a3d22; }
          h2 { color: #333; font-size: 16px; margin-top: 24px; }
          table { width: 100%; border-collapse: collapse; margin-top: 8px; }
          th { background: #0a3d22; color: #fff; padding: 8px; text-align: left; }
          td { padding: 6px 8px; border-bottom: 1px solid #eee; }
          .total { font-weight: bold; font-size: 18px; color: #0a3d22; }
          .balance { font-weight: bold; font-size: 18px; color: #c0392b; }
        </style></head>
        <body>
          <h1>💰 FinLife — ${format(currentDate, 'MMMM yyyy')}</h1>
          <p>Salary: <strong>₹${budgetConfig.salary.toLocaleString('en-IN')}</strong>
             &nbsp;|&nbsp; Total Spent: <span class="total">₹${totalSpend.toLocaleString('en-IN')}</span>
             &nbsp;|&nbsp; Balance: <span class="balance">₹${balance.toLocaleString('en-IN')}</span></p>
          <h2>Category Breakdown</h2>
          <table><thead><tr><th>Category</th><th>Amount</th></tr></thead>
          <tbody>${rows}</tbody></table>
          <h2>All Expenses (${expenses.length})</h2>
          <table><thead><tr><th>Date</th><th>Category</th><th>Amount</th><th>Note</th></tr></thead>
          <tbody>${expenseRows}</tbody></table>
          <p style="margin-top:32px;color:#999;font-size:12px">Generated by FinLife on ${format(new Date(), 'dd MMM yyyy')}</p>
        </body></html>`;

      const { uri } = await Print.printToFileAsync({ html, base64: false });
      const destPath = `${FileSystem.documentDirectory}finlife_${format(currentDate, 'MMM_yyyy')}.pdf`;
      await FileSystem.moveAsync({ from: uri, to: destPath });
      await Sharing.shareAsync(destPath, { mimeType: 'application/pdf' });
    } catch (err) {
      Alert.alert('PDF Export Failed', String(err));
    }
  };

  const exportSummaryText = async () => {
    const lines = [
      `FinLife Report — ${format(currentDate, 'MMMM yyyy')}`,
      '═══════════════════════════════',
      `Salary: ₹${budgetConfig.salary.toLocaleString('en-IN')}`,
      `Total Spent: ₹${totalSpend.toLocaleString('en-IN')}`,
      `Balance: ₹${balance.toLocaleString('en-IN')}`,
      '',
      'Category Breakdown:',
      ...CATEGORIES.map((cat) => {
        const spent =
          cat === 'chit'
            ? budgetConfig.chit
            : cat === 'gym'
            ? budgetConfig.gym
            : getCategorySpend(cat, year, month);
        return `  ${CategoryConfig[cat].emoji} ${CategoryConfig[cat].label}: ₹${spent.toLocaleString('en-IN')}`;
      }),
      '',
      `Generated by FinLife on ${format(new Date(), 'dd MMM yyyy')}`,
    ];
    await Share.share({ message: lines.join('\n') });
  };

  const categoryBudgets: Record<string, number | null> = {
    chit: budgetConfig.chit,
    gym: budgetConfig.gym,
    rent: budgetConfig.rentMax,
    food: budgetConfig.foodBudget,
    shopping: null,
    others: budgetConfig.othersBudget,
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Monthly Report</Text>
          <View style={styles.exportRow}>
            <TouchableOpacity
              style={styles.exportBtn}
              onPress={exportExcel}
            >
              <Text style={styles.exportBtnText}>📊 Excel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.exportBtn}
              onPress={exportPDF}
            >
              <Text style={styles.exportBtnText}>📄 PDF</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.exportBtn}
              onPress={exportSummaryText}
            >
              <Text style={styles.exportBtnText}>📤 Share</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Month Navigator */}
        <GlossCard style={styles.card} padding={Spacing.md}>
          <View style={styles.monthNav}>
            <TouchableOpacity
              onPress={() => navigateMonth(-1)}
              style={styles.monthNavBtn}
            >
              <Text style={styles.monthNavArrow}>‹</Text>
            </TouchableOpacity>
            <Text style={styles.monthLabel}>
              {format(currentDate, 'MMMM yyyy')}
            </Text>
            <TouchableOpacity
              onPress={() =>
                currentDate < new Date() && navigateMonth(1)
              }
              style={[
                styles.monthNavBtn,
                currentDate >= new Date() && styles.disabled,
              ]}
            >
              <Text style={styles.monthNavArrow}>›</Text>
            </TouchableOpacity>
          </View>
        </GlossCard>

        {/* Summary Cards Row */}
        <View style={styles.summaryRow}>
          {[
            {
              label: 'Total Spent',
              value: totalSpend,
              color: Colors.danger,
              emoji: '💸',
            },
            {
              label: 'Remaining',
              value: balance,
              color: Colors.neonGreen,
              emoji: '💰',
            },
          ].map((item) => (
            <GlossCard
              key={item.label}
              style={styles.summaryCard}
              glowColor={item.color}
            >
              <Text style={styles.summaryEmoji}>{item.emoji}</Text>
              <Text
                style={[styles.summaryAmount, { color: item.color }]}
              >
                ₹{item.value.toLocaleString('en-IN')}
              </Text>
              <Text style={styles.summaryLabel}>{item.label}</Text>
            </GlossCard>
          ))}
        </View>

        {/* Pie Chart */}
        <GlossCard style={styles.card}>
          <Text style={styles.sectionTitle}>📊 Category Breakdown</Text>
          {pieData.length > 0 ? (
            <CategoryPieChart data={pieData} size={260} currency="₹" />
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>📭</Text>
              <Text style={styles.emptyText}>No data for this month</Text>
            </View>
          )}
        </GlossCard>

        {/* Budget Progress */}
        <GlossCard style={styles.card}>
          <Text style={styles.sectionTitle}>📈 Budget vs Actual</Text>
          {CATEGORIES.map((cat, i) => {
            const spent =
              cat === 'chit'
                ? budgetConfig.chit
                : cat === 'gym'
                ? budgetConfig.gym
                : getCategorySpend(cat, year, month);
            return (
              <BudgetProgressBar
                key={cat}
                category={cat}
                spent={spent}
                budget={categoryBudgets[cat]}
                currency="₹"
                delay={i * 80}
              />
            );
          })}
        </GlossCard>

        {/* All Expenses Log */}
        <GlossCard style={styles.card}>
          <Text style={styles.sectionTitle}>
            🧾 All Expenses ({expenses.length})
          </Text>
          {expenses.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>💸</Text>
              <Text style={styles.emptyText}>No expenses logged</Text>
            </View>
          ) : (
            expenses.map((expense, i) => {
              const config = CategoryConfig[expense.category];
              return (
                <View
                  key={expense.id}
                  style={[
                    styles.expenseRow,
                    i === expenses.length - 1 && { borderBottomWidth: 0 },
                  ]}
                >
                  <View
                    style={[
                      styles.expenseIcon,
                      { backgroundColor: config?.color + '22' },
                    ]}
                  >
                    <Text>{config?.emoji}</Text>
                  </View>
                  <View style={styles.expenseInfo}>
                    <Text style={styles.expenseNote} numberOfLines={1}>
                      {expense.note || config?.label}
                    </Text>
                    <Text style={styles.expenseDate}>
                      {format(new Date(expense.date), 'dd MMM, hh:mm a')}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.expenseAmount,
                      { color: config?.color },
                    ]}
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
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  content: { padding: Spacing.md, gap: Spacing.md },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    color: Colors.textPrimary,
    fontSize: Fonts.sizes.xxl,
    fontWeight: Fonts.weights.black,
  },
  exportRow: { flexDirection: 'row', gap: 8 },
  exportBtn: {
    backgroundColor: Colors.surfaceElevated,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  exportBtnText: {
    color: Colors.textSecondary,
    fontSize: Fonts.sizes.xs,
    fontWeight: Fonts.weights.medium,
  },
  card: {},
  monthNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  monthNavBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 20,
  },
  monthNavArrow: {
    color: Colors.textPrimary,
    fontSize: 24,
    fontWeight: Fonts.weights.bold,
  },
  monthLabel: {
    color: Colors.textPrimary,
    fontSize: Fonts.sizes.lg,
    fontWeight: Fonts.weights.bold,
  },
  disabled: { opacity: 0.3 },
  summaryRow: { flexDirection: 'row', gap: Spacing.md },
  summaryCard: {
    flex: 1,
    alignItems: 'center',
  },
  summaryEmoji: { fontSize: 28, marginBottom: 4 },
  summaryAmount: { fontSize: Fonts.sizes.xl, fontWeight: Fonts.weights.black },
  summaryLabel: {
    color: Colors.textSecondary,
    fontSize: Fonts.sizes.xs,
    marginTop: 2,
  },
  sectionTitle: {
    color: Colors.textPrimary,
    fontSize: Fonts.sizes.md,
    fontWeight: Fonts.weights.bold,
    marginBottom: Spacing.md,
  },
  emptyState: { alignItems: 'center', paddingVertical: Spacing.xl, gap: 8 },
  emptyEmoji: { fontSize: 40 },
  emptyText: { color: Colors.textSecondary, fontSize: Fonts.sizes.md },
  expenseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.04)',
    gap: Spacing.sm,
  },
  expenseIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  expenseInfo: { flex: 1 },
  expenseNote: {
    color: Colors.textPrimary,
    fontSize: Fonts.sizes.sm,
    fontWeight: Fonts.weights.medium,
  },
  expenseDate: { color: Colors.textMuted, fontSize: Fonts.sizes.xs, marginTop: 2 },
  expenseAmount: { fontSize: Fonts.sizes.md, fontWeight: Fonts.weights.bold },
});
