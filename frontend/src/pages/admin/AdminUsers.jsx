import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { Shield, ShieldAlert, ChevronRight, Search, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminService.getUsers();
      setUsers(data);
    } catch (err) {
      setError('Failed to load users. Please try again.');
    }
    setLoading(false);
  };

  const toggleStatus = async (user) => {
    setError(null);
    try {
      const newStatus = user.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
      await adminService.updateUserStatus(user.id, newStatus);
      await fetchUsers(); // Refresh to ensure state is in sync
    } catch (e) {
      setError(e.message || 'Failed to update user status.');
    }
  };

  const filteredUsers = users.filter(u => {
    const matchesSearch = (u.email || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (u.name || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
    const matchesStatus = statusFilter === 'ALL' || u.status === statusFilter;
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  return (
    <div className="admin-workspace">
      {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px', fontSize: '13px', fontWeight: 500, color: 'var(--color-text-muted)' }}>
        <Link to="/admin/dashboard" style={{ color: 'inherit', textDecoration: 'none' }} className="row-hover">Admin Space</Link>
        <ChevronRight size={14} />
        <span style={{ color: 'var(--color-text)' }}>Users</span>
      </div>

      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 8px 0' }}>Users</h1>
        <p style={{ fontSize: '15px', color: 'var(--color-text-muted)', margin: 0 }}>Manage user accounts, roles, and access across the platform.</p>
      </div>
      
      {/* Filters */}
      <div style={{ display: 'flex', gap: '16px', marginBottom: '32px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 300px', minWidth: '250px' }}>
          <Search size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
          <input 
            type="text" 
            placeholder="Search by name or email..." 
            className="admin-filter-input" 
            style={{ paddingLeft: '44px', paddingRight: '16px', width: '100%' }}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <select 
          className="admin-filter-input" 
          style={{ flex: '0 0 auto', width: '180px', paddingLeft: '16px', paddingRight: '16px', cursor: 'pointer' }}
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
        >
          <option value="ALL">All Roles</option>
          <option value="CANDIDATE">Candidate</option>
          <option value="RECRUITER">Recruiter</option>
          <option value="ADMIN">Admin</option>
        </select>

        <select 
          className="admin-filter-input" 
          style={{ flex: '0 0 auto', width: '180px', paddingLeft: '16px', paddingRight: '16px', cursor: 'pointer' }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="ALL">All Status</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>
      </div>

      {/* Error State */}
      {error && (
        <div style={{ padding: '16px', backgroundColor: 'var(--color-error-bg)', color: 'var(--color-error)', borderRadius: 'var(--radius-md)', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px', fontSize: '14px', fontWeight: 500 }}>
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Table */}
      <div style={{ backgroundColor: 'var(--color-card-bg)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)', overflowX: 'auto' }}>
        {loading ? (
          <div style={{ padding: '48px', textAlign: 'center', color: 'var(--color-text-muted)' }}>Loading users...</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)', backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-text-muted)', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                <th style={{ padding: '16px 24px', fontWeight: 600 }}>Name</th>
                <th style={{ padding: '16px 24px', fontWeight: 600 }}>Email</th>
                <th style={{ padding: '16px 24px', fontWeight: 600 }}>Role</th>
                <th style={{ padding: '16px 24px', fontWeight: 600 }}>Status</th>
                <th style={{ padding: '16px 24px', fontWeight: 600 }}>Company / Position</th>
                <th style={{ padding: '16px 24px', fontWeight: 600, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ padding: '48px', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                    No users match your filters.
                  </td>
                </tr>
              ) : filteredUsers.map(u => (
                <tr key={u.id} className="row-hover" style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '16px 24px', fontWeight: 500, color: 'var(--color-text)' }}>
                    {u.name || 'N/A'}
                  </td>
                  <td style={{ padding: '16px 24px', color: 'var(--color-text-secondary)' }}>
                    {u.email}
                  </td>
                  <td style={{ padding: '16px 24px' }}>
                    <span className="badge" style={{ backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-text-secondary)' }}>
                      {u.role}
                    </span>
                  </td>
                  <td style={{ padding: '16px 24px' }}>
                    <span className="badge" style={{ backgroundColor: u.status === 'ACTIVE' ? 'var(--color-success-bg)' : 'var(--color-error-bg)', color: u.status === 'ACTIVE' ? 'var(--color-success)' : 'var(--color-error)' }}>
                      {u.status}
                    </span>
                  </td>
                  <td style={{ padding: '16px 24px', color: 'var(--color-text-muted)', fontSize: '14px' }}>
                    {u.company || u.position || '-'}
                  </td>
                  <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                    <button 
                      onClick={() => toggleStatus(u)} 
                      className={u.status === 'ACTIVE' ? 'btn btn-secondary' : 'btn btn-primary'} 
                      style={{ 
                        ...(u.status === 'ACTIVE' ? { color: 'var(--color-error)', borderColor: 'var(--color-error-bg)', backgroundColor: 'var(--color-error-bg)' } : {})
                      }}
                    >
                      {u.status === 'ACTIVE' ? <><ShieldAlert size={16} /> Deactivate</> : <><Shield size={16} /> Activate</>}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      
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
