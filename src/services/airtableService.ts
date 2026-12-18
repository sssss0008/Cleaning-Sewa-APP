

export interface AirtableBookingPayload {
  "Booking ID": string;
  "Customer Name": string;
  "Customer Phone": string;
  City: string;
  "Service Name": string;
  "Booking Date": string;
  "Total Amount": number;
  Status: string;
}

export interface AirtableJoinPayload {
  full_name: string;
  phone: string;
  email: string;
  gender: string;
  expertise: string;
  experience_years: number;
  city: string;
  working_area: string;
  emergency_phone: string;
}

export const airtableService = {
  getCredentials() {
    // In React Native / Expo, environment variables must be statically referenced
    // so Metro bundler can replace them at build time. Dynamic access like process.env[name] fails.
    const pat = process.env.EXPO_PUBLIC_AIRTABLE_PAT || '';
    const baseId = process.env.EXPO_PUBLIC_AIRTABLE_BASE_ID || '';
    const bookingsTable = process.env.EXPO_PUBLIC_AIRTABLE_BOOKINGS_TABLE || 'Bookings';
    const joinTable = process.env.EXPO_PUBLIC_AIRTABLE_JOIN_TABLE || 'Join Requests';

    return { pat, baseId, bookingsTable, joinTable };
  },

  async createRecord(tableName: string, fields: Record<string, any>) {
    const { pat, baseId } = this.getCredentials();

    if (!pat || !baseId || pat.includes('your_') || baseId.includes('your_')) {
      console.warn(`[Airtable] Table "${tableName}": AIRTABLE_PAT or AIRTABLE_BASE_ID is not set in local environment.`);
      return { data: null, error: 'Airtable credentials (AIRTABLE_PAT / AIRTABLE_BASE_ID) not configured in .env' };
    }

    const url = `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableName)}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${pat}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ fields }),
      });

      const responseText = await response.text();
      let json: any = null;
      try {
        json = JSON.parse(responseText);
      } catch (e) {
        json = responseText;
      }

      if (!response.ok) {
        console.error(`[Airtable Error] Table: ${tableName}, Status: ${response.status}`, json);
        return { data: null, error: json?.error?.message || json?.error || `Airtable HTTP ${response.status}` };
      }

      console.log(`[Airtable Success] Table: ${tableName}, Record ID: ${json?.id}`);
      return { data: json, error: null };
    } catch (err: any) {
      console.error(`[Airtable Exception] Table: ${tableName}:`, err);
      return { data: null, error: err.message || 'Airtable network error' };
    }
  },

  async createBookingRecord(payload: AirtableBookingPayload) {
    const { bookingsTable } = this.getCredentials();
    return this.createRecord(bookingsTable, payload);
  },

  async createJoinRecord(payload: AirtableJoinPayload) {
    const { joinTable } = this.getCredentials();
    return this.createRecord(joinTable, payload);
  }
};
