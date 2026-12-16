import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Image
} from 'react-native';
import Header2 from '../../components/Header2';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { careerService } from '../../src/services/careerService';

export default function CareerScreen() {
  const [loading, setLoading] = useState(false);
  const [gender, setGender] = useState('पुरुष');
  const [image, setImage] = useState<string | null>(null);
  const [f, setF] = useState({
    name: '',
    phone: '',
    email: 'cleaningsewa@sriyog.com',
    expertise: '',
    experience: '1',
    city: '',
    area: '',
    emergency: '',
    referral: '',
    message: '',
    accepted: false
  });

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled) setImage(result.assets[0].uri);
  };

  const clearForm = () => {
    setF({
      name: '',
      phone: '',
      email: 'cleaningsewa@sriyog.com',
      expertise: '',
      experience: '1',
      city: '',
      area: '',
      emergency: '',
      referral: '',
      message: '',
      accepted: false
    });
    setImage(null);
    setGender('पुरुष');
  };

  const submit = async () => {
    // 1. Validation in Nepali
    if (!f.name.trim()) {
      return Alert.alert('त्रुटि', 'कृपया तपाईंको पूरा नाम प्रविष्ट गर्नुहोस्।');
    }

    const cleanPhone = f.phone.replace(/\D/g, '');
    if (cleanPhone.length !== 10 || !cleanPhone.startsWith('9')) {
      return Alert.alert('त्रुटि', 'कृपया ९ बाट सुरु हुने १० अङ्कको सही फोन नम्बर प्रविष्ट गर्नुहोस्।');
    }

    if (!f.expertise.trim()) {
      return Alert.alert('त्रुटि', 'कृपया आफ्नो विशेषज्ञता / कार्य कौशल प्रविष्ट गर्नुहोस्।');
    }

    const expYears = parseInt(f.experience, 10);
    if (isNaN(expYears) || expYears < 0) {
      return Alert.alert('त्रुटि', 'कृपया अनुभवको वर्ष अङ्कमा प्रविष्ट गर्नुहोस्।');
    }

    if (!f.city.trim()) {
      return Alert.alert('त्रुटि', 'कृपया आफ्नो इच्छित शहर प्रविष्ट गर्नुहोस्।');
    }

    if (!f.area.trim()) {
      return Alert.alert('त्रुटि', 'कृपया इच्छित कार्यक्षेत्र प्रविष्ट गर्नुहोस्।');
    }

    const cleanEmergency = f.emergency.replace(/\D/g, '');
    if (cleanEmergency.length !== 10 || !cleanEmergency.startsWith('9')) {
      return Alert.alert('त्रुटि', 'कृपया १० अङ्कको सही आपत्कालीन सम्पर्क नम्बर प्रविष्ट गर्नुहोस्।');
    }

    if (!f.accepted) {
      return Alert.alert('त्रुटि', 'कृपया अघि बढ्न नियम र शर्तहरू स्वीकार गर्नुहोस्।');
    }

    setLoading(true);
    try {
      await careerService.submitApplication({
        name: f.name.trim(),
        phone: cleanPhone,
        email: f.email.trim() || 'cleaningsewa@sriyog.com',
        gender: gender,
        expertise: f.expertise.trim(),
        experience: f.experience.trim(),
        city: f.city.trim(),
        area: f.area.trim(),
        emergency: cleanEmergency,
        referral: f.referral ? f.referral.replace(/\D/g, '') : '',
        message: f.message.trim(),
        image: image,
      });

      setLoading(false);
      Alert.alert(
        'सफलता!',
        'तपाईंको सफाइकर्मी आवेदन सफलतापूर्वक सुप्राबेस र एयरटेबलमा दर्ता भयो। हामी चाँडै तपाईंलाई सम्पर्क गर्नेछौँ।',
        [
          { text: 'ड्यासबोर्ड हेर्नुहोस्', onPress: () => router.push('/ProDashboard') },
          { text: 'ठीक छ', onPress: clearForm }
        ]
      );
    } catch (e: any) {
      setLoading(false);
      console.error('Pro App Submit Error:', e);
      Alert.alert('त्रुटि', 'आवेदन पेश गर्न सकिएन। कृपया तपाईंको इन्टरनेट जडान जाँच गरी पुनः प्रयास गर्नुहोस्। (' + (e.message || 'त्रुटि') + ')');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <Header2 title="नेपालमा सफाइकर्मीको रूपमा आबद्ध हुनुहोस्" showBack={true} />
      <KeyboardAwareScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>सफाइकर्मी आवेदन फारम</Text>
        <Text style={styles.subtitle}>नेपालको उत्कृष्ट सफाइ सेवा टोलीमा जोडिनुहोस्</Text>

        <View style={styles.form}>
          <Text style={styles.label}>पूरा नाम <Text style={{color:'red'}}>*</Text></Text>
          <TextInput
            style={styles.input}
            placeholder="तपाईंको पूरा नाम लेख्नुहोस् (उदा: राम श्रेष्ठ)"
            value={f.name}
            onChangeText={v => setF({...f, name: v})}
          />

          <Text style={styles.label}>फोन नम्बर <Text style={{color:'red'}}>*</Text></Text>
          <View style={styles.phoneWrap}>
            <Text style={styles.flag}>🇳🇵</Text>
            <TextInput
              style={styles.phoneInput}
              placeholder="९८XXXXXXXX"
              keyboardType="phone-pad"
              maxLength={10}
              value={f.phone}
              onChangeText={v => setF({...f, phone: v})}
            />
          </View>

          <Text style={styles.label}>लिङ्ग <Text style={{color:'red'}}>*</Text></Text>
          <View style={styles.radioRow}>
             <TouchableOpacity style={styles.radio} onPress={() => setGender('पुरुष')}>
                <Ionicons name={gender === 'पुरुष' ? "radio-button-on" : "radio-button-off"} size={22} color="#134E4A" />
                <Text style={styles.radioTxt}>पुरुष</Text>
             </TouchableOpacity>
             <TouchableOpacity style={styles.radio} onPress={() => setGender('महिला')}>
                <Ionicons name={gender === 'महिला' ? "radio-button-on" : "radio-button-off"} size={22} color="#134E4A" />
                <Text style={styles.radioTxt}>महिला</Text>
             </TouchableOpacity>
             <TouchableOpacity style={styles.radio} onPress={() => setGender('अन्य')}>
                <Ionicons name={gender === 'अन्य' ? "radio-button-on" : "radio-button-off"} size={22} color="#134E4A" />
                <Text style={styles.radioTxt}>अन्य</Text>
             </TouchableOpacity>
          </View>

          <Text style={styles.label}>तस्वीर / प्रोफाइल फोटो (ऐच्छिक)</Text>
          <TouchableOpacity style={styles.uploadBox} onPress={pickImage}>
            {image ? (
              <Image source={{uri: image}} style={styles.preview} />
            ) : (
              <View style={{alignItems:'center'}}>
                <Ionicons name="arrow-down-circle-outline" size={32} color="#3B82F6" />
                <Text style={styles.uploadTxt}>तस्वीर अपलोड गर्न थिच्नुहोस्</Text>
              </View>
            )}
          </TouchableOpacity>

          <Text style={styles.label}>इमेल ठेगाना</Text>
          <TextInput
            style={styles.input}
            placeholder="cleaningsewa@sriyog.com"
            value={f.email}
            onChangeText={v => setF({...f, email: v})}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={styles.label}>विशेषज्ञता / कार्य कौशल <Text style={{color:'red'}}>*</Text></Text>
          <TextInput
            style={styles.input}
            placeholder="उदा: घर सफाइ, बाथरुम सफाइ, गलैँचा सफाइ"
            value={f.expertise}
            onChangeText={v => setF({...f, expertise: v})}
          />

          <Text style={styles.label}>अनुभवको वर्ष <Text style={{color:'red'}}>*</Text></Text>
          <TextInput
            style={styles.input}
            placeholder="अनुभव वर्षमा (उदा: २)"
            value={f.experience}
            onChangeText={v => setF({...f, experience: v})}
            keyboardType="numeric"
          />

          <Text style={styles.label}>इच्छित शहर <Text style={{color:'red'}}>*</Text></Text>
          <TextInput
            style={styles.input}
            placeholder="उदा: काठमाडौँ, ललितपुर, भक्तपुर"
            value={f.city}
            onChangeText={v => setF({...f, city: v})}
          />

          <Text style={styles.label}>इच्छित कार्यक्षेत्र <Text style={{color:'red'}}>*</Text></Text>
          <TextInput
            style={styles.input}
            placeholder="उदा: नयाँ बानेश्वर, कुपण्डोल, सूर्यविनायक"
            value={f.area}
            onChangeText={v => setF({...f, area: v})}
          />

          <Text style={styles.label}>आपत्कालीन सम्पर्क नम्बर <Text style={{color:'red'}}>*</Text></Text>
          <View style={styles.phoneWrap}>
            <Text style={styles.flag}>🇳🇵</Text>
            <TextInput
              style={styles.phoneInput}
              placeholder="९८XXXXXXXX"
              keyboardType="phone-pad"
              maxLength={10}
              value={f.emergency}
              onChangeText={v => setF({...f, emergency: v})}
            />
          </View>

          <Text style={styles.label}>सिफारिसकर्ताको फोन नम्बर (ऐच्छिक)</Text>
          <View style={styles.phoneWrap}>
            <Text style={styles.flag}>🇳🇵</Text>
            <TextInput
              style={styles.phoneInput}
              placeholder="सिफारिसकर्ताको फोन नम्बर"
              keyboardType="phone-pad"
              maxLength={10}
              value={f.referral}
              onChangeText={v => setF({...f, referral: v})}
            />
          </View>

          <Text style={styles.label}>अतिरिक्त सन्देश (ऐच्छिक)</Text>
          <TextInput
            style={[styles.input, {height: 100, textAlignVertical:'top'}]}
            multiline
            placeholder="तपाईंको अनुभव वा अतिरिक्त विवरण..."
            value={f.message}
            onChangeText={v => setF({...f, message: v})}
          />

          <TouchableOpacity style={styles.checkRow} onPress={() => setF({...f, accepted: !f.accepted})}>
             <Ionicons name={f.accepted ? "checkbox" : "square-outline"} size={22} color="#134E4A" />
             <Text style={styles.checkTxt}>म नियम र शर्तहरू <Text style={{textDecorationLine:'underline'}}>स्वीकार गर्दछु</Text></Text>
          </TouchableOpacity>

          <View style={styles.btnRow}>
             <TouchableOpacity style={styles.clearBtn} onPress={clearForm}>
                <Ionicons name="refresh" size={16} color="#666" />
                <Text style={styles.clearTxt}>फारम खाली गर्नुहोस्</Text>
             </TouchableOpacity>

             <TouchableOpacity style={styles.submitBtn} onPress={submit} disabled={loading}>
                {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.submitTxt}>आवेदन पेश गर्नुहोस्</Text>}
             </TouchableOpacity>
          </View>
        </View>
      </KeyboardAwareScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 20, paddingBottom: 100 },
  title: { fontSize: 24, fontWeight: '800', color: '#134E4A', marginBottom: 6 },
  subtitle: { fontSize: 13, color: '#6B7280', marginBottom: 25 },
  form: { gap: 15 },
  label: { fontSize: 15, fontWeight: '700', color: '#374151' },
  input: { backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 10, padding: 15, fontSize: 14 },
  phoneWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 10, paddingHorizontal: 15 },
  flag: { fontSize: 20, marginRight: 10 },
  phoneInput: { flex: 1, height: 50 },
  radioRow: { flexDirection: 'row', gap: 20, marginVertical: 5 },
  radio: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  radioTxt: { fontSize: 15, fontWeight: '500' },
  uploadBox: { borderStyle: 'dashed', borderWidth: 2, borderColor: '#3B82F6', borderRadius: 15, height: 120, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F0F7FF' },
  uploadTxt: { color: '#666', marginTop: 8, fontSize: 13 },
  preview: { width: '100%', height: '100%', borderRadius: 13 },
  checkRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  checkTxt: { marginLeft: 10, fontSize: 14, color: '#374151' },
  btnRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 30 },
  clearBtn: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  clearTxt: { color: '#666', fontSize: 14 },
  submitBtn: { backgroundColor: '#134E4A', paddingHorizontal: 25, paddingVertical: 15, borderRadius: 12 },
  submitTxt: { color: '#FFF', fontWeight: '800', fontSize: 15 }
});
