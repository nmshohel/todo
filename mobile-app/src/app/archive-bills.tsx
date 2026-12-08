import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Alert,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Search,
  Archive,
  ArchiveRestore,
  Building2,
  Briefcase,
  Eye,
  Trash2,
  X,
} from 'lucide-react-native';
import { billService } from '@/services/bill.service';
import { Bill } from '@/types';
import { BillDetailsModal } from '@/components/bill-details-modal';
import { PaginationBar } from '@/components/pagination-bar';
import { formatBDT, formatDate } from '@/utils/currency';

const ARCHIVE_BILLS_PER_PAGE = 10;

export default function ArchiveBillsScreen() {
  const router = useRouter();
  const listRef = useRef<FlatList<Bill>>(null);

  const [bills, setBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);

  useEffect(() => {
    setPage(1);
  }, [search]);

  const fetchArchivedBills = useCallback(async () => {
    try {
      const params: any = {
        archived: 'true',
        page,
        limit: ARCHIVE_BILLS_PER_PAGE,
      };
      if (search.trim()) params.search = search.trim();

      const { bills: items, meta } = await billService.getBillsPaginated(params);
      setBills(items);
      setTotalPages(meta.totalPages || 1);
      setTotalCount(meta.total ?? items.length);
    } catch (err) {
      console.error('Failed to load archived bills', err);
      setBills([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [search, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchArchivedBills();
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchArchivedBills]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchArchivedBills();
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    listRef.current?.scrollToOffset({ offset: 0, animated: true });
  };

  const handleRestore = (bill: Bill) => {
    Alert.alert(
      'Restore Bill',
      `Restore "${bill.userName}" bill back to the active Bills list?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Restore',
          onPress: async () => {
            try {
              await billService.unarchiveBill(bill._id);
              if (bills.length === 1 && page > 1) {
                setPage((p) => p - 1);
              } else {
                await fetchArchivedBills();
              }
            } catch {
              Alert.alert('Error', 'Failed to restore bill');
            }
          },
        },
      ]
    );
  };

  const handleDelete = (id: string) => {
    Alert.alert(
      'Delete Archived Bill',
      'Permanently delete this archived bill? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await billService.deleteBill(id);
              if (bills.length === 1 && page > 1) {
                setPage((p) => p - 1);
              } else {
                await fetchArchivedBills();
              }
            } catch {
              Alert.alert('Error', 'Failed to delete bill');
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={20} color="#0f172a" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Archive Bills</Text>
          <Text style={styles.headerSub}>
            {totalCount} archived {totalCount === 1 ? 'bill' : 'bills'}
          </Text>
        </View>
        <View style={styles.archiveBadge}>
          <Archive size={16} color="#b45309" />
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Search size={16} color="#94a3b8" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search archived bills..."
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

      {loading && !refreshing ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#2563eb" />
        </View>
      ) : (
        <FlatList
          ref={listRef}
          data={bills}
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
              <Archive size={36} color="#cbd5e1" />
              <Text style={styles.emptyTitle}>No archived bills</Text>
              <Text style={styles.emptySubtitle}>
                Bills with status &quot;Bill Paid&quot; can be archived from the
                Bills tab and will appear here.
              </Text>
            </View>
          }
          ListFooterComponent={
            <PaginationBar
              page={page}
              totalPages={totalPages}
              totalCount={totalCount}
              pageSize={ARCHIVE_BILLS_PER_PAGE}
              itemLabel="archived bills"
              onPageChange={handlePageChange}
            />
          }
          renderItem={({ item }) => {
            const paidPaisa = item.paidAmountPaisa ?? 0;
            const duePaisa = item.amountPaisa - paidPaisa;
            return (
              <View style={styles.billCard}>
                <View style={styles.topRow}>
                  <Text style={styles.dateText}>{formatDate(item.date)}</Text>
                  <View style={styles.paidPill}>
                    <Text style={styles.paidPillText}>Bill Paid</Text>
                  </View>
                </View>

                <View style={styles.mainRow}>
                  <Text style={styles.userNameText} numberOfLines={1}>
                    {item.billNumber ? `${item.billNumber} · ` : ''}{item.userName}
                  </Text>
                  <Text style={styles.amountText}>
                    {formatBDT(item.amountPaisa)}
                  </Text>
                </View>

                <View style={styles.paymentStrip}>
                  <View style={styles.paymentCol}>
                    <Text style={styles.paymentLabel}>Paid</Text>
                    <Text style={[styles.paymentVal, { color: '#15803d' }]}>
                      {formatBDT(paidPaisa)}
                    </Text>
                  </View>
                  <View style={styles.paymentCol}>
                    <Text style={styles.paymentLabel}>Due</Text>
                    <Text
                      style={[
                        styles.paymentVal,
                        { color: duePaisa > 0 ? '#b45309' : '#15803d' },
                      ]}
                    >
                      {formatBDT(duePaisa)}
                    </Text>
                  </View>
                  <View style={styles.paymentCol}>
                    <Text style={styles.paymentLabel}>Paid Date</Text>
                    <Text style={styles.paymentVal}>
                      {item.paidDate ? formatDate(item.paidDate) : '—'}
                    </Text>
                  </View>
                </View>

                <View style={styles.chipsRow}>
                  <View style={styles.chip}>
                    <Building2 size={12} color="#64748b" />
                    <Text style={styles.chipText} numberOfLines={1}>
                      {item.office?.name || 'Office'}
                    </Text>
                  </View>
                  <View style={styles.chip}>
                    <Briefcase size={12} color="#64748b" />
                    <Text style={styles.chipText} numberOfLines={1}>
                      {item.organization?.name || 'Org'}
                    </Text>
                  </View>
                </View>

                {item.description ? (
                  <Text style={styles.descText} numberOfLines={1}>
                    {item.description}
                  </Text>
                ) : null}

                <View style={styles.footerRow}>
                  <TouchableOpacity
                    style={[styles.btn, styles.detailsBtn]}
                    onPress={() => setSelectedBill(item)}
                  >
                    <Eye size={13} color="#4f46e5" />
                    <Text style={[styles.btnText, { color: '#4f46e5' }]}>
                      Details
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.btn, styles.restoreBtn]}
                    onPress={() => handleRestore(item)}
                  >
                    <ArchiveRestore size={13} color="#2563eb" />
                    <Text style={[styles.btnText, { color: '#2563eb' }]}>
                      Restore
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.btn, styles.deleteBtn]}
                    onPress={() => handleDelete(item._id)}
                  >
                    <Trash2 size={13} color="#e11d48" />
                    <Text style={[styles.btnText, { color: '#e11d48' }]}>
                      Delete
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          }}
        />
      )}

      <BillDetailsModal
        bill={selectedBill}
        visible={!!selectedBill}
        onClose={() => setSelectedBill(null)}
        onEdit={(bill) => router.push(`/bills/${bill._id}`)}
      />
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
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    marginBottom: 12,
    gap: 10,
  },
  backButton: {
    padding: 6,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  headerSub: {
    fontSize: 11.5,
    color: '#64748b',
  },
  archiveBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#fffbeb',
    borderWidth: 1,
    borderColor: '#fde68a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginBottom: 10,
    paddingHorizontal: 12,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13.5,
    color: '#0f172a',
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
  billCard: {
    backgroundColor: '#ffffff',
    borderRadius: 11,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 6,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '500',
  },
  paidPill: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 5,
  },
  paidPillText: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#15803d',
  },
  mainRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  userNameText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0f172a',
    flex: 1,
    marginRight: 8,
  },
  amountText: {
    fontSize: 14.5,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  paymentStrip: {
    flexDirection: 'row',
    backgroundColor: '#f8fafc',
    borderRadius: 7,
    paddingVertical: 6,
    paddingHorizontal: 8,
    gap: 6,
  },
  paymentCol: {
    flex: 1,
  },
  paymentLabel: {
    fontSize: 9.5,
    color: '#94a3b8',
    fontWeight: '600',
  },
  paymentVal: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
    marginTop: 1,
  },
  chipsRow: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
    maxWidth: '48%',
  },
  chipText: {
    fontSize: 10.5,
    color: '#475569',
    fontWeight: '500',
  },
  descText: {
    fontSize: 11.5,
    color: '#64748b',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 9,
    borderRadius: 6,
    borderWidth: 1,
  },
  detailsBtn: {
    borderColor: '#c7d2fe',
    backgroundColor: '#eef2ff',
  },
  restoreBtn: {
    borderColor: '#bfdbfe',
    backgroundColor: '#eff6ff',
  },
  deleteBtn: {
    borderColor: '#fecdd3',
    backgroundColor: '#ffffff',
  },
  btnText: {
    fontSize: 11,
    fontWeight: '600',
  },
});
