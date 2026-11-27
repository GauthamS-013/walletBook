import { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Brand, CARD_RADIUS, MonoFont, Spacing } from '@/constants/theme';
import { PROFILE_COLORS, PROFILE_EMOJIS, useFinance } from '@/context/finance-context';

interface CreateProfileModalProps {
  visible: boolean;
  onClose: () => void;
}

export function CreateProfileModal({ visible, onClose }: CreateProfileModalProps) {
  const { addProfile } = useFinance();
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState(PROFILE_EMOJIS[0]);
  const [color, setColor] = useState(PROFILE_COLORS[0]);
  const [error, setError] = useState('');

  const handleCreate = () => {
    if (!name.trim()) {
      setError('Please enter a profile name.');
      return;
    }
    addProfile({ name: name.trim(), emoji, color });
    setName('');
    setEmoji(PROFILE_EMOJIS[0]);
    setColor(PROFILE_COLORS[0]);
    setError('');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <ThemedText style={styles.title}>New Profile</ThemedText>
            <Pressable onPress={onClose} hitSlop={8}>
              <ThemedText style={styles.cancelText}>Cancel</ThemedText>
            </Pressable>
          </View>

          {/* Preview */}
          <View style={[styles.preview, { borderColor: color }]}>
            <ThemedText style={styles.previewEmoji}>{emoji}</ThemedText>
            <ThemedText style={[styles.previewName, { color }]}>{name || 'Profile Name'}</ThemedText>
          </View>

          {/* Name */}
          <View style={styles.field}>
            <ThemedText style={styles.fieldLabel}>Name</ThemedText>
            <TextInput
              value={name}
              onChangeText={(t) => { setName(t); if (error) setError(''); }}
              placeholder="e.g. Personal, Family, Business"
              placeholderTextColor={Brand.muted}
              style={styles.input}
            />
          </View>

          {/* Emoji */}
          <View style={styles.field}>
            <ThemedText style={styles.fieldLabel}>Icon</ThemedText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.emojiRow}>
              {PROFILE_EMOJIS.map((e) => (
                <Pressable
                  key={e}
                  onPress={() => setEmoji(e)}
                  style={[styles.emojiBtn, emoji === e && { backgroundColor: Brand.primary }]}>
                  <ThemedText style={styles.emojiChar}>{e}</ThemedText>
                </Pressable>
              ))}
            </ScrollView>
          </View>

          {/* Color */}
          <View style={styles.field}>
            <ThemedText style={styles.fieldLabel}>Accent Color</ThemedText>
            <View style={styles.colorRow}>
              {PROFILE_COLORS.map((c) => (
                <Pressable
                  key={c}
                  onPress={() => setColor(c)}
                  style={[
                    styles.colorSwatch,
                    { backgroundColor: c },
                    color === c && styles.colorSwatchActive,
                  ]}
                />
              ))}
            </View>
          </View>

          {error ? <ThemedText style={styles.error}>{error}</ThemedText> : null}

          <Pressable
            onPress={handleCreate}
            style={({ pressed }) => [styles.createBtn, pressed && styles.pressed]}>
            <ThemedText style={styles.createBtnText}>Create Profile</ThemedText>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.65)',
  },
  sheet: {
    backgroundColor: Brand.bg,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderColor: Brand.borderSubtle,
    padding: Spacing.four,
    paddingBottom: 40,
    gap: Spacing.three,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 22, lineHeight: 28, fontWeight: '700', color: Brand.white, fontFamily: MonoFont },
  cancelText: { fontSize: 14, color: Brand.muted, fontFamily: MonoFont },
  preview: {
    backgroundColor: Brand.surface,
    borderWidth: 1,
    borderRadius: CARD_RADIUS,
    padding: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  previewEmoji: { fontSize: 24 },
  previewName: { fontSize: 18, fontWeight: '700', flex: 1, fontFamily: MonoFont },
  field: { gap: 8 },
  fieldLabel: { fontSize: 12, color: Brand.muted, fontWeight: '600', fontFamily: MonoFont },
  input: {
    borderRadius: CARD_RADIUS - 4,
    paddingHorizontal: Spacing.three,
    paddingVertical: 12,
    fontSize: 15,
    color: Brand.white,
    backgroundColor: Brand.surface,
    borderWidth: 1,
    borderColor: Brand.borderSubtle,
    fontFamily: MonoFont,
  },
  emojiRow: { gap: 8, paddingVertical: 2 },
  emojiBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Brand.surface,
  },
  emojiChar: { fontSize: 22 },
  colorRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  colorSwatch: {
    width: 34,
    height: 34,
    borderRadius: 17,
  },
  colorSwatchActive: {
    borderWidth: 3,
    borderColor: Brand.white,
  },
  error: { color: Brand.expense, fontSize: 13, fontFamily: MonoFont },
  createBtn: {
    backgroundColor: Brand.primary,
    borderRadius: CARD_RADIUS,
    paddingVertical: 14,
    alignItems: 'center',
  },
  createBtnText: { color: Brand.primaryText, fontSize: 16, fontWeight: '700', fontFamily: MonoFont },
  pressed: { opacity: 0.8 },
});
