import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';

interface PaginationBarProps {
  page: number;
  totalPages: number;
  totalCount: number;
  pageSize: number;
  itemLabel?: string;
  onPageChange: (page: number) => void;
}

export function PaginationBar({
  page,
  totalPages,
  totalCount,
  pageSize,
  itemLabel = 'bills',
  onPageChange,
}: PaginationBarProps) {
  if (totalCount === 0) return null;

  const startItem = (page - 1) * pageSize + 1;
  const endItem = Math.min(page * pageSize, totalCount);

  return (
    <View style={styles.container}>
      <Text style={styles.summaryText}>
        Showing <Text style={styles.bold}>{startItem}–{endItem}</Text> of{' '}
        <Text style={styles.bold}>{totalCount}</Text> {itemLabel}
      </Text>

      <View style={styles.controlsRow}>
        <TouchableOpacity
          style={[styles.navBtn, page <= 1 && styles.navBtnDisabled]}
          onPress={() => onPageChange(Math.max(1, page - 1))}
          disabled={page <= 1}
        >
          <ChevronLeft size={15} color={page <= 1 ? '#cbd5e1' : '#334155'} />
          <Text
            style={[styles.navBtnText, page <= 1 && styles.navBtnTextDisabled]}
          >
            Prev
          </Text>
        </TouchableOpacity>

        <Text style={styles.pageIndicator}>
          Page {page} / {totalPages}
        </Text>

        <TouchableOpacity
          style={[styles.navBtn, page >= totalPages && styles.navBtnDisabled]}
          onPress={() => onPageChange(Math.min(totalPages, page + 1))}
          disabled={page >= totalPages}
        >
          <Text
            style={[
              styles.navBtnText,
              page >= totalPages && styles.navBtnTextDisabled,
            ]}
          >
            Next
          </Text>
          <ChevronRight
            size={15}
            color={page >= totalPages ? '#cbd5e1' : '#334155'}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 12,
    marginTop: 6,
    gap: 10,
    alignItems: 'center',
  },
  summaryText: {
    fontSize: 12,
    color: '#64748b',
  },
  bold: {
    fontWeight: '700',
    color: '#0f172a',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    gap: 10,
  },
  navBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#f8fafc',
  },
  navBtnDisabled: {
    opacity: 0.5,
    borderColor: '#e2e8f0',
  },
  navBtnText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#334155',
  },
  navBtnTextDisabled: {
    color: '#94a3b8',
  },
  pageIndicator: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#2563eb',
  },
});
