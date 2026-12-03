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
  ScrollView,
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
  Filter,
  X,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react-native';
import { billService } from '@/services/bill.service';
import { officeService } from '@/services/office.service';
import { organizationService } from '@/services/organization.service';
import { Bill, Office, Organization } from '@/types';
import { formatBDT, formatDate } from '@/utils/currency';
import { BillDetailsModal } from '@/components/bill-details-modal';

const ITEMS_PER_PAGE = 10;

export default function ArchiveBillsScreen() {
  const router = useRouter();

  const [bills, setBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalBills, setTotalBills] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Filters
  const [search, setSearch] = useState('');
  const [officeFilter, setOfficeFilter] = useState<string>('ALL');
  const [orgFilter, setOrgFilter] = useState<string>('ALL');

  // Filter options
  const [offices, setOffices] = useState<Office[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [filterModalVisible, setFilterModalVisible] = useState(false);

  // Details modal
  const [detailsBill, setDetailsBill] = useState<Bill | null>(null);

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
        // Silently handled for filter dropdowns
      }
    }
    loadOptions();
  }, []);

  const fetchArchivedBills = useCallback(async () => {
    try {
      const params: any = {
        archived: 'true',
        page: currentPage,
        limit: ITEMS_PER_PAGE,
      };
      if (officeFilter !== 'ALL') params.office = officeFilter;
      if (orgFilter !== 'ALL') params.organization = orgFilter;
      if (search.trim()) params.search = search.trim();

      const { bills: items, meta } = await billService.getBills(params);
      setBills(Array.isArray(items) ? items : []);
      setTotalBills(meta?.total ?? items.length);
      setTotalPages(meta?.totalPages ?? 1);
    } catch (err: unknown) {
      console.error('Failed to load archived bills', err);
      setBills([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [currentPage, officeFilter, orgFilter, search]);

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

  const handleRestore = (bill: Bill) => {
    Alert.alert(
      'Restore Bill',
      'Are you sure you want to restore this archived bill? It will be moved back to the active Bills list.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Restore Bill',
          onPress: async () => {
            try {
              await billService.unarchiveBill(bill._id);
              if (bills.length === 1 && currentPage > 1) {
                setCurrentPage((prev) => prev - 1);
              } else {
                await fetchArchivedBills();
              }
            } catch (err: unknown) {
              const msg =
                err instanceof Error ? err.message : 'Failed to restore bill';
              Alert.alert('Error', msg);
            }
          },
        },
      ]
    );
  };

  const activeFilterCount =
    (officeFilter !== 'ALL' ? 1 : 0) + (orgFilter !== 'ALL' ? 1 : 0);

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
        <View style={styles.headerCenter}>
          <Text style={styles.title}>Archive Bills</Text>
          <Text style={styles.subtitle}>
            {totalBills} {totalBills === 1 ? 'archived bill' : 'archived bills'}
          </Text>
        </View>
        <View style={{ width: 32 }} />
      </View>

      {/* Search & Filter Bar */}
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Search size={16} color="#94a3b8" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by user or description..."
            placeholderTextColor="#94a3b8"
            value={search}
            onChangeText={(text) => {
              setSearch(text);
              setCurrentPage(1);
            }}
          />
          {search.length > 0 && (
            <TouchableOpacity
              onPress={() => {
                setSearch('');
                setCurrentPage(1);
              }}
            >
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

      {/* Archived Bills List */}
      {loading && !refreshing ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#2563eb" />
        </View>
      ) : (
        <FlatList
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
              <Text style={styles.emptyTitle}>No archived bills found</Text>
              <Text style={styles.emptySubtitle}>
                {search || activeFilterCount > 0
                  ? 'Try adjusting your search query or filters'
                  : 'Bills marked as "Bill Paid" can be archived from the Bills screen.'}
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.billCard}>
              {/* Top Row: Date & Paid Status */}
              <View style={styles.cardTopRow}>
                <Text style={styles.billDate}>{formatDate(item.date)}</Text>
                <View style={styles.paidBadge}>
                  <CheckCircle2 size={12} color="#15803d" />
                  <Text style={styles.paidBadgeText}>Bill Paid</Text>
                </View>
              </View>

              {/* Second Row: Associate Name & Bill/Paid Amount */}
              <View style={styles.cardMainRow}>
                <Text style={styles.userNameText}>{item.userName}</Text>
                <View style={styles.amountCol}>
                  <Text style={styles.amountText}>
                    {formatBDT(item.amountPaisa)}
                  </Text>
                  <Text style={styles.paidSubText}>
                    Paid: {formatBDT(item.paidAmountPaisa ?? 0)}
                    {item.paidDate ? ` • ${formatDate(item.paidDate)}` : ''}
                  </Text>
                </View>
              </View>

              {/* Chips Row: Office & Org */}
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

              {/* Footer: Archived On + Icon Actions */}
              <View style={styles.cardFooter}>
                <Text style={styles.archivedAtText}>
                  {item.archivedAt
                    ? `Archived: ${formatDate(item.archivedAt)}`
                    : ''}
                </Text>
                <View style={styles.footerActions}>
                  <TouchableOpacity
                    style={styles.iconActionButton}
                    onPress={() => setDetailsBill(item)}
                    accessibilityLabel="View Details"
                  >
                    <Eye size={15} color="#4f46e5" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.iconActionButton, styles.restoreActionButton]}
                    onPress={() => handleRestore(item)}
                    accessibilityLabel="Restore Bill"
                  >
                    <ArchiveRestore size={15} color="#2563eb" />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
          ListFooterComponent={
            bills.length > 0 ? (
              <View style={styles.paginationBar}>
                <Text style={styles.paginationInfo}>
                  Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1}–
                  {Math.min(currentPage * ITEMS_PER_PAGE, totalBills)} of{' '}
                  {totalBills}{' '}
                  {totalBills === 1 ? 'archived bill' : 'archived bills'}
                </Text>
                <View style={styles.paginationControls}>
                  <TouchableOpacity
                    style={[
                      styles.pageBtn,
                      currentPage <= 1 && styles.pageBtnDisabled,
                    ]}
                    onPress={() =>
                      setCurrentPage((prev) => Math.max(1, prev - 1))
                    }
                    disabled={currentPage <= 1 || loading}
                  >
                    <ChevronLeft size={14} color="#334155" />
                    <Text style={styles.pageBtnText}>Prev</Text>
                  </TouchableOpacity>
                  <Text style={styles.pageCounter}>
                    {currentPage} / {totalPages}
                  </Text>
                  <TouchableOpacity
                    style={[
                      styles.pageBtn,
                      currentPage >= totalPages && styles.pageBtnDisabled,
                    ]}
                    onPress={() =>
                      setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                    }
                    disabled={currentPage >= totalPages || loading}
                  >
                    <Text style={styles.pageBtnText}>Next</Text>
                    <ChevronRight size={14} color="#334155" />
                  </TouchableOpacity>
                </View>
              </View>
            ) : undefined
          }
        />
      )}

      {/* Bill Details Modal */}
      <BillDetailsModal
        bill={detailsBill}
        visible={!!detailsBill}
        onClose={() => setDetailsBill(null)}
        onUnarchive={(bill) => handleRestore(bill)}
      />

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
              <Text style={styles.filterSheetTitle}>Filter Archived Bills</Text>
              <TouchableOpacity onPress={() => setFilterModalVisible(false)}>
                <X size={20} color="#64748b" />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.filterSheetBody}>
              {/* Office Filter */}
              <Text style={styles.filterLabel}>Office</Text>
              <View style={styles.filterOptionWrap}>
                <TouchableOpacity
                  style={[
                    styles.filterSelectChip,
                    officeFilter === 'ALL' && styles.filterSelectChipActive,
                  ]}
                  onPress={() => {
                    setOfficeFilter('ALL');
                    setCurrentPage(1);
                  }}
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
                    onPress={() => {
                      setOfficeFilter(o._id);
                      setCurrentPage(1);
                    }}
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
                  onPress={() => {
                    setOrgFilter('ALL');
                    setCurrentPage(1);
                  }}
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
                    onPress={() => {
                      setOrgFilter(org._id);
                      setCurrentPage(1);
                    }}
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
                  setOfficeFilter('ALL');
                  setOrgFilter('ALL');
                  setCurrentPage(1);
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingTop: 6,
    marginBottom: 8,
  },
  backButton: {
    padding: 6,
  },
  headerCenter: {
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  subtitle: {
    fontSize: 11,
    color: '#64748b',
  },
  searchRow: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    gap: 8,
    marginBottom: 8,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 10,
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
    paddingHorizontal: 12,
    paddingBottom: 20,
    gap: 8,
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
    gap: 5,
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
  paidBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 5,
    backgroundColor: '#dcfce7',
  },
  paidBadgeText: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#15803d',
  },
  cardMainRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  userNameText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0f172a',
    flex: 1,
    marginRight: 8,
  },
  amountCol: {
    alignItems: 'flex-end',
  },
  amountText: {
    fontSize: 14.5,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  paidSubText: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#047857',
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
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  archivedAtText: {
    fontSize: 10.5,
    color: '#94a3b8',
  },
  footerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconActionButton: {
    width: 30,
    height: 28,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
  },
  restoreActionButton: {
    borderColor: '#bfdbfe',
    backgroundColor: '#eff6ff',
  },
  paginationBar: {
    marginTop: 4,
    backgroundColor: '#ffffff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 10,
    paddingVertical: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  paginationInfo: {
    fontSize: 11,
    color: '#475569',
    flex: 1,
  },
  paginationControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
  },
  pageBtnDisabled: {
    opacity: 0.4,
  },
  pageBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#334155',
  },
  pageCounter: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0f172a',
    minWidth: 36,
    textAlign: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  filterSheet: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 20,
    width: '100%',
    maxHeight: '85%',
  },
  filterSheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  filterSheetTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  filterSheetBody: {
    gap: 12,
    paddingBottom: 16,
  },
  filterLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#334155',
    marginTop: 6,
  },
  filterOptionWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterSelectChip: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  filterSelectChipActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  filterSelectChipText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#475569',
  },
  filterSelectChipTextActive: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
  filterFooter: {
    flexDirection: 'row',
    gap: 10,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  resetFilterButton: {
    flex: 1,
    height: 44,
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
    flex: 2,
    height: 44,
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
