import { useState } from 'react';
import { Eye, EyeOff, Lock, QrCode, Upload, Wallet } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const [upiId, setUpiId] = useState('privatejob@demo');
  const [qrImage, setQrImage] = useState('');
  const [instructions, setInstructions] = useState(
    'Pay using the QR code or UPI ID. Upload your payment screenshot and enter the UTR number.'
  );
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' });
  const [show, setShow] = useState({ current: false, next: false, confirm: false });

  const handleQrUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setQrImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const savePayment = (e) => {
    e.preventDefault();
    toast.success('Payment settings saved');
  };

  const updatePassword = (e) => {
    e.preventDefault();
    if (!passwords.current || !passwords.next || passwords.next !== passwords.confirm) {
      toast.error('Passwords do not match');
      return;
    }
    toast.success('Password updated successfully');
    setPasswords({ current: '', next: '', confirm: '' });
  };

  const pwdInput = (key, label, placeholder) => (
    <label className="block text-sm font-semibold text-neutral-800">
      {label}
      <div className="relative mt-1.5">
        <input
          type={show[key] ? 'text' : 'password'}
          value={passwords[key]}
          onChange={(e) => setPasswords({ ...passwords, [key]: e.target.value })}
          placeholder={placeholder}
          className="h-11 w-full rounded-lg border border-line bg-white pl-3 pr-10 text-sm font-normal focus:border-primary focus:outline-none"
        />
        <button
          type="button"
          onClick={() => setShow({ ...show, [key]: !show[key] })}
          className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-muted hover:text-neutral-900"
        >
          {show[key] ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </label>
  );

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <form onSubmit={savePayment} className="card flex flex-col justify-between space-y-5 rounded-xl shadow-xs">
        <div className="space-y-4">
          <div className="flex items-center gap-2.5 border-b border-line pb-3">
            <span className="rounded-lg bg-primary-light p-2 text-primary"><Wallet size={20} /></span>
            <h2 className="text-lg font-bold text-neutral-900">Payment Settings</h2>
          </div>

          <label className="block text-sm font-semibold text-neutral-800">
            UPI ID
            <input
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-lg border border-line bg-white px-3 text-sm font-normal focus:border-primary focus:outline-none"
            />
          </label>

          <div>
            <p className="text-sm font-semibold text-neutral-800">QR Code</p>
            <div className="mt-2 flex flex-wrap items-center gap-4">
              {qrImage ? (
                <img src={qrImage} alt="Payment QR" className="h-28 w-28 rounded-xl border border-line object-cover p-1" />
              ) : (
                <div className="flex h-28 w-28 flex-col items-center justify-center rounded-xl border border-line bg-white p-2 text-neutral-800">
                  <QrCode size={68} />
                  <span className="mt-1 text-[10px] font-bold tracking-widest">DEMO</span>
                </div>
              )}
              <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-primary/50 bg-white px-4 text-sm font-bold text-primary transition hover:bg-primary-light/40">
                <Upload size={16} />
                <span>Change QR Code</span>
                <input type="file" accept="image/*" onChange={handleQrUpload} className="hidden" />
              </label>
            </div>
          </div>

          <label className="block text-sm font-semibold text-neutral-800">
            Payment Instructions
            <textarea
              rows={3}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-line bg-white p-3 text-sm font-normal focus:border-primary focus:outline-none"
            />
          </label>
        </div>

        <button type="submit" className="btn btn-solid h-11 w-full cursor-pointer rounded-lg text-sm font-bold shadow-sm shadow-primary/25 transition hover:bg-sidebar">
          Save Changes
        </button>
      </form>

      <form onSubmit={updatePassword} className="card flex flex-col justify-between space-y-5 rounded-xl shadow-xs">
        <div className="space-y-4">
          <div className="flex items-center gap-2.5 border-b border-line pb-3">
            <span className="rounded-lg bg-primary-light p-2 text-primary"><Lock size={20} /></span>
            <h2 className="text-lg font-bold text-neutral-900">Change Password</h2>
          </div>

          {pwdInput('current', 'Current Password', 'Enter current password')}
          {pwdInput('next', 'New Password', 'Enter new password')}
          {pwdInput('confirm', 'Confirm Password', 'Confirm new password')}
        </div>

        <button type="submit" className="btn btn-solid h-11 w-full cursor-pointer rounded-lg text-sm font-bold shadow-sm shadow-primary/25 transition hover:bg-sidebar">
          Update Password
        </button>
      </form>
    </div>
  );
}
