import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { PlusCircle, History, LogOut, UserCircle, CreditCard as CardIcon, Smartphone, CheckCircle, RefreshCcw, Edit2, Save, X, Star } from 'lucide-react';
const LAUNDRY_ITEMS = {
  Male: [
    { name: 'Shirt', weight: 0.2 },
    { name: 'T-shirt', weight: 0.15 },
    { name: 'Pant', weight: 0.4 },
    { name: 'Jeans', weight: 0.6 },
    { name: 'Shorts', weight: 0.2 },
    { name: 'Tracks', weight: 0.3 },
    { name: 'Towel', weight: 0.5 },
    { name: 'Bedsheet', weight: 0.8 },
  ],
  Female: [
    { name: 'Kurti', weight: 0.2 },
    { name: 'Leggings', weight: 0.15 },
    { name: 'Saree', weight: 0.6 },
    { name: 'Top', weight: 0.15 },
    { name: 'Jeans', weight: 0.6 },
    { name: 'Shorts', weight: 0.2 },
    { name: 'Tracks', weight: 0.3 },
    { name: 'Towel', weight: 0.5 },
    { name: 'Bedsheet', weight: 0.8 },
  ]
};

const StudentDashboard = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [clothes, setClothes] = useState([]);
  const [totalWeight, setTotalWeight] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Data State
  const [studentProfile, setStudentProfile] = useState(null);
  const [requestHistory, setRequestHistory] = useState([]);
  const [frequentClothes, setFrequentClothes] = useState([]);
  
  // Profile Edit State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editForm, setEditForm] = useState({});

  // Subscription State
  const [subscription, setSubscription] = useState(null);
  const [passPaymentMethod, setPassPaymentMethod] = useState('Cash');
  
  // Payment Flow State
  const [activePaymentReq, setActivePaymentReq] = useState(null); 
  const [paymentMethod, setPaymentMethod] = useState('');
  const [paymentSuccess, setPaymentSuccess] = useState(null);

  const navigate = useNavigate();
  const studentId = localStorage.getItem('student_id');

  useEffect(() => {
    if (!studentId) navigate('/login');
    
    const fetchInitData = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/students');
        const profile = res.data.find(s => s.student_id === studentId);
        setStudentProfile(profile);
        if (profile) {
          setEditForm({ phone: profile.phone, email: profile.email, room_no: profile.room_no });
          
          // Fix: Ensure default isn't blank
          const initialCloth = profile.gender === 'Female' ? 'Kurti' : 'Shirt';
          setClothes([{ type: initialCloth, quantity: 1 }]);
        }

        const freqRes = await axios.get(`http://localhost:5000/api/requests/student/${studentId}/frequent`);
        if (freqRes.data.length > 0) setFrequentClothes(freqRes.data);

        fetchSubscription();
      } catch(e) { }
    };
    fetchInitData();
  }, [studentId, navigate]);

  const fetchSubscription = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/subscriptions/check/${studentId}`);
      if (res.data.hasPass) {
        setSubscription(res.data.pass);
      } else {
        setSubscription(null);
      }
    } catch (err) {}
  };

  useEffect(() => {
    const fetchHistory = async () => {
      if(!studentId || activeTab !== 'history') return;
      try {
        const res = await axios.get(`http://localhost:5000/api/requests/student/${studentId}`);
        setRequestHistory(res.data);
      } catch (err) { }
    };

    fetchHistory();
    const intervalId = setInterval(fetchHistory, 3000); 
    return () => clearInterval(intervalId);
  }, [activeTab, studentId]);

  const getClothesOptions = () => {
    return LAUNDRY_ITEMS[studentProfile?.gender] || LAUNDRY_ITEMS['Male'];
  };

  useEffect(() => {
    if (!studentProfile) return;
    const genderVars = LAUNDRY_ITEMS[studentProfile.gender] || LAUNDRY_ITEMS['Male'];
    let weight = 0;
    clothes.forEach(item => {
      const match = genderVars.find(g => g.name === item.type);
      if (match) weight += match.weight * item.quantity;
    });
    setTotalWeight(weight.toFixed(2));
  }, [clothes, studentProfile]);

  const handleAddCloth = () => {
    const defaultCloth = studentProfile?.gender === 'Female' ? 'Kurti' : 'Shirt';
    setClothes([...clothes, { type: defaultCloth, quantity: 1 }]);
  };
  
  const handleUseSuggestion = (type) => {
    if (clothes.length === 1 && clothes[0].quantity === 1) {
      setClothes([{ type, quantity: 1 }]);
    } else {
      setClothes([...clothes, { type, quantity: 1 }]);
    }
  };

  const handleClothChange = (index, field, value) => {
    const updated = [...clothes];
    updated[index][field] = value;
    setClothes(updated);
  };

  const handleRemoveCloth = (index) => setClothes(clothes.filter((_, i) => i !== index));

  const handleSaveProfile = async () => {
    try {
      await axios.put(`http://localhost:5000/api/students/${studentId}`, {
        ...studentProfile,
        ...editForm
      });
      setStudentProfile({ ...studentProfile, ...editForm });
      setIsEditingProfile(false);
      alert("Profile updated successfully!");
    } catch(e) {
      alert(e.response?.data?.message || "Failed to edit profile.");
    }
  };

  const handlePurchasePass = async (plan_type) => {
    if (!passPaymentMethod) return alert('Please select a payment method first.');
    try {
      await axios.post(`http://localhost:5000/api/subscriptions/purchase`, {
        student_id: studentId,
        plan_type,
        payment_method: passPaymentMethod
      });
      alert(`${plan_type} Pass Purchased Successfully!`);
      fetchSubscription();
    } catch(e) {
      alert(e.response?.data?.message || 'Failed to purchase pass. Try again.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (parseFloat(totalWeight) > 6.0) {
      return alert('Total weight cannot exceed 6 kg per wash cycle! Please reduce items.');
    }
    setIsSubmitting(true);
    try {
      const res = await axios.post('http://localhost:5000/api/requests', {
        student_id: studentId,
        clothes: clothes,
        total_weight: parseFloat(totalWeight) || 0
      });
      
      const reqId = res.data.request_id;
      if (subscription && subscription.remaining_washes > 0) {
        alert("Laundry request accepted using your active Subscription Pass!");
        fetchSubscription(); // refresh pass count
        setActiveTab('history');
      } else {
        const amt = 90; // Fixed flat rate
        setActivePaymentReq({ request_id: reqId, amount: amt });
        setActiveTab('payment');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error creating request');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePayment = async () => {
    if (!paymentMethod) return alert("Select a payment method!");
    setIsSubmitting(true);
    try {
      const res = await axios.post('http://localhost:5000/api/payments/checkout', {
        request_id: activePaymentReq.request_id,
        payment_method: paymentMethod
      });
      setPaymentSuccess(res.data.transaction_id);
    } catch (err) {
      alert('Payment Failed! Try again later.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetToHistory = () => {
    setActivePaymentReq(null);
    setPaymentSuccess(null);
    const initialCloth = studentProfile?.gender === 'Female' ? 'Kurti' : 'Shirt';
    setClothes([{ type: initialCloth, quantity: 1 }]);
    setTotalWeight('');
    setActiveTab('history');
  };

  const logout = () => {
    localStorage.removeItem('student_id');
    navigate('/login');
  };

  const getProgressBar = (status) => {
    const stages = ['Pending', 'Order Accepted', 'Washing', 'Completed'];
    let currentIndex = stages.indexOf(status);
    if(currentIndex === -1) currentIndex = 0; 

    return (
      <div style={{ width: '100%', marginTop: '10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '5px', color: 'var(--text-muted)' }}>
          <span>Init</span>
          <span>Accepted</span>
          <span>Washing</span>
          <span>Done</span>
        </div>
        <div style={{ height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ 
            position: 'absolute', 
            top: 0, left: 0, height: '100%', 
            width: `${(currentIndex / 3) * 100}%`, 
            background: currentIndex === 3 ? 'var(--success)' : 'var(--primary)',
            transition: 'width 0.5s ease-in-out'
          }}></div>
        </div>
        <div style={{ textAlign: 'center', marginTop: '5px', fontSize: '0.85rem', fontWeight: 'bold', color: currentIndex === 3 ? 'var(--success)' : 'white' }}>
          {status}
        </div>
      </div>
    );
  };

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <div className="glass-panel" style={{ borderRadius: 0, borderRight: 'var(--glass-border)', padding: '30px 20px', display: 'flex', flexDirection: 'column' }}>
        <h2 className="text-gradient" style={{ marginBottom: '40px', fontSize: '1.5rem', textAlign: 'center' }}>Student Portal</h2>
        
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '15px', flex: 1 }}>
          <button className={`btn ${activeTab === 'profile' ? 'active-nav' : ''}`} style={{ justifyContent: 'flex-start', background: activeTab === 'profile' ? 'rgba(99, 102, 241, 0.2)' : 'transparent', border: activeTab === 'profile' ? '1px solid var(--primary)' : 'none' }} onClick={() => setActiveTab('profile')}>
            <UserCircle size={20} /> My Profile
          </button>
          <button className={`btn ${activeTab === 'subscription' ? 'active-nav' : ''}`} style={{ justifyContent: 'flex-start', background: activeTab === 'subscription' ? 'rgba(99, 102, 241, 0.2)' : 'transparent', border: activeTab === 'subscription' ? '1px solid var(--primary)' : 'none' }} onClick={() => setActiveTab('subscription')}>
            <Star size={20} /> Subscription
          </button>
          <button className={`btn ${activeTab === 'new' ? 'active-nav' : ''}`} style={{ justifyContent: 'flex-start', background: activeTab === 'new' ? 'rgba(99, 102, 241, 0.2)' : 'transparent', border: activeTab === 'new' ? '1px solid var(--primary)' : 'none' }} onClick={() => { setActiveTab('new'); setActivePaymentReq(null); setPaymentSuccess(null); }}>
            <PlusCircle size={20} /> New Request
          </button>
          <button className={`btn ${activeTab === 'history' ? 'active-nav' : ''}`} style={{ justifyContent: 'flex-start', background: activeTab === 'history' ? 'rgba(99, 102, 241, 0.2)' : 'transparent', border: activeTab === 'history' ? '1px solid var(--primary)' : 'none' }} onClick={() => setActiveTab('history')}>
            <History size={20} /> Real-Time Tracking
          </button>
        </nav>

        <button className="btn" onClick={logout} style={{ color: 'var(--danger)', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
          <LogOut size={20} /> Logout
        </button>
      </div>

      {/* Main Content */}
      <div className="dashboard-content animate-fade-in">
        <header style={{ marginBottom: '40px' }}>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '8px' }}>Hey, {studentProfile ? studentProfile.name.split(' ')[0] : studentId}!</h1>
          <p style={{ color: 'var(--text-muted)' }}>ID: {studentId}</p>
          
          <div style={{ marginTop: '20px', borderRadius: '16px', overflow: 'hidden', height: '200px', position: 'relative', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}>
             <img src="/images/dashboard-art.png" alt="Dashboard Laundry Art" style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s', cursor: 'pointer' }} onMouseOver={e => e.currentTarget.style.transform = 'scale(1.05)'} onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'} />
             <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'linear-gradient(to right, rgba(15, 23, 42, 0.9), rgba(15, 23, 42, 0.2))', pointerEvents: 'none' }}></div>
             <div style={{ position: 'absolute', top: '50%', left: '40px', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
                <h2 style={{ fontSize: '2rem', color: 'white', textShadow: '0 2px 5px rgba(0,0,0,0.5)' }}>Smart Laundry Management</h2>
                <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '1rem', marginTop: '10px' }}>Clean clothes, hassle-free life.</p>
             </div>
          </div>
        </header>

        {/* PROFILE TAB */}
        {activeTab === 'profile' && studentProfile && (
          <div className="glass-panel animate-fade-in" style={{ padding: '40px', maxWidth: '600px' }}>
             <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '30px' }}>
               <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                 <UserCircle size={80} color="var(--primary)" />
                 <div>
                   <h2 style={{ fontSize: '2rem' }}>{studentProfile.name}</h2>
                   <div style={{display: 'flex', gap: '10px', marginTop: '5px'}}>
                     <span className="badge badge-primary">{studentProfile.hostel_name}</span>
                     <span className="badge" style={{background: 'rgba(255,255,255,0.1)'}}>{studentProfile.gender || 'Not Set'}</span>
                   </div>
                 </div>
               </div>
               {!isEditingProfile ? (
                 <button className="btn" onClick={() => setIsEditingProfile(true)}><Edit2 size={16}/> Edit</button>
               ) : (
                 <button className="btn" onClick={() => {setIsEditingProfile(false); setEditForm({phone: studentProfile.phone, email: studentProfile.email, room_no: studentProfile.room_no})}}><X size={16}/> Cancel</button>
               )}
             </div>

             <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', padding: '20px', background: 'rgba(255,255,255,0.05)', borderRadius: '12px' }}>
               <div>
                 <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Registration Number</p>
                 <p style={{ fontWeight: 'bold' }}>{studentProfile.student_id}</p>
               </div>
               <div>
                 <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Date of Birth</p>
                 <p style={{ fontWeight: 'bold' }}>{new Date(studentProfile.dob).toLocaleDateString()}</p>
               </div>
               <div>
                 <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Room No</p>
                 {!isEditingProfile ? <p style={{ fontWeight: 'bold' }}>{studentProfile.room_no}</p> : 
                   <input type="text" value={editForm.room_no || ''} onChange={e => setEditForm({...editForm, room_no: e.target.value})} className="input-group" style={{padding:'8px', marginTop:'5px'}} />
                 }
               </div>
               <div>
                 <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Phone</p>
                 {!isEditingProfile ? <p style={{ fontWeight: 'bold' }}>{studentProfile.phone}</p> : 
                   <input type="text" value={editForm.phone || ''} onChange={e => setEditForm({...editForm, phone: e.target.value})} className="input-group" style={{padding:'8px', marginTop:'5px'}} />
                 }
               </div>
               <div style={{gridColumn: '1 / -1'}}>
                 <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Email</p>
                 {!isEditingProfile ? <p style={{ fontWeight: 'bold' }}>{studentProfile.email}</p> : 
                   <input type="email" value={editForm.email || ''} onChange={e => setEditForm({...editForm, email: e.target.value})} className="input-group" style={{padding:'8px', marginTop:'5px', width: '100%'}} />
                 }
               </div>
             </div>

             {isEditingProfile && (
               <button className="btn btn-primary" style={{marginTop: '20px', width: '100%', justifyContent: 'center'}} onClick={handleSaveProfile}><Save size={18} style={{marginRight:'5px'}}/> Save Changes</button>
             )}
          </div>
        )}

        {/* SUBSCRIPTION TAB */}
        {activeTab === 'subscription' && (
          <div className="glass-panel animate-fade-in" style={{ padding: '30px', maxWidth: '600px' }}>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '25px' }}>Laundry Pass Subscription</h3>
            
            {subscription ? (
              <div style={{ padding: '20px', background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1), rgba(16, 185, 129, 0.1))', borderRadius: '12px', border: '1px solid var(--primary)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h4 style={{ fontSize: '1.4rem', color: 'var(--primary)' }}>{subscription.plan_type} Pass</h4>
                  <span className="badge badge-success">Active</span>
                </div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '10px' }}>Valid till: {new Date(subscription.end_date).toLocaleDateString()}</p>
                
                <div style={{ marginTop: '30px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <span>Washes Remaining</span>
                    <span style={{ fontWeight: 'bold', color: 'var(--primary)' }}>{subscription.remaining_washes} / {subscription.total_washes}</span>
                  </div>
                  <div style={{ height: '10px', background: 'rgba(255,255,255,0.1)', borderRadius: '5px', position: 'relative', overflow: 'hidden' }}>
                    <div style={{ 
                      position: 'absolute', top: 0, left: 0, height: '100%', 
                      width: `${(subscription.remaining_washes / subscription.total_washes) * 100}%`, 
                      background: 'var(--primary)',
                      transition: 'width 0.5s ease-in-out'
                    }}></div>
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '30px', border: '1px dashed rgba(255,255,255,0.2)', borderRadius: '12px' }}>
                <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>You don't have an active pass. Pay a flat rate of ₹90 per wash, or subscribe and save!</p>

                {/* Payment Method Selector */}
                <div style={{ marginBottom: '20px', textAlign: 'left' }}>
                  <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Select Payment Method</label>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    {['Cash', 'Card', 'UPI'].map(method => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPassPaymentMethod(method)}
                        style={{
                          flex: 1,
                          padding: '10px',
                          borderRadius: '8px',
                          border: passPaymentMethod === method ? '2px solid var(--primary)' : '1px solid rgba(255,255,255,0.1)',
                          background: passPaymentMethod === method ? 'rgba(99, 102, 241, 0.2)' : 'rgba(255,255,255,0.05)',
                          color: 'white',
                          cursor: 'pointer',
                          fontWeight: passPaymentMethod === method ? 'bold' : 'normal'
                        }}
                      >
                        {method}
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div className="glass-panel" style={{ padding: '20px' }}>
                    <h4>Monthly</h4>
                    <p style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: '10px 0' }}>₹300</p>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '15px' }}>Up to 4 washes</p>
                    <button className="btn btn-primary" onClick={() => handlePurchasePass('Monthly')}>Buy Pass</button>
                  </div>
                  <div className="glass-panel" style={{ padding: '20px' }}>
                    <h4>Yearly</h4>
                    <p style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: '10px 0' }}>₹4000</p>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '15px' }}>Up to 50 washes</p>
                    <button className="btn btn-primary" onClick={() => handlePurchasePass('Yearly')}>Buy Pass</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* NEW REQUEST TAB */}
        {activeTab === 'new' && (
          <div className="glass-panel animate-fade-in" style={{ padding: '30px', maxWidth: '600px' }}>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '25px' }}>Create Laundry Request</h3>
            
            {frequentClothes.length > 0 && (
              <div style={{ marginBottom: '20px', display: 'flex', gap: '10px', alignItems: 'center' }}>
                 <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Repeat Often:</span>
                 {frequentClothes.map(c => (
                   <button key={c.cloth_type} type="button" className="badge" style={{ cursor: 'pointer', background: 'rgba(99, 102, 241, 0.2)', border: '1px solid var(--primary)' }} onClick={() => handleUseSuggestion(c.cloth_type)}>
                     + {c.cloth_type}
                   </button>
                 ))}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '10px', color: 'var(--text-muted)' }}>Laundry Items</label>
                {!studentProfile ? (
                  <div style={{ padding: '15px', color: 'var(--warning)', background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.3)', borderRadius: '8px' }}>
                    Loading personal configuration...
                  </div>
                ) : (
                  <>
                    {clothes.map((cloth, idx) => (
                      <div key={idx} style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                        <select style={{ flex: 2, padding: '10px', borderRadius: '8px', background: '#1e293b', color: 'white', border: '1px solid rgba(255,255,255,0.1)' }} value={cloth.type} onChange={e => handleClothChange(idx, 'type', e.target.value)}>
                          {getClothesOptions().map(opt => (
                            <option key={opt.name} value={opt.name}>{opt.name} ({opt.weight}kg)</option>
                          ))}
                        </select>
                        <input style={{ flex: 1, padding: '10px', borderRadius: '8px', background: '#1e293b', color: 'white', border: '1px solid rgba(255,255,255,0.1)' }} type="number" min="1" max="50" value={cloth.quantity} onChange={e => handleClothChange(idx, 'quantity', parseInt(e.target.value))} />
                        {clothes.length > 1 && (
                          <button type="button" className="btn" style={{ padding: '0 15px', color: 'var(--danger)', border: '1px solid var(--danger)' }} onClick={() => handleRemoveCloth(idx)}>X</button>
                        )}
                      </div>
                    ))}
                    <button type="button" className="btn" style={{ fontSize: '0.9rem', padding: '8px 16px', background: 'rgba(255,255,255,0.05)' }} onClick={handleAddCloth}>
                      + Add Item
                    </button>
                  </>
                )}
              </div>

              <div className="input-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <label style={{ marginBottom: 0 }}>Total Calculated Weight</label>
                  {parseFloat(totalWeight) > 6 && <span style={{ color: 'var(--danger)', fontSize: '0.85rem', fontWeight: 'bold' }}>Exceeds 6kg Limit!</span>}
                </div>
                <div style={{ padding: '15px', borderRadius: '8px', border: parseFloat(totalWeight) > 6 ? '1px solid var(--danger)' : '1px solid rgba(255,255,255,0.1)', background: 'rgba(15, 23, 42, 0.8)', color: parseFloat(totalWeight) > 6 ? 'var(--danger)' : 'white', fontSize: '1.2rem', fontWeight: 'bold' }}>
                  {totalWeight} kg
                </div>
              </div>

              <div style={{ marginTop: '30px', padding: '20px', background: 'var(--bg)', borderRadius: '12px', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
                {subscription ? (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Deduction:</span>
                      <span style={{ fontWeight: 'bold', fontSize: '1.2rem', color: 'var(--success)' }}>1 Wash</span>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>* Your active pass will be used. No payment required.</p>
                  </>
                ) : (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Flat Rate Payment:</span>
                      <span style={{ fontWeight: 'bold', fontSize: '1.2rem', color: 'var(--success)' }}>₹90.00</span>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>* You will be redirected to the secure payment gateway to pay ₹90 for this request.</p>
                  </>
                )}
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '20px', justifyContent:'center' }} disabled={isSubmitting}>
                {isSubmitting ? 'Processing...' : (subscription ? 'Submit Request' : 'Proceed to Payment ->')}
              </button>
            </form>
          </div>
        )}

        {/* Payment Flow */}
        {activeTab === 'payment' && activePaymentReq && (
          <div className="glass-panel animate-fade-in" style={{ padding: '40px', maxWidth: '500px', margin: '0 auto', textAlign: 'center' }}>
            {!paymentSuccess ? (
              <>
                <h3 style={{ fontSize: '1.8rem', marginBottom: '10px' }}>Complete Payment</h3>
                <p style={{ color: 'var(--text-muted)', marginBottom: '30px' }}>Request #{activePaymentReq.request_id}</p>
                
                <div style={{ fontSize: '3rem', fontWeight: 'bold', color: 'var(--success)', marginBottom: '40px' }}>
                  ₹{activePaymentReq.amount}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
                  <div 
                    className={`pay-method-card ${paymentMethod === 'Card' ? 'selected' : ''}`} 
                    onClick={() => setPaymentMethod('Card')}
                    style={{ padding: '20px', border: paymentMethod==='Card' ? '2px solid var(--primary)' : '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', cursor: 'pointer', background: 'rgba(255,255,255,0.05)' }}
                  >
                    <CardIcon size={30} style={{ margin: '0 auto 10px', color: paymentMethod==='Card' ? 'var(--primary)': 'white' }} />
                    <div style={{ fontWeight: 'bold' }}>Credit / Debit Card</div>
                  </div>
                  <div 
                    className={`pay-method-card ${paymentMethod === 'UPI' ? 'selected' : ''}`} 
                    onClick={() => setPaymentMethod('UPI')}
                    style={{ padding: '20px', border: paymentMethod==='UPI' ? '2px solid var(--primary)' : '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', cursor: 'pointer', background: 'rgba(255,255,255,0.05)' }}
                  >
                    <Smartphone size={30} style={{ margin: '0 auto 10px', color: paymentMethod==='UPI' ? 'var(--primary)': 'white' }} />
                    <div style={{ fontWeight: 'bold' }}>UPI App</div>
                  </div>
                </div>

                <button 
                  className="btn btn-primary" 
                  style={{ width: '100%', padding: '15px', fontSize: '1.1rem', justifyContent: 'center' }} 
                  onClick={handlePayment} 
                  disabled={isSubmitting}
                >
                  {isSubmitting ? <RefreshCcw className="animate-spin" style={{ display: 'inline' }} /> : `Pay ₹${activePaymentReq.amount}`}
                </button>
              </>
            ) : (
              <div className="animate-fade-in">
                <CheckCircle size={80} color="var(--success)" style={{ margin: '0 auto 20px' }} />
                <h3 style={{ fontSize: '2rem', color: 'var(--success)', marginBottom: '10px' }}>Payment Successful!</h3>
                <p style={{ color: 'var(--text-muted)' }}>Transaction ID: {paymentSuccess}</p>
                <div style={{ padding: '20px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '12px', margin: '30px 0' }}>
                  <p>Your laundry request has been updated to <strong>"Order Accepted"</strong> seamlessly. You can now track it live.</p>
                </div>
                <button className="btn btn-primary" onClick={resetToHistory} style={{justifyContent: 'center', width: '100%'}}>Go to Tracking Panel</button>
              </div>
            )}
          </div>
        )}

        {/* History / Tracking */}
        {activeTab === 'history' && (
          <div className="glass-panel animate-fade-in" style={{ padding: '30px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
              <h3 style={{ fontSize: '1.5rem' }}>Live Tracker</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success)', fontSize: '0.8rem' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--success)', display: 'inline-block' }}></span>
                Auto-sync active (3s)
              </div>
            </div>
            
            <div className="table-container" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {requestHistory.map((req, idx) => (
                <div key={`${req.request_id}-${idx}`} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px', padding: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                    <div>
                      <span style={{ color: 'var(--primary)', fontWeight: 'bold', fontSize: '1.1rem', marginRight: '15px' }}>#{req.request_id}</span>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{new Date(req.request_date).toLocaleString()}</span>
                      {req.items_summary && <div style={{ marginTop: '5px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>Items: {req.items_summary}</div>}
                    </div>
                    <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                      {req.amount == 0 ? (
                        <span style={{ fontWeight: 'bold', color: 'var(--primary)' }}>Pass Used</span>
                      ) : (
                        <>
                          <span style={{ fontWeight: 'bold' }}>₹{req.amount}</span>
                          <span className={`badge ${req.payment_status === 'Paid' ? 'badge-success' : 'badge-warning'}`}>
                            {req.payment_status === 'Paid' ? 'Paid' : 'Unpaid'}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  
                  {/* Visual Progress Bar */}
                  {getProgressBar(req.status)}
                  
                  {/* Pay Now Button if pending payment */}
                  {req.payment_status !== 'Paid' && req.amount > 0 && (
                    <button 
                      className="btn" 
                      style={{ marginTop: '15px', background: 'var(--secondary)', color: 'white', fontSize: '0.85rem' }} 
                      onClick={() => {
                        setActivePaymentReq({ request_id: req.request_id, amount: req.amount });
                        setActiveTab('payment');
                      }}
                    >
                      Complete Payment Now
                    </button>
                  )}
                </div>
              ))}
              {requestHistory.length === 0 && (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px' }}>No requests found.</div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;
