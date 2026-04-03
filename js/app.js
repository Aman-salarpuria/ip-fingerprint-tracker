// Main Application Controller
class App {
    constructor() {
        this.fingerprintManager = new FingerprintManager();
        this.ipTracker = new IPTracker();
        this.databaseManager = new DatabaseManager();
        this.isTracking = false;
    }

    async init() {
        this.updateStatus('Initializing tracking components...', 'loading');
        
        try {
            // Initialize tracking
            await this.startTracking();
            
            // Load statistics and recent records
            await this.loadStatistics();
            await this.loadRecentRecords();
            
            this.updateStatus('Tracking completed successfully', 'success');
        } catch (error) {
            console.error('Initialization error:', error);
            this.updateStatus('Error during initialization', 'error');
        }
    }

    async startTracking() {
        if (this.isTracking) return;
        this.isTracking = true;

        try {
            // Generate fingerprint
            this.updateStatus('Generating device fingerprint...', 'loading');
            const fingerprintData = await this.fingerprintManager.generateFingerprint();
            console.log('Fingerprint generated:', fingerprintData);
            
            if (!fingerprintData) {
                throw new Error('Failed to generate fingerprint');
            }
            
            // Get IP data
            this.updateStatus('Detecting IP address and location...', 'loading');
            
            let ipData;
            try {
                ipData = await this.ipTracker.getIPData();
                
                // If still null, provide fallback data
                if (!ipData) {
                    ipData = {
                        ip: '127.0.0.1',
                        city: 'Local',
                        region: 'Local',
                        country: 'Local',
                        latitude: 0,
                        longitude: 0,
                        org: 'Local Development'
                    };
                }
            } catch (error) {
                console.error('Error in getIPData:', error);
                ipData = {
                    ip: '127.0.0.1',
                    city: 'Local',
                    region: 'Local',
                    country: 'Local',
                    latitude: 0,
                    longitude: 0,
                    org: 'Local Development'
                };
            }
            
            // Get browser info
            const browserInfo = this.fingerprintManager.getBrowserInfo();
            console.log('Browser info:', browserInfo);
            
            // Update UI with current data
            this.updateCurrentData(fingerprintData, ipData, browserInfo);
            
            // Save to database
            this.updateStatus('Saving data to database...', 'loading');
            const saveResult = await this.databaseManager.saveVisitorLog(fingerprintData, ipData, browserInfo);
            
            if (!saveResult) {
                console.warn('Failed to save visitor log');
            }
            
        } catch (error) {
            console.error('Tracking error:', error);
            throw error;
        } finally {
            this.isTracking = false;
        }
    }

    updateCurrentData(fingerprintData, ipData, browserInfo) {
        // Update IP address
        document.getElementById('ip-address').textContent = (ipData && ipData.ip) ? ipData.ip : 'Unknown';
        
        // Update fingerprint
        document.getElementById('fingerprint').textContent = 
            (fingerprintData && fingerprintData.visitorId) ? 
                fingerprintData.visitorId.substring(0, 20) + '...' : 'Unknown';
        
        // Update location
        document.getElementById('location').textContent = 
            (ipData && this.ipTracker.getLocationString) ? 
                this.ipTracker.getLocationString() : 'Unknown location';
        
        // Update user agent
        document.getElementById('user-agent').textContent = 
            (browserInfo && browserInfo.userAgent) ? browserInfo.userAgent : 'Unknown';
    }

    async loadStatistics() {
        try {
            const stats = await this.databaseManager.getVisitorStats();
            this.updateStatistics(stats);
        } catch (error) {
            console.error('Error loading statistics:', error);
        }
    }

    updateStatistics(stats) {
        document.getElementById('total-visits').textContent = stats.totalVisits || 0;
        document.getElementById('unique-visitors').textContent = stats.uniqueVisitors || 0;
        document.getElementById('unique-ips').textContent = stats.uniqueIPs || 0;
        document.getElementById('countries').textContent = stats.countries || 0;
    }

    async loadRecentRecords() {
        try {
            const records = await this.databaseManager.getRecentVisitors(10);
            this.displayRecords(records);
        } catch (error) {
            console.error('Error loading records:', error);
            document.getElementById('records').innerHTML = 
                '<p class="text-red-600">Error loading records</p>';
        }
    }

    displayRecords(records) {
        const recordsContainer = document.getElementById('records');
        
        if (!records || records.length === 0) {
            recordsContainer.innerHTML = '<p class="text-gray-600">No records found</p>';
            return;
        }

        const recordsHTML = records.map(record => `
            <div class="bg-gray-50 p-4 rounded-lg border border-gray-200 hover:shadow-md transition-shadow">
                <div class="flex justify-between items-start mb-2">
                    <div class="flex-1">
                        <div class="flex items-center space-x-2 mb-1">
                            <span class="text-sm font-semibold text-gray-700">IP:</span>
                            <span class="text-sm font-mono text-gray-600">${record.ip_address}</span>
                        </div>
                        <div class="flex items-center space-x-2 mb-1">
                            <span class="text-sm font-semibold text-gray-700">Location:</span>
                            <span class="text-sm text-gray-600">${record.city}, ${record.country}</span>
                        </div>
                        <div class="flex items-center space-x-2">
                            <span class="text-sm font-semibold text-gray-700">Device:</span>
                            <span class="text-sm font-mono text-gray-600 break-all">${record.visitor_id.substring(0, 12)}...</span>
                        </div>
                    </div>
                    <div class="text-right">
                        <div class="text-xs text-gray-500">${this.formatDate(record.timestamp)}</div>
                        <div class="text-xs text-gray-400">${this.formatTime(record.timestamp)}</div>
                    </div>
                </div>
            </div>
        `).join('');

        recordsContainer.innerHTML = recordsHTML;
    }

    updateStatus(message, type = 'info') {
        const statusContainer = document.getElementById('status');
        const statusColors = {
            loading: 'bg-yellow-400',
            success: 'bg-green-400',
            error: 'bg-red-400',
            info: 'bg-blue-400'
        };

        const statusHTML = `
            <div class="flex items-center">
                <div class="w-3 h-3 ${statusColors[type]} rounded-full mr-2 ${type === 'loading' ? 'animate-pulse' : ''}"></div>
                <span class="text-gray-600">${message}</span>
            </div>
        `;

        statusContainer.innerHTML = statusHTML;
    }

    formatDate(timestamp) {
        const date = new Date(timestamp);
        return date.toLocaleDateString();
    }

    formatTime(timestamp) {
        const date = new Date(timestamp);
        return date.toLocaleTimeString();
    }

    async refreshData() {
        if (!this.isTracking) {
            await this.startTracking();
            await this.loadStatistics();
            await this.loadRecentRecords();
        }
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
    window.app.init();
    
    // Add refresh button functionality
    document.addEventListener('keydown', (e) => {
        if (e.key === 'F5' || (e.ctrlKey && e.key === 'r')) {
            e.preventDefault();
            window.app.refreshData();
        }
    });
});
