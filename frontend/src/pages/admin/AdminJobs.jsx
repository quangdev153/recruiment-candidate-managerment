import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { MapPin, Briefcase, XCircle, ChevronRight, Search, AlertCircle, Building } from 'lucide-react';
import Modal from '../../components/Modal';
import { Link } from 'react-router-dom';

export default function AdminJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [jobToClose, setJobToClose] = useState(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminService.getJobs();
      setJobs(Array.isArray(data) ? data : []);
    } catch (err) {
      setError('Failed to load jobs. Please try again.');
    }
    setLoading(false);
  };

  const handleCloseJob = async () => {
    if (jobToClose) {
      setError(null);
      try {
        await adminService.forceCloseJob(jobToClose.id || jobToClose._id);
        await fetchJobs();
        setJobToClose(null);
      } catch (err) {
        setError(err.message || 'Failed to close job.');
      }
    }
  };

  const filteredJobs = jobs.filter(j => {
    const matchesSearch = (j.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (j.company || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || j.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="admin-workspace">
      {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px', fontSize: '13px', fontWeight: 500, color: 'var(--color-text-muted)' }}>
        <Link to="/admin/dashboard" style={{ color: 'inherit', textDecoration: 'none' }} className="row-hover">Admin Space</Link>
        <ChevronRight size={14} />
        <span style={{ color: 'var(--color-text)' }}>Jobs</span>
      </div>

      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 8px 0' }}>Job Administration</h1>
        <p style={{ margin: 0, fontSize: '15px', color: 'var(--color-text-muted)' }}>Monitor and manage all job postings across the system.</p>
      </div>
      
      {/* Filters */}
      <div style={{ display: 'flex', gap: '16px', marginBottom: '32px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 300px', minWidth: '250px' }}>
          <Search size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
          <input 
            type="text" 
            placeholder="Search by job title or company..." 
            className="admin-filter-input" 
            style={{ paddingLeft: '44px', paddingRight: '16px', width: '100%' }}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <select 
          className="admin-filter-input" 
          style={{ flex: '0 0 auto', width: '180px', paddingLeft: '16px', paddingRight: '16px', cursor: 'pointer' }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="ALL">All Status</option>
          <option value="PUBLISHED">Published</option>
          <option value="DRAFT">Draft</option>
          <option value="CLOSED">Closed</option>
        </select>
      </div>

      {/* Error State */}
      {error && (
        <div style={{ padding: '16px', backgroundColor: 'var(--color-error-bg)', color: 'var(--color-error)', borderRadius: 'var(--radius-md)', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px', fontSize: '14px', fontWeight: 500 }}>
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <div style={{ backgroundColor: 'var(--color-card-bg)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)', overflowX: 'auto' }}>
        {loading ? (
          <div style={{ padding: '48px', textAlign: 'center', color: 'var(--color-text-muted)' }}>Loading jobs...</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '900px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)', backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-text-muted)', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                <th style={{ padding: '16px 24px', fontWeight: 600 }}>Job Title</th>
                <th style={{ padding: '16px 24px', fontWeight: 600 }}>Company</th>
                <th style={{ padding: '16px 24px', fontWeight: 600 }}>Status</th>
                <th style={{ padding: '16px 24px', fontWeight: 600 }}>Location</th>
                <th style={{ padding: '16px 24px', fontWeight: 600 }}>Type</th>
                <th style={{ padding: '16px 24px', fontWeight: 600 }}>Posted Date</th>
                <th style={{ padding: '16px 24px', fontWeight: 600, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredJobs.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ padding: '48px', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                    No jobs match your filters.
                  </td>
                </tr>
              ) : filteredJobs.map(job => (
                <tr key={job.id || job._id} className="row-hover" style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '16px 24px' }}>
                    <span style={{ fontWeight: 600, color: 'var(--color-text)', fontSize: '15px' }}>{job.title}</span>
                  </td>
                  <td style={{ padding: '16px 24px', color: 'var(--color-text-secondary)', fontSize: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Building size={14} /> {job.company ? job.company : <span style={{ color: 'var(--color-text-muted)', fontStyle: 'italic' }}>Not provided</span>}
                    </div>
                  </td>
                  <td style={{ padding: '16px 24px' }}>
                    <span className="badge" style={{ 
                      backgroundColor: job.status === 'PUBLISHED' ? 'var(--color-info-bg)' : job.status === 'CLOSED' ? 'var(--color-error-bg)' : 'var(--color-primary-soft)', 
                      color: job.status === 'PUBLISHED' ? 'var(--color-info)' : job.status === 'CLOSED' ? 'var(--color-error)' : 'var(--color-text-secondary)' 
                    }}>
                      {job.status}
                    </span>
                  </td>
                  <td style={{ padding: '16px 24px', color: 'var(--color-text-secondary)', fontSize: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><MapPin size={14} /> {job.location}</div>
                  </td>
                  <td style={{ padding: '16px 24px', color: 'var(--color-text-secondary)', fontSize: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Briefcase size={14} /> {job.type}</div>
                  </td>
                  <td style={{ padding: '16px 24px', color: 'var(--color-text-muted)', fontSize: '14px' }}>
                    {job.postedAt ? new Date(job.postedAt).toLocaleDateString() : 'N/A'}
                  </td>
                  <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                    {job.status !== 'CLOSED' && (
                      <button onClick={() => setJobToClose(job)} className="btn btn-secondary" style={{ color: 'var(--color-error)', borderColor: 'var(--color-error-bg)', backgroundColor: 'var(--color-error-bg)' }}>
                        <XCircle size={16} /> Close
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {jobToClose && (
        <Modal title="Confirm Action" onClose={() => setJobToClose(null)}>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '15px', marginBottom: '24px' }}>
            Are you sure you want to forcibly close the job <strong>{jobToClose.title}</strong>? This action will prevent new applications.
          </p>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            <button onClick={() => setJobToClose(null)} className="btn btn-ghost">Cancel</button>
            <button onClick={handleCloseJob} className="btn btn-primary" style={{ backgroundColor: 'var(--color-error)', color: '#fff', border: 'none' }}>
              Yes, Close Job
            </button>
          </div>
        </Modal>
      )}

      <style>{`
        .admin-workspace {
          width: 100%;
          max-width: 100%;
          margin: 0 auto;
          padding: 32px 40px;
          box-sizing: border-box;
        }

        .admin-filter-input {
          height: 42px;
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          background-color: var(--color-card-bg);
          color: var(--color-text);
          font-size: 14px;
          outline: none;
          transition: all 0.2s ease;
          box-sizing: border-box;
        }
        
        .admin-filter-input:focus {
          border-color: var(--color-primary);
          box-shadow: 0 0 0 3px var(--color-primary-soft);
        }

        @media (max-width: 992px) {
          .admin-workspace {
            padding: 24px 20px;
          }
        }
        
        @media (max-width: 640px) {
          .admin-workspace {
            padding: 16px;
          }
          .admin-filter-input {
            width: 100% !important;
            flex: 1 1 100% !important;
          }
        }
      `}</style>
    </div>
  );
}
