import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { LogIn, User, Key, Calendar } from 'lucide-react';

const Login = () => {
  const [role, setRole] = useState('student');
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    student_id: '',
    dob: ''
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (role === 'admin') {
        const res = await axios.post('http://localhost:5000/api/auth/admin-login', {
          username: formData.username,
          password: formData.password
        });
        if (res.data.success) {
          localStorage.setItem('admin_id', res.data.admin.admin_id);
          navigate('/admin');
        }
      } else {
        const res = await axios.post('http://localhost:5000/api/auth/student-login', {
          student_id: formData.student_id,
          dob: formData.dob
        });
        if (res.data.success) {
          localStorage.setItem('student_id', res.data.student.student_id);
          navigate('/student');
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--bg-color)' }}>
      {/* Left side: Premium Image Banner */}
      <div style={{ flex: 1, display: 'none', position: 'relative', overflow: 'hidden' }} className="login-image-container">
        <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(99, 102, 241, 0.05)', zIndex: 1 }}></div>
        <img 
          src="/images/custom-image.png" 
          alt="Hostel Laundry Service" 
          style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '10%', transition: 'transform 0.5s ease', cursor: 'pointer' }}
          onMouseOver={e => e.currentTarget.style.transform = 'scale(1.05)'}
          onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}
        />
        <div style={{ position: 'absolute', bottom: '40px', left: '40px', zIndex: 2, color: 'white' }}>
          <h1 style={{ fontSize: '3rem', fontWeight: 'bold', marginBottom: '10px', textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>Automate Your Laundry.</h1>
          <p style={{ fontSize: '1.2rem', opacity: 0.8, textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>Fast, reliable, and tracking-based laundry service for your hostel.</p>
        </div>
      </div>

      {/* Right side: Login Form */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
        <div className="glass-panel animate-fade-in" style={{ padding: '40px', width: '100%', maxWidth: '450px' }}>
        
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div style={{ display: 'inline-flex', padding: '16px', background: 'rgba(99, 102, 241, 0.1)', borderRadius: '20px', marginBottom: '20px' }}>
            <LogIn size={40} color="#6366f1" />
          </div>
          <h2 className="text-gradient" style={{ fontSize: '2rem', marginBottom: '8px' }}>WashSphere</h2>
          <p style={{ color: 'var(--text-muted)' }}>Sign in to manage your laundry requests</p>
        </div>

        <div style={{ display: 'flex', gap: '10px', marginBottom: '30px' }}>
          <button 
            type="button" 
            className="btn"
            style={{ flex: 1, background: role === 'student' ? 'rgba(99, 102, 241, 0.2)' : 'transparent', border: role === 'student' ? '1px solid var(--primary)' : '1px solid rgba(255,255,255,0.1)' }}
            onClick={() => { setRole('student'); setError(''); }}
          >
            Student
          </button>
          <button 
            type="button" 
            className="btn"
            style={{ flex: 1, background: role === 'admin' ? 'rgba(6, 182, 212, 0.2)' : 'transparent', border: role === 'admin' ? '1px solid var(--secondary)' : '1px solid rgba(255,255,255,0.1)' }}
            onClick={() => { setRole('admin'); setError(''); }}
          >
            Admin
          </button>
        </div>

        {error && <div style={{ padding: '12px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--danger)', color: 'var(--danger)', borderRadius: '8px', marginBottom: '20px', textAlign: 'center', fontSize: '0.9rem' }}>{error}</div>}

        <form onSubmit={handleLogin}>
          {role === 'admin' ? (
            <>
              <div className="input-group">
                <label>Username</label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <User size={18} style={{ position: 'absolute', left: '16px', color: 'var(--text-muted)' }} />
                  <input type="text" placeholder="admin" required style={{ width: '100%', paddingLeft: '44px' }} onChange={e => setFormData({ ...formData, username: e.target.value })} />
                </div>
              </div>
              <div className="input-group">
                <label>Password</label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <Key size={18} style={{ position: 'absolute', left: '16px', color: 'var(--text-muted)' }} />
                  <input type="password" placeholder="••••••••" required style={{ width: '100%', paddingLeft: '44px' }} onChange={e => setFormData({ ...formData, password: e.target.value })} />
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="input-group">
                <label>Registration Number (Student ID)</label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <User size={18} style={{ position: 'absolute', left: '16px', color: 'var(--text-muted)' }} />
                  <input type="text" placeholder="e.g. 21BCE0001" required style={{ width: '100%', paddingLeft: '44px' }} onChange={e => setFormData({ ...formData, student_id: e.target.value })} />
                </div>
              </div>
              <div className="input-group">
                <label>Date of Birth (Password)</label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <Calendar size={18} style={{ position: 'absolute', left: '16px', color: 'var(--text-muted)' }} />
                  <input type="date" required style={{ width: '100%', paddingLeft: '44px' }} onChange={e => setFormData({ ...formData, dob: e.target.value })} />
                </div>
              </div>
            </>
          )}

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>
            Sign In to Dashboard
          </button>
        </form>
      </div>
      </div>
    </div>
  );
};

export default Login;
