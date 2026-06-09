import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDatabase } from '../context/DatabaseContext';

const Login = () => {
  const { login, currentUser } = useDatabase();
  const navigate = useNavigate();
  
  const [role, setRole] = useState('student');
  const [email, setEmail] = useState('student@sjp.ac.lk');
  const [password, setPassword] = useState('password123');
  const [previewUser, setPreviewUser] = useState(() => {
    const users = JSON.parse(localStorage.getItem('eqms_users') || '[]');
    return users.find(u => u.role === 'student') || null;
  });

  const emailMap = {
    student: 'student@sjp.ac.lk',
    club_coordinator: 'coordinator@sjp.ac.lk',
    dept_head: 'depthead@sjp.ac.lk',
    university_admin: 'admin@sjp.ac.lk',
    external: 'external@gmail.com'
  };

  const handleRoleChange = (selectedRole) => {
    setRole(selectedRole);
    setEmail(emailMap[selectedRole]);
    const users = JSON.parse(localStorage.getItem('eqms_users') || '[]');
    const matched = users.find(u => u.role === selectedRole);
    setPreviewUser(matched || null);
  };

  // If already logged in, redirect to dashboard
  useEffect(() => {
    if (currentUser) {
      navigate('/dashboard');
    }
  }, [currentUser, navigate]);

  const handleSignIn = () => {
    const user = login(role);
    if (user) {
      navigate('/dashboard');
    }
  };


  return (
    <div className="min-h-screen bg-surface-container-low flex flex-col items-center justify-center p-margin_mobile md:p-margin_desktop antialiased text-on-surface">
      {/* Main Login Card */}
      <main className="w-full max-w-[440px] bg-surface-container-lowest rounded-xl shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)] border border-surface-container-highest overflow-hidden flex flex-col z-10 relative">
        {/* Header Block */}
        <header className="bg-primary-container px-8 py-10 flex flex-col items-center justify-center text-center relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-on-primary-container to-transparent mix-blend-overlay"></div>
          <div className="relative z-10 flex flex-col items-center gap-stack_sm">
            <span className="material-symbols-outlined text-4xl text-on-primary-container" style={{ fontVariationSettings: "'FILL' 1" }}>inventory_2</span>
            <h1 className="font-headline-xl text-headline-xl text-on-primary-container tracking-tight font-bold">EquipTrack</h1>
            <p className="font-body-md text-body-md text-on-primary-container/80 max-w-[250px]">University of Sri Jayewardenepura</p>
          </div>
        </header>

        {/* Form Body */}
        <form className="p-8 flex flex-col gap-stack_lg" onSubmit={(e) => e.preventDefault()}>
          {/* Email Field */}
          <div className="flex flex-col gap-stack_sm relative group">
            <label className="font-label-sm-caps text-label-sm-caps text-on-surface-variant ml-1" htmlFor="email">University Email</label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant/50 group-focus-within:text-primary transition-colors">mail</span>
              <input 
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg pl-10 pr-4 py-3 font-body-lg text-body-lg text-on-surface placeholder:text-outline focus:outline-none focus:border-primary focus:ring-2 focus:ring-secondary-container/50 transition-all shadow-sm" 
                id="email" 
                placeholder="example@sjp.ac.lk" 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          {/* Password Field */}
          <div className="flex flex-col gap-stack_sm relative group">
            <div className="flex justify-between items-center ml-1">
              <label className="font-label-sm-caps text-label-sm-caps text-on-surface-variant" htmlFor="password">Password</label>
              <a className="font-label-sm-caps text-label-sm-caps text-primary hover:text-on-primary-fixed-variant transition-colors" href="#">Forgot Password?</a>
            </div>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant/50 group-focus-within:text-primary transition-colors">lock</span>
              <input 
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg pl-10 pr-4 py-3 font-body-lg text-body-lg text-on-surface placeholder:text-outline focus:outline-none focus:border-primary focus:ring-2 focus:ring-secondary-container/50 transition-all shadow-sm" 
                id="password" 
                placeholder="••••••••" 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          {/* Role Dropdown */}
          <div className="flex flex-col gap-stack_sm relative group">
            <label className="font-label-sm-caps text-label-sm-caps text-on-surface-variant ml-1" htmlFor="role">Select Role</label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant/50 group-focus-within:text-primary transition-colors">badge</span>
              <select 
                className="appearance-none w-full bg-surface-container-lowest border border-outline-variant rounded-lg pl-10 pr-10 py-3 font-body-lg text-body-lg text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-secondary-container/50 transition-all shadow-sm cursor-pointer" 
                id="role"
                value={role}
                onChange={(e) => handleRoleChange(e.target.value)}
              >
                <option value="student">Student</option>
                <option value="club_coordinator">Club Coordinator</option>
                <option value="dept_head">Department Head</option>
                <option value="university_admin">University Admin</option>
                <option value="external">External Party</option>
              </select>
              <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none">expand_more</span>
            </div>
          </div>

          {/* Account Preview Card */}
          {previewUser && (
            <div className="bg-surface border border-surface-container-highest rounded-lg p-4 flex items-center gap-4 transition-all duration-300 ease-in-out">
              <div className="w-12 h-12 rounded-full border border-surface-container-highest overflow-hidden shrink-0 bg-surface-container">
                <img alt="Avatar" className="w-full h-full object-cover" src={previewUser.avatar} />
              </div>
              <div className="flex flex-col">
                <h3 className="font-body-lg text-body-lg font-semibold text-on-surface">{previewUser.name}</h3>
                <p className="font-body-md text-body-md text-on-surface-variant">{previewUser.department || (role === 'external' ? 'External Partner' : 'University')}</p>
                <div className="mt-1">
                  <span className="inline-flex items-center px-2 py-0.5 rounded border border-secondary-container/30 bg-secondary-container/10 text-on-secondary-container font-label-sm-caps text-label-sm-caps uppercase tracking-wider">
                    {role.replace('_', ' ')}
                  </span>
                </div>
              </div>
              <div className="ml-auto">
                <span className="material-symbols-outlined text-secondary-container" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button 
            className="w-full mt-2 bg-secondary-container hover:bg-secondary-fixed-dim text-on-secondary-container font-body-md text-body-md font-semibold py-3.5 px-4 rounded-lg transition-all shadow-sm hover:shadow-md active:scale-[0.98] flex justify-center items-center gap-2 group" 
            type="button"
            onClick={handleSignIn}
          >
            Sign In
            <span className="material-symbols-outlined text-[20px] group-hover:translate-x-1 transition-transform">arrow_forward</span>
          </button>

          {/* Bottom Links */}
          <div className="pt-4 border-t border-surface-container-highest flex justify-center">
            <p className="font-body-md text-body-md text-on-surface-variant">
              Don't have an account? 
              <a className="text-primary font-semibold hover:text-on-primary-fixed-variant transition-colors ml-1" href="#">Request Access</a>
            </p>
          </div>
        </form>
      </main>

      {/* Footer */}
      <footer className="mt-8 text-center flex flex-col gap-1 z-0">
        <p className="font-body-md text-body-md text-on-surface-variant/80">EquipTrack v2.4</p>
        <p class="font-label-sm-caps text-label-sm-caps text-outline">University of Sri Jayewardenepura</p>
      </footer>
    </div>
  );
};

export default Login;
