export default async function handler(req: any, res: any) {
  if (req.method === 'GET') {
    try {
      const supabaseUrl = process.env.SUPABASE_URL || 'https://idzvconrzundcqkiibmh.supabase.co';
      const supabaseKey = process.env.SUPABASE_ANON_KEY;

      const response = await fetch(`${supabaseUrl}/rest/v1/services?select=title,category_name,base_price,description&is_active=eq.true`, {
        headers: {
          'apikey': supabaseKey as string,
          'Authorization': `Bearer ${supabaseKey}`
        }
      });

      if (!response.ok) {
        const errorText = await response.text();
        return res.status(response.status).json({ error: 'Supabase Error', details: errorText });
      }

      const data = await response.json();
      return res.status(200).json({ services: data });
    } catch (error: any) {
      return res.status(500).json({ error: 'Internal Server Error', message: error.message });
    }
  } else {
    res.setHeader('Allow', ['GET']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
