import React from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  X,
  Building2,
  Briefcase,
  Calendar,
  CalendarCheck2,
  User,
  FileText,
  MessageSquare,
  CheckCircle2,
  Clock,
  Send,
  Archive,
  ArchiveRestore,
  Edit2,
} from 'lucide-react-native';
import { Bill, BillStatus } from '@/types';
import { formatBDT, formatDate } from '@/utils/currency';

interface BillDetailsModalProps {
  bill: Bill | null;
  visible: boolean;
  onClose: () => void;
  onArchive?: (bill: Bill) => void;
  onUnarchive?: (bill: Bill) => void;
  showEditButton?: boolean;
}

function renderStatusBadge(status: BillStatus) {
  switch (status) {
    case 'Bill Paid':
      return (
        <View style={[styles.badge, { backgroundColor: '#dcfce7' }]}>
          <CheckCircle2 size={12} color="#15803d" />
          <Text style={[styles.badgeText, { color: '#15803d' }]}>Bill Paid</Text>
        </View>
      );
    case 'Bill Submit To Accounts':
      return (
        <View style={[styles.badge, { backgroundColor: '#dbeafe' }]}>
          <Send size={12} color="#1d4ed8" />
          <Text style={[styles.badgeText, { color: '#1d4ed8' }]}>Submitted</Text>
        </View>
      );
    case 'Note Initiate':
      return (
        <View style={[styles.badge, { backgroundColor: '#fef3c7' }]}>
          <Clock size={12} color="#b45309" />
          <Text style={[styles.badgeText, { color: '#b45309' }]}>
            Note Initiate
          </Text>
        </View>
      );
    case 'Note Not Given':
    default:
      return (
        <View style={[styles.badge, { backgroundColor: '#f1f5f9' }]}>
          <FileText size={12} color="#475569" />
          <Text style={[styles.badgeText, { color: '#475569' }]}>
            Note Not Given
          </Text>
        </View>
      );
  }
}

export function BillDetailsModal({
  bill,
  visible,
  onClose,
  onArchive,
  onUnarchive,
  showEditButton = true,
}: BillDetailsModalProps) {
  const router = useRouter();

  if (!bill) return null;

  const paidAmountPaisa = bill.paidAmountPaisa ?? 0;
  const duePaisa = bill.amountPaisa - paidAmountPaisa;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Text style={styles.title}>Bill Details</Text>
              <View style={styles.badgesRow}>
                {renderStatusBadge(bill.status)}
                {bill.isArchived && (
                  <View style={[styles.badge, { backgroundColor: '#1e293b' }]}>
                    <Archive size={11} color="#ffffff" />
                    <Text style={[styles.badgeText, { color: '#ffffff' }]}>
                      Archived
                    </Text>
                  </View>
                )}
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeIconBtn}>
              <X size={20} color="#64748b" />
            </TouchableOpacity>
          </View>

          <ScrollView
            contentContainerStyle={styles.body}
            showsVerticalScrollIndicator={false}
          >
            {/* Financial Summary */}
            <View style={styles.amountRow}>
              <View style={styles.amountBox}>
                <Text style={styles.amountLabel}>BILL AMOUNT</Text>
                <Text style={styles.amountValue}>
                  {formatBDT(bill.amountPaisa)}
                </Text>
              </View>
              <View style={[styles.amountBox, styles.paidBox]}>
                <Text style={[styles.amountLabel, { color: '#047857' }]}>
                  PAID
                </Text>
                <Text style={[styles.amountValue, { color: '#047857' }]}>
                  {formatBDT(paidAmountPaisa)}
                </Text>
              </View>
              <View
                style={[
                  styles.amountBox,
                  duePaisa > 0 ? styles.dueBoxActive : undefined,
                ]}
              >
                <Text
                  style={[
                    styles.amountLabel,
                    duePaisa > 0 ? { color: '#b45309' } : undefined,
                  ]}
                >
                  DUE
                </Text>
                <Text
                  style={[
                    styles.amountValue,
                    duePaisa > 0 ? { color: '#b45309' } : undefined,
                  ]}
                >
                  {formatBDT(duePaisa)}
                </Text>
              </View>
            </View>

            {/* Info Grid */}
            <View style={styles.infoGrid}>
              <View style={styles.infoItem}>
                <View style={styles.infoLabelRow}>
                  <Calendar size={12} color="#94a3b8" />
                  <Text style={styles.infoLabel}>Bill Date</Text>
                </View>
                <Text style={styles.infoValue}>{formatDate(bill.date)}</Text>
              </View>

              <View style={styles.infoItem}>
                <View style={styles.infoLabelRow}>
                  <CalendarCheck2 size={12} color="#94a3b8" />
                  <Text style={styles.infoLabel}>Paid Date</Text>
                </View>
                <Text style={styles.infoValue}>
                  {bill.paidDate ? formatDate(bill.paidDate) : '—'}
                </Text>
              </View>

              <View style={styles.infoItem}>
                <View style={styles.infoLabelRow}>
                  <User size={12} color="#94a3b8" />
                  <Text style={styles.infoLabel}>User Name</Text>
                </View>
                <Text style={styles.infoValue}>{bill.userName}</Text>
              </View>

              <View style={styles.infoItem}>
                <View style={styles.infoLabelRow}>
                  <Building2 size={12} color="#94a3b8" />
                  <Text style={styles.infoLabel}>Office</Text>
                </View>
                <Text style={styles.infoValue}>
                  {bill.office?.name || 'Unknown Office'}
                </Text>
              </View>

              <View style={[styles.infoItem, styles.infoItemFull]}>
                <View style={styles.infoLabelRow}>
                  <Briefcase size={12} color="#94a3b8" />
                  <Text style={styles.infoLabel}>Organization / Vendor</Text>
                </View>
                <Text style={styles.infoValue}>
                  {bill.organization?.name || 'Unknown Organization'}
                </Text>
              </View>

              {bill.isArchived && bill.archivedAt && (
                <View style={[styles.infoItem, styles.infoItemFull]}>
                  <View style={styles.infoLabelRow}>
                    <Archive size={12} color="#94a3b8" />
                    <Text style={styles.infoLabel}>Archived On</Text>
                  </View>
                  <Text style={styles.infoValue}>
                    {formatDate(bill.archivedAt)}
                  </Text>
                </View>
              )}
            </View>

            {/* Description */}
            <View style={styles.textSection}>
              <View style={styles.infoLabelRow}>
                <FileText size={12} color="#94a3b8" />
                <Text style={styles.infoLabel}>Description</Text>
              </View>
              <View style={styles.textBox}>
                <Text style={styles.textBoxValue}>{bill.description}</Text>
              </View>
            </View>

            {/* Comments */}
            <View style={styles.textSection}>
              <View style={styles.infoLabelRow}>
                <MessageSquare size={12} color="#94a3b8" />
                <Text style={styles.infoLabel}>Internal Comments</Text>
              </View>
              <View style={styles.textBox}>
                <Text style={styles.textBoxMuted}>
                  {bill.comments?.trim()
                    ? bill.comments
                    : 'No internal comments.'}
                </Text>
              </View>
            </View>

            {/* Timestamps */}
            <View style={styles.timestampsRow}>
              <Text style={styles.timestampText}>
                Created: {formatDate(bill.createdAt)}
              </Text>
              <Text style={styles.timestampText}>
                Updated: {formatDate(bill.updatedAt)}
              </Text>
            </View>
          </ScrollView>

          {/* Footer Actions */}
          <View style={styles.footer}>
            {!bill.isArchived && bill.status === 'Bill Paid' && onArchive && (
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

            {bill.isArchived && onUnarchive && (
              <TouchableOpacity
                style={[styles.footerBtn, styles.restoreBtn]}
                onPress={() => {
                  onClose();
                  onUnarchive(bill);
                }}
              >
                <ArchiveRestore size={14} color="#1d4ed8" />
                <Text style={[styles.footerBtnText, { color: '#1d4ed8' }]}>
                  Restore
                </Text>
              </TouchableOpacity>
            )}

            {showEditButton && (
              <TouchableOpacity
                style={[styles.footerBtn, styles.editBtn]}
                onPress={() => {
                  onClose();
                  router.push(`/bills/${bill._id}`);
                }}
              >
                <Edit2 size={14} color="#334155" />
                <Text style={[styles.footerBtnText, { color: '#334155' }]}>
                  Edit
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[styles.footerBtn, styles.closeBtn]}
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
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '88%',
    paddingTop: 14,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  headerLeft: {
    flex: 1,
    gap: 6,
  },
  title: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  closeIconBtn: {
    padding: 4,
  },
  body: {
    paddingVertical: 12,
    gap: 12,
  },
  amountRow: {
    flexDirection: 'row',
    gap: 8,
  },
  amountBox: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  paidBox: {
    backgroundColor: '#ecfdf5',
    borderColor: '#a7f3d0',
  },
  dueBoxActive: {
    backgroundColor: '#fffbeb',
    borderColor: '#fde68a',
  },
  amountLabel: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#64748b',
  },
  amountValue: {
    fontSize: 13.5,
    fontWeight: 'bold',
    color: '#0f172a',
    marginTop: 2,
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  infoItem: {
    width: '47%',
    gap: 2,
  },
  infoItemFull: {
    width: '100%',
  },
  infoLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  infoLabel: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 13,
    color: '#0f172a',
    fontWeight: '600',
  },
  textSection: {
    gap: 4,
  },
  textBox: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    padding: 10,
  },
  textBoxValue: {
    fontSize: 13,
    color: '#334155',
    lineHeight: 18,
  },
  textBoxMuted: {
    fontSize: 12.5,
    color: '#64748b',
    lineHeight: 17,
  },
  timestampsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  timestampText: {
    fontSize: 11,
    color: '#94a3b8',
  },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  footerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  archiveBtn: {
    backgroundColor: '#fffbeb',
    borderColor: '#fcd34d',
  },
  restoreBtn: {
    backgroundColor: '#eff6ff',
    borderColor: '#93c5fd',
  },
  editBtn: {
    backgroundColor: '#ffffff',
    borderColor: '#cbd5e1',
  },
  closeBtn: {
    backgroundColor: '#0f172a',
    borderColor: '#0f172a',
  },
  footerBtnText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
});
