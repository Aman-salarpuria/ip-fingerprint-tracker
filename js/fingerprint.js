// Device Fingerprinting using FingerprintJS
class FingerprintManager {
    constructor() {
        this.fingerprint = null;
        this.visitorId = null;
    }

    async generateFingerprint() {
        try {
            // Try to use CDN version first
            if (typeof FingerprintJS !== 'undefined') {
                const fp = await FingerprintJS.load();
                const result = await fp.get();
                
                this.visitorId = result.visitorId;
                this.fingerprint = {
                    visitorId: result.visitorId,
                    confidence: result.confidence,
                    components: result.components,
                    timestamp: new Date().toISOString()
                };
                
                return this.fingerprint;
            } 
            // Fallback to npm package
            else if (typeof window !== 'undefined' && window.FingerprintJS) {
                const fp = await window.FingerprintJS.load();
                const result = await fp.get();
                
                this.visitorId = result.visitorId;
                this.fingerprint = {
                    visitorId: result.visitorId,
                    confidence: result.confidence,
                    components: result.components,
                    timestamp: new Date().toISOString()
                };
                
                return this.fingerprint;
            }
            // Simple fallback fingerprint
            else {
                return this.generateSimpleFingerprint();
            }
        } catch (error) {
            console.error('Error generating fingerprint:', error);
            return this.generateSimpleFingerprint();
        }
    }

    generateSimpleFingerprint() {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = 200;
        canvas.height = 50;
        ctx.textBaseline = 'top';
        ctx.font = '14px Arial';
        ctx.fillStyle = '#f60';
        ctx.fillRect(125, 1, 62, 20);
        ctx.fillStyle = '#069';
        ctx.fillText('Simple fingerprint', 2, 15);
        
        const fingerprint = {
            visitorId: this.b64encode(canvas.toDataURL()) + '_' + Date.now(),
            confidence: 0.5,
            components: { simple: true },
            timestamp: new Date().toISOString()
        };
        
        this.visitorId = fingerprint.visitorId;
        this.fingerprint = fingerprint;
        
        return fingerprint;
    }

    b64encode(str) {
        return btoa(str.substring(0, 100)).replace(/[+/=]/g, '').substring(0, 20);
    }

    getFingerprintData() {
        return this.fingerprint;
    }

    getBrowserInfo() {
        const ua = navigator.userAgent;
        const browserInfo = {
            userAgent: ua,
            language: navigator.language,
            languages: navigator.languages,
            platform: navigator.platform,
            cookieEnabled: navigator.cookieEnabled,
            doNotTrack: navigator.doNotTrack,
            screenResolution: `${screen.width}x${screen.height}`,
            colorDepth: screen.colorDepth,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            timezoneOffset: new Date().getTimezoneOffset(),
            sessionStorage: !!sessionStorage,
            localStorage: !!localStorage,
            indexedDb: !!window.indexedDB,
            webgl: this.getWebGLInfo(),
            canvas: this.getCanvasFingerprint()
        };
        
        return browserInfo;
    }

    getWebGLInfo() {
        try {
            const canvas = document.createElement('canvas');
            const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
            if (!gl) return null;
            
            const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
            return {
                vendor: gl.getParameter(gl.VENDOR),
                renderer: gl.getParameter(gl.RENDERER),
                unmaskedVendor: debugInfo ? gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) : null,
                unmaskedRenderer: debugInfo ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) : null
            };
        } catch (error) {
            return null;
        }
    }

    getCanvasFingerprint() {
        try {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            canvas.width = 200;
            canvas.height = 50;
            
            ctx.textBaseline = 'top';
            ctx.font = '14px Arial';
            ctx.fillStyle = '#f60';
            ctx.fillRect(125, 1, 62, 20);
            ctx.fillStyle = '#069';
            ctx.fillText('Canvas fingerprint', 2, 15);
            ctx.fillStyle = 'rgba(102, 204, 0, 0.7)';
            ctx.fillText('Canvas fingerprint', 4, 17);
            
            return canvas.toDataURL();
        } catch (error) {
            return null;
        }
    }
}
