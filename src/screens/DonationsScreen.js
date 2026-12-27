import { useVisits } from '../context/visits';
import React, { useContext } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  RefreshControl
} from 'react-native';
import { UserContext } from '../context/UserContext';
import { ref, remove } from 'firebase/database';
import useLiveList from '../context/useLiveList';
import { database } from '../firebase/firebaseConfig';
import { Ionicons } from '@expo/vector-icons';
import moment from 'moment';
import 'moment/locale/ar';

moment.locale('ar');

export default function DonationsScreen({ navigation }) {
  const { userId, userName, bloodType } = useContext(UserContext);
  const { rows, loading, refreshing, refresh, error } = useLiveList('donations', 'userId', userId);
  const { records, cancelVisit } = useVisits(userId);
  const visits = records.map(item => ({ ...item, donorName: userName, bloodType }));
  const donations = [...visits, ...rows.map(row => ({ ...row, localVisit: false }))].sort((a, b) =>
    (b.createdAt || Date.parse(b.date) || 0) - (a.createdAt || Date.parse(a.date) || 0));

  const handleCancelAppointment = (item) => {
    Alert.alert(
      "إلغاء الموعد",
      "هل أنت متأكد أنك تريد إلغاء هذا الموعد؟",
      [
        {
          text: "تراجع",
          style: "cancel"
        },
        {
          text: "تأكيد الإلغاء",
          onPress: () => item.localVisit
            ? cancelVisit(item.id).catch(() => Alert.alert('تعذّر إلغاء الزيارة'))
            : cancelDonation(item.id),
          style: "destructive"
        }
      ]
    );
  };

  const cancelDonation = async (donationId) => {
    try {
      const donationRef = ref(database, `donations/${donationId}`);
      await remove(donationRef);
      Alert.alert("تم الإلغاء", "تم إلغاء الموعد بنجاح");
    } catch (error) {
      console.error("Error canceling donation:", error);
      Alert.alert("خطأ", "حدث خطأ أثناء محاولة الإلغاء");
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'approved': return '#14734e';
      case 'rejected':
      case 'Rejected': return '#b02946';
      case 'pending': return '#925006';
      default: return '#607D8B';
    }
  };

  const getUrgencyColor = (urgency) => {
    switch(urgency) {
      case 'عاجل جدًا': return '#b02946';
      case 'عاجل': return '#99520a';
      case 'عادي': return '#14734e';
      default: return '#607d8b';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) {
      return "غير محدد";
    }

    const parsedDate = moment(dateString);
    if (!parsedDate.isValid()) {
      return 'غير محدد';
    }

    return parsedDate.format('DD MMMM YYYY، h:mm a');
  };

  const renderDonationItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={[styles.urgencyBadge, {backgroundColor: getUrgencyColor(item.urgency)}]}>
          <Text style={styles.urgencyText}>{item.urgency}</Text>
        </View>
        <Text style={styles.dateText}>{formatDate(item.createdAt || item.date)}</Text>
      </View>

      <View style={styles.cardBody}>
        <View style={styles.infoRow}>
          <Ionicons name="person" size={18} color="#096980" />
          <Text style={styles.infoText}>المتبرع: {item.donorName}</Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="water" size={18} color="#096980" />
          <Text style={styles.infoText}>فصيلة الدم: {item.bloodType}</Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="location" size={18} color="#096980" />
          <Text style={styles.infoText}>المكان: {item.location}</Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="time" size={18} color="#096980" />
          <Text style={styles.infoText}>الوقت: {item.time}</Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="barcode" size={18} color="#096980" />
          <Text style={styles.infoText}>{item.localVisit ? 'رقم الزيارة' : 'رقم التذكرة'}: {item.ticketCode}</Text>
        </View>

        <View style={[styles.statusBadge, {backgroundColor: getStatusColor(item.status)}]}>
          <Text style={styles.statusText}>الحالة: {({ planned: 'محفوظ على الجهاز', pending: 'قيد المراجعة', approved: 'مقبول', rejected: 'مرفوض', Rejected: 'مرفوض' })[item.status] || item.status || 'غير محددة'}</Text>
        </View>
      </View>

      {(item.localVisit || item.status === 'pending') && (
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => handleCancelAppointment(item)}
        >
          <Ionicons name="close-circle" size={20} color="#f44336" />
          <Text style={styles.cancelButtonText}>إلغاء الموعد</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  if (loading && !visits.length) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#096980" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={donations}
        renderItem={renderDonationItem}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="water" size={60} color="#ddd" />
            <Text style={styles.emptyText}>{error ? 'تعذّر تحميل السجل. اسحب للتحديث.' : 'لا توجد تبرعات مسجلة'}</Text>
          </View>
        }
        contentContainerStyle={donations.length === 0 && styles.emptyListContainer}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f6fa',
    padding: 15,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    paddingBottom: 10,
  },
  urgencyBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 15,
  },
  urgencyText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  dateText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'right',
  },
  cardBody: {
    paddingTop: 5,
  },
  infoRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    marginVertical: 5,
  },
  infoText: {
    fontSize: 16,
    color: '#333',
    marginRight: 8,
  },
  statusBadge: {
    padding: 8,
    borderRadius: 8,
    marginTop: 10,
    alignSelf: 'flex-start',
  },
  statusText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    color: '#888',
    marginVertical: 20,
    textAlign: 'center',
  },
  emptyListContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  cancelButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 15,
    padding: 10,
    borderWidth: 1,
    borderColor: '#f44336',
    borderRadius: 8,
  },
  cancelButtonText: {
    color: '#f44336',
    fontWeight: 'bold',
    marginRight: 8,
  },
});
