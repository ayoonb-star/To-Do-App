import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput } from 'react-native';

import { StatusPicker } from '@/components/status';
import type { TodoInput } from '@/todos';

type Props = {
  initial?: TodoInput;
  submitLabel: string;
  onSubmit: (input: TodoInput) => void;
};

export function TodoForm({ initial, submitLabel, onSubmit }: Props) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [status, setStatus] = useState(initial?.status ?? 'todo');

  const canSubmit = title.trim().length > 0;

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.eyebrow}>A FRESH START</Text>
      <Text style={styles.heading}>{initial ? 'Shape your task.' : 'Make room for what matters.'}</Text>
      <Text style={styles.subtitle}>One thing at a time. You’ve got this.</Text>
      <Text style={styles.label}>Task</Text>
      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="What needs to be done?"
        placeholderTextColor="#a0a49e"
        maxLength={160}
        style={styles.input}
        autoFocus
      />

      <Text style={styles.label}>A few details (optional)</Text>
      <TextInput
        value={description}
        onChangeText={setDescription}
        placeholder="Optional details"
        placeholderTextColor="#a0a49e"
        style={[styles.input, styles.multiline]}
        multiline
      />

      <Text style={styles.label}>Status</Text>
      <StatusPicker value={status} onChange={setStatus} />

      <Pressable
        accessibilityRole="button"
        disabled={!canSubmit}
        onPress={() => onSubmit({ title: title.trim(), description: description.trim(), status })}
        style={[styles.button, !canSubmit && styles.buttonDisabled]}
      >
        <Text style={styles.buttonText}>{submitLabel}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 24,
    gap: 9,
    backgroundColor: '#fff',
    maxWidth: 590,
    width: '100%',
    alignSelf: 'center',
  },
  eyebrow: {
    marginTop: 9,
    color: '#718574',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  heading: { color: '#355b43', fontSize: 27, fontWeight: '700', letterSpacing: -1 },
  subtitle: { marginBottom: 13, color: '#898f87', fontSize: 13 },
  label: { fontWeight: '600', marginTop: 8, color: '#495449', fontSize: 12 },
  input: {
    borderWidth: 1,
    borderColor: '#e8ebe5',
    borderRadius: 9,
    padding: 12,
    fontSize: 14,
    color: '#202820',
    backgroundColor: '#fcfcfa',
  },
  multiline: { minHeight: 100, textAlignVertical: 'top' },
  button: {
    marginTop: 20,
    backgroundColor: '#355b43',
    borderRadius: 9,
    padding: 15,
    alignItems: 'center',
  },
  buttonDisabled: { opacity: 0.55 },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
