import React, { useState } from 'react';
import { CheckCircle2, Loader2, Pencil, Plus, Tag, Trash2, UserRound, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { FilePick } from '../common/FilePick';
import { isPreviewableImage } from '../../lib/upload';
import { formatDriverId } from '../../lib/displayId';
import type { DriverProfile } from '../../types';

type DriverForm = {
  name: string;
  email: string;
  phone: string;
  aadhaarDoc: string;
  aadhaarDocBack: string;
  selfieDoc: string;
  dlNumber: string;
  dlDoc: string;
  dlDocBack: string;
  experienceYears: string;
  experienceNote: string;
};

const emptyForm: DriverForm = {
  name: '',
  email: '',
  phone: '',
  aadhaarDoc: '',
  aadhaarDocBack: '',
  selfieDoc: '',
  dlNumber: '',
  dlDoc: '',
  dlDocBack: '',
  experienceYears: '',
  experienceNote: '',
};

const validateForm = (f: DriverForm): string => {
  if (!f.name.trim() || !f.phone.trim()) return 'Driver name and number are required.';
  if (f.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) {
    return 'Enter a valid email or leave it blank.';
  }
  if (!f.dlNumber.replace(/\s+/g, '').trim() || f.dlNumber.replace(/\s+/g, '').length < 8) {
    return 'Enter a valid driving licence number.';
  }
  if (!f.dlDoc) return 'Upload the driving licence.';
  if (!f.aadhaarDoc || !f.selfieDoc) return 'Upload driver Aadhaar and selfie.';
  if (f.experienceYears === '' || Number.isNaN(Number(f.experienceYears))) {
    return 'Enter driving experience in years.';
  }
  return '';
};

const DriverFormFields: React.FC<{ form: DriverForm; setForm: (f: DriverForm) => void }> = ({ form, setForm }) => (
  <>
    <input
      value={form.name}
      onChange={(e) => setForm({ ...form, name: e.target.value })}
      placeholder="Driver name *"
      className="w-full px-3 py-2 rounded-xl bg-white border border-[#EBE5D8] text-xs font-bold"
    />
    <input
      type="email"
      value={form.email}
      onChange={(e) => setForm({ ...form, email: e.target.value })}
      placeholder="Driver email"
      className="w-full px-3 py-2 rounded-xl bg-white border border-[#EBE5D8] text-xs font-bold"
    />
    <input
      value={form.phone}
      onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
      placeholder="Driver number *"
      className="w-full px-3 py-2 rounded-xl bg-white border border-[#EBE5D8] text-xs font-bold"
    />
    <input
      type="number"
      min={0}
      value={form.experienceYears}
      onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
      placeholder="Experience (years) *"
      className="w-full px-3 py-2 rounded-xl bg-white border border-[#EBE5D8] text-xs font-bold"
    />
    <input
      value={form.experienceNote}
      onChange={(e) => setForm({ ...form, experienceNote: e.target.value })}
      placeholder="Experience note (optional)"
      className="w-full px-3 py-2 rounded-xl bg-white border border-[#EBE5D8] text-xs font-bold"
    />
    <input
      value={form.dlNumber}
      onChange={(e) => setForm({ ...form, dlNumber: e.target.value.toUpperCase() })}
      placeholder="DL number *"
      className="w-full px-3 py-2 rounded-xl bg-white border border-[#EBE5D8] text-xs font-bold tracking-wide"
    />
    <FilePick label="Driving licence (front) *" value={form.dlDoc} capture="environment" onChange={(url) => setForm({ ...form, dlDoc: url })} />
    <FilePick label="Driving licence (back)" value={form.dlDocBack} capture="environment" onChange={(url) => setForm({ ...form, dlDocBack: url })} />
    <FilePick label="Driver Aadhaar (front) *" value={form.aadhaarDoc} capture="environment" onChange={(url) => setForm({ ...form, aadhaarDoc: url })} />
    <FilePick label="Driver Aadhaar (back)" value={form.aadhaarDocBack} capture="environment" onChange={(url) => setForm({ ...form, aadhaarDocBack: url })} />
    <FilePick label="Driver selfie *" value={form.selfieDoc} capture="user" onChange={(url) => setForm({ ...form, selfieDoc: url })} />
  </>
);

export const PartnerDriversView: React.FC = () => {
  const { currentUser, saveDriverProfile, updateDriverProfile, deleteDriverProfile } = useAppStore();
  const drivers = currentUser?.driverProfiles?.length
    ? currentUser.driverProfiles
    : currentUser?.driverProfile?.completed
      ? [currentUser.driverProfile]
      : [];
  const [open, setOpen] = useState(drivers.length === 0);
  const [form, setForm] = useState<DriverForm>(emptyForm);
  const [driverError, setDriverError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<DriverForm>(emptyForm);
  const [editError, setEditError] = useState('');
  const [editSaving, setEditSaving] = useState(false);

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteBusyId, setDeleteBusyId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState('');

  const saveDriver = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    const err = validateForm(form);
    if (err) {
      setDriverError(err);
      return;
    }
    setDriverError('');
    try {
      setSaving(true);
      setSuccess('');
      await saveDriverProfile({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        aadhaarDoc: form.aadhaarDoc,
        aadhaarDocBack: form.aadhaarDocBack || undefined,
        selfieDoc: form.selfieDoc,
        dlNumber: form.dlNumber.replace(/\s+/g, '').toUpperCase(),
        dlDoc: form.dlDoc,
        dlDocBack: form.dlDocBack || undefined,
        experienceYears: Number(form.experienceYears),
        experienceNote: form.experienceNote.trim() || undefined,
        completed: true,
      });
      setForm(emptyForm);
      setOpen(false);
      setSuccess('Driver added successfully. Pending verification.');
    } catch (err: any) {
      setDriverError(err?.message || 'Could not save driver profile.');
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (driver: DriverProfile) => {
    setEditingId(driver.id || null);
    setEditError('');
    setEditForm({
      name: driver.name || '',
      email: driver.email || '',
      phone: driver.phone || '',
      aadhaarDoc: driver.aadhaarDoc || '',
      aadhaarDocBack: driver.aadhaarDocBack || '',
      selfieDoc: driver.selfieDoc || '',
      dlNumber: driver.dlNumber || '',
      dlDoc: driver.dlDoc || '',
      dlDocBack: driver.dlDocBack || '',
      experienceYears: driver.experienceYears != null ? String(driver.experienceYears) : '',
      experienceNote: driver.experienceNote || '',
    });
  };

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editSaving || !editingId) return;
    const err = validateForm(editForm);
    if (err) {
      setEditError(err);
      return;
    }
    setEditError('');
    try {
      setEditSaving(true);
      await updateDriverProfile(editingId, {
        name: editForm.name.trim(),
        email: editForm.email.trim(),
        phone: editForm.phone.trim(),
        aadhaarDoc: editForm.aadhaarDoc,
        aadhaarDocBack: editForm.aadhaarDocBack || undefined,
        selfieDoc: editForm.selfieDoc,
        dlNumber: editForm.dlNumber.replace(/\s+/g, '').toUpperCase(),
        dlDoc: editForm.dlDoc,
        dlDocBack: editForm.dlDocBack || undefined,
        experienceYears: Number(editForm.experienceYears),
        experienceNote: editForm.experienceNote.trim() || undefined,
      });
      setEditingId(null);
      setSuccess('Driver updated. Sent to admin for re-verification.');
    } catch (err: any) {
      setEditError(err?.message || 'Could not update driver profile.');
    } finally {
      setEditSaving(false);
    }
  };

  const confirmDelete = async (driverId: string) => {
    setDeleteError('');
    try {
      setDeleteBusyId(driverId);
      await deleteDriverProfile(driverId);
      setDeletingId(null);
      setSuccess('Driver removed from your account.');
    } catch (err: any) {
      setDeleteError(err?.message || 'Could not remove driver.');
    } finally {
      setDeleteBusyId(null);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#1C1C1C]">My drivers</h3>
          <p className="text-[10px] text-[#6B6B6B] mt-0.5">Add as many drivers as you need.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setOpen((v) => !v);
            setSuccess('');
          }}
          className="flex items-center gap-1 text-[11px] font-extrabold text-[#F15A24]"
        >
          <Plus className="w-3.5 h-3.5" /> Add driver
        </button>
      </div>

      {success && (
        <p className="text-[11px] font-extrabold text-[#1B6B3A] bg-[#E8F6EE] border border-[#B8E0C6] rounded-2xl p-2.5 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {success}
        </p>
      )}

      {open && (
        <form onSubmit={saveDriver} className="space-y-2 p-3 rounded-2xl bg-[#FAF6EE] border border-[#EBE5D8]">
          <DriverFormFields form={form} setForm={setForm} />
          {driverError && (
            <p className="text-[11px] font-bold text-red-600 bg-red-50 p-2 rounded-xl">{driverError}</p>
          )}
          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 rounded-2xl brand-gradient text-white text-xs font-extrabold disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Saving driver…
              </>
            ) : (
              'Save driver'
            )}
          </button>
        </form>
      )}

      {drivers.length === 0 && !open && (
        <p className="text-[11px] text-[#6B6B6B]">Add one driver to unlock Post car.</p>
      )}

      {drivers.map((driver, index) => {
        const driverId = driver.id || '';
        const isEditing = editingId === driverId;
        return (
          <article
            key={driverId || `${driver.phone}-${index}`}
            className="p-3 rounded-2xl bg-white border border-[#EBE5D8] space-y-2"
          >
            {isEditing ? (
              <form onSubmit={saveEdit} className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-extrabold text-[#1C1C1C]">Edit driver</p>
                  <button type="button" onClick={() => setEditingId(null)} className="text-[#8A8478]">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <DriverFormFields form={editForm} setForm={setEditForm} />
                {editError && (
                  <p className="text-[11px] font-bold text-red-600 bg-red-50 p-2 rounded-xl">{editError}</p>
                )}
                <p className="text-[10px] text-[#8A8478]">Editing resends this driver to admin for verification.</p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="flex-1 py-2.5 rounded-2xl bg-[#F2EEE4] text-[#1C1C1C] text-xs font-extrabold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={editSaving}
                    className="flex-1 py-2.5 rounded-2xl brand-gradient text-white text-xs font-extrabold disabled:opacity-60 flex items-center justify-center gap-2"
                  >
                    {editSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save changes'}
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <p className="text-xs font-extrabold text-[#1C1C1C] flex items-center gap-1.5">
                      <UserRound className="w-3.5 h-3.5 text-[#F15A24]" />
                      {driver.name}
                    </p>
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-black bg-[#1C1C1C] text-white">
                      <Tag className="w-2.5 h-2.5 text-[#F15A24]" />
                      {driver.displayId || formatDriverId(driver.id)}
                    </span>
                  </div>
                  <span
                    className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
                      (driver.verificationStatus || 'pending_verification') === 'verified'
                        ? 'bg-[#EBF7EE] text-[#00A86B] border-[#BDE8C7]'
                        : driver.verificationStatus === 'blocked'
                          ? 'bg-red-100 text-red-700 border-red-300'
                          : driver.verificationStatus === 'rejected'
                            ? 'bg-red-50 text-red-600 border-red-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}
                  >
                    {(driver.verificationStatus || 'pending_verification') === 'verified'
                      ? 'Verified'
                      : driver.verificationStatus === 'blocked'
                        ? 'Blocked'
                        : driver.verificationStatus === 'rejected'
                          ? 'Rejected'
                          : 'Pending verification'}
                  </span>
                </div>

                {driver.verificationStatus === 'blocked' && (
                  <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[11px] font-bold">
                    <p className="font-extrabold text-red-800">🚫 Your driver is now blocked by admin</p>
                    <p className="mt-0.5 text-red-600">{driver.rejectionReason || 'Violated community guidelines'}</p>
                    <p className="mt-0.5 text-[10px] text-red-500">Car postings with this driver are hidden from the platform.</p>
                  </div>
                )}

                {driver.verificationStatus === 'rejected' && driver.rejectionReason && (
                  <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold">
                    <p className="font-extrabold text-amber-900">KYC Rejection Note</p>
                    <p className="mt-0.5 text-amber-700">{driver.rejectionReason}</p>
                  </div>
                )}
                <p className="text-[11px] text-[#6B6B6B]">
                  +91 {driver.phone}
                  {driver.email ? ` · ${driver.email}` : ''}
                </p>
                <p className="text-[11px] font-bold text-[#1C1C1C]">
                  {driver.experienceYears} year{driver.experienceYears === 1 ? '' : 's'} experience
                </p>
                {driver.dlNumber && (
                  <p className="text-[11px] font-bold text-[#1C1C1C]">DL {driver.dlNumber}</p>
                )}
                {(driver.aadhaarDoc || driver.aadhaarDocBack || driver.selfieDoc || driver.dlDoc || driver.dlDocBack) && (
                  <div className="flex gap-2 flex-wrap">
                    {driver.dlDoc &&
                      (isPreviewableImage(driver.dlDoc) ? (
                        <img src={driver.dlDoc} alt="DL front" className="w-16 h-16 rounded-xl object-cover border border-[#EBE5D8]" />
                      ) : (
                        <span className="text-[10px] font-extrabold text-[#00A86B]">DL front attached</span>
                      ))}
                    {driver.dlDocBack &&
                      (isPreviewableImage(driver.dlDocBack) ? (
                        <img src={driver.dlDocBack} alt="DL back" className="w-16 h-16 rounded-xl object-cover border border-[#EBE5D8]" />
                      ) : (
                        <span className="text-[10px] font-extrabold text-[#00A86B]">DL back attached</span>
                      ))}
                    {driver.aadhaarDoc &&
                      (isPreviewableImage(driver.aadhaarDoc) ? (
                        <img src={driver.aadhaarDoc} alt="Aadhaar front" className="w-16 h-16 rounded-xl object-cover border border-[#EBE5D8]" />
                      ) : (
                        <span className="text-[10px] font-extrabold text-[#00A86B]">Aadhaar front attached</span>
                      ))}
                    {driver.aadhaarDocBack &&
                      (isPreviewableImage(driver.aadhaarDocBack) ? (
                        <img src={driver.aadhaarDocBack} alt="Aadhaar back" className="w-16 h-16 rounded-xl object-cover border border-[#EBE5D8]" />
                      ) : (
                        <span className="text-[10px] font-extrabold text-[#00A86B]">Aadhaar back attached</span>
                      ))}
                    {driver.selfieDoc &&
                      (isPreviewableImage(driver.selfieDoc) ? (
                        <img src={driver.selfieDoc} alt="Selfie" className="w-16 h-16 rounded-xl object-cover border border-[#EBE5D8]" />
                      ) : (
                        <span className="text-[10px] font-extrabold text-[#00A86B]">Selfie attached</span>
                      ))}
                  </div>
                )}

                {driverId && (
                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => startEdit(driver)}
                      className="flex-1 py-2 rounded-xl bg-[#F2EEE4] text-[#1C1C1C] text-[11px] font-extrabold flex items-center justify-center gap-1.5"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDeleteError('');
                        setDeletingId(driverId);
                      }}
                      className="flex-1 py-2 rounded-xl bg-red-50 text-red-600 text-[11px] font-extrabold flex items-center justify-center gap-1.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </div>
                )}

                {deletingId === driverId && (
                  <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 space-y-2">
                    <p className="text-[11px] font-bold text-red-700">
                      Remove this driver from your account? Admin will still be able to see it was deleted by you.
                    </p>
                    {deleteError && <p className="text-[11px] font-bold text-red-700">{deleteError}</p>}
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setDeletingId(null)}
                        className="flex-1 py-2 rounded-xl bg-white border border-red-200 text-[#1C1C1C] text-[11px] font-extrabold"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => confirmDelete(driverId)}
                        disabled={deleteBusyId === driverId}
                        className="flex-1 py-2 rounded-xl bg-red-600 text-white text-[11px] font-extrabold disabled:opacity-60 flex items-center justify-center gap-1.5"
                      >
                        {deleteBusyId === driverId ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Yes, delete'}
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </article>
        );
      })}
    </div>
  );
};
