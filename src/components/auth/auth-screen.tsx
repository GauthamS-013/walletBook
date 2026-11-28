import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Brand, CARD_RADIUS, MonoFont, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';

export function AuthScreen() {
  const insets = useSafeAreaInsets();
  const { signIn, signUp, isSupabaseConfigured } = useAuth();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const handleSubmit = async () => {
    setError('');
    setNotice('');

    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signin') {
        const res = await signIn(email, password);
        if (res.error) setError(res.error);
      } else {
        const res = await signUp(email, password);
        if (res.error) {
          setError(res.error);
        } else if (res.needsConfirmation) {
          setNotice('Account created! Check your email to confirm, then sign in.');
          setMode('signin');
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.screen, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {/* Brand Header */}
        <View style={styles.brandBox}>
          <View style={styles.logoBadge}>
            <ThemedText style={styles.logoEmoji}>💼</ThemedText>
          </View>
          <ThemedText style={styles.title}>WalletBook</ThemedText>
          <ThemedText style={styles.subtitle}>
            {mode === 'signin'
              ? 'Sign in to sync your finances across devices'
              : 'Create an account to start tracking'}
          </ThemedText>
        </View>

        {!isSupabaseConfigured && (
          <View style={styles.configBanner}>
            <ThemedText style={styles.configTitle}>Supabase Setup Needed</ThemedText>
            <ThemedText style={styles.configDesc}>
              Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to your .env file and run supabase/schema.sql.
            </ThemedText>
          </View>
        )}

        {/* Mode Toggle */}
        <View style={styles.segmented}>
          {(['signin', 'signup'] as const).map((m) => {
            const active = mode === m;
            return (
              <Pressable
                key={m}
                onPress={() => { setMode(m); setError(''); setNotice(''); }}
                style={[styles.segmentBtn, active && styles.segmentBtnActive]}>
                <ThemedText style={[styles.segmentText, active && styles.segmentTextActive]}>
                  {m === 'signin' ? 'Sign In' : 'Create Account'}
                </ThemedText>
              </Pressable>
            );
          })}
        </View>

        {/* Form */}
        <View style={styles.form}>
          <View style={styles.field}>
            <ThemedText style={styles.label}>Email</ThemedText>
            <TextInput
              value={email}
              onChangeText={(t) => { setEmail(t); if (error) setError(''); }}
              placeholder="you@example.com"
              placeholderTextColor={Brand.muted}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              style={styles.input}
            />
          </View>

          <View style={styles.field}>
            <ThemedText style={styles.label}>Password</ThemedText>
            <TextInput
              value={password}
              onChangeText={(t) => { setPassword(t); if (error) setError(''); }}
              placeholder="Min. 6 characters"
              placeholderTextColor={Brand.muted}
              secureTextEntry
              autoCapitalize="none"
              style={styles.input}
            />
          </View>

          {error ? <ThemedText style={styles.errorText}>{error}</ThemedText> : null}
          {notice ? <ThemedText style={styles.noticeText}>{notice}</ThemedText> : null}

          <Pressable
            onPress={handleSubmit}
            disabled={submitting}
            style={({ pressed }) => [styles.submitBtn, pressed && styles.pressed]}>
            {submitting ? (
              <ActivityIndicator color={Brand.primaryText} />
            ) : (
              <ThemedText style={styles.submitText}>
                {mode === 'signin' ? 'Sign In' : 'Create Account'}
              </ThemedText>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Brand.bg,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
    gap: Spacing.four,
    maxWidth: 460,
    width: '100%',
    alignSelf: 'center',
  },
  brandBox: {
    alignItems: 'center',
    gap: 10,
  },
  logoBadge: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: 'rgba(187,255,61,0.12)',
    borderWidth: 1.5,
    borderColor: Brand.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  logoEmoji: { fontSize: 36, lineHeight: 44 },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Brand.white,
    fontFamily: MonoFont,
  },
  subtitle: {
    fontSize: 13,
    color: Brand.muted,
    textAlign: 'center',
    fontFamily: MonoFont,
    lineHeight: 20,
  },
  configBanner: {
    backgroundColor: 'rgba(255,94,94,0.12)',
    borderWidth: 1,
    borderColor: Brand.expense,
    borderRadius: CARD_RADIUS,
    padding: Spacing.three,
    gap: 4,
  },
  configTitle: {
    color: Brand.expense,
    fontSize: 13,
    fontWeight: '700',
    fontFamily: MonoFont,
  },
  configDesc: {
    color: Brand.white,
    fontSize: 12,
    fontFamily: MonoFont,
    lineHeight: 18,
  },
  segmented: {
    flexDirection: 'row',
    backgroundColor: Brand.surface,
    borderRadius: CARD_RADIUS,
    padding: 4,
    gap: 4,
    borderWidth: 1,
    borderColor: Brand.borderSubtle,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 13,
    alignItems: 'center',
  },
  segmentBtnActive: {
    backgroundColor: Brand.primary,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '600',
    color: Brand.muted,
    fontFamily: MonoFont,
  },
  segmentTextActive: {
    color: Brand.primaryText,
    fontWeight: '700',
  },
  form: {
    gap: Spacing.three,
  },
  field: {
    gap: 6,
  },
  label: {
    fontSize: 12,
    color: Brand.muted,
    fontWeight: '600',
    fontFamily: MonoFont,
  },
  input: {
    borderRadius: CARD_RADIUS - 3,
    paddingHorizontal: Spacing.three,
    paddingVertical: 13,
    fontSize: 15,
    color: Brand.white,
    backgroundColor: Brand.surface,
    borderWidth: 1,
    borderColor: Brand.borderSubtle,
    fontFamily: MonoFont,
  },
  errorText: {
    color: Brand.expense,
    fontSize: 13,
    fontFamily: MonoFont,
  },
  noticeText: {
    color: Brand.primary,
    fontSize: 13,
    fontFamily: MonoFont,
  },
  submitBtn: {
    backgroundColor: Brand.primary,
    borderRadius: CARD_RADIUS,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: Spacing.one,
  },
  submitText: {
    color: Brand.primaryText,
    fontSize: 16,
    fontWeight: '700',
    fontFamily: MonoFont,
  },
  pressed: {
    opacity: 0.8,
  },
});
