import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { StatusBadge, StatusPicker } from '@/components/status';
import { confirmDestructive } from '@/confirm';
import { useTodos } from '@/todos';

export default function TodoDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getTodo, updateTodo, deleteTodo } = useTodos();
  const todo = getTodo(id);

  if (!todo) return <Text style={styles.missing}>Todo not found.</Text>;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: todo.title }} />

      <View style={styles.card}>
        <StatusBadge status={todo.status} />
        <Text style={styles.title}>{todo.title}</Text>
        <Text style={todo.description ? styles.description : styles.placeholder}>
          {todo.description || 'No description'}
        </Text>
        <Text style={styles.meta}>Created {new Date(todo.createdAt).toLocaleString()}</Text>
        <Text style={styles.meta}>Updated {new Date(todo.updatedAt).toLocaleString()}</Text>
      </View>

      <Text style={styles.label}>Status</Text>
      <StatusPicker value={todo.status} onChange={(status) => updateTodo(todo.id, { status })} />

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push({ pathname: '/todo/[id]/edit', params: { id: todo.id } })}
          style={[styles.button, styles.edit]}
        >
          <Text style={styles.buttonText}>Edit</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            confirmDestructive('Delete todo?', todo.title, () => {
              deleteTodo(todo.id);
              router.back();
            })
          }
          style={[styles.button, styles.delete]}
        >
          <Text style={styles.buttonText}>Delete</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12 },
  missing: { padding: 24, textAlign: 'center', color: '#898f87' },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 18, gap: 9 },
  title: { fontSize: 22, fontWeight: '700', color: '#27392c' },
  description: { fontSize: 15, color: '#495449' },
  placeholder: { fontSize: 15, color: '#a0a59e', fontStyle: 'italic' },
  meta: { fontSize: 11, color: '#9a9f98' },
  label: { fontWeight: '600', color: '#495449', marginTop: 8 },
  actions: { flexDirection: 'row', gap: 12, marginTop: 16 },
  button: { flex: 1, borderRadius: 8, padding: 14, alignItems: 'center' },
  edit: { backgroundColor: '#355b43' },
  delete: { backgroundColor: '#a34d48' },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
