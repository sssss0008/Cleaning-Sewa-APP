import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, ActivityIndicator, Alert, Platform } from 'react-native';
import Header2 from '../components/Header2';
import { useTheme } from '../src/context/ThemeContext';

export default function LiveBookingsScreen() {
  const { colors, isDarkMode } = useTheme();

  const [services, setServices] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loadingServices, setLoadingServices] = useState(false);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorStatus, setErrorStatus] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const [form, setForm] = useState({
    customer_name: '',
    customer_phone: '',
    city: '',
    service_name: '',
    booking_date: new Date().toISOString().split('T')[0],
  });

  // Local testing proxy placeholder for Android/iOS vs Web relative route
  const fetchBaseUrl = Platform.OS === 'web' ? '' : 'https://cleaningsewaapp.vercel.app';

  const fetchServices = async () => {
    setLoadingServices(true);
    try {
      const res = await fetch(`${fetchBaseUrl}/api/services`);
      if (!res.ok) {
        setErrorStatus(res.status);
        const errData = await res.json();
        setErrorMsg(errData.error || 'Failed to fetch services');
      } else {
        const data = await res.json();
        setServices(data.services || []);
        if (data.services?.length > 0) {
          setForm(prev => ({ ...prev, service_name: data.services[0].title }));
        }
        setErrorStatus(null);
        setErrorMsg('');
      }
    } catch (e: any) {
      setErrorMsg(e.message);
    }
    setLoadingServices(false);
  };

  const fetchBookings = async () => {
    setLoadingBookings(true);
    try {
      const res = await fetch(`${fetchBaseUrl}/api/bookings`);
      if (!res.ok) {
        setErrorStatus(res.status);
        const errData = await res.json();
        setErrorMsg(errData.error || 'Failed to fetch bookings');
      } else {
        const data = await res.json();
        setBookings(data.records || []);
        setErrorStatus(null);
        setErrorMsg('');
      }
    } catch (e: any) {
      setErrorMsg(e.message);
    }
    setLoadingBookings(false);
  };

  useEffect(() => {
    fetchServices();
    fetchBookings();
  }, []);

  const handleBooking = async () => {
    if (!form.customer_name || !form.customer_phone || !form.city || !form.service_name) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`${fetchBaseUrl}/api/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          total_amount: 1500,
          status: 'Pending'
        })
      });
      if (!res.ok) {
        setErrorStatus(res.status);
        const errData = await res.json();
        setErrorMsg(errData.error || 'Failed to create booking');
      } else {
        setErrorStatus(null);
        setErrorMsg('');
        Alert.alert('Success', 'Booking created in Supabase & Airtable!');
        fetchBookings();
      }
    } catch (e: any) {
      setErrorMsg(e.message);
    }
    setSubmitting(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header2 title="Live API Bookings" showBack={true} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {errorStatus && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>Error Status: {errorStatus}</Text>
            <Text style={styles.errorSubText}>{errorMsg}</Text>
          </View>
        )}

        <View style={[styles.section, { backgroundColor: colors.card }]}>
          <Text style={[styles.title, { color: colors.text }]}>Create Booking</Text>

          <Text style={[styles.label, { color: colors.subText }]}>Customer Name</Text>
          <TextInput style={[styles.input, { color: colors.text, borderColor: colors.border }]} value={form.customer_name} onChangeText={t => setForm({...form, customer_name: t})} />

          <Text style={[styles.label, { color: colors.subText }]}>Customer Phone</Text>
          <TextInput style={[styles.input, { color: colors.text, borderColor: colors.border }]} value={form.customer_phone} onChangeText={t => setForm({...form, customer_phone: t})} keyboardType="phone-pad" />

          <Text style={[styles.label, { color: colors.subText }]}>City</Text>
          <TextInput style={[styles.input, { color: colors.text, borderColor: colors.border }]} value={form.city} onChangeText={t => setForm({...form, city: t})} />

          <Text style={[styles.label, { color: colors.subText }]}>Service</Text>
          <View style={styles.servicesGrid}>
            {loadingServices ? <ActivityIndicator color={colors.primary} /> : services.map((s, i) => (
              <TouchableOpacity key={i} style={[styles.servicePill, form.service_name === s.title && styles.servicePillActive]} onPress={() => setForm({...form, service_name: s.title})}>
                <Text style={[styles.serviceTxt, form.service_name === s.title && styles.serviceTxtActive]}>{s.title}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={styles.btn} onPress={handleBooking} disabled={submitting}>
            {submitting ? <ActivityIndicator color="#FFF" /> : <Text style={styles.btnTxt}>Submit Booking</Text>}
          </TouchableOpacity>
        </View>

        <View style={[styles.section, { backgroundColor: colors.card }]}>
          <View style={styles.row}>
            <Text style={[styles.title, { color: colors.text }]}>Live Airtable Bookings</Text>
            <TouchableOpacity onPress={fetchBookings} style={styles.refreshBtn}>
              <Text style={styles.refreshTxt}>Refresh</Text>
            </TouchableOpacity>
          </View>

          {loadingBookings ? <ActivityIndicator size="large" color={colors.primary} /> : (
            bookings.map((rec) => (
              <View key={rec.id} style={[styles.bookingCard, { borderColor: colors.border }]}>
                <Text style={[styles.bName, { color: colors.text }]}>{rec.fields['Customer Name'] || 'N/A'}</Text>
                <Text style={styles.bDetails}>{rec.fields['Service Name']} - {rec.fields['City']}</Text>
                <View style={styles.bStatusBadge}>
                  <Text style={styles.bStatusTxt}>{rec.fields['Status'] || 'Pending'}</Text>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 60 },
  errorBox: { backgroundColor: '#FEE2E2', borderColor: '#EF4444', borderWidth: 1, padding: 15, borderRadius: 10, marginBottom: 20 },
  errorText: { color: '#B91C1C', fontWeight: 'bold', fontSize: 16 },
  errorSubText: { color: '#991B1B', marginTop: 5 },
  section: { padding: 20, borderRadius: 16, marginBottom: 20, elevation: 2 },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 15 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 5 },
  input: { borderWidth: 1, borderRadius: 8, padding: 12, marginBottom: 15, backgroundColor: 'rgba(0,0,0,0.02)' },
  servicesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  servicePill: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, backgroundColor: '#E5E7EB' },
  servicePillActive: { backgroundColor: '#064E3B' },
  serviceTxt: { fontSize: 12, color: '#374151' },
  serviceTxtActive: { color: '#FFF' },
  btn: { backgroundColor: '#064E3B', padding: 15, borderRadius: 10, alignItems: 'center' },
  btnTxt: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  refreshBtn: { backgroundColor: '#DBEAFE', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 },
  refreshTxt: { color: '#1D4ED8', fontWeight: 'bold', fontSize: 12 },
  bookingCard: { borderWidth: 1, padding: 15, borderRadius: 10, marginBottom: 10 },
  bName: { fontWeight: 'bold', fontSize: 16 },
  bDetails: { color: '#6B7280', fontSize: 13, marginTop: 4 },
  bStatusBadge: { alignSelf: 'flex-start', marginTop: 10, backgroundColor: '#FEF3C7', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  bStatusTxt: { color: '#92400E', fontSize: 10, fontWeight: 'bold' }
});
