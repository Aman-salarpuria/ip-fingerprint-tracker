# IP & Device Fingerprint Tracker

A serverless website that tracks user IP addresses and device fingerprints, storing data in Supabase.

## Features

- **Device Fingerprinting**: Uses FingerprintJS to generate unique device identifiers
- **IP Geolocation**: Detects IP address and location information
- **Serverless Architecture**: No backend server required - everything runs client-side
- **Supabase Integration**: Stores data in Supabase with fallback to localStorage
- **Real-time Dashboard**: Shows current visitor data and recent records
- **Privacy-focused**: Only stores necessary tracking information

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Project Settings > API and copy your:
   - Project URL
   - anon public key
3. Open the Supabase SQL Editor and run the commands from `supabase-schema.sql`
4. Update your credentials in `js/config.js`:

```javascript
const CONFIG = {
    SUPABASE_URL: 'YOUR_SUPABASE_URL',
    SUPABASE_ANON_KEY: 'YOUR_SUPABASE_ANON_KEY',
    IP_API_URL: 'https://ipapi.co/json/',
    TABLE_NAME: 'visitor_logs'
};
```

### 3. Run the Application

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Deployment

This is a static website and can be deployed to any static hosting service:

- **Vercel**: Connect your Git repository and deploy
- **Netlify**: Drag and drop the project folder
- **GitHub Pages**: Enable GitHub Pages in your repository
- **Firebase Hosting**: Use `firebase deploy`

## File Structure

```
├── index.html              # Main HTML file
├── js/
│   ├── config.js          # Configuration settings
│   ├── fingerprint.js     # Device fingerprinting logic
│   ├── ip-tracker.js      # IP detection and geolocation
│   ├── database.js        # Supabase database operations
│   └── app.js            # Main application controller
├── package.json           # Dependencies and scripts
└── supabase-schema.sql    # Database schema and setup
```

## Data Collected

The application collects the following information:

- **Device Fingerprint**: Unique identifier generated from browser characteristics
- **IP Address**: Public IP address
- **Location**: Country, region, and city based on IP
- **Browser Information**: User agent, language, platform, screen resolution
- **Technical Details**: Canvas fingerprint, WebGL information, timezone
- **Timestamp**: When the visit occurred

## Privacy Considerations

- All data is stored securely in Supabase
- No personal information is collected beyond what's necessary for fingerprinting
- Users can clear their data by clearing browser cookies/localStorage
- Consider adding privacy policy and consent mechanisms for production use

## Fallback Mode

If Supabase credentials are not configured, the application automatically falls back to localStorage, storing up to 50 recent records locally.

## API Services Used

- **FingerprintJS**: Device fingerprinting (loaded from CDN)
- **IP API**: IP geolocation (https://ipapi.co)
- **Supabase**: Database and authentication

## Customization

You can customize:

- The IP geolocation service by changing `IP_API_URL` in config.js
- The fingerprinting algorithm in `fingerprint.js`
- The UI styling in `index.html`
- The data retention policy in Supabase

## Security Notes

- The Supabase anonymous key is exposed client-side (by design)
- Row Level Security is enabled to control data access
- Consider implementing additional authentication for sensitive applications
- Regular API keys should never be exposed in client-side code
