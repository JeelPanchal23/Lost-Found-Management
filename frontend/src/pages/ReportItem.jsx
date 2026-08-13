import React, { useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { itemAPI } from '../services/api';
import Toast from '../components/Toast';
import { FileQuestion, CheckCircle2, Upload, Image as ImageIcon, MapPin, Calendar, Tag, FileText, AlertCircle, ArrowLeft, ShieldAlert, Camera, X, RefreshCw } from 'lucide-react';

const CATEGORIES = ['Electronics', 'Books', 'Keys', 'Accessories', 'Documents', 'Clothing', 'Bags', 'Others'];
const LOCATIONS = ['Central Library', 'Student Union Cafeteria', 'Science Block Lab', 'Main Auditorium', 'Sports Complex', 'Boys Hostel', 'Girls Hostel', 'Campus Main Gate', 'Computer Science Dept', 'Administrative Block'];

const ReportItem = ({ defaultType }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, user } = useAuth();

  const isLostRoute = location.pathname.includes('report-lost');
  const reportType = defaultType || (isLostRoute ? 'lost' : 'found');

  const [formData, setFormData] = useState({
    item_name: '',
    category: 'Electronics',
    description: '',
    location: '',
    date: new Date().toISOString().split('T')[0],
    identifying_marks: '',
    contact_info: user?.phone ? `Call ${user.name} (${user.phone})` : ''
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  // Live Camera Capture Modal State
  const [cameraModalOpen, setCameraModalOpen] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);
  const videoRef = useRef(null);
  const mediaStreamRef = useRef(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setToast({ message: 'Image size must be under 5MB.', type: 'error' });
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  // Open Live Camera Modal
  const openCamera = async () => {
    setCameraModalOpen(true);
    setCameraLoading(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      mediaStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error('Camera access error:', err);
      setToast({ message: 'Unable to access camera. Please allow camera permissions or upload a file.', type: 'error' });
      setCameraModalOpen(false);
    } finally {
      setCameraLoading(false);
    }
  };

  // Stop Camera Stream
  const closeCamera = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    setCameraModalOpen(false);
  };

  // Capture Snapshot from Camera Stream
  const captureSnapshot = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], `item-camera-${Date.now()}.jpg`, { type: 'image/jpeg' });
        setImageFile(file);
        setImagePreview(URL.createObjectURL(file));
        setToast({ message: 'Photo captured successfully!', type: 'success' });
      }
      closeCamera();
    }, 'image/jpeg', 0.9);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      setToast({ message: 'You must be logged in to submit a report.', type: 'error' });
      setTimeout(() => navigate('/login'), 1500);
      return;
    }

    if (!formData.item_name.trim() || !formData.description.trim() || !formData.location.trim() || !formData.date) {
      setToast({ message: 'Please complete all required fields.', type: 'error' });
      return;
    }

    setLoading(true);

    try {
      const data = new FormData();
      data.append('type', reportType);
      data.append('item_name', formData.item_name);
      data.append('category', formData.category);
      data.append('description', formData.description);
      data.append('location', formData.location);
      data.append('date', formData.date);
      data.append('identifying_marks', formData.identifying_marks);
      data.append('contact_info', formData.contact_info);
      if (imageFile) {
        data.append('image', imageFile);
      }

      const res = await itemAPI.createItem(data);

      if (res.success) {
        setToast({ message: `${reportType === 'lost' ? 'Lost' : 'Found'} item reported successfully!`, type: 'success' });
        setTimeout(() => {
          navigate(reportType === 'lost' ? '/lost-items' : '/found-items');
        }, 1500);
      }
    } catch (err) {
      setToast({ message: err.message || 'Failed to submit item report.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const isLost = reportType === 'lost';

  return (
    <div className="main-content" style={{ paddingTop: '2.5rem' }}>
      <Toast message={toast?.message} type={toast?.type} onClose={() => setToast(null)} />

      <div className="container" style={{ maxWidth: '800px' }}>
        <button onClick={() => navigate(-1)} className="btn btn-outline btn-sm" style={{ marginBottom: '1.5rem' }}>
          <ArrowLeft size={16} /> Back
        </button>

        {/* Form Container Card */}
        <div className="glass-card" style={{ padding: '2.5rem', background: '#ffffff' }}>
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.75rem', paddingBottom: '1.25rem', borderBottom: '1px solid #f1f5f9' }}>
            <div style={{
              background: isLost ? 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)' : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              color: '#ffffff',
              width: '52px',
              height: '52px',
              borderRadius: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: isLost ? '0 6px 16px rgba(239, 68, 68, 0.3)' : '0 6px 16px rgba(16, 185, 129, 0.3)'
            }}>
              {isLost ? <FileQuestion size={28} /> : <CheckCircle2 size={28} />}
            </div>

            <div>
              <span className={`badge ${isLost ? 'badge-lost' : 'badge-found'}`}>
                {isLost ? 'Lost Item Form' : 'Found Item Form'}
              </span>
              <h1 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#0f172a', marginTop: '0.25rem' }}>
                Report {isLost ? 'a Lost' : 'a Found'} Item
              </h1>
            </div>
          </div>

          {!isAuthenticated && (
            <div style={{ background: '#fef3c7', border: '1px solid #fcd34d', borderRadius: '12px', padding: '1rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#92400e', fontSize: '0.9rem' }}>
              <ShieldAlert size={20} style={{ flexShrink: 0 }} />
              <div>
                <strong>Authentication Notice:</strong> You are currently submitting as a guest. Please <a href="/login" style={{ color: '#b45309', fontWeight: '700', textDecoration: 'underline' }}>Log In</a> to track and manage your reports in My Dashboard.
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
              {/* Item Name */}
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">
                  <Tag size={16} style={{ color: '#2563eb' }} /> Item Name / Title *
                </label>
                <input
                  type="text"
                  name="item_name"
                  required
                  placeholder={isLost ? "e.g., Black Dell XPS 15 Laptop with stickers" : "e.g., Silver Stainless Steel Water Bottle"}
                  className="form-input"
                  value={formData.item_name}
                  onChange={handleChange}
                />
              </div>

              {/* Category */}
              <div className="form-group">
                <label className="form-label">Category *</label>
                <select
                  name="category"
                  className="form-select"
                  value={formData.category}
                  onChange={handleChange}
                >
                  {CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Date Lost or Found */}
              <div className="form-group">
                <label className="form-label">
                  <Calendar size={16} style={{ color: '#2563eb' }} /> {isLost ? 'Date Lost *' : 'Date Found *'}
                </label>
                <input
                  type="date"
                  name="date"
                  required
                  className="form-input"
                  value={formData.date}
                  onChange={handleChange}
                />
              </div>

              {/* Location */}
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">
                  <MapPin size={16} style={{ color: isLost ? '#ef4444' : '#10b981' }} /> {isLost ? 'Location Lost *' : 'Location Found *'}
                </label>
                <input
                  type="text"
                  name="location"
                  required
                  list="location-options"
                  placeholder="e.g., Central Library 2nd Floor Reading Room"
                  className="form-input"
                  value={formData.location}
                  onChange={handleChange}
                />
                <datalist id="location-options">
                  {LOCATIONS.map(loc => (
                    <option key={loc} value={loc} />
                  ))}
                </datalist>
              </div>

              {/* Description */}
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">
                  <FileText size={16} style={{ color: '#2563eb' }} /> Detailed Description *
                </label>
                <textarea
                  name="description"
                  required
                  placeholder="Describe brand, color, condition, model, contents, or circumstances..."
                  className="form-textarea"
                  value={formData.description}
                  onChange={handleChange}
                />
              </div>

              {/* Identifying Marks */}
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Identifying Marks / Features (Optional)</label>
                <input
                  type="text"
                  name="identifying_marks"
                  placeholder="e.g., Scratches near camera, custom sticker, engraved initials"
                  className="form-input"
                  value={formData.identifying_marks}
                  onChange={handleChange}
                />
              </div>

              {/* Contact Details */}
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Contact / Handover Instructions</label>
                <input
                  type="text"
                  name="contact_info"
                  placeholder="e.g., Call 9876543210 or leave at Security Gate 1"
                  className="form-input"
                  value={formData.contact_info}
                  onChange={handleChange}
                />
              </div>

              {/* Upload or Camera Capture Item Photo */}
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                  <label className="form-label" style={{ marginBottom: 0 }}>
                    <ImageIcon size={16} style={{ color: '#2563eb' }} /> Item Photo (Upload or Capture)
                  </label>
                  <button
                    type="button"
                    onClick={openCamera}
                    className="btn btn-outline btn-sm"
                    style={{ color: '#2563eb', borderColor: '#bfdbfe', background: '#eff6ff' }}
                  >
                    <Camera size={16} /> Snap Photo with Camera
                  </button>
                </div>

                <div style={{
                  border: '2px dashed #cbd5e1',
                  borderRadius: '14px',
                  padding: '1.5rem',
                  textAlign: 'center',
                  background: '#f8fafc',
                  cursor: 'pointer',
                  position: 'relative'
                }}>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleImageChange}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      height: '100%',
                      opacity: 0,
                      cursor: 'pointer'
                    }}
                  />
                  {imagePreview ? (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
                      <img
                        src={imagePreview}
                        alt="Preview"
                        style={{ maxHeight: '180px', borderRadius: '10px', objectFit: 'contain' }}
                      />
                      <span style={{ fontSize: '0.82rem', color: '#2563eb', fontWeight: '600' }}>
                        Click to change or snap a new photo with camera
                      </span>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', color: '#64748b' }}>
                      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                        <Upload size={28} style={{ color: '#3b82f6' }} />
                        <Camera size={28} style={{ color: '#10b981' }} />
                      </div>
                      <span style={{ fontWeight: '600', fontSize: '0.95rem' }}>
                        Drop item photo here, browse files, or tap to open Mobile Camera
                      </span>
                      <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Supports JPG, PNG, WEBP (Max 5MB)</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
              <button type="button" onClick={() => navigate(-1)} className="btn btn-secondary">
                Cancel
              </button>
              <button
                type="submit"
                className={`btn ${isLost ? 'btn-lost' : 'btn-found'}`}
                disabled={loading}
                style={{ paddingLeft: '2rem', paddingRight: '2rem' }}
              >
                {loading ? 'Submitting Report...' : `Publish ${isLost ? 'Lost' : 'Found'} Item Report`}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Live Camera Snapshot Capture Modal */}
      {cameraModalOpen && (
        <div className="modal-overlay" onClick={closeCamera}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '560px', padding: '1.5rem', textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#0f172a', fontWeight: '800', fontSize: '1.1rem' }}>
                <Camera size={22} style={{ color: '#10b981' }} /> Capture Item Photo
              </div>
              <button onClick={closeCamera} style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={18} />
              </button>
            </div>

            <div style={{ position: 'relative', width: '100%', minHeight: '300px', background: '#0f172a', borderRadius: '12px', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
              {cameraLoading && (
                <div style={{ color: '#ffffff', fontSize: '0.9rem' }}>Connecting to camera stream...</div>
              )}
              <video
                ref={videoRef}
                autoPlay
                playsInline
                style={{ width: '100%', height: '100%', maxHeight: '380px', objectFit: 'cover' }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
              <button type="button" onClick={closeCamera} className="btn btn-secondary btn-sm">
                Cancel
              </button>
              <button type="button" onClick={captureSnapshot} className="btn btn-found" style={{ paddingLeft: '1.5rem', paddingRight: '1.5rem' }}>
                <Camera size={18} /> Snap & Attach Photo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportItem;
