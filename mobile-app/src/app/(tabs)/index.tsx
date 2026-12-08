import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  Wallet,
  CheckCircle2,
  Clock,
  Send,
  FileText,
  Plus,
  ArrowRight,
  TrendingUp,
  Receipt,
  CheckSquare,
} from 'lucide-react-native';
import { dashboardService } from '@/services/dashboard.service';
import { DashboardSummary } from '@/types';
import { useAuth } from '@/context/auth-context';
import { formatBDT, formatDate } from '@/utils/currency';

export default function DashboardScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSummary = useCallback(async () => {
    try {
      setError(null);
      const data = await dashboardService.getSummary();
      setSummary(data);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Failed to load dashboard data';
      setError(msg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchSummary();
  };

  if (loading && !refreshing) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Loading dashboard metrics...</Text>
      </SafeAreaView>
    );
  }

  const bills = summary?.bills;
  const todos = summary?.todos;

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#2563eb']}
          />
        }
      >
        {/* Header Bar */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Welcome back,</Text>
            <Text style={styles.userName}>{user?.name || 'User'}</Text>
          </View>
          <View style={styles.quickActionGroup}>
            <TouchableOpacity
              style={styles.quickActionButton}
              onPress={() => router.push('/(tabs)/todos')}
              activeOpacity={0.7}
            >
              <Plus size={14} color="#2563eb" />
              <Text style={styles.quickActionText}>Todo</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.quickActionButton, styles.quickActionPrimary]}
              onPress={() => router.push('/bills/create')}
              activeOpacity={0.7}
            >
              <Plus size={14} color="#ffffff" />
              <Text style={styles.quickActionTextPrimary}>Bill</Text>
            </TouchableOpacity>
          </View>
        </View>

        {error && (
          <View style={styles.errorCard}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity onPress={fetchSummary}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Financial Overview Cards */}
        <Text style={styles.sectionTitle}>Financial Overview</Text>
        <View style={styles.metricsGrid}>
          {/* Total Bills */}
          <View style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <Text style={styles.metricLabel}>Total Bills Amount</Text>
              <View style={[styles.iconBadge, { backgroundColor: '#eff6ff' }]}>
                <Wallet size={16} color="#2563eb" />
              </View>
            </View>
            <Text style={styles.metricValue}>
              {formatBDT(bills?.totalAmountPaisa || 0)}
            </Text>
            <Text style={styles.metricSubtext}>
              {bills?.totalCount || 0} recorded bills
            </Text>
          </View>

          {/* Paid Amount */}
          <View style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <Text style={styles.metricLabel}>Paid Amount</Text>
              <View style={[styles.iconBadge, { backgroundColor: '#f0fdf4' }]}>
                <CheckCircle2 size={16} color="#16a34a" />
              </View>
            </View>
            <Text style={[styles.metricValue, { color: '#16a34a' }]}>
              {formatBDT(bills?.paidAmountPaisa || 0)}
            </Text>
            <Text style={styles.metricSubtext}>Settled accounts</Text>
          </View>

          {/* Unpaid Amount */}
          <View style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <Text style={styles.metricLabel}>Unpaid Amount</Text>
              <View style={[styles.iconBadge, { backgroundColor: '#fff7ed' }]}>
                <Clock size={16} color="#ea580c" />
              </View>
            </View>
            <Text style={[styles.metricValue, { color: '#ea580c' }]}>
              {formatBDT(bills?.unpaidAmountPaisa || 0)}
            </Text>
            <Text style={styles.metricSubtext}>Pending clearance</Text>
          </View>

          {/* Active Tasks */}
          <View style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <Text style={styles.metricLabel}>Active Tasks</Text>
              <View style={[styles.iconBadge, { backgroundColor: '#e0e7ff' }]}>
                <TrendingUp size={16} color="#4f46e5" />
              </View>
            </View>
            <Text style={[styles.metricValue, { color: '#4f46e5' }]}>
              {(todos?.pending || 0) + (todos?.ongoing || 0)}
            </Text>
            <Text style={styles.metricSubtext}>
              {todos?.done || 0} tasks completed
            </Text>
          </View>
        </View>

        {/* Bill Workflow Pipeline Breakdown */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Bill Workflow Pipeline</Text>
          <TouchableOpacity
            onPress={() => router.push('/(tabs)/bills')}
            style={styles.viewAllRow}
          >
            <Text style={styles.viewAllText}>View All</Text>
            <ArrowRight size={14} color="#2563eb" />
          </TouchableOpacity>
        </View>

        <View style={styles.pipelineStack}>
          {/* Stage 1: Note Not Given */}
          <View style={[styles.pipelineCard, { borderLeftColor: '#64748b' }]}>
            <View style={styles.pipelineTop}>
              <View style={styles.pipelineLabelRow}>
                <FileText size={15} color="#475569" />
                <Text style={styles.pipelineStageName}>1. Note Not Given</Text>
              </View>
              <View style={[styles.countChip, { backgroundColor: '#f1f5f9' }]}>
                <Text style={styles.countChipText}>
                  {bills?.statusBreakdown?.['Note Not Given']?.count || 0} bills
                </Text>
              </View>
            </View>
            <Text style={styles.pipelineAmount}>
              {formatBDT(
                bills?.statusBreakdown?.['Note Not Given']?.amountPaisa || 0
              )}
            </Text>
          </View>

          {/* Stage 2: Note Initiate */}
          <View style={[styles.pipelineCard, { borderLeftColor: '#f59e0b' }]}>
            <View style={styles.pipelineTop}>
              <View style={styles.pipelineLabelRow}>
                <Clock size={15} color="#d97706" />
                <Text style={[styles.pipelineStageName, { color: '#b45309' }]}>
                  2. Note Initiate
                </Text>
              </View>
              <View style={[styles.countChip, { backgroundColor: '#fef3c7' }]}>
                <Text style={[styles.countChipText, { color: '#b45309' }]}>
                  {bills?.statusBreakdown?.['Note Initiate']?.count || 0} bills
                </Text>
              </View>
            </View>
            <Text style={styles.pipelineAmount}>
              {formatBDT(
                bills?.statusBreakdown?.['Note Initiate']?.amountPaisa || 0
              )}
            </Text>
          </View>

          {/* Stage 3: Note Approved */}
          <View style={[styles.pipelineCard, { borderLeftColor: '#6366f1' }]}>
            <View style={styles.pipelineTop}>
              <View style={styles.pipelineLabelRow}>
                <CheckCircle2 size={15} color="#4f46e5" />
                <Text style={[styles.pipelineStageName, { color: '#4338ca' }]}>
                  3. Note Approved
                </Text>
              </View>
              <View style={[styles.countChip, { backgroundColor: '#e0e7ff' }]}>
                <Text style={[styles.countChipText, { color: '#4338ca' }]}>
                  {bills?.statusBreakdown?.['Note Approved']?.count || 0} bills
                </Text>
              </View>
            </View>
            <Text style={styles.pipelineAmount}>
              {formatBDT(
                bills?.statusBreakdown?.['Note Approved']?.amountPaisa || 0
              )}
            </Text>
          </View>

          {/* Stage 4: Bill Submit To Accounts */}
          <View style={[styles.pipelineCard, { borderLeftColor: '#3b82f6' }]}>
            <View style={styles.pipelineTop}>
              <View style={styles.pipelineLabelRow}>
                <Send size={15} color="#2563eb" />
                <Text style={[styles.pipelineStageName, { color: '#1d4ed8' }]}>
                  4. Bill Submit To Accounts
                </Text>
              </View>
              <View style={[styles.countChip, { backgroundColor: '#dbeafe' }]}>
                <Text style={[styles.countChipText, { color: '#1d4ed8' }]}>
                  {bills?.statusBreakdown?.['Bill Submit To Accounts']?.count ||
                    0}{' '}
                  bills
                </Text>
              </View>
            </View>
            <Text style={styles.pipelineAmount}>
              {formatBDT(
                bills?.statusBreakdown?.['Bill Submit To Accounts']
                  ?.amountPaisa || 0
              )}
            </Text>
          </View>

          {/* Stage 5: Bill Paid */}
          <View style={[styles.pipelineCard, { borderLeftColor: '#22c55e' }]}>
            <View style={styles.pipelineTop}>
              <View style={styles.pipelineLabelRow}>
                <CheckCircle2 size={15} color="#16a34a" />
                <Text style={[styles.pipelineStageName, { color: '#15803d' }]}>
                  5. Bill Paid
                </Text>
              </View>
              <View style={[styles.countChip, { backgroundColor: '#dcfce7' }]}>
                <Text style={[styles.countChipText, { color: '#15803d' }]}>
                  {bills?.statusBreakdown?.['Bill Paid']?.count || 0} bills
                </Text>
              </View>
            </View>
            <Text style={styles.pipelineAmount}>
              {formatBDT(
                bills?.statusBreakdown?.['Bill Paid']?.amountPaisa || 0
              )}
            </Text>
          </View>
        </View>

        {/* Recent Bills List */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Recent Bills</Text>
          <TouchableOpacity
            onPress={() => router.push('/(tabs)/bills')}
            style={styles.viewAllRow}
          >
            <Text style={styles.viewAllText}>View All</Text>
            <ArrowRight size={14} color="#2563eb" />
          </TouchableOpacity>
        </View>

        <View style={styles.listCard}>
          {!bills?.recent || bills.recent.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Receipt size={24} color="#94a3b8" />
              <Text style={styles.emptyText}>No bills recorded yet</Text>
            </View>
          ) : (
            bills.recent.slice(0, 4).map((bill) => (
              <View key={bill._id} style={styles.listItem}>
                <View style={styles.listItemLeft}>
                  <Text style={styles.listItemTitle}>{bill.userName}</Text>
                  <Text style={styles.listItemSubtitle} numberOfLines={1}>
                    {bill.description}
                  </Text>
                  <Text style={styles.listItemMeta}>
                    {formatDate(bill.date)} • {bill.office?.name || 'Office'}
                  </Text>
                </View>
                <View style={styles.listItemRight}>
                  <Text style={styles.listItemAmount}>
                    {formatBDT(bill.amountPaisa)}
                  </Text>
                  <Text style={styles.statusBadgeText}>{bill.status}</Text>
                </View>
              </View>
            ))
          )}
        </View>

        {/* Recent Todos List */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Recent Tasks</Text>
          <TouchableOpacity
            onPress={() => router.push('/(tabs)/todos')}
            style={styles.viewAllRow}
          >
            <Text style={styles.viewAllText}>View All</Text>
            <ArrowRight size={14} color="#2563eb" />
          </TouchableOpacity>
        </View>

        <View style={styles.listCard}>
          {!todos?.recent || todos.recent.length === 0 ? (
            <View style={styles.emptyContainer}>
              <CheckSquare size={24} color="#94a3b8" />
              <Text style={styles.emptyText}>No tasks recorded yet</Text>
            </View>
          ) : (
            todos.recent.slice(0, 4).map((todo) => (
              <View key={todo._id} style={styles.listItem}>
                <View style={styles.listItemLeft}>
                  <Text
                    style={[
                      styles.listItemTitle,
                      todo.status === 'Done' && styles.taskDone,
                    ]}
                  >
                    {todo.title}
                  </Text>
                  <Text style={styles.listItemMeta}>
                    Created {formatDate(todo.createdAt)}
                  </Text>
                </View>
                <View style={styles.listItemRight}>
                  <View
                    style={[
                      styles.todoStatusChip,
                      todo.status === 'Done'
                        ? { backgroundColor: '#dcfce7' }
                        : todo.status === 'Ongoing'
                        ? { backgroundColor: '#dbeafe' }
                        : { backgroundColor: '#fef3c7' },
                    ]}
                  >
                    <Text
                      style={[
                        styles.todoStatusText,
                        todo.status === 'Done'
                          ? { color: '#15803d' }
                          : todo.status === 'Ongoing'
                          ? { color: '#1d4ed8' }
                          : { color: '#b45309' },
                      ]}
                    >
                      {todo.status}
                    </Text>
                  </View>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8fafc',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 13,
    color: '#64748b',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  greeting: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '500',
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  quickActionGroup: {
    flexDirection: 'row',
    gap: 8,
    marginLeft: 'auto',
  },
  quickActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
  },
  quickActionPrimary: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  quickActionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2563eb',
  },
  quickActionTextPrimary: {
    fontSize: 12,
    fontWeight: '600',
    color: '#ffffff',
  },
  errorCard: {
    backgroundColor: '#fef2f2',
    borderColor: '#fecaca',
    borderWidth: 1,
    padding: 12,
    borderRadius: 10,
    marginBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  errorText: {
    color: '#dc2626',
    fontSize: 12,
  },
  retryText: {
    color: '#2563eb',
    fontSize: 12,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0f172a',
    marginBottom: 12,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 12,
  },
  viewAllRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewAllText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2563eb',
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  metricCard: {
    width: '48%',
    backgroundColor: '#ffffff',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  metricHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748b',
    flex: 1,
    marginRight: 4,
  },
  iconBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricValue: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#0f172a',
    marginBottom: 2,
  },
  metricSubtext: {
    fontSize: 10,
    color: '#94a3b8',
  },
  pipelineStack: {
    gap: 10,
  },
  pipelineCard: {
    backgroundColor: '#ffffff',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderLeftWidth: 4,
  },
  pipelineTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  pipelineLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pipelineStageName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
  },
  countChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  countChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  pipelineAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  listCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    overflow: 'hidden',
  },
  emptyContainer: {
    padding: 24,
    alignItems: 'center',
    gap: 6,
  },
  emptyText: {
    fontSize: 12,
    color: '#94a3b8',
  },
  listItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  listItemLeft: {
    flex: 1,
    marginRight: 10,
  },
  listItemTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0f172a',
  },
  taskDone: {
    textDecorationLine: 'line-through',
    color: '#94a3b8',
  },
  listItemSubtitle: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 1,
  },
  listItemMeta: {
    fontSize: 10,
    color: '#94a3b8',
    marginTop: 2,
  },
  listItemRight: {
    alignItems: 'flex-end',
  },
  listItemAmount: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  statusBadgeText: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 2,
  },
  todoStatusChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  todoStatusText: {
    fontSize: 10,
    fontWeight: '600',
  },
});
