import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Modal,
  ActivityIndicator,
  Alert,
  StyleSheet,
  RefreshControl,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Plus,
  Search,
  CheckCircle2,
  Clock,
  PlayCircle,
  Edit2,
  Trash2,
  X,
} from 'lucide-react-native';
import { todoService } from '@/services/todo.service';
import { Todo, TodoStatus } from '@/types';
import { formatDate } from '@/utils/currency';

export default function TodosScreen() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formStatus, setFormStatus] = useState<TodoStatus>('Pending');
  const [submitting, setSubmitting] = useState(false);

  const fetchTodos = useCallback(async () => {
    try {
      const params: { status?: TodoStatus; search?: string } = {};
      if (statusFilter !== 'ALL') params.status = statusFilter as TodoStatus;
      if (search.trim()) params.search = search.trim();

      const items = await todoService.getTodos(params);
      setTodos(Array.isArray(items) ? items : []);
    } catch (err: unknown) {
      console.error('Failed to load todos', err);
      setTodos([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTodos();
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchTodos]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchTodos();
  };

  const handleOpenCreate = () => {
    setEditingTodo(null);
    setFormTitle('');
    setFormDescription('');
    setFormStatus('Pending');
    setModalVisible(true);
  };

  const handleOpenEdit = (todo: Todo) => {
    setEditingTodo(todo);
    setFormTitle(todo.title);
    setFormDescription(todo.description || '');
    setFormStatus(todo.status);
    setModalVisible(true);
  };

  const handleSaveTodo = async () => {
    if (!formTitle.trim()) {
      Alert.alert('Validation Error', 'Todo title is required.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingTodo) {
        const updated = await todoService.updateTodo(editingTodo._id, {
          title: formTitle.trim(),
          description: formDescription.trim() || undefined,
          status: formStatus,
        });
        setTodos((prev) =>
          Array.isArray(prev)
            ? prev.map((t) => (t._id === updated._id ? updated : t))
            : [updated]
        );
      } else {
        const created = await todoService.createTodo({
          title: formTitle.trim(),
          description: formDescription.trim() || undefined,
          status: formStatus,
        });
        setTodos((prev) => [created, ...(Array.isArray(prev) ? prev : [])]);
      }
      setModalVisible(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save todo';
      Alert.alert('Error', msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (todo: Todo) => {
    const nextStatus: TodoStatus =
      todo.status === 'Pending'
        ? 'Ongoing'
        : todo.status === 'Ongoing'
        ? 'Done'
        : 'Pending';

    try {
      const updated = await todoService.updateTodoStatus(todo._id, nextStatus);
      setTodos((prev) =>
        Array.isArray(prev)
          ? prev.map((t) => (t._id === updated._id ? updated : t))
          : []
      );
    } catch {
      Alert.alert('Error', 'Failed to update status');
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert(
      'Delete Todo',
      'Are you sure you want to delete this task?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await todoService.deleteTodo(id);
              setTodos((prev) =>
                Array.isArray(prev) ? prev.filter((t) => t._id !== id) : []
              );
            } catch {
              Alert.alert('Error', 'Failed to delete todo');
            }
          },
        },
      ]
    );
  };

  const filterChips: Array<{ key: string; label: string }> = [
    { key: 'ALL', label: 'All' },
    { key: 'Pending', label: 'Pending' },
    { key: 'Ongoing', label: 'Ongoing' },
    { key: 'Done', label: 'Done' },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      {/* Top Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Tasks & Todos</Text>
          <Text style={styles.subtitle}>Organize and track your daily tasks</Text>
        </View>
        <TouchableOpacity
          style={styles.newButton}
          onPress={handleOpenCreate}
          activeOpacity={0.8}
        >
          <Plus size={16} color="#ffffff" />
          <Text style={styles.newButtonText}>New</Text>
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Search size={16} color="#94a3b8" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search todos..."
          placeholderTextColor="#94a3b8"
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <X size={16} color="#94a3b8" />
          </TouchableOpacity>
        )}
      </View>

      {/* Filter Chips */}
      <View style={styles.filterRow}>
        {filterChips.map((chip) => {
          const active = statusFilter === chip.key;
          return (
            <TouchableOpacity
              key={chip.key}
              style={[styles.filterChip, active && styles.filterChipActive]}
              onPress={() => setStatusFilter(chip.key)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  active && styles.filterChipTextActive,
                ]}
              >
                {chip.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* List */}
      {loading && !refreshing ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#2563eb" />
        </View>
      ) : (
        <FlatList
          data={todos}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#2563eb']}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <CheckCircle2 size={36} color="#cbd5e1" />
              <Text style={styles.emptyTitle}>No tasks found</Text>
              <Text style={styles.emptySubtitle}>
                {search || statusFilter !== 'ALL'
                  ? 'Try adjusting your search or filter'
                  : 'Tap "+ New" above to create your first task'}
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.todoCard}>
              <View style={styles.cardHeader}>
                <TouchableOpacity
                  style={styles.statusToggleRow}
                  onPress={() => handleToggleStatus(item)}
                  activeOpacity={0.7}
                >
                  {item.status === 'Done' ? (
                    <CheckCircle2 size={18} color="#16a34a" />
                  ) : item.status === 'Ongoing' ? (
                    <PlayCircle size={18} color="#2563eb" />
                  ) : (
                    <Clock size={18} color="#d97706" />
                  )}
                  <Text
                    style={[
                      styles.todoTitle,
                      item.status === 'Done' && styles.titleDone,
                    ]}
                  >
                    {item.title}
                  </Text>
                </TouchableOpacity>

                <View style={styles.actionsGroup}>
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => handleOpenEdit(item)}
                  >
                    <Edit2 size={15} color="#64748b" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => handleDelete(item._id)}
                  >
                    <Trash2 size={15} color="#e11d48" />
                  </TouchableOpacity>
                </View>
              </View>

              {item.description ? (
                <Text style={styles.todoDesc} numberOfLines={1}>
                  {item.description}
                </Text>
              ) : null}

              <View style={styles.cardFooter}>
                <Text style={styles.cardDate}>
                  Created {formatDate(item.createdAt)}
                </Text>
                <TouchableOpacity
                  style={[
                    styles.statusBadge,
                    item.status === 'Done'
                      ? { backgroundColor: '#dcfce7' }
                      : item.status === 'Ongoing'
                      ? { backgroundColor: '#dbeafe' }
                      : { backgroundColor: '#fef3c7' },
                  ]}
                  onPress={() => handleToggleStatus(item)}
                >
                  <Text
                    style={[
                      styles.statusBadgeText,
                      item.status === 'Done'
                        ? { color: '#15803d' }
                        : item.status === 'Ongoing'
                        ? { color: '#1d4ed8' }
                        : { color: '#b45309' },
                    ]}
                  >
                    {item.status}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}

      {/* Create / Edit Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        statusBarTranslucent
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <TouchableOpacity
            style={styles.modalBackdropTouchable}
            activeOpacity={1}
            onPress={() => setModalVisible(false)}
          />
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingTodo ? 'Edit Todo' : 'New Todo'}
              </Text>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <X size={20} color="#64748b" />
              </TouchableOpacity>
            </View>

            <ScrollView
              contentContainerStyle={styles.modalScrollBody}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              bounces={false}
            >
              <Text style={styles.inputLabel}>Title *</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="What needs to be done?"
                placeholderTextColor="#94a3b8"
                value={formTitle}
                onChangeText={setFormTitle}
              />

              <Text style={styles.inputLabel}>Description (Optional)</Text>
              <TextInput
                style={[styles.modalInput, styles.modalTextArea]}
                placeholder="Add more details or notes..."
                placeholderTextColor="#94a3b8"
                multiline
                numberOfLines={3}
                value={formDescription}
                onChangeText={setFormDescription}
              />

              <Text style={styles.inputLabel}>Status</Text>
              <View style={styles.modalStatusRow}>
                {(['Pending', 'Ongoing', 'Done'] as TodoStatus[]).map((st) => (
                  <TouchableOpacity
                    key={st}
                    style={[
                      styles.modalStatusChip,
                      formStatus === st && styles.modalStatusChipActive,
                    ]}
                    onPress={() => setFormStatus(st)}
                  >
                    <Text
                      style={[
                        styles.modalStatusChipText,
                        formStatus === st && styles.modalStatusChipTextActive,
                      ]}
                    >
                      {st}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TouchableOpacity
                style={[
                  styles.submitButton,
                  submitting && styles.buttonDisabled,
                ]}
                onPress={handleSaveTodo}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator color="#ffffff" size="small" />
                ) : (
                  <Text style={styles.submitButtonText}>
                    {editingTodo ? 'Save Changes' : 'Create Task'}
                  </Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    marginBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  subtitle: {
    fontSize: 12,
    color: '#64748b',
  },
  newButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#2563eb',
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  newButtonText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '600',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginBottom: 10,
    paddingHorizontal: 12,
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#0f172a',
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 12,
    gap: 8,
  },
  filterChip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  filterChipActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
  },
  filterChipTextActive: {
    color: '#ffffff',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 10,
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyBox: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#334155',
  },
  emptySubtitle: {
    fontSize: 12,
    color: '#94a3b8',
    textAlign: 'center',
  },
  todoCard: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    marginRight: 8,
  },
  todoTitle: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#0f172a',
    flex: 1,
  },
  titleDone: {
    textDecorationLine: 'line-through',
    color: '#94a3b8',
  },
  actionsGroup: {
    flexDirection: 'row',
    gap: 4,
  },
  actionBtn: {
    padding: 4,
  },
  todoDesc: {
    fontSize: 11.5,
    color: '#64748b',
    marginTop: 3,
    lineHeight: 16,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
    paddingTop: 5,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  cardDate: {
    fontSize: 10.5,
    color: '#94a3b8',
  },
  statusBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 5,
  },
  statusBadgeText: {
    fontSize: 10.5,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalBackdropTouchable: {
    flex: 1,
  },
  modalCard: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: Platform.OS === 'ios' ? 34 : 24,
    maxHeight: '88%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  modalScrollBody: {
    gap: 12,
    paddingBottom: 24,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
  },
  modalInput: {
    height: 44,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    color: '#0f172a',
    backgroundColor: '#f8fafc',
  },
  modalTextArea: {
    height: 72,
    textAlignVertical: 'top',
    paddingTop: 8,
  },
  modalStatusRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  modalStatusChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
  },
  modalStatusChipActive: {
    backgroundColor: '#2563eb',
  },
  modalStatusChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  modalStatusChipTextActive: {
    color: '#ffffff',
  },
  submitButton: {
    height: 46,
    backgroundColor: '#2563eb',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '600',
  },
});

