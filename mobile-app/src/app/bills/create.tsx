import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Modal,
  Alert,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Plus,
  Building2,
  Briefcase,
  X,
  Check,
} from 'lucide-react-native';
import { billService } from '@/services/bill.service';
import { officeService } from '@/services/office.service';
import { organizationService } from '@/services/organization.service';
import { Office, Organization, BillStatus } from '@/types';
import { bdtToPaisa, formatBDT, toInputDate } from '@/utils/currency';

export default function CreateBillScreen() {
  const router = useRouter();

  // Form Fields
  const [date, setDate] = useState(toInputDate(new Date()));
  const [userName, setUserName] = useState('');
  const [officeId, setOfficeId] = useState('');
  const [orgId, setOrgId] = useState('');
  const [description, setDescription] = useState('');
  const [amountBdt, setAmountBdt] = useState('');
  const [paidAmountBdt, setPaidAmountBdt] = useState('');
  const [paidDate, setPaidDate] = useState('');
  const [status, setStatus] = useState<BillStatus>('Note Not Given');
  const [comments, setComments] = useState('');

  // Options State
  const [offices, setOffices] = useState<Office[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Quick Add Office Modal
  const [officeModalVisible, setOfficeModalVisible] = useState(false);
  const [newOfficeName, setNewOfficeName] = useState('');
  const [addingOffice, setAddingOffice] = useState(false);

  // Quick Add Org Modal
  const [orgModalVisible, setOrgModalVisible] = useState(false);
  const [newOrgName, setNewOrgName] = useState('');
  const [addingOrg, setAddingOrg] = useState(false);

  // Option Picker Modal State
  const [pickerType, setPickerType] = useState<'office' | 'organization' | 'status' | null>(null);

  useEffect(() => {
    async function loadOptions() {
      try {
        setLoadingOptions(true);
        const [officesData, orgsData] = await Promise.all([
          officeService.getOffices(),
          organizationService.getOrganizations(),
        ]);
        setOffices(officesData);
        setOrganizations(orgsData);
      } catch (err: unknown) {
        console.error('Failed to load options', err);
      } finally {
        setLoadingOptions(false);
      }
    }
    loadOptions();
  }, []);

  const handleQuickAddOffice = async () => {
    if (!newOfficeName.trim()) {
      Alert.alert('Validation Error', 'Office name cannot be empty.');
      return;
    }
    setAddingOffice(true);
    try {
      const created = await officeService.createOffice(newOfficeName.trim());
      setOffices((prev) => [...prev, created]);
      setOfficeId(created._id);
      setNewOfficeName('');
      setOfficeModalVisible(false);
      Alert.alert('Success', `Office "${created.name}" created and selected!`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to create office';
      Alert.alert('Error', msg);
    } finally {
      setAddingOffice(false);
    }
  };

  const handleQuickAddOrg = async () => {
    if (!newOrgName.trim()) {
      Alert.alert('Validation Error', 'Organization name cannot be empty.');
      return;
    }
    setAddingOrg(true);
    try {
      const created = await organizationService.createOrganization(newOrgName.trim());
      setOrganizations((prev) => [...prev, created]);
      setOrgId(created._id);
      setNewOrgName('');
      setOrgModalVisible(false);
      Alert.alert('Success', `Organization "${created.name}" created and selected!`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to create organization';
      Alert.alert('Error', msg);
    } finally {
      setAddingOrg(false);
    }
  };

  const handleSubmit = async () => {
    if (!date.trim()) {
      Alert.alert('Validation Error', 'Date is required.');
      return;
    }
    if (!userName.trim()) {
      Alert.alert('Validation Error', 'User name (associate person) is required.');
      return;
    }
    if (!officeId) {
      Alert.alert('Validation Error', 'Please select an office.');
      return;
    }
    if (!orgId) {
      Alert.alert('Validation Error', 'Please select an organization.');
      return;
    }
    if (!description.trim()) {
      Alert.alert('Validation Error', 'Description is required.');
      return;
    }
    const numAmount = parseFloat(amountBdt);
    if (isNaN(numAmount) || numAmount <= 0) {
      Alert.alert('Validation Error', 'Please enter a valid amount greater than 0.');
      return;
    }
    const numPaidAmount = paidAmountBdt.trim() === '' ? 0 : parseFloat(paidAmountBdt);
    if (isNaN(numPaidAmount) || numPaidAmount < 0) {
      Alert.alert('Validation Error', 'Paid amount cannot be negative.');
      return;
    }
    let formattedPaidDate: string | null = null;
    if (paidDate.trim()) {
      const parsedPaidDate = new Date(paidDate.trim());
      if (isNaN(parsedPaidDate.getTime())) {
        Alert.alert('Validation Error', 'Please enter a valid paid date (YYYY-MM-DD).');
        return;
      }
      formattedPaidDate = parsedPaidDate.toISOString();
    }

    setSubmitting(true);
    try {
      await billService.createBill({
        date: new Date(date).toISOString(),
        userName: userName.trim(),
        office: officeId,
        organization: orgId,
        description: description.trim(),
        amount: numAmount,
        paidAmount: numPaidAmount,
        paidDate: formattedPaidDate,
        status,
        comments: comments.trim() || undefined,
      });

      Alert.alert('Success', 'Bill created successfully!', [
        { text: 'OK', onPress: () => router.replace('/(tabs)/bills') },
      ]);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to create bill';
      Alert.alert('Error', msg);
    } finally {
      setSubmitting(false);
    }
  };

  const selectedOffice = offices.find((o) => o._id === officeId);
  const selectedOrg = organizations.find((o) => o._id === orgId);

  const safeAmount = Number.isFinite(parseFloat(amountBdt))
    ? parseFloat(amountBdt)
    : 0;
  const safePaidAmount = Number.isFinite(parseFloat(paidAmountBdt))
    ? parseFloat(paidAmountBdt)
    : 0;
  const duePreviewPaisa = bdtToPaisa(safeAmount) - bdtToPaisa(safePaidAmount);

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 10 : 0}
        style={styles.keyboardView}
      >
        {/* Top Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <ArrowLeft size={20} color="#0f172a" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>New Bill</Text>
          <View style={{ width: 32 }} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>
            {/* Bill Date */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Bill Date (YYYY-MM-DD) *</Text>
              <TextInput
                style={styles.input}
                value={date}
                onChangeText={setDate}
                placeholder="2026-11-12"
                placeholderTextColor="#94a3b8"
              />
            </View>

            {/* Associate Person Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>User Name (Bill Associate) *</Text>
              <TextInput
                style={styles.input}
                value={userName}
                onChangeText={setUserName}
                placeholder="Person or staff claiming bill"
                placeholderTextColor="#94a3b8"
              />
            </View>

            {/* Office Dynamic Picker */}
            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>Office *</Text>
                <TouchableOpacity
                  onPress={() => setOfficeModalVisible(true)}
                  style={styles.addInlineBtn}
                >
                  <Plus size={12} color="#2563eb" />
                  <Text style={styles.addInlineText}>Add Office</Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity
                style={styles.pickerSelector}
                onPress={() => setPickerType('office')}
              >
                <Building2 size={16} color="#64748b" />
                <Text
                  style={[
                    styles.pickerSelectorText,
                    !selectedOffice && styles.placeholderText,
                  ]}
                >
                  {selectedOffice ? selectedOffice.name : '-- Select Office --'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Organization Dynamic Picker */}
            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>Organization / Vendor *</Text>
                <TouchableOpacity
                  onPress={() => setOrgModalVisible(true)}
                  style={styles.addInlineBtn}
                >
                  <Plus size={12} color="#2563eb" />
                  <Text style={styles.addInlineText}>Add Organization</Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity
                style={styles.pickerSelector}
                onPress={() => setPickerType('organization')}
              >
                <Briefcase size={16} color="#64748b" />
                <Text
                  style={[
                    styles.pickerSelectorText,
                    !selectedOrg && styles.placeholderText,
                  ]}
                >
                  {selectedOrg ? selectedOrg.name : '-- Select Organization --'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Amount */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Amount in BDT (৳) *</Text>
              <TextInput
                style={styles.input}
                value={amountBdt}
                onChangeText={setAmountBdt}
                placeholder="0.00"
                placeholderTextColor="#94a3b8"
                keyboardType="numeric"
              />
            </View>

            {/* Paid Amount */}
            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>Paid Amount in BDT (৳)</Text>
                {safeAmount > 0 && (
                  <Text
                    style={[
                      styles.dueHintText,
                      duePreviewPaisa > 0
                        ? styles.dueHintAmber
                        : duePreviewPaisa === 0
                          ? styles.dueHintGreen
                          : styles.dueHintBlue,
                    ]}
                  >
                    {duePreviewPaisa > 0
                      ? `Due: ${formatBDT(duePreviewPaisa)}`
                      : duePreviewPaisa === 0
                        ? 'Fully Paid'
                        : `Overpaid: ${formatBDT(Math.abs(duePreviewPaisa))}`}
                  </Text>
                )}
              </View>
              <TextInput
                style={styles.input}
                value={paidAmountBdt}
                onChangeText={setPaidAmountBdt}
                placeholder="0.00"
                placeholderTextColor="#94a3b8"
                keyboardType="numeric"
              />
            </View>

            {/* Paid Date */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Paid Date (YYYY-MM-DD)</Text>
              <TextInput
                style={styles.input}
                value={paidDate}
                onChangeText={setPaidDate}
                placeholder="YYYY-MM-DD (Optional)"
                placeholderTextColor="#94a3b8"
              />
            </View>

            {/* Workflow Status */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Workflow Status *</Text>
              <TouchableOpacity
                style={styles.pickerSelector}
                onPress={() => setPickerType('status')}
              >
                <Text style={styles.pickerSelectorText}>{status}</Text>
              </TouchableOpacity>
            </View>

            {/* Description */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Description *</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={description}
                onChangeText={setDescription}
                placeholder="What was this expense for?"
                placeholderTextColor="#94a3b8"
                multiline
                numberOfLines={3}
              />
            </View>

            {/* Comments */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Comments (Optional)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={comments}
                onChangeText={setComments}
                placeholder="Internal approval notes or remarks..."
                placeholderTextColor="#94a3b8"
                multiline
                numberOfLines={2}
              />
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              style={[styles.submitButton, submitting && styles.buttonDisabled]}
              onPress={handleSubmit}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color="#ffffff" size="small" />
              ) : (
                <Text style={styles.submitButtonText}>Save Bill</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Select Picker Bottom Sheet */}
      <Modal
        visible={pickerType !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setPickerType(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.sheetContent}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>
                {pickerType === 'office'
                  ? 'Select Office'
                  : pickerType === 'organization'
                  ? 'Select Organization'
                  : 'Select Status'}
              </Text>
              <TouchableOpacity onPress={() => setPickerType(null)}>
                <X size={20} color="#64748b" />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={{ paddingBottom: 16 }}>
              {pickerType === 'office' &&
                offices.map((o) => (
                  <TouchableOpacity
                    key={o._id}
                    style={[
                      styles.sheetOption,
                      officeId === o._id && styles.sheetOptionActive,
                    ]}
                    onPress={() => {
                      setOfficeId(o._id);
                      setPickerType(null);
                    }}
                  >
                    <Text
                      style={[
                        styles.sheetOptionText,
                        officeId === o._id && styles.sheetOptionTextActive,
                      ]}
                    >
                      {o.name}
                    </Text>
                    {officeId === o._id && <Check size={16} color="#2563eb" />}
                  </TouchableOpacity>
                ))}

              {pickerType === 'organization' &&
                organizations.map((org) => (
                  <TouchableOpacity
                    key={org._id}
                    style={[
                      styles.sheetOption,
                      orgId === org._id && styles.sheetOptionActive,
                    ]}
                    onPress={() => {
                      setOrgId(org._id);
                      setPickerType(null);
                    }}
                  >
                    <Text
                      style={[
                        styles.sheetOptionText,
                        orgId === org._id && styles.sheetOptionTextActive,
                      ]}
                    >
                      {org.name}
                    </Text>
                    {orgId === org._id && <Check size={16} color="#2563eb" />}
                  </TouchableOpacity>
                ))}

              {pickerType === 'status' &&
                (
                  [
                    'Note Not Given',
                    'Note Initiate',
                    'Bill Submit To Accounts',
                    'Bill Paid',
                  ] as BillStatus[]
                ).map((st) => (
                  <TouchableOpacity
                    key={st}
                    style={[
                      styles.sheetOption,
                      status === st && styles.sheetOptionActive,
                    ]}
                    onPress={() => {
                      setStatus(st);
                      setPickerType(null);
                    }}
                  >
                    <Text
                      style={[
                        styles.sheetOptionText,
                        status === st && styles.sheetOptionTextActive,
                      ]}
                    >
                      {st}
                    </Text>
                    {status === st && <Check size={16} color="#2563eb" />}
                  </TouchableOpacity>
                ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Quick Add Office Modal */}
      <Modal
        visible={officeModalVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setOfficeModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalBackdrop}
        >
          <View style={styles.quickAddDialog}>
            <Text style={styles.dialogTitle}>Add New Office</Text>
            <TextInput
              style={styles.dialogInput}
              placeholder="e.g. Dhaka Branch, HQ"
              placeholderTextColor="#94a3b8"
              value={newOfficeName}
              onChangeText={setNewOfficeName}
              autoFocus
            />
            <View style={styles.dialogButtons}>
              <TouchableOpacity
                style={styles.dialogCancelBtn}
                onPress={() => setOfficeModalVisible(false)}
              >
                <Text style={styles.dialogCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.dialogAddBtn}
                onPress={handleQuickAddOffice}
                disabled={addingOffice}
              >
                {addingOffice ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <Text style={styles.dialogAddText}>Add & Select</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Quick Add Org Modal */}
      <Modal
        visible={orgModalVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setOrgModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalBackdrop}
        >
          <View style={styles.quickAddDialog}>
            <Text style={styles.dialogTitle}>Add New Organization</Text>
            <TextInput
              style={styles.dialogInput}
              placeholder="e.g. Walton, Aarong"
              placeholderTextColor="#94a3b8"
              value={newOrgName}
              onChangeText={setNewOrgName}
              autoFocus
            />
            <View style={styles.dialogButtons}>
              <TouchableOpacity
                style={styles.dialogCancelBtn}
                onPress={() => setOrgModalVisible(false)}
              >
                <Text style={styles.dialogCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.dialogAddBtn}
                onPress={handleQuickAddOrg}
                disabled={addingOrg}
              >
                {addingOrg ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <Text style={styles.dialogAddText}>Add & Select</Text>
                )}
              </TouchableOpacity>
            </View>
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
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    marginBottom: 8,
  },
  backButton: {
    padding: 6,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  scrollContent: {
    padding: 12,
    paddingBottom: 220,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 10,
  },
  inputGroup: {
    gap: 4,
  },
  dueHintText: {
    fontSize: 11,
    fontWeight: '600',
  },
  dueHintAmber: {
    color: '#d97706',
  },
  dueHintGreen: {
    color: '#059669',
  },
  dueHintBlue: {
    color: '#2563eb',
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
  },
  addInlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  addInlineText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#2563eb',
  },
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    color: '#0f172a',
    backgroundColor: '#f8fafc',
  },
  textArea: {
    height: 72,
    textAlignVertical: 'top',
    paddingTop: 8,
  },
  pickerSelector: {
    height: 44,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 12,
    backgroundColor: '#f8fafc',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pickerSelectorText: {
    fontSize: 14,
    color: '#0f172a',
    flex: 1,
  },
  placeholderText: {
    color: '#94a3b8',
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
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  sheetContent: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '70%',
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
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
    paddingVertical: 12,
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
  quickAddDialog: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 24,
    marginBottom: 120,
    gap: 12,
  },
  dialogTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  dialogInput: {
    height: 44,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    color: '#0f172a',
  },
  dialogButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  dialogCancelBtn: {
    flex: 1,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialogCancelText: {
    fontSize: 13,
    color: '#475569',
    fontWeight: '600',
  },
  dialogAddBtn: {
    flex: 1,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#2563eb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialogAddText: {
    fontSize: 13,
    color: '#ffffff',
    fontWeight: '600',
  },
});

