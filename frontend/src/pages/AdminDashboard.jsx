import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Users, Shirt, CreditCard, LogOut, Loader, UserCircle, LayoutDashboard, Plus, Trash2, Upload, LineChart as LineChartIcon, Edit, Filter, Search, Star, Key } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Data states
  const [requests, setRequests] = useState([]);
  const [students, setStudents] = useState([]);
  const [payments, setPayments] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  
  // Student Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [filterHostel, setFilterHostel] = useState('All');
  const [sortBy, setSortBy] = useState('student_id');
  const [sortOrder, setSortOrder] = useState('ASC');
  
  // Loading states
  const [loading, setLoading] = useState(true);
  
  // Form states
  const [newStudent, setNewStudent] = useState({ student_id: '', name: '', hostel_name: 'Vedavathi', room_no: '', phone: '', email: '', dob: '', gender: 'Male' });
  const [editStudent, setEditStudent] = useState(null);
  const [bulkData, setBulkData] = useState('');
  const [selectedStudents, setSelectedStudents] = useState([]);

  // Admin Change Password State
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '' });

  const validHostels = ['Vedavathi', 'Ganga A', 'Ganga B', 'Narmada', 'Yamuna', 'Kaveri', 'Krishna', 'Godavari'];

  const navigate = useNavigate();

  useEffect(() => {
    if (!localStorage.getItem('admin_id')) {
      navigate('/login');
    }
    fetchData();
  }, [activeTab, filterHostel, sortBy, sortOrder]);

  useEffect(() => {
    if (activeTab === 'students') {
      const delayFn = setTimeout(() => {
        fetchData();
      }, 500);
      return () => clearTimeout(delayFn);
    }
  }, [searchQuery]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'dashboard') {
        const [reqRes, anRes] = await Promise.all([
          axios.get('http://localhost:5000/api/requests'),
          axios.get('http://localhost:5000/api/analytics')
        ]);
        setRequests(reqRes.data);
        setAnalytics(anRes.data);
      }
      if (activeTab === 'requests') {
        const reqRes = await axios.get('http://localhost:5000/api/requests');
        setRequests(reqRes.data);
      }
      if (activeTab === 'students') {
        const stuRes = await axios.get(`http://localhost:5000/api/students?search=${searchQuery}&hostel=${filterHostel}&sortBy=${sortBy}&order=${sortOrder}`);
        setStudents(stuRes.data);
      }
      if (activeTab === 'payments') {
        const payRes = await axios.get('http://localhost:5000/api/payments');
        setPayments(payRes.data);
      }
      if (activeTab === 'subscriptions') {
        const subRes = await axios.get('http://localhost:5000/api/subscriptions');
        setSubscriptions(subRes.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      await axios.put(`http://localhost:5000/api/requests/${id}/status`, { status: newStatus });
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  // Student Handlers
  const handleAddStudent = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/students', newStudent);
      alert('Student added!');
      setNewStudent({ student_id: '', name: '', hostel_name: 'Vedavathi', room_no: '', phone: '', email: '', dob: '', gender: 'Male' });
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || 'Error adding student');
    }
  };

  const handleUpdateStudent = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`http://localhost:5000/api/students/${editStudent.student_id}`, editStudent);
      alert('Student profile updated!');
      setEditStudent(null);
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || 'Error updating student');
    }
  };

  const handleBulkUpload = async () => {
    try {
      const parsedData = JSON.parse(bulkData);
      await axios.post('http://localhost:5000/api/students/bulk', { students: parsedData });
      alert('Bulk upload successful!');
      setBulkData('');
      fetchData();
    } catch (error) {
      alert('Invalid JSON format or server error.');
    }
  };

  const handleDeleteStudent = async (id) => {
    if(window.confirm('Delete student?')) {
      await axios.delete(`http://localhost:5000/api/students/${id}`);
      fetchData();
    }
  };

  const handleBulkDelete = async () => {
    if(selectedStudents.length === 0) return;
    if(window.confirm(`Delete ${selectedStudents.length} students?`)) {
      await axios.post(`http://localhost:5000/api/students/bulk-delete`, { student_ids: selectedStudents });
      setSelectedStudents([]);
      fetchData();
    }
  };

  const toggleStudentSelection = (id) => {
    if (selectedStudents.includes(id)) {
      setSelectedStudents(selectedStudents.filter(sId => sId !== id));
    } else {
      setSelectedStudents([...selectedStudents, id]);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.put('http://localhost:5000/api/auth/change-admin-password', {
        admin_id: localStorage.getItem('admin_id') || 1, // Defaulting if structure needs
        old_password: passwordForm.currentPassword,
        new_password: passwordForm.newPassword
      });
      alert(res.data.message || 'Password updated successfully');
      setPasswordForm({currentPassword: '', newPassword: ''});
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update string');
    }
  };

  const logout = () => {
    localStorage.removeItem('admin_id');
    navigate('/login');
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'Pending': return <span className="badge badge-warning">Pending</span>;
      case 'Order Accepted': return <span className="badge" style={{background: 'var(--secondary)', color: 'white'}}>Accepted</span>;
      case 'Washing': return <span className="badge badge-primary">Washing</span>;
      case 'Completed': return <span className="badge badge-success">Completed</span>;
      case 'Active': return <span className="badge badge-success">Active</span>;
      case 'Expired': return <span className="badge badge-danger">Expired</span>;
      default: return <span className="badge">{status}</span>;
    }
  };

  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <div className="glass-panel" style={{ borderRadius: 0, borderRight: 'var(--glass-border)', padding: '30px 20px', display: 'flex', flexDirection: 'column' }}>
        <h2 className="text-gradient" style={{ marginBottom: '40px', fontSize: '1.5rem', textAlign: 'center' }}>Admin Panel</h2>
        
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '15px', flex: 1 }}>
          <button className={`btn ${activeTab === 'dashboard' ? 'active-nav' : ''}`} style={{ justifyContent: 'flex-start', background: activeTab === 'dashboard' ? 'rgba(99, 102, 241, 0.2)' : 'transparent', border: activeTab === 'dashboard' ? '1px solid var(--primary)' : 'none' }} onClick={() => setActiveTab('dashboard')}>
            <LineChartIcon size={20} /> Analytics
          </button>
          <button className={`btn ${activeTab === 'students' ? 'active-nav' : ''}`} style={{ justifyContent: 'flex-start', background: activeTab === 'students' ? 'rgba(99, 102, 241, 0.2)' : 'transparent', border: activeTab === 'students' ? '1px solid var(--primary)' : 'none' }} onClick={() => setActiveTab('students')}>
            <Users size={20} /> Students
          </button>
          <button className={`btn ${activeTab === 'requests' ? 'active-nav' : ''}`} style={{ justifyContent: 'flex-start', background: activeTab === 'requests' ? 'rgba(99, 102, 241, 0.2)' : 'transparent', border: activeTab === 'requests' ? '1px solid var(--primary)' : 'none' }} onClick={() => setActiveTab('requests')}>
            <Shirt size={20} /> Laundry Requests
          </button>
          <button className={`btn ${activeTab === 'payments' ? 'active-nav' : ''}`} style={{ justifyContent: 'flex-start', background: activeTab === 'payments' ? 'rgba(99, 102, 241, 0.2)' : 'transparent', border: activeTab === 'payments' ? '1px solid var(--primary)' : 'none' }} onClick={() => setActiveTab('payments')}>
            <CreditCard size={20} /> Payments
          </button>
          <button className={`btn ${activeTab === 'subscriptions' ? 'active-nav' : ''}`} style={{ justifyContent: 'flex-start', background: activeTab === 'subscriptions' ? 'rgba(99, 102, 241, 0.2)' : 'transparent', border: activeTab === 'subscriptions' ? '1px solid var(--primary)' : 'none' }} onClick={() => setActiveTab('subscriptions')}>
            <Star size={20} /> Subscriptions
          </button>
          <button className={`btn ${activeTab === 'profile' ? 'active-nav' : ''}`} style={{ justifyContent: 'flex-start', background: activeTab === 'profile' ? 'rgba(99, 102, 241, 0.2)' : 'transparent', border: activeTab === 'profile' ? '1px solid var(--primary)' : 'none' }} onClick={() => setActiveTab('profile')}>
            <UserCircle size={20} /> Profile & Settings
          </button>
        </nav>

        <button className="btn" onClick={logout} style={{ color: 'var(--danger)', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
          <LogOut size={20} /> Logout
        </button>
      </div>

      {/* Main Content */}
      <div className="dashboard-content animate-fade-in" style={{ position: 'relative' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
          <div>
            <h1 style={{ fontSize: '2.5rem', marginBottom: '8px', textTransform: 'capitalize' }}>{activeTab === 'dashboard' ? 'Analytics Engine' : activeTab}</h1>
            <p style={{ color: 'var(--text-muted)' }}>Professional Hostel Laundry Management.</p>
          </div>
        </header>

        {loading && !students.length && !requests.length ? (
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '100px' }}><Loader className="animate-spin text-gradient" size={50} /></div>
        ) : (
          <>
            {/* Dashboard / Analytics View */}
            {activeTab === 'dashboard' && analytics && (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '40px' }}>
                  <div className="stat-card indicator-card">
                    <div className="stat-label">Total Requests</div>
                    <div className="stat-value text-gradient">{analytics.total_requests}</div>
                  </div>
                  <div className="stat-card indicator-card">
                    <div className="stat-label">Total Revenue</div>
                    <div className="stat-value" style={{ color: 'var(--success)' }}>₹{analytics.total_revenue}</div>
                  </div>
                  <div className="stat-card indicator-card">
                    <div className="stat-label">Active Hostels</div>
                    <div className="stat-value" style={{ color: 'var(--secondary)' }}>{analytics.active_hostels.length}</div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '40px' }}>
                  {/* Chart 1: Revenue Trends */}
                  <div className="glass-panel" style={{ padding: '24px' }}>
                    <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>Request Trends (Last 7 Days)</h3>
                    <div style={{ height: '300px' }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={analytics.requests_per_day}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#2d3748" />
                          <XAxis dataKey="date" stroke="#a0aec0" />
                          <YAxis stroke="#a0aec0" />
                          <Tooltip contentStyle={{ backgroundColor: '#1a202c', border: '1px solid #2d3748' }} />
                          <Line type="monotone" dataKey="count" stroke="var(--primary)" strokeWidth={3} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Chart 2: Status Distribution */}
                  <div className="glass-panel" style={{ padding: '24px' }}>
                    <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>Status Distribution</h3>
                    <div style={{ height: '300px' }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={analytics.status_distribution} dataKey="count" nameKey="status" cx="50%" cy="50%" innerRadius={60} outerRadius={100} label>
                            {analytics.status_distribution.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={{ backgroundColor: '#1a202c', border: '1px solid #2d3748' }} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Chart 3: Hostel Workload */}
                  <div className="glass-panel" style={{ padding: '24px', gridColumn: 'span 2' }}>
                    <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>Most Active Hostels</h3>
                    <div style={{ height: '300px' }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={analytics.active_hostels}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#2d3748" />
                          <XAxis dataKey="hostel_name" stroke="#a0aec0" />
                          <YAxis stroke="#a0aec0" />
                          <Tooltip contentStyle={{ backgroundColor: '#1a202c', border: '1px solid #2d3748' }} />
                          <Bar dataKey="count" fill="var(--secondary)" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Requests View */}
            {(activeTab === 'requests') && (
              <div className="glass-panel" style={{ padding: '24px', marginBottom: '40px' }}>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '20px' }}>Recent Laundry Requests</h3>
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Student Name</th>
                        <th>Room</th>
                        <th>Date</th>
                        <th>Weight</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {requests.map((req) => (
                        <tr key={req.request_id} className="hover-row">
                          <td style={{ color: 'var(--primary)', fontWeight: 600 }}>#{req.request_id}</td>
                          <td>{req.name}</td>
                          <td style={{ color: 'var(--text-muted)' }}>{req.room_no}</td>
                          <td>{new Date(req.request_date).toLocaleDateString()}</td>
                          <td>{req.total_weight} kg</td>
                          <td>{getStatusBadge(req.status)}</td>
                          <td>
                            <select 
                              value={req.status} 
                              onChange={(e) => handleStatusUpdate(req.request_id, e.target.value)}
                              className="status-select"
                            >
                              <option value="Pending">Pending</option>
                              <option value="Order Accepted">Order Accepted</option>
                              <option value="Washing">Washing</option>
                              <option value="Completed">Completed</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                      {requests.length === 0 && (
                        <tr><td colSpan="7" style={{ textAlign: 'center' }}>No requests found.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Students View */}
            {activeTab === 'students' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                
                {/* Advanced Filtering & Controls Container */}
                <div className="glass-panel" style={{ padding: '24px' }}>
                   <div style={{ display: 'flex', flexWrap: 'wrap', gap: '15px', alignItems: 'center' }}>
                     <div className="input-group" style={{ flex: 2, marginBottom: 0 }}>
                       <div style={{ position: 'relative' }}>
                         <Search size={18} style={{ position: 'absolute', left: 10, top: 12, color: 'var(--text-muted)' }} />
                         <input type="text" placeholder="Search by ID, Name, or Room..." style={{ paddingLeft: '35px' }} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                       </div>
                     </div>
                     <div className="input-group" style={{ flex: 1, marginBottom: 0 }}>
                       <select value={filterHostel} onChange={e => setFilterHostel(e.target.value)}>
                         <option value="All">All Hostels</option>
                         {validHostels.map(h => <option key={h} value={h}>{h}</option>)}
                       </select>
                     </div>
                     <div className="input-group" style={{ flex: 1, marginBottom: 0 }}>
                       <select value={sortBy} onChange={e => setSortBy(e.target.value)}>
                         <option value="student_id">Sort by ID</option>
                         <option value="name">Sort by Name</option>
                         <option value="room_no">Sort by Room</option>
                       </select>
                     </div>
                     <div className="input-group" style={{ flex: '0.5', marginBottom: 0 }}>
                       <select value={sortOrder} onChange={e => setSortOrder(e.target.value)}>
                         <option value="ASC">ASC</option>
                         <option value="DESC">DESC</option>
                       </select>
                     </div>
                   </div>
                </div>

                {/* Management Forms */}
                <div style={{ display: 'flex', gap: '20px' }}>
                  <div className="glass-panel" style={{ padding: '24px', flex: 1 }}>
                    <h3 style={{ marginBottom: '20px' }}><Plus size={20} style={{ verticalAlign: 'middle', marginRight: '5px' }}/> Add Single Student</h3>
                    <form onSubmit={handleAddStudent} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                      <input type="text" placeholder="Student ID" required value={newStudent.student_id} onChange={e=>setNewStudent({...newStudent, student_id: e.target.value})} className="input-group" />
                      <input type="text" placeholder="Full Name" required value={newStudent.name} onChange={e=>setNewStudent({...newStudent, name: e.target.value})} className="input-group" />
                      
                      <select required value={newStudent.hostel_name} onChange={e=>setNewStudent({...newStudent, hostel_name: e.target.value})} className="input-group">
                        <option value="" disabled>Select Hostel</option>
                        {validHostels.map(h => <option key={h} value={h}>{h}</option>)}
                      </select>
                      
                      <input type="text" placeholder="Room No" required value={newStudent.room_no} onChange={e=>setNewStudent({...newStudent, room_no: e.target.value})} className="input-group" />
                      <input type="tel" placeholder="Phone" required value={newStudent.phone} onChange={e=>setNewStudent({...newStudent, phone: e.target.value})} className="input-group" />
                      <input type="email" placeholder="Email" required value={newStudent.email} onChange={e=>setNewStudent({...newStudent, email: e.target.value})} className="input-group" />
                      <input type="date" title="DOB" required value={newStudent.dob} onChange={e=>setNewStudent({...newStudent, dob: e.target.value})} className="input-group" />
                      
                      <select required value={newStudent.gender} onChange={e=>setNewStudent({...newStudent, gender: e.target.value})} className="input-group">
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                      </select>

                      <button type="submit" className="btn btn-primary" style={{ gridColumn: 'span 2' }}>Save Student</button>
                    </form>
                  </div>

                  <div className="glass-panel" style={{ padding: '24px', flex: 1 }}>
                    <h3 style={{ marginBottom: '20px' }}><Upload size={20} style={{ verticalAlign: 'middle', marginRight: '5px' }}/> Bulk Upload (JSON array)</h3>
                    <textarea 
                      placeholder='[{"student_id": "21B", "name": "John", "hostel_name": "Vedavathi", "room_no": "101", "gender": "Male", ...}]'
                      style={{ width: '100%', height: '150px', background: 'rgba(15, 23, 42, 0.5)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', padding: '10px', borderRadius: '8px', marginBottom: '10px' }}
                      value={bulkData}
                      onChange={e=>setBulkData(e.target.value)}
                    ></textarea>
                    <button className="btn" style={{ width: '100%', background: 'var(--secondary)', color: 'white' }} onClick={handleBulkUpload}>Upload Data</button>
                  </div>
                </div>

                {/* Table */}
                <div className="glass-panel" style={{ padding: '24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                    <h3 style={{ fontSize: '1.2rem' }}>Student Directory ({students.length})</h3>
                    {selectedStudents.length > 0 && (
                      <button className="btn" style={{ background: 'var(--danger)', color: 'white', padding: '8px 16px', fontSize: '0.9rem' }} onClick={handleBulkDelete}>
                        <Trash2 size={16} /> Delete Selected ({selectedStudents.length})
                      </button>
                    )}
                  </div>

                  {editStudent && (
                    <div style={{ padding: '20px', background: 'rgba(99, 102, 241, 0.1)', border: '1px solid var(--primary)', borderRadius: '8px', marginBottom: '20px' }}>
                      <h4 style={{ marginBottom: '15px' }}>Editing Profile: {editStudent.student_id}</h4>
                      <form onSubmit={handleUpdateStudent} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '15px', alignItems: 'end' }}>
                        <div><label>Name</label><input type="text" value={editStudent.name} onChange={e=>setEditStudent({...editStudent, name: e.target.value})} required/></div>
                        
                        <div>
                          <label>Hostel</label>
                          <select value={editStudent.hostel_name} onChange={e=>setEditStudent({...editStudent, hostel_name: e.target.value})} required style={{padding: '8px', width: '100%', borderRadius: '4px'}}>
                            {validHostels.map(h => <option key={h} value={h}>{h}</option>)}
                          </select>
                        </div>
                        
                        <div><label>Phone</label><input type="text" value={editStudent.phone} onChange={e=>setEditStudent({...editStudent, phone: e.target.value})} required/></div>
                        <div><label>Email</label><input type="email" value={editStudent.email} onChange={e=>setEditStudent({...editStudent, email: e.target.value})} required/></div>
                        <div><label>Room</label><input type="text" value={editStudent.room_no} onChange={e=>setEditStudent({...editStudent, room_no: e.target.value})} required/></div>
                        <div><label>DOB</label><input type="date" value={editStudent.dob} onChange={e=>setEditStudent({...editStudent, dob: e.target.value})} required/></div>
                        
                        <div>
                          <label>Gender</label>
                          <select value={editStudent.gender || 'Male'} onChange={e=>setEditStudent({...editStudent, gender: e.target.value})} required style={{padding: '8px', width: '100%', borderRadius: '4px'}}>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                          </select>
                        </div>

                        <div style={{ gridColumn: 'span 2', display: 'flex', gap: '10px' }}>
                          <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Save Changes</button>
                          <button type="button" className="btn" onClick={() => setEditStudent(null)} style={{ flex: 1, background: 'rgba(255,255,255,0.1)' }}>Cancel</button>
                        </div>
                      </form>
                    </div>
                  )}

                  <div className="table-container">
                    <table>
                      <thead>
                        <tr>
                          <th><input type="checkbox" onChange={(e) => {
                            if(e.target.checked) setSelectedStudents(students.map(s => s.student_id));
                            else setSelectedStudents([]);
                          }} checked={selectedStudents.length === students.length && students.length > 0} /></th>
                          <th>ID</th>
                          <th>Name</th>
                          <th>Gender</th>
                          <th>Hostel (Room)</th>
                          <th>Contact</th>
                          <th>DOB</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {students.map((stu) => (
                          <tr key={stu.student_id} className="hover-row">
                            <td>
                              <input type="checkbox" checked={selectedStudents.includes(stu.student_id)} onChange={() => toggleStudentSelection(stu.student_id)} />
                            </td>
                            <td>{stu.student_id}</td>
                            <td>{stu.name}</td>
                            <td><span className="badge">{stu.gender || 'Not Set'}</span></td>
                            <td>{stu.hostel_name} ({stu.room_no})</td>
                            <td><div>{stu.phone}</div><div style={{fontSize: '0.8rem', color: 'var(--text-muted)'}}>{stu.email}</div></td>
                            <td>{new Date(stu.dob).toLocaleDateString()}</td>
                            <td>
                              <div style={{ display: 'flex', gap: '5px' }}>
                                <button className="btn" style={{ padding: '6px 10px', color: 'var(--primary)', background: 'rgba(99, 102, 241, 0.1)' }} onClick={() => setEditStudent({...stu, dob: stu.dob ? stu.dob.split('T')[0] : ''})}>
                                  <Edit size={16} />
                                </button>
                                <button className="btn" style={{ padding: '6px 10px', color: 'var(--danger)', background: 'rgba(239, 68, 68, 0.1)' }} onClick={() => handleDeleteStudent(stu.student_id)}>
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                        {students.length === 0 && <tr><td colSpan="8" style={{textAlign: 'center'}}>No students found matching filters.</td></tr>}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Payments View */}
            {activeTab === 'payments' && (
              <div className="glass-panel" style={{ padding: '24px' }}>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '20px' }}>Payment Tracking</h3>
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>Payment ID</th>
                        <th>Student Name</th>
                        <th>Request Date</th>
                        <th>Type</th>
                        <th>Flat Rate</th>
                        <th>Method</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payments.map((pay) => (
                        <tr key={pay.payment_id} className="hover-row">
                          <td>#{pay.payment_id}</td>
                          <td>{pay.student_name} <span style={{ color: 'var(--text-muted)' }}>({pay.room_no})</span></td>
                          <td>{new Date(pay.request_date).toLocaleDateString()}</td>
                          <td>
                             <span className={`badge ${pay.payment_type === 'Laundry' ? 'badge-primary' : 'badge-success'}`}>
                               {pay.payment_type}
                             </span>
                          </td>
                          <td style={{ fontWeight: 'bold' }}>₹{pay.amount}</td>
                          <td>{pay.payment_method || '-'}</td>
                          <td>
                            <span className={`badge ${pay.payment_status === 'Paid' ? 'badge-success' : 'badge-warning'}`}>
                              {pay.payment_status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Subscriptions View */}
            {activeTab === 'subscriptions' && (
              <div className="glass-panel" style={{ padding: '24px' }}>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '20px' }}>Active Passes / Subscriptions</h3>
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>Sub ID</th>
                        <th>Student Name</th>
                        <th>Hostel</th>
                        <th>Plan Type</th>
                        <th>Valid Until</th>
                        <th>Usage Remaining</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {subscriptions.map((sub) => (
                        <tr key={sub.subscription_id} className="hover-row">
                          <td>#{sub.subscription_id}</td>
                          <td>{sub.name} <span style={{ color: 'var(--text-muted)' }}>({sub.room_no})</span></td>
                          <td>{sub.hostel_name}</td>
                          <td style={{ fontWeight: 'bold', color: 'var(--primary)' }}>{sub.plan_type} Pass</td>
                          <td>{new Date(sub.end_date).toLocaleDateString()}</td>
                          <td>{sub.remaining_washes} / {sub.total_washes}</td>
                          <td>{getStatusBadge(sub.status)}</td>
                        </tr>
                      ))}
                      {subscriptions.length === 0 && (
                        <tr><td colSpan="7" style={{ textAlign: 'center' }}>No subscription passes found.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Profile View (Admin) */}
            {activeTab === 'profile' && (
              <div style={{ display: 'flex', gap: '20px' }}>
                <div className="glass-panel" style={{ padding: '40px', flex: 1, height: 'fit-content' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '30px' }}>
                    <UserCircle size={80} color="var(--primary)" />
                    <div>
                      <h2 style={{ fontSize: '2rem' }}>System Admin</h2>
                      <span className="badge badge-primary">Administrator</span>
                    </div>
                  </div>
                  <div style={{ padding: '20px', background: 'rgba(255,255,255,0.05)', borderRadius: '12px' }}>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '10px' }}>System Role: <span style={{ color: 'white' }}>Super Admin</span></p>
                    <p style={{ color: 'var(--text-muted)' }}>Security: <span style={{ color: 'white' }}>Encrypted AES Database</span></p>
                  </div>
                </div>

                <div className="glass-panel" style={{ padding: '40px', flex: 1 }}>
                  <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}><Key size={20} /> Update Password</h3>
                  <form onSubmit={handleChangePassword}>
                    <div style={{ marginBottom: '15px' }}>
                      <label style={{ display: 'block', color: 'var(--text-muted)', marginBottom: '5px' }}>Current Password</label>
                      <input type="password" required className="input-group" style={{ width: '100%', marginBottom: 0 }} value={passwordForm.currentPassword} onChange={e=>setPasswordForm({...passwordForm, currentPassword: e.target.value})} />
                    </div>
                    <div style={{ marginBottom: '25px' }}>
                      <label style={{ display: 'block', color: 'var(--text-muted)', marginBottom: '5px' }}>New Password</label>
                      <input type="password" required className="input-group" style={{ width: '100%', marginBottom: 0 }} value={passwordForm.newPassword} onChange={e=>setPasswordForm({...passwordForm, newPassword: e.target.value})} />
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>Update Security Key</button>
                  </form>
                </div>
              </div>
            )}

          </>
        )}

      </div>
    </div>
  );
};

export default AdminDashboard;
