/**
 * Add Expense Screen — FinLife
 * 4 input modes: Manual | Voice | SMS (auto) | Receipt OCR
 * Tactile Maximalism UI with squishy category selector
 */
import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated as RNAnimated,
  Alert,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withSequence,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { SquishyButton } from '@components/SquishyButton';
import { GlossCard } from '@components/GlossCard';
import { useStore } from '@hooks/useStore';
import { useVoiceInput } from '@hooks/useVoiceInput';
import { useSMSParser } from '@hooks/useSMSParser';
import { Colors, Fonts, Spacing, Radii, CategoryConfig } from '@constants/theme';
import { CATEGORIES, Category } from '@constants/budget';

type InputMode = 'manual' | 'voice' | 'sms' | 'ocr';

export default function AddExpenseScreen() {
  const { addExpense, budgetConfig } = useStore();
  const voice = useVoiceInput();
  const sms = useSMSParser();

  const [mode, setMode] = useState<InputMode>('manual');
  const [amount, setAmount] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category>('food');
  const [note, setNote] = useState('');
  const [showCamera, setShowCamera] = useState(false);
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();

  const successScale = useSharedValue(1);
  const successOpacity = useSharedValue(0);

  const handleAddExpense = () => {
    const parsedAmount = parseFloat(amount);
    if (!parsedAmount || parsedAmount <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount.');
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    addExpense({
      amount: parsedAmount,
      category: selectedCategory,
      note: note || CategoryConfig[selectedCategory].label,
      date: new Date().toISOString(),
      source: mode,
    });

    // Success animation
    successScale.value = withSequence(
      withSpring(1.2, { damping: 6 }),
      withSpring(1, { damping: 10 })
    );
    successOpacity.value = withTiming(1, { duration: 200 }, () => {
      successOpacity.value = withTiming(0, { duration: 800 });
    });

    // Reset form
    setAmount('');
    setNote('');
    setMode('manual');

    // Navigate back to dashboard
    setTimeout(() => router.push('/'), 600);
  };

  const handleVoiceResult = () => {
    if (voice.parsed) {
      setAmount(voice.parsed.amount.toString());
      setSelectedCategory(voice.parsed.category);
      setNote(voice.transcript);
      setMode('manual');
      voice.reset();
    }
  };

  const handleSMSConfirm = (transaction: any) => {
    setAmount(transaction.amount.toString());
    setSelectedCategory(transaction.suggestedCategory);
    setNote(transaction.merchant ?? '');
    sms.dismissTransaction(transaction.id);
    setMode('manual');
  };

  const successStyle = useAnimatedStyle(() => ({
    transform: [{ scale: successScale.value }],
    opacity: successOpacity.value,
  }));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Add Expense</Text>
          <View style={{ width: 44 }} />
        </View>

        {/* Input Mode Tabs */}
        <GlossCard style={styles.card} padding={Spacing.sm}>
          <View style={styles.modeTabs}>
            {(
              [
                { id: 'manual', emoji: '✏️', label: 'Manual' },
                { id: 'voice', emoji: '🎙️', label: 'Voice' },
                { id: 'sms', emoji: '📱', label: 'Auto' },
                { id: 'ocr', emoji: '📷', label: 'Scan' },
              ] as const
            ).map((m) => (
              <TouchableOpacity
                key={m.id}
                style={[
                  styles.modeTab,
                  mode === m.id && styles.modeTabActive,
                ]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setMode(m.id);
                  if (m.id === 'sms') sms.startListening();
                }}
              >
                {mode === m.id && (
                  <LinearGradient
                    colors={[Colors.neonGreen + '22', 'transparent']}
                    style={StyleSheet.absoluteFill}
                    borderRadius={Radii.md}
                  />
                )}
                <Text style={styles.modeEmoji}>{m.emoji}</Text>
                <Text
                  style={[
                    styles.modeLabel,
                    {
                      color:
                        mode === m.id
                          ? Colors.neonGreen
                          : Colors.textSecondary,
                    },
                  ]}
                >
                  {m.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </GlossCard>

        {/* VOICE MODE */}
        {mode === 'voice' && (
          <GlossCard style={styles.card}>
            <Text style={styles.sectionTitle}>🎙️ Voice Input</Text>
            <Text style={styles.voiceHint}>
              Say something like:{'\n'}
              <Text style={styles.voiceExample}>
                "Spent 150 on food at Swiggy"
              </Text>
            </Text>

            <TouchableOpacity
              onPress={
                voice.isListening ? voice.stopListening : voice.startListening
              }
              style={[
                styles.voiceButton,
                voice.isListening && styles.voiceButtonActive,
              ]}
            >
              <LinearGradient
                colors={
                  voice.isListening
                    ? [Colors.danger, '#FF2D3B']
                    : Colors.gradientGreen as [string, string]
                }
                style={styles.voiceButtonGradient}
              >
                <Text style={styles.voiceButtonEmoji}>
                  {voice.isListening ? '⏹' : '🎤'}
                </Text>
                <Text style={styles.voiceButtonText}>
                  {voice.isListening ? 'Listening...' : 'Tap to Speak'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>

            {voice.transcript ? (
              <View style={styles.transcriptBox}>
                <Text style={styles.transcriptText}>"{voice.transcript}"</Text>
              </View>
            ) : null}

            {voice.parsed && (
              <GlossCard
                style={styles.parsedCard}
                glowColor={Colors.neonGreen}
              >
                <Text style={styles.parsedTitle}>Detected ✓</Text>
                <View style={styles.parsedRow}>
                  <Text style={styles.parsedLabel}>Amount</Text>
                  <Text style={styles.parsedValue}>
                    ₹{voice.parsed.amount}
                  </Text>
                </View>
                <View style={styles.parsedRow}>
                  <Text style={styles.parsedLabel}>Category</Text>
                  <Text style={styles.parsedValue}>
                    {CategoryConfig[voice.parsed.category]?.emoji}{' '}
                    {CategoryConfig[voice.parsed.category]?.label}
                  </Text>
                </View>
                <View style={styles.parsedRow}>
                  <Text style={styles.parsedLabel}>Confidence</Text>
                  <Text
                    style={[
                      styles.parsedValue,
                      {
                        color:
                          voice.parsed.confidence === 'high'
                            ? Colors.neonGreen
                            : Colors.warning,
                      },
                    ]}
                  >
                    {voice.parsed.confidence}
                  </Text>
                </View>
                <SquishyButton
                  label="Use This"
                  onPress={handleVoiceResult}
                  size="md"
                  style={{ marginTop: Spacing.md }}
                />
              </GlossCard>
            )}
          </GlossCard>
        )}

        {/* SMS AUTO-DETECT MODE */}
        {mode === 'sms' && (
          <GlossCard style={styles.card}>
            <Text style={styles.sectionTitle}>📱 UPI / GPay Auto-detect</Text>
            <Text style={styles.voiceHint}>
              App reads incoming payment SMS and auto-logs transactions.
            </Text>

            {sms.pendingTransactions.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyEmoji}>📭</Text>
                <Text style={styles.emptyText}>
                  Waiting for payment notifications...
                </Text>
                <Text style={styles.emptySubtext}>
                  Make a GPay/Paytm/UPI payment to see it here
                </Text>
              </View>
            ) : (
              sms.pendingTransactions.map((txn) => (
                <GlossCard
                  key={txn.id}
                  style={styles.smsCard}
                  glowColor={Colors.neonGreen}
                >
                  <View style={styles.smsRow}>
                    <Text style={styles.smsSource}>
                      {txn.source === 'gpay'
                        ? '🟡 GPay'
                        : txn.source === 'paytm'
                        ? '🔵 Paytm'
                        : '💳 UPI'}
                    </Text>
                    <Text
                      style={[
                        styles.smsAmount,
                        { color: Colors.neonGreen },
                      ]}
                    >
                      ₹{txn.amount.toLocaleString('en-IN')}
                    </Text>
                  </View>
                  {txn.merchant && (
                    <Text style={styles.smsMerchant}>{txn.merchant}</Text>
                  )}
                  <Text style={styles.smsSuggested}>
                    Suggested:{' '}
                    {CategoryConfig[txn.suggestedCategory]?.emoji}{' '}
                    {CategoryConfig[txn.suggestedCategory]?.label}
                  </Text>
                  <View style={styles.smsActions}>
                    <SquishyButton
                      label="Log It"
                      onPress={() => handleSMSConfirm(txn)}
                      size="sm"
                      style={{ flex: 1 }}
                    />
                    <SquishyButton
                      label="Skip"
                      onPress={() => sms.dismissTransaction(txn.id)}
                      size="sm"
                      variant="secondary"
                      style={{ flex: 1 }}
                    />
                  </View>
                </GlossCard>
              ))
            )}
          </GlossCard>
        )}

        {/* OCR SCAN MODE */}
        {mode === 'ocr' && (
          <GlossCard style={styles.card}>
            <Text style={styles.sectionTitle}>📷 Receipt Scanner</Text>
            <Text style={styles.voiceHint}>
              Point camera at a bill or payment screenshot to auto-extract
              the amount.
            </Text>
            <SquishyButton
              label="Open Camera"
              icon="📷"
              onPress={async () => {
                if (!cameraPermission?.granted) {
                  await requestCameraPermission();
                }
                setShowCamera(true);
              }}
              size="lg"
              style={{ marginTop: Spacing.md }}
            />
          </GlossCard>
        )}

        {/* MANUAL ENTRY (default + after voice/sms fill-in) */}
        {(mode === 'manual' || amount !== '') && (
          <>
            {/* Amount Input */}
            <GlossCard style={styles.card} glowColor={amount ? Colors.neonGreen : undefined}>
              <Text style={styles.sectionTitle}>Amount</Text>
              <View style={styles.amountRow}>
                <Text style={styles.currencySymbol}>₹</Text>
                <TextInput
                  style={styles.amountInput}
                  value={amount}
                  onChangeText={setAmount}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor={Colors.textMuted}
                  maxLength={8}
                  autoFocus={mode === 'manual'}
                />
              </View>
            </GlossCard>

            {/* Category Selector */}
            <GlossCard style={styles.card}>
              <Text style={styles.sectionTitle}>Category</Text>
              <View style={styles.categoryGrid}>
                {CATEGORIES.map((cat) => {
                  const config = CategoryConfig[cat];
                  const isSelected = selectedCategory === cat;
                  return (
                    <TouchableOpacity
                      key={cat}
                      style={[
                        styles.categoryChip,
                        isSelected && {
                          borderColor: config.color,
                          backgroundColor: config.color + '22',
                        },
                      ]}
                      onPress={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        setSelectedCategory(cat);
                      }}
                    >
                      {isSelected && (
                        <LinearGradient
                          colors={[config.color + '33', 'transparent']}
                          style={StyleSheet.absoluteFill}
                          borderRadius={Radii.xl}
                        />
                      )}
                      <Text style={styles.categoryChipEmoji}>
                        {config.emoji}
                      </Text>
                      <Text
                        style={[
                          styles.categoryChipLabel,
                          {
                            color: isSelected
                              ? config.color
                              : Colors.textSecondary,
                          },
                        ]}
                      >
                        {config.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </GlossCard>

            {/* Note */}
            <GlossCard style={styles.card}>
              <Text style={styles.sectionTitle}>Note (optional)</Text>
              <TextInput
                style={styles.noteInput}
                value={note}
                onChangeText={setNote}
                placeholder="e.g. Lunch at Saravana Bhavan"
                placeholderTextColor={Colors.textMuted}
                multiline
                maxLength={120}
              />
            </GlossCard>

            {/* Submit */}
            <SquishyButton
              label="Add Expense"
              icon="💸"
              onPress={handleAddExpense}
              size="xl"
              gradient={Colors.gradientGreen}
              textColor={Colors.background}
            />
          </>
        )}

        {/* Success Flash */}
        <Animated.View style={[styles.successFlash, successStyle]}>
          <Text style={styles.successEmoji}>✅</Text>
          <Text style={styles.successText}>Expense Added!</Text>
        </Animated.View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Camera Modal */}
      <Modal visible={showCamera} animationType="slide">
        <View style={styles.cameraContainer}>
          <CameraView
            style={styles.camera}
            onBarcodeScanned={undefined}
          />
          <TouchableOpacity
            style={styles.cameraClose}
            onPress={() => setShowCamera(false)}
          >
            <Text style={styles.cameraCloseText}>✕ Close</Text>
          </TouchableOpacity>
          <View style={styles.cameraOverlay}>
            <View style={styles.scanFrame} />
            <Text style={styles.cameraHint}>
              Frame the total amount on your receipt
            </Text>
            <SquishyButton
              label="Capture & Extract"
              onPress={() => {
                // OCR extraction happens here via Google ML Kit
                // For production: use react-native-vision-camera + mlkit-barcode-scanning
                setShowCamera(false);
                Alert.alert(
                  'OCR',
                  'In production, amount will be auto-extracted from the receipt image using Google ML Kit.'
                );
              }}
              size="lg"
              style={{ width: '80%' }}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  content: { padding: Spacing.md, gap: Spacing.md },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  backBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 22,
  },
  backIcon: { color: Colors.textPrimary, fontSize: 20 },
  title: {
    color: Colors.textPrimary,
    fontSize: Fonts.sizes.xl,
    fontWeight: Fonts.weights.bold,
  },
  card: {},
  sectionTitle: {
    color: Colors.textPrimary,
    fontSize: Fonts.sizes.md,
    fontWeight: Fonts.weights.bold,
    marginBottom: Spacing.md,
  },
  modeTabs: {
    flexDirection: 'row',
    gap: 4,
  },
  modeTab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: Radii.md,
    overflow: 'hidden',
  },
  modeTabActive: {},
  modeEmoji: { fontSize: 20 },
  modeLabel: { fontSize: Fonts.sizes.xs, marginTop: 2, fontWeight: Fonts.weights.medium },
  voiceHint: {
    color: Colors.textSecondary,
    fontSize: Fonts.sizes.sm,
    marginBottom: Spacing.lg,
    lineHeight: 20,
  },
  voiceExample: {
    color: Colors.neonGreen,
    fontWeight: Fonts.weights.semibold,
  },
  voiceButton: {
    borderRadius: Radii.xxl,
    overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  voiceButtonActive: {
    shadowColor: Colors.danger,
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 16,
  },
  voiceButtonGradient: {
    paddingVertical: Spacing.xl,
    alignItems: 'center',
    gap: 8,
  },
  voiceButtonEmoji: { fontSize: 40 },
  voiceButtonText: {
    color: Colors.background,
    fontSize: Fonts.sizes.lg,
    fontWeight: Fonts.weights.bold,
  },
  transcriptBox: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: Radii.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  transcriptText: {
    color: Colors.textSecondary,
    fontSize: Fonts.sizes.sm,
    fontStyle: 'italic',
  },
  parsedCard: { marginTop: Spacing.sm },
  parsedTitle: {
    color: Colors.neonGreen,
    fontSize: Fonts.sizes.sm,
    fontWeight: Fonts.weights.bold,
    marginBottom: Spacing.sm,
  },
  parsedRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  parsedLabel: { color: Colors.textSecondary, fontSize: Fonts.sizes.sm },
  parsedValue: {
    color: Colors.textPrimary,
    fontSize: Fonts.sizes.sm,
    fontWeight: Fonts.weights.semibold,
  },
  emptyState: { alignItems: 'center', paddingVertical: Spacing.xl, gap: 8 },
  emptyEmoji: { fontSize: 40 },
  emptyText: { color: Colors.textSecondary, fontSize: Fonts.sizes.md },
  emptySubtext: { color: Colors.textMuted, fontSize: Fonts.sizes.sm, textAlign: 'center' },
  smsCard: { marginBottom: Spacing.sm },
  smsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  smsSource: { color: Colors.textSecondary, fontSize: Fonts.sizes.sm },
  smsAmount: { fontSize: Fonts.sizes.lg, fontWeight: Fonts.weights.bold },
  smsMerchant: { color: Colors.textPrimary, fontSize: Fonts.sizes.sm, marginBottom: 4 },
  smsSuggested: { color: Colors.textMuted, fontSize: Fonts.sizes.xs, marginBottom: Spacing.sm },
  smsActions: { flexDirection: 'row', gap: 8 },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: Colors.neonGreen,
    paddingBottom: 8,
  },
  currencySymbol: {
    color: Colors.neonGreen,
    fontSize: Fonts.sizes.xxxl,
    fontWeight: Fonts.weights.bold,
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: Fonts.sizes.display,
    fontWeight: Fonts.weights.black,
    letterSpacing: -2,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: Radii.xl,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
  },
  categoryChipEmoji: { fontSize: 18 },
  categoryChipLabel: { fontSize: Fonts.sizes.sm, fontWeight: Fonts.weights.medium },
  noteInput: {
    color: Colors.textPrimary,
    fontSize: Fonts.sizes.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: Radii.md,
    padding: Spacing.md,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  successFlash: {
    position: 'absolute',
    top: '40%',
    alignSelf: 'center',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    paddingVertical: 24,
    paddingHorizontal: 40,
    borderRadius: Radii.xl,
    gap: 8,
    pointerEvents: 'none',
  },
  successEmoji: { fontSize: 40 },
  successText: {
    color: Colors.neonGreen,
    fontSize: Fonts.sizes.xl,
    fontWeight: Fonts.weights.bold,
  },
  cameraContainer: { flex: 1, backgroundColor: '#000' },
  camera: { flex: 1 },
  cameraClose: {
    position: 'absolute',
    top: 50,
    right: 20,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: Radii.full,
  },
  cameraCloseText: { color: '#fff', fontWeight: Fonts.weights.bold },
  cameraOverlay: {
    position: 'absolute',
    bottom: 60,
    left: 0,
    right: 0,
    alignItems: 'center',
    gap: 16,
  },
  scanFrame: {
    width: 280,
    height: 160,
    borderWidth: 2,
    borderColor: Colors.neonGreen,
    borderRadius: Radii.md,
    backgroundColor: 'transparent',
  },
  cameraHint: {
    color: '#fff',
    fontSize: Fonts.sizes.sm,
    textAlign: 'center',
  },
});
