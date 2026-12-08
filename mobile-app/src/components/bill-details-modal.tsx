import React from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
} from 'react-native';
import {
  X,
  Calendar,
  CheckCircle2,
  User as UserIcon,
  Building2,
  Briefcase,
  FileText,
  MessageSquare,
  Archive,
  Edit2,
} from 'lucide-react-native';
import { Bill } from '@/types';
import { formatBDT, formatDate } from '@/utils/currency';

interface BillDetailsModalProps {
  bill: Bill | null;
  visible: boolean;
  onClose: () => void;
  onEdit?: (bill: Bill) => void;
  onArchive?: (bill: Bill) => void;
}

export function BillDetailsModal({
  bill,
  visible,
  onClose,
  onEdit,
  onArchive,
}: BillDetailsModalProps) {
  if (!bill) return null;

  const paidPaisa = bill.paidAmountPaisa ?? 0;
  const duePaisa = bill.amountPaisa - paidPaisa;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleWrap}>
              <Text style={styles.title}>Bill Details</Text>
              <View style={styles.badgesRow}>
                <View style={styles.statusPill}>
                  <Text style={styles.statusPillText}>{bill.status}</Text>
                </View>
                {bill.isArchived && (
                  <View style={styles.archivedPill}>
                    <Archive size={11} color="#475569" />
                    <Text style={styles.archivedPillText}>Archived</Text>
                  </View>
                )}
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={20} color="#64748b" />
            </TouchableOpacity>
          </View>

          <ScrollView
            contentContainerStyle={styles.body}
            showsVerticalScrollIndicator={false}
          >
            {/* Financial Summary */}
            <View style={styles.moneyGrid}>
              <View style={styles.moneyBox}>
                <Text style={styles.moneyLabel}>Bill Amount</Text>
                <Text style={styles.moneyVal}>{formatBDT(bill.amountPaisa)}</Text>
              </View>
              <View style={[styles.moneyBox, styles.paidBox]}>
                <Text style={[styles.moneyLabel, { color: '#15803d' }]}>
                  Paid Amount
                </Text>
                <Text style={[styles.moneyVal, { color: '#15803d' }]}>
                  {formatBDT(paidPaisa)}
                </Text>
              </View>
              <View
                style={[
                  styles.moneyBox,
                  duePaisa > 0 ? styles.dueBox : styles.paidBox,
                ]}
              >
                <Text
                  style={[
                    styles.moneyLabel,
                    { color: duePaisa > 0 ? '#b45309' : '#15803d' },
                  ]}
                >
                  Due Amount
                </Text>
                <Text
                  style={[
                    styles.moneyVal,
                    { color: duePaisa > 0 ? '#b45309' : '#15803d' },
                  ]}
                >
                  {formatBDT(duePaisa)}
                </Text>
              </View>
            </View>

            {/* Info Rows */}
            <View style={styles.infoCard}>
              <View style={styles.infoRow}>
                <Calendar size={15} color="#64748b" />
                <View style={styles.infoCol}>
                  <Text style={styles.infoLabel}>Bill Date</Text>
                  <Text style={styles.infoVal}>{formatDate(bill.date)}</Text>
                </View>
              </View>

              <View style={styles.infoRow}>
                <CheckCircle2 size={15} color="#16a34a" />
                <View style={styles.infoCol}>
                  <Text style={styles.infoLabel}>Paid Date</Text>
                  <Text style={styles.infoVal}>
                    {bill.paidDate ? formatDate(bill.paidDate) : 'Not Paid Yet'}
                  </Text>
                </View>
              </View>

              <View style={styles.infoRow}>
                <UserIcon size={15} color="#64748b" />
                <View style={styles.infoCol}>
                  <Text style={styles.infoLabel}>Bill No.</Text>
                  <Text style={styles.infoVal}>{bill.billNumber ? `${bill.billNumber}` : '—'}</Text>
                </View>
              </View>

              <View style={styles.infoRow}>
                <UserIcon size={15} color="#64748b" />
                <View style={styles.infoCol}>
                  <Text style={styles.infoLabel}>User Name (Associate)</Text>
                  <Text style={styles.infoVal}>{bill.userName}</Text>
                </View>
              </View>

              <View style={styles.infoRow}>
                <Building2 size={15} color="#64748b" />
                <View style={styles.infoCol}>
                  <Text style={styles.infoLabel}>Office</Text>
                  <Text style={styles.infoVal}>
                    {bill.office?.name || 'Unknown Office'}
                  </Text>
                </View>
              </View>

              <View style={styles.infoRow}>
                <Briefcase size={15} color="#64748b" />
                <View style={styles.infoCol}>
                  <Text style={styles.infoLabel}>Organization / Vendor</Text>
                  <Text style={styles.infoVal}>
                    {bill.organization?.name || 'Unknown Organization'}
                  </Text>
                </View>
              </View>

              {bill.isArchived && bill.archivedAt && (
                <View style={styles.infoRow}>
                  <Archive size={15} color="#b45309" />
                  <View style={styles.infoCol}>
                    <Text style={styles.infoLabel}>Archived On</Text>
                    <Text style={styles.infoVal}>
                      {formatDate(bill.archivedAt)}
                    </Text>
                  </View>
                </View>
              )}
            </View>

            {/* Description */}
            <View style={styles.textBlock}>
              <View style={styles.blockHeader}>
                <FileText size={14} color="#64748b" />
                <Text style={styles.blockTitle}>Description</Text>
              </View>
              <Text style={styles.blockBody}>{bill.description}</Text>
            </View>

            {/* Comments */}
            <View style={styles.textBlock}>
              <View style={styles.blockHeader}>
                <MessageSquare size={14} color="#64748b" />
                <Text style={styles.blockTitle}>Comments</Text>
              </View>
              <Text style={styles.blockBody}>
                {bill.comments?.trim() ? bill.comments : 'No comments added.'}
              </Text>
            </View>

            <View style={styles.metaRow}>
              <Text style={styles.metaText}>
                Created: {formatDate(bill.createdAt)}
              </Text>
              <Text style={styles.metaText}>
                Updated: {formatDate(bill.updatedAt)}
              </Text>
            </View>
          </ScrollView>

          {/* Footer Buttons */}
          <View style={styles.footer}>
            {bill.status === 'Bill Paid' && !bill.isArchived && onArchive && (
              <TouchableOpacity
                style={[styles.footerBtn, styles.archiveBtn]}
                onPress={() => {
                  onClose();
                  onArchive(bill);
                }}
              >
                <Archive size={14} color="#b45309" />
                <Text style={[styles.footerBtnText, { color: '#b45309' }]}>
                  Archive
                </Text>
              </TouchableOpacity>
            )}
            {onEdit && (
              <TouchableOpacity
                style={[styles.footerBtn, styles.editBtn]}
                onPress={() => {
                  onClose();
                  onEdit(bill);
                }}
              >
                <Edit2 size={14} color="#2563eb" />
                <Text style={[styles.footerBtnText, { color: '#2563eb' }]}>
                  Edit
                </Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.footerBtn, styles.closeFooterBtn]}
              onPress={onClose}
            >
              <Text style={[styles.footerBtnText, { color: '#ffffff' }]}>
                Close
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '88%',
    paddingBottom: Platform.OS === 'ios' ? 28 : 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  headerTitleWrap: {
    flex: 1,
    gap: 6,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  statusPill: {
    backgroundColor: '#eff6ff',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#1d4ed8',
  },
  archivedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  archivedPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  closeBtn: {
    padding: 4,
  },
  body: {
    padding: 18,
    gap: 14,
  },
  moneyGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  moneyBox: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    padding: 10,
  },
  paidBox: {
    backgroundColor: '#f0fdf4',
    borderColor: '#bbf7d0',
  },
  dueBox: {
    backgroundColor: '#fffbeb',
    borderColor: '#fde68a',
  },
  moneyLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#64748b',
    textTransform: 'uppercase',
  },
  moneyVal: {
    fontSize: 13.5,
    fontWeight: 'bold',
    color: '#0f172a',
    marginTop: 4,
  },
  infoCard: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    padding: 12,
    gap: 10,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  infoCol: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 11,
    color: '#64748b',
  },
  infoVal: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#0f172a',
    marginTop: 1,
  },
  textBlock: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    padding: 12,
    gap: 6,
  },
  blockHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  blockTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
  },
  blockBody: {
    fontSize: 13,
    color: '#334155',
    lineHeight: 19,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 4,
  },
  metaText: {
    fontSize: 11,
    color: '#94a3b8',
  },
  footer: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 18,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  footerBtn: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderWidth: 1,
  },
  archiveBtn: {
    backgroundColor: '#fffbeb',
    borderColor: '#fcd34d',
  },
  editBtn: {
    backgroundColor: '#eff6ff',
    borderColor: '#bfdbfe',
  },
  closeFooterBtn: {
    backgroundColor: '#0f172a',
    borderColor: '#0f172a',
  },
  footerBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
