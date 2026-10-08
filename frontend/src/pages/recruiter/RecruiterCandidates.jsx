import React, { useState, useEffect } from 'react';
import { recruiterService } from '../../services/recruiterService';
import { Search, Mail, MapPin, Eye, User, ChevronRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export default function RecruiterCandidates() {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    recruiterService.getAllApplications().then(data => {
      const unique = Array.from(new Map(data.map(app => [app.candidateId, app.candidate])).values());
      setCandidates(unique);
      setLoading(false);
    });
  }, []);

  if (loading) return <div style={{ padding: '24px', color: 'var(--color-text-muted)' }}>Loading candidates...</div>;

  return (
    <div className="recruiter-workspace">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Link to="/recruiter/dashboard" style={{ color: 'inherit', textDecoration: 'none' }}>Recruiter Space</Link>
            <ChevronRight size={12} /> 
            Candidates
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 8px 0' }}>Candidate Database</h1>
            <p style={{ margin: 0, fontSize: '15px', color: 'var(--color-text-muted)' }}>View and manage all candidates in your system.</p>
          </div>
        </div>
      </div>
      
      <div style={{ backgroundColor: 'var(--color-card-bg)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--color-border)', backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-text-muted)', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              <th style={{ padding: '16px 24px', fontWeight: 600 }}>Candidate Name</th>
              <th style={{ padding: '16px 24px', fontWeight: 600 }}>Contact</th>
              <th style={{ padding: '16px 24px', fontWeight: 600 }}>Location</th>
              <th style={{ padding: '16px 24px', fontWeight: 600, textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {candidates.length === 0 ? (
              <tr>
                <td colSpan="4" style={{ padding: '32px', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                  No candidates found.
                </td>
              </tr>
            ) : candidates.map(candidate => (
              <tr key={candidate.id} className="row-hover" style={{ borderBottom: '1px solid var(--color-border)', cursor: 'pointer' }} onClick={() => navigate(`/recruiter/candidates/${candidate.id}`)}>
                <td style={{ padding: '16px 24px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', fontWeight: 600 }}>
                      {candidate.firstName?.charAt(0) || 'C'}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontWeight: 600, color: 'var(--color-text)', fontSize: '15px' }}>{candidate.firstName} {candidate.lastName}</span>
                    </div>
                  </div>
                </td>
                <td style={{ padding: '16px 24px', color: 'var(--color-text-secondary)', fontSize: '14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Mail size={14} /> {candidate.email || 'No email provided'}</div>
                </td>
                <td style={{ padding: '16px 24px', color: 'var(--color-text-secondary)', fontSize: '14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><MapPin size={14} /> {candidate.location || 'Remote'}</div>
                </td>
                <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                  <button onClick={(e) => { e.stopPropagation(); navigate(`/recruiter/candidates/${candidate.id}`); }} className="btn btn-secondary">
                    View Profile
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <style>{`
        .recruiter-workspace {
          width: 100%;
          max-width: 100%;
          margin: 0 auto;
          padding: 32px 40px;
          box-sizing: border-box;
        }

        @media (max-width: 992px) {
          .recruiter-workspace {
            padding: 24px 20px;
          }
        }
        
        @media (max-width: 640px) {
          .recruiter-workspace {
            padding: 16px;
          }
        }
      `}</style>
    </div>
  );
}