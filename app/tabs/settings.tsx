/**
 * Settings Screen — FinLife
 * Edit salary, fixed deductions, budget limits
 * Firebase sync status + Google Sign-in
 */
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlossCard } from '@components/GlossCard';
import { SquishyButton } from '@components/SquishyButton';
import { useStore } from '@hooks/useStore';
import { useFirebaseSync } from '@hooks/useFirebaseSync';
import { Colors, Fonts, Spacing, Radii } from '@constants/theme';

interface EditableFieldProps {
  label: string;
  value: number;
  emoji: string;
  onSave: (val: number) => void;
  note?: string;
}

const EditableField: React.FC<EditableFieldProps> = ({
  label,
  value,
  emoji,
  onSave,
  note,
}) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value.toString());

  const handleSave = () => {
    const n = parseFloat(draft);
    if (!isNaN(n) && n >= 0) {
      onSave(n);
      setEditing(false);
    } else {
      Alert.alert('Invalid', 'Please enter a valid number');
    }
  };

  return (
    <View style={editStyles.container}>
      <View style={editStyles.labelRow}>
        <Text style={editStyles.emoji}>{emoji}</Text>
        <View style={editStyles.info}>
          <Text style={editStyles.label}>{label}</Text>
          {note && <Text style={editStyles.note}>{note}</Text>}
        </View>
      </View>
      {editing ? (
        <View style={editStyles.inputRow}>
          <Text style={editStyles.currency}>₹</Text>
          <TextInput
            style={editStyles.input}
            value={draft}
            onChangeText={setDraft}
            keyboardType="numeric"
            autoFocus
            selectTextOnFocus
          />
          <TouchableOpacity style={editStyles.saveBtn} onPress={handleSave}>
            <Text style={editStyles.saveBtnText}>✓</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={editStyles.cancelBtn}
            onPress={() => {
              setDraft(value.toString());
              setEditing(false);
            }}
          >
            <Text style={editStyles.cancelBtnText}>✕</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity
          onPress={() => setEditing(true)}
          style={editStyles.valueRow}
        >
          <Text style={editStyles.value}>
            ₹{value.toLocaleString('en-IN')}
          </Text>
          <Text style={editStyles.editIcon}>✏️</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

export default function SettingsScreen() {
  const { budgetConfig, updateBudgetConfig, expenses } = useStore();
  const { isAuthenticated, signInWithGoogle, signOut, userId } =
    useFirebaseSync();
  const [notifications, setNotifications] = useState(true);

  const clearAllData = () => {
    Alert.alert(
      'Clear All Data',
      'This will delete all your expense history. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            // Clear store
            useStore.setState({ expenses: [] });
            Alert.alert('Done', 'All expense data cleared.');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>⚙️ Settings</Text>

        {/* Firebase Sync */}
        <GlossCard
          style={styles.card}
          glowColor={isAuthenticated ? Colors.neonGreen : undefined}
        >
          <Text style={styles.sectionTitle}>☁️ Cloud Sync</Text>
          <View style={styles.syncStatus}>
            <View
              style={[
                styles.syncDot,
                {
                  backgroundColor: isAuthenticated
                    ? Colors.neonGreen
                    : Colors.textMuted,
                },
              ]}
            />
            <Text style={styles.syncText}>
              {isAuthenticated
                ? `Synced — ${userId?.slice(0, 8)}...`
                : 'Not connected'}
            </Text>
          </View>
          {isAuthenticated ? (
            <SquishyButton
              label="Sign Out"
              onPress={signOut}
              variant="secondary"
              size="md"
              style={{ marginTop: Spacing.md }}
            />
          ) : (
            <SquishyButton
              label="Sign in with Google"
              icon="🔑"
              onPress={async () => {
                try {
                  await signInWithGoogle();
                  Alert.alert('✅', 'Signed in successfully!');
                } catch {
                  Alert.alert(
                    'Error',
                    'Sign-in failed. Make sure google-services.json is set up.'
                  );
                }
              }}
              size="md"
              gradient={['#4285F4', '#2B69D6']}
              textColor="#fff"
              style={{ marginTop: Spacing.md }}
            />
          )}
          <Text style={styles.syncNote}>
            Expenses sync in real-time across devices when signed in.
          </Text>
        </GlossCard>

        {/* Salary & Fixed Expenses */}
        <GlossCard style={styles.card}>
          <Text style={styles.sectionTitle}>💰 Income & Fixed Deductions</Text>
          <EditableField
            label="Monthly Salary"
            emoji="💼"
            value={budgetConfig.salary}
            onSave={(v) => updateBudgetConfig({ salary: v })}
            note="Your in-hand monthly salary"
          />
          <View style={styles.divider} />
          <EditableField
            label="Chit Fund"
            emoji="🏦"
            value={budgetConfig.chit}
            onSave={(v) => updateBudgetConfig({ chit: v })}
            note="Fixed monthly deduction"
          />
          <View style={styles.divider} />
          <EditableField
            label="Gym Fee"
            emoji="💪"
            value={budgetConfig.gym}
            onSave={(v) => updateBudgetConfig({ gym: v })}
            note="Fixed monthly deduction"
          />
        </GlossCard>

        {/* Variable Budgets */}
        <GlossCard style={styles.card}>
          <Text style={styles.sectionTitle}>📊 Budget Limits</Text>
          <EditableField
            label="Rent & Bills (max)"
            emoji="🏠"
            value={budgetConfig.rentMax}
            onSave={(v) => updateBudgetConfig({ rentMax: v })}
            note="Alert if you exceed this amount"
          />
          <View style={styles.divider} />
          <EditableField
            label="Food Budget"
            emoji="🍱"
            value={budgetConfig.foodBudget}
            onSave={(v) => updateBudgetConfig({ foodBudget: v })}
            note="Alert at 80% usage"
          />
          <View style={styles.divider} />
          <EditableField
            label="Others Budget"
            emoji="📦"
            value={budgetConfig.othersBudget}
            onSave={(v) => updateBudgetConfig({ othersBudget: v })}
            note="Alert at 80% usage"
          />
        </GlossCard>

        {/* Spendable Summary */}
        <GlossCard
          style={styles.card}
          glowColor={Colors.neonGreen}
          gradient={[Colors.neonGreen + '15', Colors.neonGreen + '05']}
        >
          <Text style={styles.sectionTitle}>📐 Monthly Summary</Text>
          {[
            { label: 'Salary', value: budgetConfig.salary, color: Colors.textPrimary },
            { label: 'Chit Fund', value: -budgetConfig.chit, color: Colors.chit },
            { label: 'Gym Fee', value: -budgetConfig.gym, color: Colors.gym },
            {
              label: 'Spendable Pool',
              value: budgetConfig.salary - budgetConfig.chit - budgetConfig.gym,
              color: Colors.neonGreen,
            },
          ].map((item) => (
            <View key={item.label} style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{item.label}</Text>
              <Text style={[styles.summaryValue, { color: item.color }]}>
                {item.value < 0 ? '-' : ''}₹
                {Math.abs(item.value).toLocaleString('en-IN')}
              </Text>
            </View>
          ))}
        </GlossCard>

        {/* Notifications */}
        <GlossCard style={styles.card}>
          <Text style={styles.sectionTitle}>🔔 Notifications</Text>
          <View style={styles.toggleRow}>
            <View>
              <Text style={styles.toggleLabel}>Budget Alerts</Text>
              <Text style={styles.toggleNote}>
                Alert when 80% of food/others budget used
              </Text>
            </View>
            <Switch
              value={notifications}
              onValueChange={setNotifications}
              trackColor={{ false: Colors.surface, true: Colors.neonGreen }}
              thumbColor={notifications ? Colors.background : Colors.textMuted}
            />
          </View>
        </GlossCard>

        {/* App Info */}
        <GlossCard style={styles.card}>
          <Text style={styles.sectionTitle}>ℹ️ App Info</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Total Expenses</Text>
            <Text style={styles.infoValue}>{expenses.length} entries</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>App Version</Text>
            <Text style={styles.infoValue}>1.0.0</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Built for</Text>
            <Text style={styles.infoValue}>Suresh 🙌</Text>
          </View>
        </GlossCard>

        {/* Danger Zone */}
        <GlossCard
          style={styles.card}
          gradient={['rgba(255,71,87,0.08)', 'rgba(255,71,87,0.02)']}
        >
          <Text style={[styles.sectionTitle, { color: Colors.danger }]}>
            ⚠️ Danger Zone
          </Text>
          <SquishyButton
            label="Clear All Data"
            onPress={clearAllData}
            variant="danger"
            size="md"
          />
        </GlossCard>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const editStyles = StyleSheet.create({
  container: { paddingVertical: Spacing.sm },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6 },
  emoji: { fontSize: 20 },
  info: { flex: 1 },
  label: { color: Colors.textPrimary, fontSize: Fonts.sizes.sm, fontWeight: Fonts.weights.medium },
  note: { color: Colors.textMuted, fontSize: Fonts.sizes.xs, marginTop: 1 },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  currency: { color: Colors.neonGreen, fontSize: Fonts.sizes.lg, fontWeight: Fonts.weights.bold },
  input: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: Fonts.sizes.lg,
    fontWeight: Fonts.weights.bold,
    borderBottomWidth: 2,
    borderBottomColor: Colors.neonGreen,
    paddingVertical: 4,
  },
  saveBtn: {
    backgroundColor: Colors.neonGreen,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: { color: Colors.background, fontWeight: Fonts.weights.bold },
  cancelBtn: {
    backgroundColor: Colors.surfaceElevated,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: { color: Colors.textSecondary },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  value: { color: Colors.neonGreen, fontSize: Fonts.sizes.lg, fontWeight: Fonts.weights.bold },
  editIcon: { fontSize: 16 },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  content: { padding: Spacing.md, gap: Spacing.md },
  title: {
    color: Colors.textPrimary,
    fontSize: Fonts.sizes.xxl,
    fontWeight: Fonts.weights.black,
    marginBottom: Spacing.sm,
  },
  card: {},
  sectionTitle: {
    color: Colors.textPrimary,
    fontSize: Fonts.sizes.md,
    fontWeight: Fonts.weights.bold,
    marginBottom: Spacing.md,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
    marginVertical: Spacing.sm,
  },
  syncStatus: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  syncDot: { width: 8, height: 8, borderRadius: 4 },
  syncText: { color: Colors.textSecondary, fontSize: Fonts.sizes.sm },
  syncNote: {
    color: Colors.textMuted,
    fontSize: Fonts.sizes.xs,
    marginTop: Spacing.sm,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.04)',
  },
  summaryLabel: { color: Colors.textSecondary, fontSize: Fonts.sizes.sm },
  summaryValue: { fontSize: Fonts.sizes.sm, fontWeight: Fonts.weights.bold },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  toggleLabel: { color: Colors.textPrimary, fontSize: Fonts.sizes.sm, fontWeight: Fonts.weights.medium },
  toggleNote: { color: Colors.textMuted, fontSize: Fonts.sizes.xs, marginTop: 2 },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  infoLabel: { color: Colors.textSecondary, fontSize: Fonts.sizes.sm },
  infoValue: { color: Colors.textPrimary, fontSize: Fonts.sizes.sm, fontWeight: Fonts.weights.medium },
});
