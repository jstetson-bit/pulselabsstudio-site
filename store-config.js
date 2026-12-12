// Store settings. Fill these in once the accounts exist (see docs/STORE-SETUP.md). Empty = the store shows "opening soon".
// These are PUBLIC keys by design (the anon key and Paddle's client-side token are meant to sit in web pages);
// the secret ones live only in Supabase's secrets.
window.PLS_STORE = {
  supabaseUrl: 'https://api.pulselabsstudio.com',   // our own address (New York droplet) in front of the store server
  supabaseAnonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVrZHp4aW5sa3p0bGlyZnJkYXNjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY5NDA5OTIsImV4cCI6MjExMjUxNjk5Mn0.zdZIIsennm2b0_hwP_sIpP_tFmVL4rQlvXzWtY4KDKA',      // Project settings > API > anon public key
  paddleClientToken: 'live_c5ffd1114db7577c94edc4ca2a8',    // Paddle > Developer tools > Authentication > client-side token
  paddleEnv: 'production',     // 'sandbox' while testing, 'production' when live
  pulseKeyPublic: 'BLMQ04QRO0AScDsXmldReULPfyRyM7V-w84yk1BCk6Yj3y0MNm__VbhCNein7neprhepV94y2omBIq35avXtJu8'        // public half of the Pulse key pair (apps use the same one)
};
