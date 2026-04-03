// IP Address and Geolocation Tracking
class IPTracker {
    constructor() {
        this.ipData = null;
    }

    async getIPData() {
        try {
            console.log('getIPData() called');
            console.log('CONFIG object:', CONFIG);
            
            // For local development, use mock data
            const hostname = window.location.hostname;
            console.log('Current hostname:', hostname);
            
            if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname.includes('172.17.') || hostname.includes('192.168.') || hostname.includes('10.0.')) {
                console.log('Using mock IP data for local development');
                const mockData = {
                    ip: '203.0.113.1',
                    city: 'San Francisco',
                    region: 'California',
                    country: 'United States',
                    country_name: 'United States',
                    latitude: 37.7749,
                    longitude: -122.4194,
                    org: 'Example ISP'
                };
                this.ipData = mockData;
                console.log('Mock data set:', mockData);
                return mockData;
            }

            console.log('Not local hostname, trying real API...');
            return await this.getRealIPData();
            
        } catch (error) {
            console.error('Error in getIPData:', error);
            return await this.getFallbackIPData();
        }
    }

    async getRealIPData() {
        try {
            console.log('Fetching IP data from:', CONFIG.IP_API_URL);
            const response = await fetch(CONFIG.IP_API_URL);
            console.log('IP API response status:', response.status);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            console.log('IP API response data:', data);
            
            // Validate the response data
            if (!data || typeof data !== 'object') {
                throw new Error('Invalid IP data response');
            }
            
            // Ensure we have at least an IP field
            if (!data.ip) {
                throw new Error('No IP address in response');
            }
            
            this.ipData = data;
            return this.ipData;
        } catch (error) {
            console.error('Error fetching real IP data:', error);
            throw error;
        }
    }

    async getFallbackIPData() {
        try {
            console.log('Fetching from fallback IP service...');
            const response = await fetch('https://api.ipify.org?format=json');
            const data = await response.json();
            console.log('Fallback IP response:', data);
            
            const fallbackData = {
                ip: data.ip,
                city: 'Unknown',
                region: 'Unknown',
                country: 'Unknown',
                latitude: 0,
                longitude: 0,
                org: 'Unknown'
            };
            
            this.ipData = fallbackData;
            return fallbackData;
        } catch (error) {
            console.error('Fallback IP detection failed:', error);
            // Last resort - create a dummy record
            const dummyData = {
                ip: '127.0.0.1',
                city: 'Local',
                region: 'Local',
                country: 'Local',
                latitude: 0,
                longitude: 0,
                org: 'Local'
            };
            
            this.ipData = dummyData;
            return dummyData;
        }
    }

    getIPData() {
        return this.ipData;
    }

    getLocationString() {
        if (!this.ipData) return 'Loading...';
        
        const parts = [];
        if (this.ipData.city && this.ipData.city !== 'Unknown') parts.push(this.ipData.city);
        if (this.ipData.region && this.ipData.region !== 'Unknown') parts.push(this.ipData.region);
        if (this.ipData.country_name && this.ipData.country_name !== 'Unknown') parts.push(this.ipData.country_name);
        else if (this.ipData.country && this.ipData.country !== 'Unknown') parts.push(this.ipData.country);
        
        return parts.length > 0 ? parts.join(', ') : 'Unknown location';
    }

    getCoordinates() {
        if (!this.ipData || !this.ipData.latitude || !this.ipData.longitude) {
            return null;
        }
        return {
            latitude: this.ipData.latitude,
            longitude: this.ipData.longitude
        };
    }
}
