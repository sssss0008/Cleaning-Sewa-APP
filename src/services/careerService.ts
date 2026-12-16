import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabaseRequest } from './supabaseClient';
import { airtableService } from './airtableService';

export interface CareerData {
  id?: string;
  name: string;
  phone: string;
  email?: string;
  gender: string;
  expertise: string;
  experience: string;
  city: string;
  area: string;
  emergency: string;
  referral?: string;
  message?: string;
  image?: string | null;
  date?: string;
  verification?: string;
}

export const careerService = {
  async submitApplication(appData: CareerData) {
    const defaultEmail = (appData.email && appData.email.trim()) ? appData.email.trim() : 'cleaningsewa@sriyog.com';
    const experienceYears = parseInt(appData.experience, 10) || 1;

    const newApp = {
      id: appData.id || Date.now().toString(),
      ...appData,
      email: defaultEmail,
      verification: 'Verified',
      date: new Date().toLocaleDateString(),
    };

    // 1. Sync local AsyncStorage
    try {
      const existing = await AsyncStorage.getItem('pro_applications');
      const apps = existing ? JSON.parse(existing) : [];
      await AsyncStorage.setItem('pro_applications', JSON.stringify([newApp, ...apps]));
    } catch (e) {
      console.error('AsyncStorage Pro Error:', e);
    }

    // 2. Post to Supabase DB backend (public.careers)
    const supabasePayload = {
      id: newApp.id,
      full_name: appData.name.trim(),
      phone: appData.phone.trim(),
      email: defaultEmail,
      gender: appData.gender || 'पुरुष',
      expertise: appData.expertise.trim(),
      experience_years: experienceYears,
      city: appData.city.trim(),
      working_area: appData.area.trim(),
      emergency_phone: appData.emergency.trim(),
    };

    const { data: remoteData, error: remoteError } = await supabaseRequest('careers', {
      method: 'POST',
      body: JSON.stringify(supabasePayload),
    });

    // 3. Post to Airtable (Join Requests table)
    const airtablePayload = {
      full_name: appData.name.trim(),
      phone: appData.phone.trim(),
      email: defaultEmail,
      gender: appData.gender || 'पुरुष',
      expertise: appData.expertise.trim(),
      experience_years: experienceYears,
      city: appData.city.trim(),
      working_area: appData.area.trim(),
      emergency_phone: appData.emergency.trim(),
    };

    const { data: airtableData, error: airtableError } = await airtableService.createJoinRecord(airtablePayload);

    return {
      success: true,
      app: newApp,
      remoteData,
      remoteError,
      airtableData,
      airtableError,
    };
  },

  async getProApplications() {
    try {
      const data = await AsyncStorage.getItem('pro_applications');
      if (data) return JSON.parse(data);
    } catch (e) {
      console.error('Pro Fetch Error:', e);
    }

    const { data } = await supabaseRequest('careers?select=*&order=created_at.desc');
    return data || [];
  }
};
