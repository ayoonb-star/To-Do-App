import { Stack, router } from 'expo-router';
import { useState } from 'react';
import {
  FlatList,
  Keyboard,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/auth';
import { confirmDestructive } from '@/confirm';
import { useTodos, type Todo, type TodoStatus } from '@/todos';

type Filter = 'all' | TodoStatus;

const FILTERS: { label: string; value: Filter }[] = [
  { label: 'All', value: 'all' },
  { label: 'To do', value: 'todo' },
  { label: 'In progress', value: 'in_progress' },
  { label: 'Completed', value: 'done' },
];

export default function TodoListScreen() {
  const { user, signOut } = useAuth();
  const { todos, createTodo, updateTodo, deleteTodo, clearCompleted } = useTodos();
  const [filter, setFilter] = useState<Filter>('all');
  const [title, setTitle] = useState('');

  const visibleTodos = filter === 'all' ? todos : todos.filter((todo) => todo.status === filter);
  const remainingCount = todos.filter((todo) => todo.status !== 'done').length;
  const today = new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date());

  const addTodo = () => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    createTodo({ title: trimmedTitle, description: '', status: 'todo' });
    setTitle('');
    setFilter('all');
    Keyboard.dismiss();
  };

  const renderTodo = ({ item }: { item: Todo }) => (
    <View style={styles.taskItem}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityLabel={`${item.status === 'done' ? 'Mark as to do' : 'Complete'}: ${item.title}`}
        accessibilityState={{ checked: item.status === 'done' }}
        onPress={() => updateTodo(item.id, { status: item.status === 'done' ? 'todo' : 'done' })}
        style={[styles.taskToggle, item.status === 'done' && styles.taskToggleDone]}
      >
        {item.status === 'done' ? <Text style={styles.checkmark}>✓</Text> : null}
      </Pressable>

      <Pressable
        accessibilityRole="button"
        onPress={() => router.push({ pathname: '/todo/[id]', params: { id: item.id } })}
        style={styles.taskBody}
      >
        <Text style={[styles.taskTitle, item.status === 'done' && styles.taskTitleDone]}>
          {item.title}
        </Text>
        {item.description ? (
          <Text style={styles.taskDescription} numberOfLines={1}>
            {item.description}
          </Text>
        ) : item.status === 'in_progress' ? (
          <Text style={styles.progressLabel}>In progress</Text>
        ) : null}
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Delete: ${item.title}`}
        onPress={() =>
          confirmDestructive('Delete task?', item.title, () => deleteTodo(item.id))
        }
        hitSlop={8}
        style={styles.deleteButton}
      >
        <Text style={styles.deleteIcon}>×</Text>
      </Pressable>
    </View>
  );

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right', 'bottom']}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.shell}>
        <View style={styles.topbar}>
          <View style={styles.brand}>
            <View style={styles.brandMark}>
              <Text style={styles.brandCheck}>✓</Text>
            </View>
            <Text style={styles.brandName}>daylist</Text>
          </View>
          <View style={styles.topbarRight}>
            <View style={styles.statusDot} />
            <Text style={styles.topbarNote}>Hi, {user}</Text>
            <Pressable accessibilityRole="button" onPress={signOut} hitSlop={8}>
              <Text style={styles.logout}>Log out</Text>
            </Pressable>
          </View>
        </View>

        <FlatList
          data={visibleTodos}
          keyExtractor={(todo) => todo.id}
          renderItem={renderTodo}
          style={[styles.listView, Platform.OS === 'web' && styles.listViewWeb]}
          contentContainerStyle={styles.card}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={
            <View>
              <View style={styles.intro}>
                <Text style={styles.eyebrow}>✳  A FRESH START</Text>
                <Text style={styles.heading}>
                  Make room for{'\n'}
                  <Text style={styles.headingAccent}>what matters.</Text>
                </Text>
                <Text style={styles.introCopy}>One thing at a time. You’ve got this.</Text>
              </View>

              <View style={styles.addRow}>
                <Text style={styles.inputPlus}>+</Text>
                <TextInput
                  accessibilityLabel="Add a task"
                  value={title}
                  onChangeText={setTitle}
                  onSubmitEditing={addTodo}
                  placeholder="What needs doing?"
                  placeholderTextColor="#a0a49e"
                  returnKeyType="done"
                  maxLength={160}
                  style={styles.input}
                />
                <Pressable
                  accessibilityRole="button"
                  disabled={!title.trim()}
                  onPress={addTodo}
                  style={[styles.addButton, !title.trim() && styles.addButtonDisabled]}
                >
                  <Text style={styles.addButtonText}>Add task</Text>
                  <Text style={styles.addButtonArrow}>↗</Text>
                </Pressable>
              </View>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push('/todo/new')}
                style={styles.detailsLink}
              >
                <Text style={styles.detailsLinkText}>Add with details ↗</Text>
              </Pressable>

              <View style={styles.listHeading}>
                <View style={styles.headingLine}>
                  <Text style={styles.listTitle}>Your tasks</Text>
                  <View style={styles.countBadge}>
                    <Text style={styles.countText}>{remainingCount}</Text>
                  </View>
                </View>
                <Text style={styles.listSubtitle}>
                  {remainingCount === 0 && todos.length > 0
                    ? 'Everything’s done. Take a little bow.'
                    : remainingCount === 1
                      ? 'One small step to go.'
                      : 'A clear list is a clear mind.'}
                </Text>
              </View>

              <View style={styles.filterRow} accessibilityRole="tablist">
                {FILTERS.map((option) => {
                  const selected = filter === option.value;
                  return (
                    <Pressable
                      key={option.value}
                      accessibilityRole="tab"
                      accessibilityState={{ selected }}
                      onPress={() => setFilter(option.value)}
                      style={[styles.filterButton, selected && styles.filterButtonSelected]}
                    >
                      <Text
                        style={[
                          styles.filterText,
                          selected && styles.filterTextSelected,
                        ]}
                      >
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <Text style={styles.emptySparkle}>✳</Text>
              </View>
              <Text style={styles.emptyTitle}>
                {todos.length === 0
                  ? 'Nothing on your list. Yet.'
                  : filter === 'done'
                    ? 'No completed tasks yet.'
                    : filter === 'in_progress'
                      ? 'Nothing in progress.'
                      : filter === 'todo'
                        ? 'All caught up.'
                        : 'Nothing on your list. Yet.'}
              </Text>
              <Text style={styles.emptyCopy}>
                {todos.length === 0
                  ? 'Add a task above and get the ball rolling.'
                  : filter === 'done'
                    ? 'Finish a task and it’ll show up here.'
                    : filter === 'in_progress'
                      ? 'Tasks you’re working on will show up here.'
                      : filter === 'todo'
                        ? 'You’ve finished everything on your list.'
                        : 'Add a task above and get the ball rolling.'}
              </Text>
            </View>
          }
          ListFooterComponent={
            <View style={styles.cardFooter}>
              {todos.some((todo) => todo.status === 'done') ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={clearCompleted}
                  style={styles.clearButton}
                >
                  <Text style={styles.clearButtonText}>Clear completed</Text>
                </Pressable>
              ) : (
                <Text style={styles.footerMessage}>
                  <Text style={styles.footerSparkle}>✦ </Text>
                  Progress, not perfection.
                </Text>
              )}
              <Text style={styles.dateText}>{today}</Text>
            </View>
          }
        />
        <Text style={styles.pageNote}>A little structure goes a long way ↗</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f5f4f0' },
  shell: {
    flex: 1,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  topbar: {
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  brandMark: {
    width: 27,
    height: 27,
    borderRadius: 9,
    backgroundColor: '#355b43',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandCheck: { color: '#fff', fontSize: 17, fontWeight: '700' },
  brandName: { color: '#27392c', fontSize: 19, fontWeight: '800', letterSpacing: -0.8 },
  topbarRight: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#7fa085',
    marginRight: 1,
  },
  topbarNote: { color: '#7d847b', fontSize: 12, fontWeight: '500' },
  logout: { color: '#718574', fontSize: 12, fontWeight: '600', paddingLeft: 5 },
  listView: { flex: 1, marginTop: 24 },
  listViewWeb: { flex: 0, maxHeight: '72%' },
  card: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: 'rgba(43, 61, 43, 0.06)',
    borderRadius: 18,
    paddingHorizontal: 25,
    paddingTop: 30,
    paddingBottom: 19,
    shadowColor: '#30392b',
    shadowOpacity: 0.07,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 12 },
    elevation: 2,
  },
  intro: { marginBottom: 24 },
  eyebrow: {
    marginBottom: 14,
    color: '#718574',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  heading: {
    marginBottom: 10,
    color: '#202820',
    fontSize: 36,
    fontWeight: '700',
    letterSpacing: -1.6,
    lineHeight: 43,
  },
  headingAccent: { color: '#355b43' },
  introCopy: { color: '#898f87', fontSize: 13 },
  addRow: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingLeft: 12,
    paddingRight: 5,
    borderWidth: 1,
    borderColor: '#e8ebe5',
    borderRadius: 10,
    backgroundColor: '#fcfcfa',
  },
  inputPlus: { color: '#879b83', fontSize: 22, lineHeight: 24 },
  input: { flex: 1, minWidth: 0, paddingVertical: 8, color: '#202820', fontSize: 13 },
  addButton: {
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 11,
    borderRadius: 7,
    backgroundColor: '#355b43',
  },
  addButtonDisabled: { opacity: 0.56 },
  addButtonText: { color: '#fff', fontSize: 11, fontWeight: '600' },
  addButtonArrow: { color: '#fff', fontSize: 14 },
  detailsLink: { alignSelf: 'flex-end', marginTop: 7, paddingVertical: 3, paddingHorizontal: 2 },
  detailsLinkText: { color: '#7c9079', fontSize: 10, fontWeight: '600' },
  listHeading: { marginTop: 29, marginBottom: 13 },
  headingLine: { flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 4 },
  listTitle: { color: '#202820', fontSize: 15, fontWeight: '700', letterSpacing: -0.3 },
  countBadge: {
    minWidth: 20,
    height: 20,
    paddingHorizontal: 5,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#edf2eb',
  },
  countText: { color: '#647a62', fontSize: 10, fontWeight: '700' },
  listSubtitle: { color: '#9a9f98', fontSize: 10 },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 7,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eeefeb',
  },
  filterButton: { paddingVertical: 6, paddingHorizontal: 9, borderRadius: 6 },
  filterButtonSelected: { backgroundColor: '#eef3ed' },
  filterText: { color: '#8b9189', fontSize: 10, fontWeight: '500' },
  filterTextSelected: { color: '#355b43', fontWeight: '700' },
  taskItem: {
    minHeight: 53,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#f1f2ef',
  },
  taskToggle: {
    width: 20,
    height: 20,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#cbd4c8',
    borderRadius: 6,
    backgroundColor: '#fff',
  },
  taskToggleDone: { borderColor: '#355b43', backgroundColor: '#355b43' },
  checkmark: { color: '#fff', fontSize: 13, fontWeight: '700', lineHeight: 16 },
  taskBody: { flex: 1, minWidth: 0, paddingVertical: 10 },
  taskTitle: { color: '#414941', fontSize: 12, lineHeight: 18 },
  taskTitleDone: { color: '#a5aaa3', textDecorationLine: 'line-through' },
  taskDescription: { marginTop: 2, color: '#9a9f98', fontSize: 10 },
  progressLabel: { marginTop: 2, color: '#a67b36', fontSize: 10, fontWeight: '600' },
  deleteButton: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
  },
  deleteIcon: { color: '#a1a69f', fontSize: 20, lineHeight: 23 },
  emptyState: { alignItems: 'center', paddingHorizontal: 10, paddingVertical: 26 },
  emptyIcon: {
    width: 35,
    height: 35,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 11,
    borderRadius: 11,
    backgroundColor: '#f0f4ee',
  },
  emptySparkle: { color: '#80967d', fontSize: 17 },
  emptyTitle: { marginBottom: 5, color: '#495449', fontSize: 12, fontWeight: '600' },
  emptyCopy: { color: '#a0a59e', fontSize: 11, textAlign: 'center' },
  cardFooter: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 15,
    paddingTop: 13,
    borderTopWidth: 1,
    borderTopColor: '#eeefeb',
  },
  footerMessage: { color: '#a0a59e', fontSize: 10 },
  footerSparkle: { color: '#9caf8a', fontSize: 12 },
  clearButton: { paddingVertical: 5, paddingRight: 8 },
  clearButtonText: { color: '#8a9088', fontSize: 10 },
  dateText: { color: '#a0a59e', fontSize: 10 },
  pageNote: { marginVertical: 15, color: '#9ba097', fontSize: 10, textAlign: 'center' },
});
