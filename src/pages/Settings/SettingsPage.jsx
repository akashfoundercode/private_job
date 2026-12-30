import ActionButton from '../../components/ActionButton';
import usePendingAction from '../../hooks/usePendingAction';
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getPaymentSettings, updatePaymentSettings } from '../../services/paymentSettingsService';
import { changePassword } from '../../services/authService';
import { Eye, EyeOff, LockKeyhole, Wallet, Upload, QrCode } from 'lucide-react';
import toast from 'react-hot-toast';
import Loader from '../../components/Loader';

const cardStyle = 'card flex min-w-0 flex-col gap-5 rounded-xl p-5 shadow-xs sm:p-6';
const fieldStyle = 'mt-2 block w-full rounded-lg border border-neutral-400 bg-white px-3 text-base font-normal focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15';
const buttonStyle = 'btn btn-solid mt-auto h-12 w-full cursor-pointer rounded-lg text-base font-bold hover:bg-sidebar disabled:cursor-not-allowed disabled:opacity-60';

function SettingsTitle({ icon: Icon, children }) {
  return (
    <div className="flex items-center gap-3 border-b border-neutral-300 pb-5">
      <Icon size={34} strokeWidth={1.8} className="shrink-0 text-primary" aria-hidden="true" />
      <h2 className="text-xl font-bold tracking-tight text-neutral-950 sm:text-2xl">{children}</h2>
    </div>
  );
}

function PaymentSettings({ paymentQuery }) {
  const action = usePendingAction();
  const { data, isFetching, isError, error, refetch } = paymentQuery;
  const [awaitingRefresh, setAwaitingRefresh] = useState(false);
  const [draft, setDraft] = useState({});
  const [qrFile, setQrFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [failedImage, setFailedImage] = useState('');
  const upiId = draft.upiId ?? data?.upiId ?? '';
  const instructions = draft.instructions ?? data?.instructions ?? '';
  const qrUrl = preview || data?.qrUrl;
  const disabled = action.pending || isFetching || !data || isError;

  useEffect(() => {
    if (!qrFile) return;
    const url = URL.createObjectURL(qrFile);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [qrFile]);

  const chooseQr = event => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      toast.error('Select a PNG, JPEG or WebP image.');
      return;
    }
    setAwaitingRefresh(false);
    setQrFile(file);
  };

  const refreshSaved = async () => {
    const fresh = await refetch();
    if (fresh.isError || fresh.data.upiId !== upiId.trim() ||
        fresh.data.instructions !== instructions.trim() || (qrFile && !fresh.data.qrUrl)) {
      setAwaitingRefresh(true);
      return;
    }
    setAwaitingRefresh(false);
    setDraft({});
    setQrFile(null);
    setPreview('');
    setFailedImage('');
    toast.success('Payment settings saved');
  };

  const save = async () => {
    if (disabled || awaitingRefresh) return;
    if (!upiId.trim()) return toast.error('Enter a UPI ID.');
    try {
      await updatePaymentSettings({ upiId, instructions, qrFile });
      await refreshSaved();
    } catch (err) {
      toast.error(err.message || 'Could not save payment settings.');
    }
  };

  return (
    <form className={cardStyle} onSubmit={action.submit(save)}>
      <SettingsTitle icon={Wallet}>Payment Settings</SettingsTitle>
      {awaitingRefresh && (
        <div role="status" className="flex items-center justify-between gap-3 rounded-lg bg-accent-light p-3 text-sm">
          <span>Update accepted. Refresh to verify the saved payment settings.</span>
          <button type="button" disabled={disabled} className="font-bold underline"
            onClick={() => action.run(refreshSaved)}>Refresh</button>
        </div>
      )}
      {isError && !awaitingRefresh && !isFetching && (
        <div role="alert" className="flex items-center justify-between gap-3 rounded-lg bg-danger-light p-3 text-sm text-danger">
          <span>Could not load current settings. {error.message}</span>
          <button type="button" className="font-bold underline" onClick={() => refetch()}>Retry</button>
        </div>
      )}
      <fieldset disabled={disabled} className="min-w-0 space-y-5">
        <label className="block font-bold text-neutral-900">
          UPI ID
          <input required value={upiId} onChange={e => { setAwaitingRefresh(false); setDraft({ ...draft, upiId: e.target.value }); }}
            name="upi_id" type="text" autoCapitalize="none" spellCheck={false} placeholder="Enter UPI ID" className={`${fieldStyle} h-12`} />
        </label>
        <div>
          <p className="font-bold text-neutral-900">QR Code</p>
          <div className="mt-3 flex flex-wrap items-center gap-5">
            <div className="flex size-36 items-center justify-center rounded-lg border border-line bg-white p-2">
              {qrUrl && qrUrl !== failedImage ? (
                <img src={qrUrl} alt="Payment QR code" className="size-full object-contain"
                  onError={() => {
                    setFailedImage(qrUrl);
                    if (preview) {
                      setQrFile(null);
                      setPreview('');
                      toast.error('Unable to preview this image.');
                    }
                  }} />
              ) : (
                <div className="flex flex-col items-center gap-2 text-xs text-muted">
                  <QrCode size={56} strokeWidth={1.3} aria-hidden="true" />
                  {failedImage && qrUrl ? 'QR unavailable' : 'No QR selected'}
                </div>
              )}
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-primary px-4 py-3 text-sm font-bold text-primary hover:bg-primary-light focus-within:ring-2 focus-within:ring-primary">
              <Upload size={20} aria-hidden="true" /> Change QR Code
              <input className="sr-only" name="qr_code" type="file" accept="image/png,image/jpeg,image/webp" onChange={chooseQr} />
            </label>
          </div>
        </div>
        <label className="block font-bold text-neutral-900">
          Payment Instructions
          <textarea name="payment_instruction" rows={3} value={instructions}
            onChange={e => { setAwaitingRefresh(false); setDraft({ ...draft, instructions: e.target.value }); }}
            placeholder="Enter payment instructions" className={`${fieldStyle} py-2`} />
        </label>
      </fieldset>
      <ActionButton type="submit" pending={action.pending || isFetching}
        label={action.pending && !awaitingRefresh ? 'Saving…' : 'Loading…'} disabled={disabled || awaitingRefresh || !upiId.trim()} className={buttonStyle}>
        Save Changes
      </ActionButton>
    </form>
  );
}

const passwordFields = [
  ['current', 'Current Password', 'Enter current password'],
  ['next', 'New Password', 'Enter new password'],
  ['confirm', 'Confirm Password', 'Confirm new password'],
];

function PasswordSettings() {
  const [visible, setVisible] = useState({});
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (saving) return;
    const form = event.currentTarget;
    setSaving(true);
    setError('');
    try {
      await changePassword(Object.fromEntries(new FormData(form)));
      form.reset();
      setVisible({});
      toast.success('Password changed');
    } catch (err) {
      setError(err.message || 'Could not change password.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className={cardStyle}>
      <SettingsTitle icon={LockKeyhole}>Change Password</SettingsTitle>
      <fieldset disabled={saving} className="min-w-0 space-y-6 lg:space-y-8 lg:pt-3">
        {passwordFields.map(([name, label, placeholder]) => (
          <div key={name}>
            <label htmlFor={name} className="block font-bold text-neutral-900">{label}</label>
            <div className="relative">
              <input id={name} name={name} placeholder={placeholder} required type={visible[name] ? 'text' : 'password'}
                autoComplete={name === 'current' ? 'current-password' : 'new-password'}
                onChange={() => setError('')}
                className={`${fieldStyle} h-12 pr-12`} />
              <button type="button" aria-label={`${visible[name] ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
                onClick={() => setVisible(prev => ({ ...prev, [name]: !prev[name] }))}
                className="absolute inset-y-0 right-0 cursor-pointer px-3 text-muted hover:text-primary">
                {visible[name] ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
        ))}
      </fieldset>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <ActionButton pending={saving} label="Updating…" type="submit" className={buttonStyle}>
        Update Password
      </ActionButton>
    </form>
  );
}

function SavedPaymentList({ payment }) {
  const [failedUrl, setFailedUrl] = useState('');
  return (
    <section className="card rounded-xl shadow-xs">
      <h2 className="mb-3 text-lg font-bold text-neutral-900">Saved Payment Details</h2>
      <div className="overflow-x-auto rounded-lg border border-line">
        <table className="w-full text-left text-sm">
          <thead className="bg-head text-neutral-700">
            <tr>
              <th scope="col" className="px-4 py-3">UPI ID</th>
              <th scope="col" className="whitespace-nowrap px-4 py-3">QR Code</th>
              <th scope="col" className="px-4 py-3">Payment Instructions</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-t border-line">
              <td className="whitespace-nowrap px-4 py-3 font-semibold">{payment.upiId || 'Not set'}</td>
              <td className="whitespace-nowrap px-4 py-3 text-muted">
                {!payment.qrUrl ? 'Not uploaded' : failedUrl === payment.qrUrl ? 'QR unavailable' : (
                  <a href={payment.qrUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 font-semibold text-primary">
                    <img src={payment.qrUrl} alt="Saved QR code" className="size-12 rounded border border-line object-contain"
                      onError={() => setFailedUrl(payment.qrUrl)} />
                    View
                  </a>
                )}
              </td>
              <td className="min-w-48 whitespace-pre-wrap break-words px-4 py-3">{payment.instructions || 'Not set'}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function SettingsPage() {
  const paymentQuery = useQuery({
    queryKey: ['payment-settings'],
    queryFn: getPaymentSettings,
    refetchOnWindowFocus: false,
    retry: false,
  });
  return (
    <div className="space-y-5">
      <div className="grid gap-4 lg:grid-cols-2">
        <PaymentSettings paymentQuery={paymentQuery} />
        <PasswordSettings />
      </div>
      {paymentQuery.isLoading && <Loader label="Loading saved payment details…" />}
      {paymentQuery.data && <SavedPaymentList payment={paymentQuery.data} />}
    </div>
  );
}
