import React, { useState, useEffect } from 'react';
import { Smartphone, QrCode, Copy, Check, Globe, Wifi, X, ExternalLink, ShieldCheck, Laptop, AlertCircle } from 'lucide-react';
import axios from 'axios';

const DeviceConnectModal = ({ isOpen, onClose }) => {
  const [networkInfo, setNetworkInfo] = useState(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('wifi'); // 'wifi' | 'tunnel'

  useEffect(() => {
    if (isOpen) {
      fetchNetworkInfo();
    }
  }, [isOpen]);

  const fetchNetworkInfo = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/network-info');
      if (res.data && res.data.success) {
        setNetworkInfo(res.data);
      } else {
        fallbackNetworkInfo();
      }
    } catch (err) {
      console.warn('Network info fetch failed, using window fallback:', err);
      fallbackNetworkInfo();
    } finally {
      setLoading(false);
    }
  };

  const fallbackNetworkInfo = () => {
    const hostname = window.location.hostname || 'localhost';
    const port = window.location.port || '3000';
    const protocol = window.location.protocol || 'http:';
    const url = `${protocol}//${hostname}:${port}`;
    setNetworkInfo({
      localIp: hostname,
      frontendUrl: url,
      backendUrl: `${protocol}//${hostname}:5000`,
      addresses: [{ interface: 'Local Interface', address: hostname }]
    });
  };

  if (!isOpen) return null;

  const currentHost = window.location.hostname;
  const isLocalhost = currentHost === 'localhost' || currentHost === '127.0.0.1';
  
  // Target URLs to connect from mobile
  const connectUrl = networkInfo?.frontendUrl || `http://${currentHost}:3000`;
  const domainUrl = networkInfo?.domainUrl || `http://${currentHost}.local:3000`;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(connectUrl)}&margin=10&color=0f172a&bgbound=ffffff`;

  const handleCopy = (textToCopy) => {
    navigator.clipboard.writeText(textToCopy || connectUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(15, 23, 42, 0.65)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 2000,
      padding: '1.25rem',
      animation: 'fadeIn 0.2s ease-out'
    }}>
      <div style={{
        background: '#ffffff',
        borderRadius: '24px',
        width: '100%',
        maxWidth: '580px',
        maxHeight: '90vh',
        overflowY: 'auto',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        border: '1px solid rgba(226, 232, 240, 0.8)',
        position: 'relative'
      }}>
        {/* Header */}
        <div style={{
          padding: '1.5rem 1.75rem 1.25rem',
          borderBottom: '1px solid #f1f5f9',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%)',
          borderTopLeftRadius: '24px',
          borderTopRightRadius: '24px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(37, 99, 235, 0.3)'
            }}>
              <Smartphone size={24} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#0f172a', margin: 0, letterSpacing: '-0.02em' }}>
                Open on Mobile / Chrome Browser
              </h3>
              <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '0.15rem 0 0 0', fontWeight: '500' }}>
                Scan QR code or type URL into Chrome on your phone
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            style={{
              background: '#f1f5f9',
              border: 'none',
              borderRadius: '50%',
              width: '36px',
              height: '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#64748b',
              transition: 'all 0.2s ease'
            }}
            onMouseOver={(e) => e.currentTarget.style.background = '#e2e8f0'}
            onMouseOut={(e) => e.currentTarget.style.background = '#f1f5f9'}
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <div style={{ padding: '1.5rem 1.75rem' }}>

          {/* Navigation Tabs */}
          <div style={{
            display: 'flex',
            background: '#f1f5f9',
            borderRadius: '12px',
            padding: '4px',
            marginBottom: '1.5rem'
          }}>
            <button
              onClick={() => setActiveTab('wifi')}
              style={{
                flex: 1,
                padding: '0.6rem',
                border: 'none',
                borderRadius: '10px',
                background: activeTab === 'wifi' ? '#ffffff' : 'transparent',
                color: activeTab === 'wifi' ? '#2563eb' : '#64748b',
                fontWeight: '700',
                fontSize: '0.88rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.4rem',
                boxShadow: activeTab === 'wifi' ? '0 2px 8px rgba(0,0,0,0.06)' : 'none',
                transition: 'all 0.2s'
              }}
            >
              <Wifi size={18} /> Same Wi-Fi / Chrome URL
            </button>
            <button
              onClick={() => setActiveTab('tunnel')}
              style={{
                flex: 1,
                padding: '0.6rem',
                border: 'none',
                borderRadius: '10px',
                background: activeTab === 'tunnel' ? '#ffffff' : 'transparent',
                color: activeTab === 'tunnel' ? '#2563eb' : '#64748b',
                fontWeight: '700',
                fontSize: '0.88rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.4rem',
                boxShadow: activeTab === 'tunnel' ? '0 2px 8px rgba(0,0,0,0.06)' : 'none',
                transition: 'all 0.2s'
              }}
            >
              <Globe size={18} /> Custom Web Domain URL
            </button>
          </div>

          {activeTab === 'wifi' ? (
            <div>
              {/* QR & Direct URL Display */}
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                background: '#f8fafc',
                borderRadius: '16px',
                border: '1px solid #e2e8f0',
                padding: '1.5rem',
                marginBottom: '1.5rem',
                textAlign: 'center'
              }}>
                <div style={{
                  background: '#ffffff',
                  padding: '12px',
                  borderRadius: '16px',
                  boxShadow: '0 8px 20px rgba(0,0,0,0.06)',
                  border: '1px solid #e2e8f0',
                  marginBottom: '1.25rem',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  minHeight: '200px'
                }}>
                  {loading ? (
                    <div style={{ color: '#64748b', fontSize: '0.9rem', padding: '2rem' }}>
                      Detecting Network Address...
                    </div>
                  ) : (
                    <img
                      src={qrCodeUrl}
                      alt="Mobile Connect QR Code"
                      style={{ width: '190px', height: '190px', borderRadius: '8px' }}
                    />
                  )}
                </div>

                <div style={{ width: '100%', maxWidth: '460px' }}>
                  {/* IP URL Address */}
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: '#475569', uppercase: 'true', marginBottom: '0.4rem', textAlign: 'left' }}>
                    1. Chrome IP Address URL:
                  </label>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    background: '#ffffff',
                    border: '1.5px solid #cbd5e1',
                    borderRadius: '12px',
                    padding: '0.4rem 0.4rem 0.4rem 1rem',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
                    marginBottom: '1rem'
                  }}>
                    <span style={{
                      flex: 1,
                      fontFamily: 'monospace',
                      fontSize: '1.05rem',
                      fontWeight: '700',
                      color: '#2563eb',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      textAlign: 'left'
                    }}>
                      {connectUrl}
                    </span>
                    <button
                      onClick={() => handleCopy(connectUrl)}
                      style={{
                        background: copied ? '#16a34a' : '#2563eb',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '0.6rem 1rem',
                        fontWeight: '700',
                        fontSize: '0.88rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      {copied ? <Check size={16} /> : <Copy size={16} />}
                      {copied ? 'Copied!' : 'Copy IP'}
                    </button>
                  </div>

                  {/* Local Domain Hostname URL */}
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: '#475569', uppercase: 'true', marginBottom: '0.4rem', textAlign: 'left' }}>
                    2. Local Domain Name URL (No IP numbers needed):
                  </label>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    background: '#ffffff',
                    border: '1.5px solid #cbd5e1',
                    borderRadius: '12px',
                    padding: '0.4rem 0.4rem 0.4rem 1rem',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
                  }}>
                    <span style={{
                      flex: 1,
                      fontFamily: 'monospace',
                      fontSize: '1rem',
                      fontWeight: '700',
                      color: '#7c3aed',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      textAlign: 'left'
                    }}>
                      {domainUrl}
                    </span>
                    <button
                      onClick={() => handleCopy(domainUrl)}
                      style={{
                        background: '#7c3aed',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '0.6rem 1rem',
                        fontWeight: '700',
                        fontSize: '0.88rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        cursor: 'pointer'
                      }}
                    >
                      <Copy size={16} /> Copy Domain
                    </button>
                  </div>
                </div>
              </div>

              {/* Step by step guide for Chrome */}
              <div style={{ background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '14px', padding: '1rem 1.25rem' }}>
                <h4 style={{ margin: '0 0 0.75rem 0', fontSize: '0.95rem', fontWeight: '800', color: '#0369a1', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <ShieldCheck size={18} /> How to open in Chrome on another device:
                </h4>
                <ol style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.88rem', color: '#0f172a', lineHeight: '1.6' }}>
                  <li>Connect your mobile phone/tablet to the <strong>same Wi-Fi network</strong> as this computer.</li>
                  <li>Open <strong>Google Chrome</strong> on your mobile phone or second laptop.</li>
                  <li>Tap Chrome's top address bar and type either:<br />
                    👉 <strong style={{ color: '#2563eb' }}>{connectUrl}</strong> (IP Address)<br />
                    👉 <strong style={{ color: '#7c3aed' }}>{domainUrl}</strong> (Local Domain Name)
                  </li>
                  <li>Press <strong>Enter / Go</strong> in Chrome to load the Lost & Found application!</li>
                </ol>
              </div>

              {isLocalhost && networkInfo?.localIp === 'localhost' && (
                <div style={{ marginTop: '1rem', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '12px', padding: '0.85rem 1rem', display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}>
                  <AlertCircle size={20} style={{ color: '#d97706', flexShrink: 0, marginTop: '2px' }} />
                  <div style={{ fontSize: '0.82rem', color: '#92400e', lineHeight: '1.5' }}>
                    <strong>Tip for Windows Users:</strong> If your phone can't connect, verify Windows Defender Firewall allows incoming connections on port 3000, or run Command Prompt as admin and check your IPv4 address using <code>ipconfig</code>.
                  </div>
                </div>
              )}
            </div>
          ) : (


            <div>
              {/* Remote / Internet Tunnel Tab */}
              <div style={{ background: '#faf5ff', border: '1px solid #e9d5ff', borderRadius: '16px', padding: '1.25rem', marginBottom: '1rem' }}>
                <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem', fontWeight: '800', color: '#6b21a8', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Globe size={20} /> Connect from Anywhere (Over Mobile Data / Internet)
                </h4>
                <p style={{ fontSize: '0.88rem', color: '#581c87', lineHeight: '1.5', margin: '0 0 1rem 0' }}>
                  If your phone is on cellular data (4G/5G) or a different Wi-Fi network, you can instantly make your project accessible worldwide using <strong>Localtunnel</strong> or <strong>Ngrok</strong> without configuration!
                </p>

                <div style={{ background: '#0f172a', color: '#f8fafc', borderRadius: '12px', padding: '1rem', fontFamily: 'monospace', fontSize: '0.88rem', lineHeight: '1.6' }}>
                  <div style={{ color: '#94a3b8', fontSize: '0.78rem', textTransform: 'uppercase', fontWeight: '700', marginBottom: '0.4rem' }}>
                    Option A: Instant Free Localtunnel (No Signup)
                  </div>
                  <div style={{ color: '#38bdf8' }}># Open terminal in project directory and run:</div>
                  <div style={{ color: '#f43f5e', fontWeight: '700' }}>npx localtunnel --port 3000</div>
                  <div style={{ color: '#94a3b8', fontSize: '0.78rem', marginTop: '0.8rem', textTransform: 'uppercase', fontWeight: '700', marginBottom: '0.4rem' }}>
                    Option B: Ngrok Secure Tunnel
                  </div>
                  <div style={{ color: '#38bdf8' }}># Download ngrok and run:</div>
                  <div style={{ color: '#a855f7', fontWeight: '700' }}>ngrok http 3000</div>
                </div>
              </div>

              <div style={{ background: '#f8fafc', borderRadius: '12px', padding: '1rem', border: '1px solid #e2e8f0', fontSize: '0.85rem', color: '#475569', lineHeight: '1.5' }}>
                💡 Localtunnel provides a free public URL (e.g. <code>https://your-app.loca.lt</code>) that you can open on any mobile phone anywhere in the world!
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div style={{
          padding: '1rem 1.75rem',
          borderTop: '1px solid #f1f5f9',
          display: 'flex',
          justifyContent: 'flex-end',
          background: '#f8fafc',
          borderBottomLeftRadius: '24px',
          borderBottomRightRadius: '24px'
        }}>
          <button
            onClick={onClose}
            className="btn btn-primary"
            style={{ padding: '0.55rem 1.4rem', borderRadius: '10px', fontSize: '0.9rem', fontWeight: '700' }}
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeviceConnectModal;
