// Supabase Database Operations
class DatabaseManager {
    constructor() {
        this.supabase = null;
        this.initializeSupabase();
    }

    initializeSupabase() {
        if (CONFIG.SUPABASE_URL && CONFIG.SUPABASE_ANON_KEY && 
            CONFIG.SUPABASE_URL !== 'YOUR_SUPABASE_URL' && 
            CONFIG.SUPABASE_ANON_KEY !== 'YOUR_SUPABASE_ANON_KEY') {
            
            this.supabase = window.supabase.createClient(
                CONFIG.SUPABASE_URL,
                CONFIG.SUPABASE_ANON_KEY
            );
        } else {
            console.warn('Supabase credentials not configured. Using localStorage fallback.');
        }
    }

    async saveVisitorLog(fingerprintData, ipData, browserInfo) {
        console.log('saveVisitorLog called with:', {
            fingerprintData: fingerprintData ? 'valid' : 'invalid',
            ipData: ipData ? 'valid' : 'invalid',
            browserInfo: browserInfo ? 'valid' : 'invalid'
        });
        
        // Validate input data
        if (!fingerprintData || !fingerprintData.visitorId) {
            console.error('Invalid fingerprint data:', fingerprintData);
            return null;
        }
        
        if (!ipData) {
            console.error('Invalid IP data:', ipData);
            return null;
        }
        
        if (!browserInfo) {
            console.error('Invalid browser info:', browserInfo);
            return null;
        }

        const visitorLog = {
            visitor_id: fingerprintData.visitorId,
            fingerprint_confidence: fingerprintData.confidence || 0.5,
            ip_address: ipData.ip || 'Unknown',
            country: ipData.country || ipData.country_name || 'Unknown',
            region: ipData.region || 'Unknown',
            city: ipData.city || 'Unknown',
            latitude: ipData.latitude || null,
            longitude: ipData.longitude || null,
            organization: ipData.org || 'Unknown',
            user_agent: browserInfo.userAgent || 'Unknown',
            language: browserInfo.language || 'Unknown',
            platform: browserInfo.platform || 'Unknown',
            screen_resolution: browserInfo.screenResolution || 'Unknown',
            timezone: browserInfo.timezone || 'Unknown',
            canvas_fingerprint: browserInfo.canvas || null,
            webgl_info: JSON.stringify(browserInfo.webgl || {}),
            timestamp: new Date().toISOString(),
            session_id: this.generateSessionId()
        };

        try {
            if (this.supabase) {
                const { data, error } = await this.supabase
                    .from(CONFIG.TABLE_NAME)
                    .insert([visitorLog])
                    .select();

                if (error) throw error;
                return data;
            } else {
                // Fallback to localStorage
                this.saveToLocalStorage(visitorLog);
                return [visitorLog];
            }
        } catch (error) {
            console.error('Error saving visitor log:', error);
            // Fallback to localStorage
            this.saveToLocalStorage(visitorLog);
            return [visitorLog];
        }
    }

    async getRecentVisitors(limit = 10) {
        try {
            if (this.supabase) {
                const { data, error } = await this.supabase
                    .from(CONFIG.TABLE_NAME)
                    .select('*')
                    .order('timestamp', { ascending: false })
                    .limit(limit);

                if (error) throw error;
                return data;
            } else {
                // Fallback to localStorage
                return this.getFromLocalStorage(limit);
            }
        } catch (error) {
            console.error('Error fetching recent visitors:', error);
            return this.getFromLocalStorage(limit);
        }
    }

    saveToLocalStorage(visitorLog) {
        const logs = JSON.parse(localStorage.getItem('visitorLogs') || '[]');
        logs.unshift(visitorLog);
        // Keep only last 50 records in localStorage
        if (logs.length > 50) {
            logs.splice(50);
        }
        localStorage.setItem('visitorLogs', JSON.stringify(logs));
    }

    getFromLocalStorage(limit = 10) {
        const logs = JSON.parse(localStorage.getItem('visitorLogs') || '[]');
        return logs.slice(0, limit);
    }

    generateSessionId() {
        return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    async getVisitorStats() {
        try {
            if (this.supabase) {
                const { data, error } = await this.supabase
                    .from(CONFIG.TABLE_NAME)
                    .select('visitor_id, ip_address, country, timestamp')
                    .order('timestamp', { ascending: false })
                    .limit(100);

                if (error) throw error;
                
                const uniqueVisitors = new Set(data.map(d => d.visitor_id)).size;
                const uniqueIPs = new Set(data.map(d => d.ip_address)).size;
                const countries = [...new Set(data.map(d => d.country))].length;
                
                return {
                    totalVisits: data.length,
                    uniqueVisitors,
                    uniqueIPs,
                    countries
                };
            } else {
                const logs = this.getFromLocalStorage(100);
                const uniqueVisitors = new Set(logs.map(d => d.visitor_id)).size;
                const uniqueIPs = new Set(logs.map(d => d.ip_address)).size;
                const countries = [...new Set(logs.map(d => d.country))].length;
                
                return {
                    totalVisits: logs.length,
                    uniqueVisitors,
                    uniqueIPs,
                    countries
                };
            }
        } catch (error) {
            console.error('Error fetching stats:', error);
            return {
                totalVisits: 0,
                uniqueVisitors: 0,
                uniqueIPs: 0,
                countries: 0
            };
        }
    }
}
