import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Modal,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  Building2,
  Search,
  ChevronDown,
  Check,
  X,
  Eye,
  Archive,
} from 'lucide-react-native';
import { billService } from '@/services/bill.service';
import { organizationService } from '@/services/organization.service';
import { Bill, Organization, OrganizationLedgerResponse } from '@/types';
import { BillDetailsModal } from '@/components/bill-details-modal';
import { formatBDT, formatDate } from '@/utils/currency';

export default function LedgerScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ organization?: string }>();

  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loadingOrgs, setLoadingOrgs] = useState(true);
  const [selectedOrgId, setSelectedOrgId] = useState<string>(
    params.organization || ''
  );
  const [orgPickerVisible, setOrgPickerVisible] = useState(false);

  const [scope, setScope] = useState<'all' | 'false' | 'true'>('all');
  const [search, setSearch] = useState('');

  const [ledger, setLedger] = useState<OrganizationLedgerResponse | null>(null);
  const [loadingLedger, setLoadingLedger] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);

  useEffect(() => {
    if (params.organization) {
      setSelectedOrgId(params.organization);
    }
  }, [params.organization]);

  useEffect(() => {
    async function loadOrgs() {
      try {
        setLoadingOrgs(true);
        const data = await organizationService.getOrganizations();
        setOrganizations(data);
      } catch (err) {
        console.error('Failed to load organizations', err);
      } finally {
        setLoadingOrgs(false);
      }
    }
    loadOrgs();
  }, []);

  const fetchLedger = useCallback(async () => {
    if (!selectedOrgId) {
      setLedger(null);
      setLoadingLedger(false);
      setRefreshing(false);
      return;
    }

    try {
      setLoadingLedger(true);
      const data = await billService.getOrganizationLedger({
        organization: selectedOrgId,
        archived: scope,
        search: search.trim() || undefined,
      });
      setLedger(data);
    } catch (err) {
      console.error('Failed to load ledger', err);
      setLedger(null);
    } finally {
      setLoadingLedger(false);
      setRefreshing(false);
    }
  }, [selectedOrgId, scope, search]);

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

  const selectedOrg = organizations.find((o) => o._id === selectedOrgId);

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Top Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={20} color="#0f172a" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Organization Ledger</Text>
          <Text style={styles.headerSub}>Bills, paid amounts, dues & dates</Text>
        </View>
        <View style={styles.iconPill}>
          <BookOpen size={16} color="#2563eb" />
        </View>
      </View>

      {/* Organization Picker Bar */}
      <View style={styles.controlsBox}>
        <TouchableOpacity
          style={styles.orgPickerBtn}
          onPress={() => setOrgPickerVisible(true)}
        >
          <Briefcase size={16} color="#2563eb" />
          <Text
            style={[
              styles.orgPickerText,
              !selectedOrg && styles.placeholderText,
            ]}
            numberOfLines={1}
          >
            {selectedOrg ? selectedOrg.name : '-- Select Organization --'}
          </Text>
          <ChevronDown size={16} color="#64748b" />
        </TouchableOpacity>

        {selectedOrgId ? (
          <>
            <View style={styles.searchBox}>
              <Search size={15} color="#94a3b8" style={{ marginRight: 6 }} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search user or description..."
                placeholderTextColor="#94a3b8"
                value={search}
                onChangeText={setSearch}
              />
              {search.length > 0 && (
                <TouchableOpacity onPress={() => setSearch('')}>
                  <X size={15} color="#94a3b8" />
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.scopeRow}>
              {(
                [
                  { key: 'all', label: 'All Bills' },
                  { key: 'false', label: 'Active' },
                  { key: 'true', label: 'Archived' },
                ] as const
              ).map((item) => (
                <TouchableOpacity
                  key={item.key}
                  style={[
                    styles.scopeChip,
                    scope === item.key && styles.scopeChipActive,
                  ]}
                  onPress={() => setScope(item.key)}
                >
                  <Text
                    style={[
                      styles.scopeChipText,
                      scope === item.key && styles.scopeChipTextActive,
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        ) : null}
      </View>

      {/* Body */}
      {!selectedOrgId ? (
        <ScrollView contentContainerStyle={styles.emptyOrgContainer}>
          <View style={styles.emptyCircle}>
            <BookOpen size={30} color="#2563eb" />
          </View>
          <Text style={styles.emptyTitle}>Select an Organization</Text>
          <Text style={styles.emptySub}>
            Choose an organization above or tap one below to inspect its bill
            ledger, paid amounts, dues, and paid dates.
          </Text>

          {loadingOrgs ? (
            <ActivityIndicator color="#2563eb" style={{ marginTop: 12 }} />
          ) : (
            <View style={styles.quickOrgsWrap}>
              {organizations.map((org) => (
                <TouchableOpacity
                  key={org._id}
                  style={styles.quickOrgChip}
                  onPress={() => setSelectedOrgId(org._id)}
                >
                  <Briefcase size={13} color="#2563eb" />
                  <Text style={styles.quickOrgText}>{org.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </ScrollView>
      ) : loadingLedger && !refreshing ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#2563eb" />
        </View>
      ) : ledger ? (
        <FlatList
          data={ledger.entries}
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
            <View style={styles.summaryCard}>
              <Text style={styles.summaryTitle}>
                {ledger.organization.name} ({ledger.summary.totalBills}{' '}
                {ledger.summary.totalBills === 1 ? 'bill' : 'bills'})
              </Text>
              <View style={styles.summaryGrid}>
                <View style={styles.summaryCol}>
                  <Text style={styles.summaryLabel}>Bill Total</Text>
                  <Text style={styles.summaryVal}>
                    {formatBDT(ledger.summary.totalBillAmountPaisa)}
                  </Text>
                </View>
                <View style={styles.summaryCol}>
                  <Text style={styles.summaryLabel}>Paid Total</Text>
                  <Text style={[styles.summaryVal, { color: '#4ade80' }]}>
                    {formatBDT(ledger.summary.totalPaidAmountPaisa)}
                  </Text>
                </View>
                <View style={styles.summaryCol}>
                  <Text style={styles.summaryLabel}>Due Total</Text>
                  <Text
                    style={[
                      styles.summaryVal,
                      {
                        color:
                          ledger.summary.totalDueAmountPaisa > 0
                            ? '#fbbf24'
                            : '#4ade80',
                      },
                    ]}
                  >
                    {formatBDT(ledger.summary.totalDueAmountPaisa)}
                  </Text>
                </View>
              </View>
            </View>
          }
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>No ledger entries found</Text>
              <Text style={styles.emptySub}>
                No bills match this organization with the current filters.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.entryCard}>
              <View style={styles.topRow}>
                <Text style={styles.dateText}>{formatDate(item.date)}</Text>
                <View style={styles.badgeGroup}>
                  <View style={styles.statusChip}>
                    <Text style={styles.statusChipText}>{item.status}</Text>
                  </View>
                  {item.isArchived && (
                    <View style={styles.archChip}>
                      <Archive size={10} color="#475569" />
                      <Text style={styles.archChipText}>Archived</Text>
                    </View>
                  )}
                </View>
              </View>

              <Text style={styles.userName}>
                {item.billNumber ? `${item.billNumber} · ` : ''}{item.userName}
              </Text>
              <View style={styles.officeRow}>
                <Building2 size={12} color="#64748b" />
                <Text style={styles.officeText}>
                  {item.office?.name || 'Unknown Office'}
                </Text>
              </View>

              <Text style={styles.descText}>{item.description}</Text>

              <View style={styles.amountsGrid}>
                <View style={styles.amtBox}>
                  <Text style={styles.amtLabel}>Bill Amount</Text>
                  <Text style={styles.amtVal}>
                    {formatBDT(item.amountPaisa)}
                  </Text>
                </View>
                <View style={styles.amtBox}>
                  <Text style={styles.amtLabel}>Paid Amount</Text>
                  <Text style={[styles.amtVal, { color: '#15803d' }]}>
                    {formatBDT(item.paidAmountPaisa)}
                  </Text>
                </View>
                <View style={styles.amtBox}>
                  <Text style={styles.amtLabel}>Due</Text>
                  <Text
                    style={[
                      styles.amtVal,
                      {
                        color:
                          item.dueAmountPaisa > 0 ? '#b45309' : '#15803d',
                      },
                    ]}
                  >
                    {formatBDT(item.dueAmountPaisa)}
                  </Text>
                </View>
                <View style={styles.amtBox}>
                  <Text style={styles.amtLabel}>Paid Date</Text>
                  <Text style={styles.amtVal}>
                    {item.paidDate ? formatDate(item.paidDate) : '—'}
                  </Text>
                </View>
              </View>

              <View style={styles.entryFooter}>
                <TouchableOpacity
                  style={styles.detailsBtn}
                  onPress={() => setSelectedBill(item)}
                >
                  <Eye size={13} color="#4f46e5" />
                  <Text style={styles.detailsBtnText}>Details</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      ) : null}

      {/* Organization Selector Bottom Sheet */}
      <Modal
        visible={orgPickerVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setOrgPickerVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Select Organization</Text>
              <TouchableOpacity onPress={() => setOrgPickerVisible(false)}>
                <X size={20} color="#64748b" />
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
              {organizations.map((org) => (
                <TouchableOpacity
                  key={org._id}
                  style={[
                    styles.sheetRow,
                    selectedOrgId === org._id && styles.sheetRowActive,
                  ]}
                  onPress={() => {
                    setSelectedOrgId(org._id);
                    setOrgPickerVisible(false);
                  }}
                >
                  <Text
                    style={[
                      styles.sheetRowText,
                      selectedOrgId === org._id && styles.sheetRowTextActive,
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
    marginBottom: 10,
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
  iconPill: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlsBox: {
    paddingHorizontal: 16,
    marginBottom: 10,
    gap: 8,
  },
  orgPickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 44,
    backgroundColor: '#ffffff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingHorizontal: 12,
  },
  orgPickerText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#0f172a',
  },
  placeholderText: {
    color: '#94a3b8',
    fontWeight: '500',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 38,
    backgroundColor: '#ffffff',
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#0f172a',
  },
  scopeRow: {
    flexDirection: 'row',
    gap: 6,
  },
  scopeChip: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#ffffff',
    alignItems: 'center',
  },
  scopeChipActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  scopeChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  scopeChipTextActive: {
    color: '#ffffff',
  },
  emptyOrgContainer: {
    padding: 24,
    alignItems: 'center',
    gap: 10,
  },
  emptyCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  emptySub: {
    fontSize: 12.5,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 18,
  },
  quickOrgsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
  },
  quickOrgChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  quickOrgText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#1e293b',
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 10,
  },
  summaryCard: {
    backgroundColor: '#0f172a',
    borderRadius: 14,
    padding: 14,
    gap: 10,
    marginBottom: 4,
  },
  summaryTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#e2e8f0',
  },
  summaryGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  summaryCol: {
    flex: 1,
  },
  summaryLabel: {
    fontSize: 10,
    color: '#94a3b8',
    fontWeight: '600',
  },
  summaryVal: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#ffffff',
    marginTop: 2,
  },
  emptyBox: {
    padding: 36,
    alignItems: 'center',
    gap: 6,
  },
  entryCard: {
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
    gap: 6,
  },
  dateText: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '500',
  },
  badgeGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statusChip: {
    backgroundColor: '#eff6ff',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 5,
  },
  statusChipText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#1d4ed8',
  },
  archChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
  },
  archChipText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#475569',
  },
  userName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  officeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  officeText: {
    fontSize: 11.5,
    color: '#64748b',
  },
  descText: {
    fontSize: 12,
    color: '#334155',
  },
  amountsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 8,
    gap: 8,
  },
  amtBox: {
    width: '47%',
  },
  amtLabel: {
    fontSize: 10,
    color: '#94a3b8',
    fontWeight: '600',
  },
  amtVal: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#0f172a',
    marginTop: 1,
  },
  entryFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  detailsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#c7d2fe',
    backgroundColor: '#eef2ff',
  },
  detailsBtnText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#4f46e5',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '72%',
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
  sheetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 4,
  },
  sheetRowActive: {
    backgroundColor: '#eff6ff',
  },
  sheetRowText: {
    fontSize: 14,
    color: '#334155',
  },
  sheetRowTextActive: {
    color: '#2563eb',
    fontWeight: '700',
  },
});
