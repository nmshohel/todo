import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Modal,
  ActivityIndicator,
  StyleSheet,
  RefreshControl,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Briefcase,
  Building2,
  Search,
  Eye,
  Filter,
  X,
  Check,
  Receipt,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  RotateCcw,
} from 'lucide-react-native';
import { billService } from '@/services/bill.service';
import { officeService } from '@/services/office.service';
import { organizationService } from '@/services/organization.service';
import {
  Bill,
  BillStatus,
  LedgerQueryParams,
  Office,
  Organization,
  OrganizationLedger,
} from '@/types';
import { formatBDT, formatDate } from '@/utils/currency';
import { BillDetailsModal } from '@/components/bill-details-modal';

const ITEMS_PER_PAGE = 10;

function getStatusTextColor(status: BillStatus): string {
  switch (status) {
    case 'Bill Paid':
      return '#047857';
    case 'Bill Submit To Accounts':
      return '#1d4ed8';
    case 'Note Initiate':
      return '#b45309';
    case 'Note Not Given':
    default:
      return '#475569';
  }
}

export default function LedgerScreen() {
  const router = useRouter();

  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [offices, setOffices] = useState<Office[]>([]);

  // Filters
  const [selectedOrgId, setSelectedOrgId] = useState<string>('ALL');
  const [officeFilter, setOfficeFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [search, setSearch] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Ledger state
  const [ledger, setLedger] = useState<OrganizationLedger | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Modals
  const [orgPickerVisible, setOrgPickerVisible] = useState(false);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [detailsBill, setDetailsBill] = useState<Bill | null>(null);

  useEffect(() => {
    async function loadOptions() {
      try {
        const [orgsData, officesData] = await Promise.all([
          organizationService.getOrganizations(),
          officeService.getOffices(),
        ]);
        setOrganizations(orgsData);
        setOffices(officesData);
      } catch {
        // Silently handled
      }
    }
    loadOptions();
  }, []);

  const fetchLedger = useCallback(async () => {
    try {
      const params: LedgerQueryParams = {
        includeArchived: 'true',
        page: currentPage,
        limit: ITEMS_PER_PAGE,
      };
      if (selectedOrgId !== 'ALL') params.organization = selectedOrgId;
      if (officeFilter !== 'ALL') params.office = officeFilter;
      if (statusFilter !== 'ALL') params.status = statusFilter as BillStatus;
      if (startDate.trim()) params.startDate = startDate.trim();
      if (endDate.trim()) params.endDate = endDate.trim();
      if (search.trim()) params.search = search.trim();

      const data = await billService.getOrganizationLedger(params);
      setLedger(data);
    } catch (err: unknown) {
      console.error('Failed to load organization ledger', err);
      setLedger(null);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [
    selectedOrgId,
    officeFilter,
    statusFilter,
    startDate,
    endDate,
    search,
    currentPage,
  ]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchLedger();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchLedger]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchLedger();
  };

  const resetAllFilters = () => {
    setSelectedOrgId('ALL');
    setOfficeFilter('ALL');
    setStatusFilter('ALL');
    setStartDate('');
    setEndDate('');
    setSearch('');
    setCurrentPage(1);
  };

  const activeFilterCount =
    (officeFilter !== 'ALL' ? 1 : 0) +
    (statusFilter !== 'ALL' ? 1 : 0) +
    (startDate.trim() ? 1 : 0) +
    (endDate.trim() ? 1 : 0);

  const hasAnyFilter =
    selectedOrgId !== 'ALL' || activeFilterCount > 0 || !!search.trim();

  const selectedOrgName =
    selectedOrgId === 'ALL'
      ? 'All Organizations'
      : organizations.find((o) => o._id === selectedOrgId)?.name ||
        ledger?.organization?.name ||
        'Organization';

  const totalEntries = ledger?.meta?.total ?? ledger?.summary.totalBills ?? 0;
  const totalPages = ledger?.meta?.totalPages ?? 1;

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
        <Text style={styles.title}>Organization Ledger</Text>
        {hasAnyFilter ? (
          <TouchableOpacity
            style={styles.resetIconBtn}
            onPress={resetAllFilters}
            accessibilityLabel="Reset filters"
          >
            <RotateCcw size={16} color="#475569" />
          </TouchableOpacity>
        ) : (
          <View style={{ width: 32 }} />
        )}
      </View>

      {/* Organization Selector + Search + Filter */}
      <View style={styles.controlsWrap}>
        <TouchableOpacity
          style={styles.orgSelector}
          onPress={() => setOrgPickerVisible(true)}
          activeOpacity={0.75}
        >
          <Briefcase size={15} color="#2563eb" />
          <Text style={styles.orgSelectorText} numberOfLines={1}>
            {selectedOrgName}
          </Text>
          <ChevronDown size={16} color="#64748b" />
        </TouchableOpacity>

        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <Search size={15} color="#94a3b8" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search user or description..."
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
                <X size={15} color="#94a3b8" />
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
              size={15}
              color={activeFilterCount > 0 ? '#ffffff' : '#64748b'}
            />
            {activeFilterCount > 0 && (
              <View style={styles.filterDot}>
                <Text style={styles.filterDotText}>{activeFilterCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Content */}
      {loading && !refreshing ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#2563eb" />
        </View>
      ) : (
        <FlatList
          data={ledger?.entries || []}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#2563eb']}
            />
          }
          ListHeaderComponent={
            ledger ? (
              <View style={styles.kpiGrid}>
                <View style={styles.kpiCard}>
                  <Text style={styles.kpiLabel} numberOfLines={1}>
                    TOTAL BILLS (
                    {ledger.organization
                      ? ledger.organization.name
                      : 'ALL'}
                    )
                  </Text>
                  <Text style={styles.kpiValue}>
                    {ledger.summary.totalBills}
                  </Text>
                </View>

                <View style={styles.kpiCard}>
                  <Text style={styles.kpiLabel} numberOfLines={1}>
                    TOTAL BILL AMOUNT
                  </Text>
                  <Text style={styles.kpiValue}>
                    {formatBDT(ledger.summary.totalBillAmountPaisa)}
                  </Text>
                </View>

                <View style={[styles.kpiCard, styles.kpiPaidCard]}>
                  <Text
                    style={[styles.kpiLabel, { color: '#047857' }]}
                    numberOfLines={1}
                  >
                    TOTAL PAID
                  </Text>
                  <Text style={[styles.kpiValue, { color: '#047857' }]}>
                    {formatBDT(ledger.summary.totalPaidAmountPaisa)}
                  </Text>
                </View>

                <View
                  style={[
                    styles.kpiCard,
                    ledger.summary.totalDueAmountPaisa > 0
                      ? styles.kpiDueCard
                      : undefined,
                  ]}
                >
                  <Text
                    style={[
                      styles.kpiLabel,
                      ledger.summary.totalDueAmountPaisa > 0
                        ? { color: '#b45309' }
                        : undefined,
                    ]}
                    numberOfLines={1}
                  >
                    TOTAL DUE
                  </Text>
                  <Text
                    style={[
                      styles.kpiValue,
                      ledger.summary.totalDueAmountPaisa > 0
                        ? { color: '#b45309' }
                        : undefined,
                    ]}
                  >
                    {formatBDT(ledger.summary.totalDueAmountPaisa)}
                  </Text>
                </View>
              </View>
            ) : undefined
          }
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Receipt size={34} color="#cbd5e1" />
              <Text style={styles.emptyTitle}>No ledger entries found</Text>
              <Text style={styles.emptySubtitle}>
                No bills match the current filters for {selectedOrgName}.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.entryCard}>
              {/* Top Row: Date & Plain Status Text */}
              <View style={styles.cardTopRow}>
                <Text style={styles.entryDate}>{formatDate(item.date)}</Text>
                <Text
                  style={[
                    styles.statusPlainText,
                    { color: getStatusTextColor(item.status) },
                  ]}
                >
                  {item.status}
                </Text>
              </View>

              {/* Second Row: User Name & Office/Org chips */}
              <View style={styles.cardSecondRow}>
                <Text style={styles.userNameText} numberOfLines={1}>
                  {item.userName}
                </Text>
                <View style={styles.chipsRow}>
                  <View style={styles.chip}>
                    <Building2 size={11} color="#64748b" />
                    <Text style={styles.chipText} numberOfLines={1}>
                      {item.office?.name || 'Office'}
                    </Text>
                  </View>
                  {selectedOrgId === 'ALL' && (
                    <View style={[styles.chip, styles.orgChip]}>
                      <Briefcase size={11} color="#2563eb" />
                      <Text
                        style={[styles.chipText, { color: '#1d4ed8' }]}
                        numberOfLines={1}
                      >
                        {item.organization?.name || 'Org'}
                      </Text>
                    </View>
                  )}
                </View>
              </View>

              {/* Description */}
              {item.description ? (
                <Text style={styles.descriptionText} numberOfLines={2}>
                  {item.description}
                </Text>
              ) : null}

              {/* 3-Column Financial Box */}
              <View style={styles.financialRow}>
                <View style={styles.financialCol}>
                  <Text style={styles.financialLabel}>BILL</Text>
                  <Text style={styles.financialValue}>
                    {formatBDT(item.amountPaisa)}
                  </Text>
                </View>
                <View style={styles.financialCol}>
                  <Text style={[styles.financialLabel, { color: '#059669' }]}>
                    PAID
                  </Text>
                  <Text style={[styles.financialValue, { color: '#047857' }]}>
                    {formatBDT(item.paidAmountPaisa)}
                  </Text>
                </View>
                <View style={styles.financialCol}>
                  <Text style={[styles.financialLabel, { color: '#d97706' }]}>
                    DUE
                  </Text>
                  <Text
                    style={[
                      styles.financialValue,
                      item.duePaisa > 0 ? { color: '#b45309' } : undefined,
                    ]}
                  >
                    {formatBDT(item.duePaisa)}
                  </Text>
                </View>
              </View>

              {/* Footer: Paid Date & Details */}
              <View style={styles.cardFooter}>
                <Text style={styles.paidDateText}>
                  Paid Date:{' '}
                  <Text style={styles.paidDateValue}>
                    {item.paidDate ? formatDate(item.paidDate) : '—'}
                  </Text>
                </Text>
                <TouchableOpacity
                  style={styles.detailsBtn}
                  onPress={() => setDetailsBill(item)}
                >
                  <Eye size={13} color="#4f46e5" />
                  <Text style={styles.detailsBtnText}>Details</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          ListFooterComponent={
            ledger && ledger.entries.length > 0 ? (
              <View style={styles.paginationBar}>
                <Text style={styles.paginationInfo}>
                  Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1}–
                  {Math.min(currentPage * ITEMS_PER_PAGE, totalEntries)} of{' '}
                  {totalEntries} {totalEntries === 1 ? 'entry' : 'entries'}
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
      />

      {/* Organization Picker Bottom Sheet */}
      <Modal
        visible={orgPickerVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setOrgPickerVisible(false)}
      >
        <View style={styles.sheetBackdrop}>
          <View style={styles.sheetContent}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Select Organization</Text>
              <TouchableOpacity onPress={() => setOrgPickerVisible(false)}>
                <X size={20} color="#64748b" />
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={{ paddingBottom: 16 }}>
              <TouchableOpacity
                style={[
                  styles.sheetOption,
                  selectedOrgId === 'ALL' && styles.sheetOptionActive,
                ]}
                onPress={() => {
                  setSelectedOrgId('ALL');
                  setCurrentPage(1);
                  setOrgPickerVisible(false);
                }}
              >
                <Text
                  style={[
                    styles.sheetOptionText,
                    selectedOrgId === 'ALL' && styles.sheetOptionTextActive,
                  ]}
                >
                  All Organizations
                </Text>
                {selectedOrgId === 'ALL' && <Check size={16} color="#2563eb" />}
              </TouchableOpacity>

              {organizations.map((org) => (
                <TouchableOpacity
                  key={org._id}
                  style={[
                    styles.sheetOption,
                    selectedOrgId === org._id && styles.sheetOptionActive,
                  ]}
                  onPress={() => {
                    setSelectedOrgId(org._id);
                    setCurrentPage(1);
                    setOrgPickerVisible(false);
                  }}
                >
                  <Text
                    style={[
                      styles.sheetOptionText,
                      selectedOrgId === org._id && styles.sheetOptionTextActive,
                    ]}
                  >
                    {org.name}
                  </Text>
                  {selectedOrgId === org._id && (
                    <Check size={16} color="#2563eb" />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Secondary Filters Modal */}
      <Modal
        visible={filterModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.filterSheet}>
            <View style={styles.filterSheetHeader}>
              <Text style={styles.filterSheetTitle}>Filter Ledger</Text>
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

              {/* Status Filter */}
              <Text style={styles.filterLabel}>Workflow Status</Text>
              <View style={styles.filterOptionWrap}>
                {[
                  'ALL',
                  'Note Not Given',
                  'Note Initiate',
                  'Bill Submit To Accounts',
                  'Bill Paid',
                ].map((st) => (
                  <TouchableOpacity
                    key={st}
                    style={[
                      styles.filterSelectChip,
                      statusFilter === st && styles.filterSelectChipActive,
                    ]}
                    onPress={() => {
                      setStatusFilter(st);
                      setCurrentPage(1);
                    }}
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

              {/* Date Range */}
              <Text style={styles.filterLabel}>Date Range (YYYY-MM-DD)</Text>
              <View style={styles.dateRow}>
                <TextInput
                  style={styles.dateInput}
                  placeholder="From: 2026-01-01"
                  placeholderTextColor="#94a3b8"
                  value={startDate}
                  onChangeText={(text) => {
                    setStartDate(text);
                    setCurrentPage(1);
                  }}
                />
                <TextInput
                  style={styles.dateInput}
                  placeholder="To: 2026-12-31"
                  placeholderTextColor="#94a3b8"
                  value={endDate}
                  onChangeText={(text) => {
                    setEndDate(text);
                    setCurrentPage(1);
                  }}
                />
              </View>
            </ScrollView>

            <View style={styles.filterFooter}>
              <TouchableOpacity
                style={styles.resetFilterButton}
                onPress={() => {
                  setOfficeFilter('ALL');
                  setStatusFilter('ALL');
                  setStartDate('');
                  setEndDate('');
                  setCurrentPage(1);
                }}
              >
                <Text style={styles.resetFilterText}>Reset</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.applyFilterButton}
                onPress={() => setFilterModalVisible(false)}
              >
                <Text style={styles.applyFilterText}>Apply</Text>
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
    paddingTop: 4,
    marginBottom: 6,
  },
  backButton: {
    padding: 6,
  },
  resetIconBtn: {
    padding: 6,
  },
  title: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  controlsWrap: {
    paddingHorizontal: 12,
    gap: 6,
    marginBottom: 8,
  },
  orgSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 38,
    paddingHorizontal: 10,
    backgroundColor: '#ffffff',
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  orgSelectorText: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '600',
    color: '#0f172a',
  },
  searchRow: {
    flexDirection: 'row',
    gap: 6,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 10,
    height: 36,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  searchIcon: {
    marginRight: 6,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#0f172a',
  },
  filterTrigger: {
    width: 36,
    height: 36,
    borderRadius: 9,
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
    borderRadius: 8,
    width: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterDotText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: 'bold',
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    paddingHorizontal: 12,
    paddingBottom: 20,
    gap: 6,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 4,
  },
  kpiCard: {
    width: '48.8%',
    backgroundColor: '#ffffff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  kpiPaidCard: {
    borderColor: '#a7f3d0',
  },
  kpiDueCard: {
    borderColor: '#fde68a',
  },
  kpiLabel: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#64748b',
  },
  kpiValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0f172a',
    marginTop: 1,
  },
  emptyBox: {
    padding: 36,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
  },
  emptySubtitle: {
    fontSize: 12,
    color: '#94a3b8',
    textAlign: 'center',
  },
  entryCard: {
    backgroundColor: '#ffffff',
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingVertical: 8,
    paddingHorizontal: 10,
    gap: 5,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  entryDate: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '500',
  },
  statusPlainText: {
    fontSize: 11,
    fontWeight: '600',
  },
  cardSecondRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
  },
  userNameText: {
    fontSize: 13.5,
    fontWeight: 'bold',
    color: '#0f172a',
    flex: 1,
  },
  chipsRow: {
    flexDirection: 'row',
    gap: 4,
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
  },
  orgChip: {
    backgroundColor: '#eff6ff',
  },
  chipText: {
    fontSize: 10,
    color: '#475569',
    fontWeight: '500',
  },
  descriptionText: {
    fontSize: 11.5,
    color: '#64748b',
    lineHeight: 15,
  },
  financialRow: {
    flexDirection: 'row',
    backgroundColor: '#f8fafc',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    paddingVertical: 5,
    paddingHorizontal: 8,
    gap: 6,
  },
  financialCol: {
    flex: 1,
  },
  financialLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: '#94a3b8',
  },
  financialValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
    marginTop: 1,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 5,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  paidDateText: {
    fontSize: 11,
    color: '#64748b',
  },
  paidDateValue: {
    color: '#334155',
    fontWeight: '600',
  },
  detailsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  detailsBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#4f46e5',
  },
  paginationBar: {
    marginTop: 4,
    backgroundColor: '#ffffff',
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 10,
    paddingVertical: 7,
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
  sheetBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  sheetContent: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 18,
    maxHeight: '70%',
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sheetTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  sheetOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 4,
  },
  sheetOptionActive: {
    backgroundColor: '#eff6ff',
  },
  sheetOptionText: {
    fontSize: 14,
    color: '#334155',
  },
  sheetOptionTextActive: {
    color: '#2563eb',
    fontWeight: 'bold',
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
    padding: 18,
    width: '100%',
    maxHeight: '85%',
  },
  filterSheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  filterSheetTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  filterSheetBody: {
    gap: 10,
    paddingBottom: 14,
  },
  filterLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#334155',
    marginTop: 4,
  },
  filterOptionWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  filterSelectChip: {
    paddingVertical: 5,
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
  dateRow: {
    flexDirection: 'row',
    gap: 8,
  },
  dateInput: {
    flex: 1,
    height: 38,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 10,
    fontSize: 12.5,
    color: '#0f172a',
    backgroundColor: '#f8fafc',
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
    flex: 2,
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
