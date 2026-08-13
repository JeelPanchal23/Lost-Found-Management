import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { itemAPI } from '../services/api';
import ItemCard from '../components/ItemCard';
import { Search, PlusCircle, CheckCircle2, FileQuestion, ArrowRight, ShieldCheck, RefreshCw, Users, HelpCircle, Sparkles } from 'lucide-react';

const Home = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [recentLost, setRecentLost] = useState([]);
  const [recentFound, setRecentFound] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [lostRes, foundRes] = await Promise.all([
          itemAPI.getLostItems({ sort: 'newest' }),
          itemAPI.getFoundItems({ sort: 'newest' })
        ]);

        if (lostRes.success) setRecentLost(lostRes.data.slice(0, 4));
        if (foundRes.success) setRecentFound(foundRes.data.slice(0, 4));
      } catch (err) {
        console.error('Error loading home items:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/lost-items?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="main-content">
      {/* Hero Section */}
      <section style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 60%, #1e1b4b 100%)',
        color: '#ffffff',
        padding: '5rem 0 6rem 0',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Glow backdrop */}
        <div style={{
          position: 'absolute',
          top: '-10%',
          right: '10%',
          width: '500px',
          height: '500px',
          background: 'radial-gradient(circle, rgba(59,130,246,0.2) 0%, rgba(0,0,0,0) 70%)',
          borderRadius: '50%',
          pointerEvents: 'none'
        }}></div>

        <div className="container" style={{ textAlign: 'center', position: 'relative', zIndex: 10 }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            background: 'rgba(59, 130, 246, 0.15)',
            border: '1px solid rgba(59, 130, 246, 0.3)',
            padding: '0.4rem 1.1rem',
            borderRadius: '50px',
            color: '#60a5fa',
            fontWeight: '600',
            fontSize: '0.85rem',
            marginBottom: '1.5rem'
          }}>
            <Sparkles size={16} /> Campus Reunification Platform
          </div>

          <h1 style={{
            fontSize: 'calc(2.2rem + 1.5vw)',
            fontWeight: '800',
            lineHeight: '1.2',
            letterSpacing: '-0.03em',
            marginBottom: '1.2rem',
            color: '#ffffff'
          }}>
            Lost Something? Found Something?<br />
            <span style={{
              background: 'linear-gradient(135deg, #60a5fa 0%, #a78bfa 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              Let's Reunite It.
            </span>
          </h1>

          <p style={{
            fontSize: '1.15rem',
            color: '#cbd5e1',
            maxWidth: '680px',
            margin: '0 auto 2.5rem auto',
            lineHeight: '1.6'
          }}>
            The official centralized Lost & Found portal for university students, faculty, and staff. Report lost items or submit found belongings in seconds.
          </p>

          {/* Major CTA Buttons */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1.25rem', flexWrap: 'wrap', marginBottom: '3rem' }}>
            <Link to="/report-lost" className="btn btn-lost btn-lg">
              <FileQuestion size={20} /> Report Lost Item
            </Link>
            <Link to="/report-found" className="btn btn-found btn-lg">
              <CheckCircle2 size={20} /> Report Found Item
            </Link>
          </div>

          {/* Hero Search Bar */}
          <form onSubmit={handleSearchSubmit} style={{ maxWidth: '640px', margin: '0 auto' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              background: '#ffffff',
              padding: '0.5rem',
              borderRadius: '16px',
              boxShadow: '0 12px 35px rgba(0,0,0,0.3)',
              border: '1px solid rgba(255,255,255,0.2)'
            }}>
              <Search size={22} style={{ color: '#94a3b8', marginLeft: '0.75rem', flexShrink: 0 }} />
              <input
                type="text"
                placeholder="Search lost laptop, wallet, keys, phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  flex: 1,
                  border: 'none',
                  outline: 'none',
                  padding: '0.75rem 1rem',
                  fontSize: '1rem',
                  color: '#0f172a'
                }}
              />
              <button type="submit" className="btn btn-primary" style={{ borderRadius: '12px' }}>
                Search Items
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Campus Quick Stats Section */}
      <section style={{ marginTop: '-2rem', position: 'relative', zIndex: 20 }}>
        <div className="container">
          <div className="glass-card" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1.5rem',
            padding: '2rem',
            background: '#ffffff',
            boxShadow: '0 10px 30px rgba(0,0,0,0.08)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ background: '#eff6ff', color: '#2563eb', padding: '0.85rem', borderRadius: '14px' }}>
                <RefreshCw size={26} />
              </div>
              <div>
                <div style={{ fontSize: '1.6rem', fontWeight: '800', color: '#0f172a' }}>450+</div>
                <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '600' }}>Total Items Reported</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ background: '#ecfdf5', color: '#10b981', padding: '0.85rem', borderRadius: '14px' }}>
                <CheckCircle2 size={26} />
              </div>
              <div>
                <div style={{ fontSize: '1.6rem', fontWeight: '800', color: '#0f172a' }}>320+</div>
                <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '600' }}>Items Reunited</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ background: '#fef3c7', color: '#d97706', padding: '0.85rem', borderRadius: '14px' }}>
                <ShieldCheck size={26} />
              </div>
              <div>
                <div style={{ fontSize: '1.6rem', fontWeight: '800', color: '#0f172a' }}>92%</div>
                <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '600' }}>Resolution Rate</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ background: '#f3e8ff', color: '#7c3aed', padding: '0.85rem', borderRadius: '14px' }}>
                <Users size={26} />
              </div>
              <div>
                <div style={{ fontSize: '1.6rem', fontWeight: '800', color: '#0f172a' }}>5,000+</div>
                <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '600' }}>Active Students</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Recently Reported Lost Items */}
      <section style={{ paddingTop: '4.5rem' }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <span className="badge badge-lost" style={{ marginBottom: '0.5rem' }}>Lost Items Feed</span>
              <h2 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#0f172a' }}>Recently Reported Lost</h2>
            </div>
            <Link to="/lost-items" className="btn btn-outline btn-sm">
              View All Lost Items <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>Loading lost items...</div>
          ) : recentLost.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', background: '#ffffff', borderRadius: '12px' }}>No recent lost items.</div>
          ) : (
            <div className="grid-responsive">
              {recentLost.map(item => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Recently Reported Found Items */}
      <section style={{ paddingTop: '4.5rem' }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <span className="badge badge-found" style={{ marginBottom: '0.5rem' }}>Found Items Feed</span>
              <h2 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#0f172a' }}>Recently Reported Found</h2>
            </div>
            <Link to="/found-items" className="btn btn-outline btn-sm">
              View All Found Items <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>Loading found items...</div>
          ) : recentFound.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', background: '#ffffff', borderRadius: '12px' }}>No recent found items.</div>
          ) : (
            <div className="grid-responsive">
              {recentFound.map(item => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How It Works Section */}
      <section style={{ paddingTop: '5rem', paddingBottom: '2rem' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '600px', margin: '0 auto 3rem auto' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#2563eb', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Simple 4-Step Process</span>
            <h2 style={{ fontSize: '2rem', fontWeight: '800', color: '#0f172a', marginTop: '0.4rem' }}>How Lost & Found Works</h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.75rem' }}>
            {/* Step 1 */}
            <div className="glass-card" style={{ padding: '2rem', textAlign: 'center' }}>
              <div style={{
                width: '56px',
                height: '56px',
                borderRadius: '16px',
                background: '#eff6ff',
                color: '#2563eb',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.4rem',
                fontWeight: '800',
                margin: '0 auto 1.25rem auto'
              }}>
                1
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: '700', color: '#0f172a', marginBottom: '0.6rem' }}>Submit a Report</h3>
              <p style={{ fontSize: '0.88rem', color: '#64748b', lineHeight: '1.6' }}>
                Create an account and post details with a photo of the item you lost or found on campus.
              </p>
            </div>

            {/* Step 2 */}
            <div className="glass-card" style={{ padding: '2rem', textAlign: 'center' }}>
              <div style={{
                width: '56px',
                height: '56px',
                borderRadius: '16px',
                background: '#fef3c7',
                color: '#d97706',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.4rem',
                fontWeight: '800',
                margin: '0 auto 1.25rem auto'
              }}>
                2
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: '700', color: '#0f172a', marginBottom: '0.6rem' }}>Automated AI Matching</h3>
              <p style={{ fontSize: '0.88rem', color: '#64748b', lineHeight: '1.6' }}>
                Our system compares categories, locations, and descriptions to calculate high-probability match suggestions.
              </p>
            </div>

            {/* Step 3 */}
            <div className="glass-card" style={{ padding: '2rem', textAlign: 'center' }}>
              <div style={{
                width: '56px',
                height: '56px',
                borderRadius: '16px',
                background: '#f3e8ff',
                color: '#7c3aed',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.4rem',
                fontWeight: '800',
                margin: '0 auto 1.25rem auto'
              }}>
                3
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: '700', color: '#0f172a', marginBottom: '0.6rem' }}>Direct Contact</h3>
              <p style={{ fontSize: '0.88rem', color: '#64748b', lineHeight: '1.6' }}>
                Reach out to the reporter via direct phone/email or meet securely at the Campus Security Desk.
              </p>
            </div>

            {/* Step 4 */}
            <div className="glass-card" style={{ padding: '2rem', textAlign: 'center' }}>
              <div style={{
                width: '56px',
                height: '56px',
                borderRadius: '16px',
                background: '#ecfdf5',
                color: '#10b981',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.4rem',
                fontWeight: '800',
                margin: '0 auto 1.25rem auto'
              }}>
                4
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: '700', color: '#0f172a', marginBottom: '0.6rem' }}>Mark Reunited</h3>
              <p style={{ fontSize: '0.88rem', color: '#64748b', lineHeight: '1.6' }}>
                Once your item is recovered, mark the report resolved to complete the reunification lifecycle!
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
