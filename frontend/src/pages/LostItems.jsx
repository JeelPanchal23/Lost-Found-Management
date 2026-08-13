import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { itemAPI } from '../services/api';
import ItemCard from '../components/ItemCard';
import { Search, Filter, RefreshCw, AlertCircle, FileQuestion } from 'lucide-react';

const CATEGORIES = ['All', 'Electronics', 'Books', 'Keys', 'Accessories', 'Documents', 'Clothing', 'Bags', 'Others'];
const LOCATIONS = ['All', 'Library', 'Cafeteria', 'Student Union', 'Science Block', 'Auditorium', 'Sports Complex', 'Hostels', 'Main Gate'];

const LostItems = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLocation, setSelectedLocation] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  const fetchItems = async () => {
    setLoading(true);
    try {
      const res = await itemAPI.getLostItems({
        search,
        category: selectedCategory,
        location: selectedLocation,
        sort: sortBy
      });
      if (res.success) {
        setItems(res.data);
      }
    } catch (err) {
      console.error('Error fetching lost items:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [selectedCategory, selectedLocation, sortBy]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchItems();
  };

  const handleResetFilters = () => {
    setSearch('');
    setSelectedCategory('All');
    setSelectedLocation('All');
    setSortBy('newest');
    setSearchParams({});
  };

  return (
    <div className="main-content" style={{ paddingTop: '2.5rem' }}>
      <div className="container">
        {/* Header */}
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.4rem' }}>
            <span className="badge badge-lost">Reported Lost Catalog</span>
          </div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: '800', color: '#0f172a' }}>Lost Items Directory</h1>
          <p style={{ color: '#64748b', fontSize: '0.98rem' }}>
            Browse and search items reported lost across campus buildings, classrooms, and grounds.
          </p>
        </div>

        {/* Filter Controls Header */}
        <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
          {/* Search bar & dropdown controls */}
          <form onSubmit={handleSearchSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
            <div style={{ position: 'relative' }}>
              <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input
                type="text"
                placeholder="Search lost items..."
                className="form-input"
                style={{ paddingLeft: '2.4rem' }}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div>
              <select
                className="form-select"
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
              >
                <option value="All">All Locations</option>
                {LOCATIONS.filter(l => l !== 'All').map(loc => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>

            <div>
              <select
                className="form-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="newest">Sort by: Newest First</option>
                <option value="oldest">Sort by: Oldest First</option>
                <option value="name">Sort by: Item Name</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                Filter Results
              </button>
              <button type="button" onClick={handleResetFilters} className="btn btn-secondary" title="Reset Filters">
                <RefreshCw size={18} />
              </button>
            </div>
          </form>

          {/* Category Filter Pills */}
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#475569', marginRight: '0.25rem' }}>Categories:</span>
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                style={{
                  padding: '0.35rem 0.85rem',
                  borderRadius: '50px',
                  fontSize: '0.82rem',
                  fontWeight: '600',
                  border: '1.5px solid',
                  borderColor: selectedCategory === cat ? '#2563eb' : '#e2e8f0',
                  background: selectedCategory === cat ? '#eff6ff' : '#ffffff',
                  color: selectedCategory === cat ? '#2563eb' : '#475569',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Results Counter */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '0.92rem', color: '#475569', fontWeight: '600' }}>
            Showing <strong>{items.length}</strong> lost item reports
          </div>
        </div>

        {/* Grid List */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem 1rem', color: '#64748b' }}>
            <RefreshCw size={32} style={{ animation: 'spin 1s linear infinite', marginBottom: '1rem', color: '#3b82f6' }} />
            <div>Fetching lost item reports...</div>
          </div>
        ) : items.length === 0 ? (
          <div className="glass-card" style={{ textAlign: 'center', padding: '4rem 1.5rem' }}>
            <FileQuestion size={48} style={{ color: '#94a3b8', marginBottom: '1rem' }} />
            <h3 style={{ fontSize: '1.25rem', color: '#0f172a', fontWeight: '700', marginBottom: '0.5rem' }}>No Lost Items Found</h3>
            <p style={{ color: '#64748b', maxWidth: '460px', margin: '0 auto 1.5rem auto' }}>
              No lost item reports matched your current search parameters or category filter.
            </p>
            <button onClick={handleResetFilters} className="btn btn-outline">
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid-responsive">
            {items.map(item => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default LostItems;
