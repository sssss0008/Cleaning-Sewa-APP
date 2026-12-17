export default async function handler(req: any, res: any) {
  if (req.method === 'POST') {
    try {
      const { customer_name, customer_phone, city, service_name, booking_date, total_amount, status } = req.body || {};

      const supabaseUrl = process.env.SUPABASE_URL || 'https://idzvconrzundcqkiibmh.supabase.co';
      const supabaseKey = process.env.SUPABASE_ANON_KEY;

      // 1. Insert into Supabase
      const supaRes = await fetch(`${supabaseUrl}/rest/v1/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': supabaseKey as string,
          'Authorization': `Bearer ${supabaseKey}`,
          'Prefer': 'return=representation'
        },
        body: JSON.stringify({
          customer_name,
          customer_phone,
          city,
          service_name,
          booking_date,
          total_amount: total_amount || 1500,
          status: status || 'Pending'
        })
      });

      if (!supaRes.ok) {
        const errorText = await supaRes.text();
        return res.status(supaRes.status).json({ error: 'Supabase Error', details: errorText });
      }

      const supaData = await supaRes.json();
      const insertedBooking = supaData[0];

      // 2. Insert into Airtable
      const airtablePat = process.env.AIRTABLE_PAT;
      const baseId = process.env.AIRTABLE_BASE_ID || 'appwFvzpsYj6ltLLB';
      const tableId = process.env.AIRTABLE_BOOKINGS_TABLE || 'tblDvLZ7HbLEv6etv';

      const airtableRes = await fetch(`https://api.airtable.com/v0/${baseId}/${tableId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${airtablePat}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          fields: {
            "Booking ID": String(insertedBooking.id),
            "Customer Name": customer_name || "",
            "Customer Phone": customer_phone || "",
            "City": city || "",
            "Service Name": service_name || "",
            "Booking Date": booking_date || "",
            "Total Amount": Number(total_amount) || 1500,
            "Status": status || "Pending"
          }
        })
      });

      if (!airtableRes.ok) {
        const errorText = await airtableRes.text();
        return res.status(airtableRes.status).json({ error: 'Airtable Error', details: errorText });
      }

      const airtableData = await airtableRes.json();

      return res.status(200).json({
        success: true,
        supabase: insertedBooking,
        airtable: airtableData.id
      });

    } catch (error: any) {
      return res.status(500).json({ error: 'Internal Server Error', message: error.message });
    }
  } else if (req.method === 'GET') {
    try {
      const airtablePat = process.env.AIRTABLE_PAT;
      const baseId = process.env.AIRTABLE_BASE_ID || 'appwFvzpsYj6ltLLB';
      const tableId = process.env.AIRTABLE_BOOKINGS_TABLE || 'tblDvLZ7HbLEv6etv';

      const response = await fetch(`https://api.airtable.com/v0/${baseId}/${tableId}?maxRecords=50`, {
        headers: {
          'Authorization': `Bearer ${airtablePat}`
        }
      });

      if (!response.ok) {
        const errorText = await response.text();
        return res.status(response.status).json({ error: 'Airtable Error', details: errorText });
      }
      const data = await response.json();
      return res.status(200).json(data);
    } catch (error: any) {
      return res.status(500).json({ error: 'Internal Server Error', message: error.message });
    }
  } else {
    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
