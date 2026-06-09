import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDatabase } from '../context/DatabaseContext';

const SubmitRequest = () => {
  const { itemId } = useParams();
  const { equipment, currentUser, submitRequest } = useDatabase();
  const navigate = useNavigate();

  // Find the selected equipment item
  const item = equipment.find(eq => eq.itemId === itemId);

  // Form states
  const [startDate, setStartDate] = useState('');
  const [duration, setDuration] = useState('3 Days');
  const [purpose, setPurpose] = useState('');
  const [priority, setPriority] = useState('Standard');
  const [borrowerPhone, setBorrowerPhone] = useState(currentUser?.phone || '');
  const [mouFile, setMouFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  if (!item) {
    return (
      <div className="bg-surface-container-lowest p-8 rounded-xl border border-surface-container-highest text-center max-w-md mx-auto my-12">
        <span className="material-symbols-outlined text-error text-5xl mb-4">error</span>
        <h3 className="font-headline-md text-headline-md font-bold text-on-background">Item Not Found</h3>
        <p className="font-body-md text-on-surface-variant mt-2">The equipment item you are trying to request does not exist or has been removed.</p>
        <Link to="/catalog" className="mt-6 inline-flex bg-primary text-on-primary font-body-md font-semibold px-4 py-2 rounded-lg hover:bg-primary/95 transition-colors">
          Return to Catalog
        </Link>
      </div>
    );
  }

  // Check if item is available
  const isAvailable = item.status === 'Available';

  // Handle mock file upload for MOU
  const handleMouUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setIsUploading(true);
      setUploadProgress(0);
      
      // Simulate file upload progress
      const interval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            setIsUploading(false);
            setMouFile(file);
            return 100;
          }
          return prev + 25;
        });
      }, 200);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!startDate) {
      alert('Please select a start date.');
      return;
    }
    if (!purpose.trim()) {
      alert('Please state the purpose of the borrow request.');
      return;
    }

    const isExternal = currentUser.role === 'external';
    if (isExternal && !mouFile) {
      alert('External request requires a signed Memorandum of Understanding (MOU).');
      return;
    }

    const requestData = {
      itemId: item.itemId,
      startDate,
      duration,
      purpose,
      priority,
      borrowerPhone,
      mouUrl: mouFile ? `https://example.com/uploaded-${mouFile.name}` : ''
    };

    const result = submitRequest(requestData);

    if (result.success) {
      navigate('/requests');
    } else {
      alert(result.message || 'Failed to submit request');
    }
  };

  const isExternal = currentUser.role === 'external';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter max-w-6xl mx-auto">
      {/* Left Column: Equipment Details Card */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        <div className="bg-surface-container-lowest rounded-xl border border-surface-container-highest shadow-sm overflow-hidden flex flex-col">
          <div className="h-64 bg-surface-container-high relative">
            <img 
              alt={item.name} 
              src={item.image} 
              className="w-full h-full object-cover"
            />
            <span className="absolute top-3 right-3 bg-primary-container/15 text-primary border border-primary-container/30 inline-flex items-center px-2.5 py-0.5 rounded-full font-label-sm-caps text-label-sm-caps shadow-sm">
              {item.status}
            </span>
          </div>
          <div className="p-5 flex flex-col gap-4">
            <div>
              <span className="inline-flex items-center gap-1 text-xs text-on-surface-variant font-semibold uppercase tracking-wider">
                <span className="material-symbols-outlined text-xs">label</span>
                {item.category}
              </span>
              <h3 className="font-headline-md text-headline-md text-on-background font-bold mt-1">{item.name}</h3>
              <p className="font-body-md text-body-md text-on-surface-variant text-sm mt-0.5">Serial Number: {item.serialNumber}</p>
            </div>
            
            <p className="font-body-md text-body-md text-on-surface-variant text-sm leading-relaxed">
              {item.description || 'No description provided.'}
            </p>

            <div className="border-t border-surface-container-high pt-4 flex flex-col gap-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-on-surface-variant font-medium">Owner Entity:</span>
                <span className="text-on-surface font-semibold">{item.ownerName}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-on-surface-variant font-medium">Clearance Level:</span>
                <span className="text-on-surface font-semibold">
                  {isExternal ? 'MOU Required' : 'Standard 2-Stage Dept. Approval'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Workflow Progress Steps */}
        <div className="bg-surface-container-lowest p-5 rounded-xl border border-surface-container-highest shadow-sm">
          <h4 className="font-headline-md text-headline-md text-on-background font-bold mb-4">Required Workflow Steps</h4>
          
          <div className="relative flex flex-col gap-6 pl-6 border-l-2 border-surface-container-high ml-3">
            {/* Step 1: Submit */}
            <div className="relative">
              <div className="absolute -left-[31px] top-0.5 w-4.5 h-4.5 rounded-full bg-primary flex items-center justify-center text-[10px] text-on-primary font-bold ring-4 ring-surface">
                1
              </div>
              <h5 className="font-body-md text-body-md text-on-background font-bold">Request Submission</h5>
              <p className="font-body-md text-xs text-on-surface-variant">Borrower submits details, timeframe, purpose and optional files.</p>
            </div>

            {/* Step 2: Dept Head */}
            <div className="relative">
              <div className={`absolute -left-[31px] top-0.5 w-4.5 h-4.5 rounded-full flex items-center justify-center text-[10px] font-bold ring-4 ring-surface 
                ${isExternal ? 'bg-surface-container-highest text-on-surface-variant/40' : 'bg-surface-container-high text-on-surface-variant'}`}>
                2
              </div>
              <h5 className={`font-body-md text-body-md font-bold ${isExternal ? 'text-on-surface-variant/50' : 'text-on-background'}`}>
                Department Head Approval
              </h5>
              <p className="font-body-md text-xs text-on-surface-variant">
                {isExternal ? 'Bypassed for external partners (direct to Admin clearance).' : 'Department Head verifies necessity and availability.'}
              </p>
            </div>

            {/* Step 3: Admin Clearance */}
            <div className="relative">
              <div className="absolute -left-[31px] top-0.5 w-4.5 h-4.5 rounded-full bg-surface-container-high text-on-surface-variant flex items-center justify-center text-[10px] font-bold ring-4 ring-surface">
                {isExternal ? '2' : '3'}
              </div>
              <h5 className="font-body-md text-body-md text-on-background font-bold">
                Admin Clearance & Dispatch
              </h5>
              <p className="font-body-md text-xs text-on-surface-variant">
                {isExternal ? 'Admin checks the MOU and registers the equipment checkout.' : 'Admin processes physical delivery/pickup and hand-off.'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Submit Form Card */}
      <div className="lg:col-span-7 bg-surface-container-lowest p-6 rounded-xl border border-surface-container-highest shadow-sm">
        <h3 className="font-headline-md text-headline-md text-on-background font-bold mb-2">Submit Borrow Request</h3>
        <p className="font-body-md text-body-md text-on-surface-variant mb-6">
          Specify loan details. Requests undergo departmental approval rules.
        </p>

        {!isAvailable ? (
          <div className="bg-error-container/10 border border-error/20 p-4 rounded-xl flex gap-3 text-error mb-6">
            <span className="material-symbols-outlined shrink-0">warning</span>
            <div>
              <h4 className="font-body-md text-sm font-bold">Equipment Currently Unavailable</h4>
              <p className="font-body-md text-xs mt-0.5">
                This item is currently flagged as <strong>{item.status}</strong>. You can only submit requests for Available items.
              </p>
            </div>
          </div>
        ) : null}

        <form onSubmit={handleFormSubmit} className="flex flex-col gap-5">
          {/* User details preview */}
          <div className="bg-surface-container-low p-4 rounded-lg flex items-center gap-3">
            <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 border border-surface-container-highest">
              <img alt="User Avatar" src={currentUser.avatar} className="w-full h-full object-cover" />
            </div>
            <div>
              <p className="font-body-md text-body-md text-on-surface font-semibold">{currentUser.name}</p>
              <p className="font-body-md text-xs text-on-surface-variant">
                Requesting as: <strong className="text-primary">{currentUser.role.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())}</strong>
              </p>
            </div>
          </div>

          {/* Contact Phone */}
          <div className="flex flex-col gap-1">
            <label className="font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">
              Contact Phone Number <span className="text-error">*</span>
            </label>
            <input
              type="tel"
              required
              disabled={!isAvailable}
              value={borrowerPhone}
              onChange={(e) => setBorrowerPhone(e.target.value)}
              placeholder="e.g. 0712345678"
              className="bg-surface-container-low border-0 rounded-lg p-2.5 text-on-surface font-body-md text-body-md focus:ring-2 focus:ring-secondary-container disabled:opacity-50"
            />
            <p className="font-body-md text-xs text-on-surface-variant mt-0.5">Used for overdue alerts and return coordination.</p>
          </div>

          {/* Start Date & Duration */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Start Date</label>
              <input 
                type="date"
                required
                disabled={!isAvailable}
                value={startDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setStartDate(e.target.value)}
                className="bg-surface-container-low border-0 rounded-lg p-2.5 text-on-surface font-body-md text-body-md focus:ring-2 focus:ring-secondary-container disabled:opacity-50"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Duration Period</label>
              <select
                disabled={!isAvailable}
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="bg-surface-container-low border-0 rounded-lg p-2.5 text-on-surface font-body-md text-body-md focus:ring-2 focus:ring-secondary-container cursor-pointer disabled:opacity-50"
              >
                <option value="1 Day">1 Day</option>
                <option value="3 Days">3 Days</option>
                <option value="1 Week">1 Week</option>
                <option value="2 Weeks">2 Weeks</option>
                <option value="1 Month">1 Month</option>
              </select>
            </div>
          </div>

          {/* Priority */}
          <div className="flex flex-col gap-1">
            <label className="font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Priority Level</label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 font-body-md text-sm text-on-surface cursor-pointer">
                <input 
                  type="radio" 
                  name="priority" 
                  value="Standard"
                  checked={priority === 'Standard'}
                  onChange={() => setPriority('Standard')}
                  disabled={!isAvailable}
                  className="text-primary focus:ring-primary focus:ring-offset-0"
                />
                Standard Request
              </label>
              <label className="flex items-center gap-2 font-body-md text-sm text-on-surface cursor-pointer">
                <input 
                  type="radio" 
                  name="priority" 
                  value="High Priority"
                  checked={priority === 'High Priority'}
                  onChange={() => setPriority('High Priority')}
                  disabled={!isAvailable}
                  className="text-primary focus:ring-primary focus:ring-offset-0"
                />
                High Priority (e.g. exams, presentations)
              </label>
            </div>
          </div>

          {/* Purpose */}
          <div className="flex flex-col gap-1">
            <label className="font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Purpose & Necessity Reason</label>
            <textarea 
              rows="4"
              required
              disabled={!isAvailable}
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="State why this equipment is needed, including module codes, supervisor approvals, or events details..."
              className="bg-surface-container-low border-0 rounded-lg p-2.5 text-on-surface font-body-md text-body-md focus:ring-2 focus:ring-secondary-container resize-none disabled:opacity-50"
            />
          </div>

          {/* External Party MOU Upload Section */}
          {isExternal && (
            <div className="bg-surface-container-low p-4 rounded-xl border border-surface-container-highest flex flex-col gap-3">
              <div>
                <label className="font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold flex items-center gap-1">
                  Memorandum of Understanding (MOU)
                  <span className="text-error font-bold">*</span>
                </label>
                <p className="font-body-md text-xs text-on-surface-variant mt-0.5">
                  External parties must upload their signed institution-level MOU clearance doc.
                </p>
              </div>

              {/* Upload area */}
              <div className="border-2 border-dashed border-outline-variant/60 hover:border-outline rounded-lg p-5 flex flex-col items-center justify-center bg-surface transition-colors relative cursor-pointer group">
                <input 
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleMouUpload}
                  disabled={!isAvailable || isUploading}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                />
                <span className="material-symbols-outlined text-3xl text-on-surface-variant/70 group-hover:scale-110 transition-transform">cloud_upload</span>
                
                {isUploading ? (
                  <div className="flex flex-col items-center gap-2 mt-2 w-full max-w-[200px]">
                    <span className="font-body-md text-xs text-on-surface-variant">Uploading...</span>
                    <div className="w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden">
                      <div className="bg-primary h-full transition-all duration-200" style={{ width: `${uploadProgress}%` }} />
                    </div>
                  </div>
                ) : mouFile ? (
                  <div className="mt-2 flex items-center gap-1.5 text-primary text-xs font-semibold">
                    <span className="material-symbols-outlined text-sm">check_circle</span>
                    <span>{mouFile.name} (Ready)</span>
                  </div>
                ) : (
                  <p className="font-body-md text-xs text-on-surface-variant mt-2 text-center">
                    Drag and drop file here, or <strong className="text-primary underline">browse files</strong>
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Form Actions */}
          <div className="flex gap-4 items-center justify-end border-t border-surface-container-highest pt-4 mt-2">
            <Link 
              to="/catalog"
              className="px-5 py-2.5 bg-surface border border-outline hover:bg-surface-container-high text-on-surface font-body-md font-semibold rounded-lg transition-colors text-center"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={!isAvailable || isUploading}
              className="px-6 py-2.5 bg-primary hover:bg-primary/95 text-on-primary font-body-md font-semibold rounded-lg shadow-sm transition-colors flex items-center gap-2 disabled:bg-surface-variant disabled:text-on-surface-variant/40"
            >
              <span className="material-symbols-outlined text-md">assignment_turned_in</span>
              Submit Request
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SubmitRequest;
