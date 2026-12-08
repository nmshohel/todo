import React, { useState, useEffect, useCallback, useRef } from 'react';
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
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  Plus,
  Search,
  Building2,
  Briefcase,
  Edit2,
  Trash2,
  CheckCircle2,
  Clock,
  Send,
  FileText,
  Filter,
  X,
  Receipt,
  Eye,
  Archive,
  BookOpen,
} from 'lucide-react-native';
import { billService } from '@/services/bill.service';
import { officeService } from '@/services/office.service';
import { organizationService } from '@/services/organization.service';
import { Bill, BillStatus, Office, Organization } from '@/types';
import { BillDetailsModal } from '@/components/bill-details-modal';
import { PaginationBar } from '@/components/pagination-bar';
import { formatBDT, formatDate } from '@/utils/currency';

const BILLS_PER_PAGE = 10;

export default function BillsScreen() {
  const router = useRouter();
  const listRef = useRef<FlatList<Bill>>(null);

  const [bills, setBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [officeFilter, setOfficeFilter] = useState<string>('ALL');
  const [orgFilter, setOrgFilter] = useState<string>('ALL');

  // Filter options
  const [offices, setOffices] = useState<Office[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [filterModalVisible, setFilterModalVisible] = useState(false);

  // Bill Details Modal
  const [selectedBillForDetails, setSelectedBillForDetails] =
    useState<Bill | null>(null);

  // Quick Status Modal
  const [selectedBillForStatus, setSelectedBillForStatus] =
    useState<Bill | null>(null);
  const [statusModalVisible, setStatusModalVisible] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    async function loadOptions() {
      try {
        const [officesData, orgsData] = await Promise.all([
          officeService.getOffices(),
          organizationService.getOrganizations(),
        ]);
        setOffices(officesData);
        setOrganizations(orgsData);
      } catch {
        // Silently handled for options
      }
    }
    loadOptions();
  }, []);

  useEffect(() => {
    setPage(1);
  }, [statusFilter, officeFilter, orgFilter, search]);

  const fetchBills = useCallback(async () => {
    try {
      const params: any = {
        archived: 'false',
        page,
        limit: BILLS_PER_PAGE,
      };
      if (statusFilter !== 'ALL') params.status = statusFilter;
      if (officeFilter !== 'ALL') params.office = officeFilter;
      if (orgFilter !== 'ALL') params.organization = orgFilter;
      if (search.trim()) params.search = search.trim();

      const { bills: items, meta } = await billService.getBillsPaginated(params);
      setBills(items);
      setTotalPages(meta.totalPages || 1);
      setTotalCount(meta.total ?? items.length);
    } catch (err: unknown) {
      console.error('Failed to load bills', err);
      setBills([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [statusFilter, officeFilter, orgFilter, search, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchBills();
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchBills]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchBills();
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    listRef.current?.scrollToOffset({ offset: 0, animated: true });
  };

  const handleQuickStatusChange = async (newStatus: BillStatus) => {
    if (!selectedBillForStatus) return;
    setUpdatingStatus(true);
    try {
      const updated = await billService.updateBillStatus(
        selectedBillForStatus._id,
        newStatus
      );
      setBills((prev) =>
        Array.isArray(prev)
          ? prev.map((b) => (b._id === updated._id ? updated : b))
          : []
      );
      setStatusModalVisible(false);
      setSelectedBillForStatus(null);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Failed to update status';
      Alert.alert('Error', msg);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleArchive = (bill: Bill) => {
    Alert.alert(
      'Archive Bill',
      `Archive this paid bill for "${bill.userName}"? It will be moved to Archive Bills.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Archive',
          onPress: async () => {
            try {
              await billService.archiveBill(bill._id);
              if (bills.length === 1 && page > 1) {
                setPage((p) => p - 1);
              } else {
                await fetchBills();
              }
            } catch (err: unknown) {
              const msg =
                err instanceof Error ? err.message : 'Failed to archive bill';
              Alert.alert('Error', msg);
            }
          },
        },
      ]
    );
  };

  const handleDelete = (id: string) => {
    Alert.alert(
      'Delete Bill',
      'Are you sure you want to permanently delete this bill? This action cannot be undone.',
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
                await fetchBills();
              }
            } catch {
              Alert.alert('Error', 'Failed to delete bill');
            }
          },
        },
      ]
    );
  };

  const getStatusBadge = (status: BillStatus) => {
    switch (status) {
      case 'Bill Paid':
        return (
          <View style={[styles.statusBadge, { backgroundColor: '#dcfce7' }]}>
            <CheckCircle2 size={12} color="#15803d" />
            <Text style={[styles.statusBadgeText, { color: '#15803d' }]}>
              Bill Paid
            </Text>
          </View>
        );
      case 'Bill Submit To Accounts':
        return (
          <View style={[styles.statusBadge, { backgroundColor: '#dbeafe' }]}>
            <Send size={12} color="#1d4ed8" />
            <Text style={[styles.statusBadgeText, { color: '#1d4ed8' }]}>
              Submitted
            </Text>
          </View>
        );
      case 'Note Initiate':
        return (
          <View style={[styles.statusBadge, { backgroundColor: '#fef3c7' }]}>
            <Clock size={12} color="#b45309" />
            <Text style={[styles.statusBadgeText, { color: '#b45309' }]}>
              Note Initiate
            </Text>
          </View>
        );
      case 'Note Approved':
        return (
          <View style={[styles.statusBadge, { backgroundColor: '#e0e7ff' }]}>
            <CheckCircle2 size={12} color="#4338ca" />
            <Text style={[styles.statusBadgeText, { color: '#4338ca' }]}>
              Note Approved
            </Text>
          </View>
        );
      case 'Note Not Given':
      default:
        return (
          <View style={[styles.statusBadge, { backgroundColor: '#f1f5f9' }]}>
            <FileText size={12} color="#475569" />
            <Text style={[styles.statusBadgeText, { color: '#475569' }]}>
              Note Not Given
            </Text>
          </View>
        );
    }
  };

  const activeFilterCount =
    (statusFilter !== 'ALL' ? 1 : 0) +
    (officeFilter !== 'ALL' ? 1 : 0) +
    (orgFilter !== 'ALL' ? 1 : 0);

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Bills & Expenses</Text>
          <Text style={styles.subtitle}>Track payments, archive & ledger</Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.headerIconBtn}
            onPress={() => router.push('/archive-bills')}
          >
            <Archive size={15} color="#b45309" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.headerIconBtn}
            onPress={() => router.push('/ledger')}
          >
            <BookOpen size={15} color="#2563eb" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.newButton}
            onPress={() => router.push('/bills/create')}
            activeOpacity={0.8}
          >
            <Plus size={16} color="#ffffff" />
            <Text style={styles.newButtonText}>New</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Search & Filter Bar */}
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Search size={16} color="#94a3b8" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by associate or desc..."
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

        <TouchableOpacity
          style={[
            styles.filterTrigger,
            activeFilterCount > 0 && styles.filterTriggerActive,
          ]}
          onPress={() => setFilterModalVisible(true)}
        >
          <Filter
            size={16}
            color={activeFilterCount > 0 ? '#ffffff' : '#64748b'}
          />
          {activeFilterCount > 0 && (
            <View style={styles.filterDot}>
              <Text style={styles.filterDotText}>{activeFilterCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Bill List */}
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
              <Receipt size={36} color="#cbd5e1" />
              <Text style={styles.emptyTitle}>No active bills found</Text>
              <Text style={styles.emptySubtitle}>
                {search || activeFilterCount > 0
                  ? 'Try adjusting your search query or filters'
                  : 'Tap "+ New" above to record your first bill'}
              </Text>
            </View>
          }
          ListFooterComponent={
            <PaginationBar
              page={page}
              totalPages={totalPages}
              totalCount={totalCount}
              pageSize={BILLS_PER_PAGE}
              itemLabel="bills"
              onPageChange={handlePageChange}
            />
          }
          renderItem={({ item }) => {
            const paidPaisa = item.paidAmountPaisa ?? 0;
            const duePaisa = item.amountPaisa - paidPaisa;
            return (
              <View style={styles.billCard}>
                {/* Top Row: Date & Status */}
                <View style={styles.cardTopRow}>
                  <Text style={styles.billDate}>{formatDate(item.date)}</Text>
                  <TouchableOpacity
                    onPress={() => {
                      setSelectedBillForStatus(item);
                      setStatusModalVisible(true);
                    }}
                    activeOpacity={0.7}
                  >
                    {getStatusBadge(item.status)}
                  </TouchableOpacity>
                </View>

                {/* Second Row: Associate Name & BDT Amount */}
                <View style={styles.cardMainRow}>
                  <Text style={styles.userNameText} numberOfLines={1}>
                    {item.billNumber ? `${item.billNumber} · ` : ''}{item.userName}
                  </Text>
                  <Text style={styles.amountText}>
                    {formatBDT(item.amountPaisa)}
                  </Text>
                </View>

                {/* Paid / Due / Paid Date Strip */}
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

                {/* Badges Row: Office & Org */}
                <View style={styles.chipsRow}>
                  <View style={styles.chip}>
                    <Building2 size={13} color="#64748b" />
                    <Text style={styles.chipText} numberOfLines={1}>
                      {item.office?.name || 'Office'}
                    </Text>
                  </View>
                  <View style={styles.chip}>
                    <Briefcase size={13} color="#64748b" />
                    <Text style={styles.chipText} numberOfLines={1}>
                      {item.organization?.name || 'Organization'}
                    </Text>
                  </View>
                </View>

                {/* Description */}
                {item.description ? (
                  <Text style={styles.descriptionText} numberOfLines={1}>
                    {item.description}
                  </Text>
                ) : null}

                {/* Actions Footer */}
                <View style={styles.cardFooter}>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.detailsButton]}
                    onPress={() => setSelectedBillForDetails(item)}
                  >
                    <Eye size={13} color="#4f46e5" />
                    <Text
                      style={[styles.actionButtonText, { color: '#4f46e5' }]}
                    >
                      Details
                    </Text>
                  </TouchableOpacity>

                  {item.status === 'Bill Paid' && (
                    <TouchableOpacity
                      style={[styles.actionButton, styles.archiveButton]}
                      onPress={() => handleArchive(item)}
                    >
                      <Archive size={13} color="#b45309" />
                      <Text
                        style={[styles.actionButtonText, { color: '#b45309' }]}
                      >
                        Archive
                      </Text>
                    </TouchableOpacity>
                  )}

                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => router.push(`/bills/${item._id}`)}
                  >
                    <Edit2 size={13} color="#2563eb" />
                    <Text style={styles.actionButtonText}>Edit</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.actionButton, styles.deleteButton]}
                    onPress={() => handleDelete(item._id)}
                  >
                    <Trash2 size={13} color="#e11d48" />
                    <Text
                      style={[styles.actionButtonText, { color: '#e11d48' }]}
                    >
                      Delete
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          }}
        />
      )}

      {/* Bill Details Modal */}
      <BillDetailsModal
        bill={selectedBillForDetails}
        visible={!!selectedBillForDetails}
        onClose={() => setSelectedBillForDetails(null)}
        onEdit={(bill) => router.push(`/bills/${bill._id}`)}
        onArchive={(bill) => handleArchive(bill)}
      />

      {/* Quick Status Selection Modal */}
      <Modal
        visible={statusModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setStatusModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => setStatusModalVisible(false)}
        >
          <View style={styles.statusDialog}>
            <Text style={styles.statusDialogTitle}>Update Bill Status</Text>
            <Text style={styles.statusDialogDesc}>
              Select the current workflow stage for this bill:
            </Text>

            {(
              [
                'Note Not Given',
                'Note Initiate',
                'Note Approved',
                'Bill Submit To Accounts',
                'Bill Paid',
              ] as BillStatus[]
            ).map((st) => (
              <TouchableOpacity
                key={st}
                style={[
                  styles.statusOptionRow,
                  selectedBillForStatus?.status === st &&
                    styles.statusOptionSelected,
                ]}
                onPress={() => handleQuickStatusChange(st)}
                disabled={updatingStatus}
              >
                <Text
                  style={[
                    styles.statusOptionText,
                    selectedBillForStatus?.status === st &&
                      styles.statusOptionTextSelected,
                  ]}
                >
                  {st}
                </Text>
                {selectedBillForStatus?.status === st && (
                  <CheckCircle2 size={16} color="#2563eb" />
                )}
              </TouchableOpacity>
            ))}

            {updatingStatus && (
              <ActivityIndicator
                size="small"
                color="#2563eb"
                style={{ marginTop: 8 }}
              />
            )}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Filter Bottom Sheet Modal */}
      <Modal
        visible={filterModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.filterSheet}>
            <View style={styles.filterSheetHeader}>
              <Text style={styles.filterSheetTitle}>Filter Bills</Text>
              <TouchableOpacity onPress={() => setFilterModalVisible(false)}>
                <X size={20} color="#64748b" />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.filterSheetBody}>
              {/* Status Filter */}
              <Text style={styles.filterLabel}>Workflow Status</Text>
              <View style={styles.filterOptionWrap}>
                {[
                  'ALL',
                  'Note Not Given',
                  'Note Initiate',
                  'Note Approved',
                  'Bill Submit To Accounts',
                  'Bill Paid',
                ].map((st) => (
                  <TouchableOpacity
                    key={st}
                    style={[
                      styles.filterSelectChip,
                      statusFilter === st && styles.filterSelectChipActive,
                    ]}
                    onPress={() => setStatusFilter(st)}
                  >
                    <Text
                      style={[
                        styles.filterSelectChipText,
                        statusFilter === st &&
                          styles.filterSelectChipTextActive,
                      ]}
                    >
                      {st === 'ALL' ? 'All Statuses' : st}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Office Filter */}
              <Text style={styles.filterLabel}>Office</Text>
              <View style={styles.filterOptionWrap}>
                <TouchableOpacity
                  style={[
                    styles.filterSelectChip,
                    officeFilter === 'ALL' && styles.filterSelectChipActive,
                  ]}
                  onPress={() => setOfficeFilter('ALL')}
                >
                  <Text
                    style={[
                      styles.filterSelectChipText,
                      officeFilter === 'ALL' &&
                        styles.filterSelectChipTextActive,
                    ]}
                  >
                    All Offices
                  </Text>
                </TouchableOpacity>
                {offices.map((o) => (
                  <TouchableOpacity
                    key={o._id}
                    style={[
                      styles.filterSelectChip,
                      officeFilter === o._id && styles.filterSelectChipActive,
                    ]}
                    onPress={() => setOfficeFilter(o._id)}
                  >
                    <Text
                      style={[
                        styles.filterSelectChipText,
                        officeFilter === o._id &&
                          styles.filterSelectChipTextActive,
                      ]}
                    >
                      {o.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Organization Filter */}
              <Text style={styles.filterLabel}>Organization / Vendor</Text>
              <View style={styles.filterOptionWrap}>
                <TouchableOpacity
                  style={[
                    styles.filterSelectChip,
                    orgFilter === 'ALL' && styles.filterSelectChipActive,
                  ]}
                  onPress={() => setOrgFilter('ALL')}
                >
                  <Text
                    style={[
                      styles.filterSelectChipText,
                      orgFilter === 'ALL' && styles.filterSelectChipTextActive,
                    ]}
                  >
                    All Organizations
                  </Text>
                </TouchableOpacity>
                {organizations.map((org) => (
                  <TouchableOpacity
                    key={org._id}
                    style={[
                      styles.filterSelectChip,
                      orgFilter === org._id && styles.filterSelectChipActive,
                    ]}
                    onPress={() => setOrgFilter(org._id)}
                  >
                    <Text
                      style={[
                        styles.filterSelectChipText,
                        orgFilter === org._id &&
                          styles.filterSelectChipTextActive,
                      ]}
                    >
                      {org.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <View style={styles.filterFooter}>
              <TouchableOpacity
                style={styles.resetFilterButton}
                onPress={() => {
                  setStatusFilter('ALL');
                  setOfficeFilter('ALL');
                  setOrgFilter('ALL');
                }}
              >
                <Text style={styles.resetFilterText}>Reset All</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.applyFilterButton}
                onPress={() => setFilterModalVisible(false)}
              >
                <Text style={styles.applyFilterText}>Apply Filters</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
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
    marginBottom: 10,
    gap: 8,
  },
  title: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  subtitle: {
    fontSize: 11.5,
    color: '#64748b',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerIconBtn: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'center',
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
  searchRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 10,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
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
  filterTrigger: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  filterTriggerActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  filterDot: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#ef4444',
    borderRadius: 9,
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterDotText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: 'bold',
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
  billCard: {
    backgroundColor: '#ffffff',
    borderRadius: 11,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    elevation: 1,
    gap: 6,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  billDate: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '500',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 5,
  },
  statusBadgeText: {
    fontSize: 10.5,
    fontWeight: '600',
  },
  cardMainRow: {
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
  descriptionText: {
    fontSize: 11.5,
    color: '#64748b',
    lineHeight: 15,
  },
  cardFooter: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#ffffff',
  },
  detailsButton: {
    borderColor: '#c7d2fe',
    backgroundColor: '#eef2ff',
  },
  archiveButton: {
    borderColor: '#fde68a',
    backgroundColor: '#fffbeb',
  },
  deleteButton: {
    borderColor: '#fecdd3',
  },
  actionButtonText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#2563eb',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  statusDialog: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 32,
  },
  statusDialogTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0f172a',
    marginBottom: 4,
  },
  statusDialogDesc: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 14,
  },
  statusOptionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 8,
  },
  statusOptionSelected: {
    backgroundColor: '#eff6ff',
    borderColor: '#93c5fd',
  },
  statusOptionText: {
    fontSize: 13.5,
    fontWeight: '500',
    color: '#334155',
  },
  statusOptionTextSelected: {
    color: '#1d4ed8',
    fontWeight: '700',
  },
  filterSheet: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '78%',
    paddingBottom: 24,
  },
  filterSheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  filterSheetTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  filterSheetBody: {
    padding: 18,
  },
  filterLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 8,
    marginTop: 10,
  },
  filterOptionWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterSelectChip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#f8fafc',
  },
  filterSelectChipActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  filterSelectChipText: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '500',
  },
  filterSelectChipTextActive: {
    color: '#ffffff',
    fontWeight: '600',
  },
  filterFooter: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 18,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  resetFilterButton: {
    flex: 1,
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetFilterText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
  },
  applyFilterButton: {
    flex: 1,
    height: 42,
    borderRadius: 10,
    backgroundColor: '#2563eb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyFilterText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#ffffff',
  },
});
