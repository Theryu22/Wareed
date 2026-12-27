import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { ref, onValue, update, get } from 'firebase/database';
import { getAuth } from 'firebase/auth';
import { database } from '../firebase/firebaseConfig';
import { Ionicons } from '@expo/vector-icons';

const STATUS_OPTIONS = {
  approved: { label: 'مقبول', color: '#14734e', icon: 'checkmark-circle' },
  rejected: { label: 'مرفوض', color: '#b02946', icon: 'close-circle' },
  pending: { label: 'معلّق', color: '#925006', icon: 'time-outline' }
};

const AdminDonationsScreen = ({ navigation, route }) => {
  const [donations, setDonations] = useState([]);
  const [filter, setFilter] = useState(route.params?.filter || 'all');
  useEffect(() => { setFilter(route.params?.filter || 'all'); }, [route.params]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [error, setError] = useState(null);

  const auth = getAuth();

  useEffect(() => {
    let active = true;
    let detach;
    const checkAdminStatus = async () => {
      try {
        const user = auth.currentUser;
        if (!user) {
          setError('سجّل دخولك لعرض الطلبات');
          setLoading(false);
          return;
        }

        const userRef = ref(database, `users/${user.uid}/isAdmin`);
        const snapshot = await get(userRef);

        if (snapshot.exists() && snapshot.val() === true) {
          if (active) detach = fetchDonations();
        } else {
          setError('تحتاج إلى صلاحية الإدارة');
          setLoading(false);
        }
      } catch (err) {
        console.error('Admin check failed:', err);
        setError('تعذر التحقق من صلاحية الإدارة');
        setLoading(false);
      }
    };

    const fetchDonations = () => {
      const donationsRef = ref(database, 'donations');

      const unsubscribe = onValue(donationsRef, (snapshot) => {
        if (!snapshot.exists()) {
          setDonations([]);
          setLoading(false);
          setError(null);
          return;
        }

        try {
          const rawData = snapshot.val();
          const donationsData = [];

          Object.keys(rawData).forEach(key => {
            if (key.startsWith('-')) {
              const donation = rawData[key];
              donationsData.push({
                id: key,
                donorName: donation.donorName || 'بدون اسم',
                bloodType: donation.bloodType || 'غير محددة',
                date: donation.date || 'بدون تاريخ',
                location: donation.location || 'بدون موقع',
                status: String(donation.status || 'pending').toLowerCase(),
                ticketCode: donation.ticketCode || '',
                time: donation.time || '',
                timezone: donation.timezone || '',
                urgency: donation.urgency || ''
              });
            }
          });

          setDonations(donationsData);
          setError(null);
        } catch (e) {
          console.error('Data processing error:', e);
          setError('تعذّر قراءة الطلبات');
        } finally {
          setLoading(false);
        }
      }, (error) => {
        console.error('Donations read error:', error);
        setError('تعذّر تحميل الطلبات');
        setLoading(false);
      });

      return unsubscribe;
    };

    checkAdminStatus();

    return () => {
      active = false;
      detach?.();
    };
  }, []);

  const updateDonationStatus = async (donationId, newStatus) => {
    try {
      setProcessingId(donationId);
      await update(ref(database, `donations/${donationId}`), {
        status: newStatus,
        processedAt: new Date().toISOString(),
        processedBy: auth.currentUser.uid
      });
    } catch (error) {
      Alert.alert('خطأ', 'تعذّر تحديث حالة الطلب');
      console.error(error);
    } finally {
      setProcessingId(null);
    }
  };

  const showStatusOptions = (donationId, currentStatus) => {
    Alert.alert(
      'تغيير حالة الطلب',
      `الحالة الحالية: ${STATUS_OPTIONS[currentStatus]?.label || currentStatus}`,
      [
        ...Object.keys(STATUS_OPTIONS).filter(status => status !== currentStatus).map(status => ({
          text: STATUS_OPTIONS[status].label,
          onPress: () => {
            if (status !== currentStatus) {
              updateDonationStatus(donationId, status);
            }
          },
          style: status === 'rejected' ? 'destructive' : 'default'
        })),
        {
          text: "إلغاء",
          onPress: () => {}, // Does nothing, just closes the dialog
          style: "cancel" // This makes it a proper cancel button on iOS
        }
      ],
      { cancelable: true }
    );
  };

  const filteredDonations = donations.filter(donation => {
    if (filter === 'all') return true;
    return donation.status === filter;
  });

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#096980" />
        <Text>جارٍ تحميل الطلبات…</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="warning-outline" size={50} color="#b02946" />
        <Text style={styles.errorText}>{error}</Text>
        {!auth.currentUser && (
          <TouchableOpacity
            style={styles.loginButton}
            onPress={() => navigation.getParent().reset({ index: 0, routes: [{ name: 'SignIn' }] })}
          >
            <Text style={styles.loginButtonText}>تسجيل الدخول</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>

      <Text style={styles.debugInfo}>
        عرض {filteredDonations.length} من {donations.length} طلب
      </Text>

      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'all' && styles.activeFilter]}
          onPress={() => setFilter('all')}
        >
          <Text style={[styles.filterText, filter === 'all' && styles.activeFilterText]}>الكل</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'pending' && styles.activeFilter]}
          onPress={() => setFilter('pending')}
        >
          <Text style={[styles.filterText, filter === 'pending' && styles.activeFilterText]}>معلّق</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'approved' && styles.activeFilter]}
          onPress={() => setFilter('approved')}
        >
          <Text style={[styles.filterText, filter === 'approved' && styles.activeFilterText]}>مقبول</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'rejected' && styles.activeFilter]}
          onPress={() => setFilter('rejected')}
        >
          <Text style={[styles.filterText, filter === 'rejected' && styles.activeFilterText]}>مرفوض</Text>
        </TouchableOpacity>
      </View>

      {filteredDonations.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="file-tray-outline" size={50} color="#7f8c8d" />
          <Text style={styles.emptyText}>لا توجد طلبات بهذا التصنيف</Text>
        </View>
      ) : (
        <FlatList
          data={filteredDonations}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <View style={styles.donationCard}>
              <View style={styles.donationInfo}>
                <Text style={styles.donorName}>{item.donorName}</Text>
                <View style={styles.donationDetails}>
                  <Text style={styles.bloodType}>{item.bloodType}</Text>
                  <Text style={styles.date}>{item.date}</Text>
                </View>
                <Text style={styles.location}>{item.location}</Text>
                {!!item.time && <Text style={styles.location}>الموعد: {item.time}</Text>}
                {item.ticketCode && <Text style={styles.ticketCode}>رقم التذكرة: {item.ticketCode}</Text>}
              </View>

              <View style={styles.actionContainer}>
                <TouchableOpacity
                  style={[
                    styles.statusButton,
                    { backgroundColor: STATUS_OPTIONS[item.status]?.color || '#95a5a6' }
                  ]}
                  onPress={() => showStatusOptions(item.id, item.status)}
                  disabled={processingId !== null}
                >
                  {processingId === item.id ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <>
                      <Ionicons
                        name={STATUS_OPTIONS[item.status]?.icon || 'help-circle'}
                        size={16}
                        color="#fff"
                      />
                      <Text style={styles.statusButtonText}>
                        {STATUS_OPTIONS[item.status]?.label || item.status}
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f3f6fa'
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20
  },
  errorText: {
    fontSize: 18,
    color: '#b02946',
    marginTop: 10,
    textAlign: 'center'
  },
  loginButton: {
    marginTop: 20,
    backgroundColor: '#096980',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5
  },
  loginButtonText: {
    color: '#fff',
    fontWeight: 'bold'
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#2c3e50',
    textAlign: 'center'
  },
  debugInfo: {
    fontSize: 12,
    color: '#7f8c8d',
    textAlign: 'center',
    marginBottom: 10
  },
  filterContainer: {
    direction: 'rtl',
    flexDirection: 'row',
    marginBottom: 16,
    backgroundColor: '#e0e0e0',
    borderRadius: 8,
    padding: 4
  },
  filterButton: {
    minHeight: 44, justifyContent: 'center',
    flex: 1,
    padding: 8,
    borderRadius: 6,
    alignItems: 'center'
  },
  activeFilter: {
    backgroundColor: '#096980'
  },
  filterText: {
    fontSize: 14,
    color: '#555'
  },
  activeFilterText: {
    color: '#fff'
  },
  donationCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    elevation: 2
  },
  donationInfo: {
    flex: 1
  },
  donorName: {
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 4
  },
  donationDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4
  },
  bloodType: {
    backgroundColor: '#b02946',
    color: '#fff',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    fontSize: 14,
    marginRight: 8
  },
  date: {
    fontSize: 14,
    color: '#666'
  },
  location: {
    fontSize: 14,
    color: '#444',
    marginBottom: 4
  },
  ticketCode: {
    fontSize: 14,
    color: '#096980'
  },
  actionContainer: {
    justifyContent: 'center'
  },
  statusButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 100
  },
  statusButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    marginLeft: 5
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 40
  },
  emptyText: {
    fontSize: 16,
    color: '#7f8c8d',
    marginTop: 8
  }
});

export default AdminDonationsScreen;
