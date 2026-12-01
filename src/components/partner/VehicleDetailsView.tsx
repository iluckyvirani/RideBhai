import React, { useState } from 'react';
import { Car, CheckCircle2, Clock, Loader2, Pencil, Trash2, XCircle } from 'lucide-react';
import type { Vehicle } from '../../types';
import { isPreviewableImage } from '../../lib/upload';
import { useAppStore } from '../../store/useAppStore';
import { FilePick } from '../common/FilePick';
import { CarMakeModelSelect } from '../common/CarMakeModelSelect';
import { findTaxiCar, type CarBodyType } from '../../data/indiaTaxiCars';

export const VehicleDetailsView: React.FC<{
  car: Vehicle;
  onBack: () => void;
}> = ({ car, onBack }) => {
  const { updateVehicle, deleteVehicle } = useAppStore();
  const status = car.verificationStatus || 'pending_verification';

  const [editing, setEditing] = useState(false);
  const [bodyType, setBodyType] = useState<CarBodyType | ''>('');
  const [make, setMake] = useState(car.make || '');
  const [model, setModel] = useState(car.model || '');
  const [year, setYear] = useState(car.year ? String(car.year) : '');
  const [color, setColor] = useState(car.color || '');
  const [plate, setPlate] = useState(car.plate || '');
  const [seats, setSeats] = useState(car.seats ? String(car.seats) : '');
  const [fuelType, setFuelType] = useState(car.fuelType || '');
  const [rcNumber, setRcNumber] = useState(car.rcNumber || '');
  const [rcDocument, setRcDocument] = useState(car.rcDocument || '');
  const [insuranceDocument, setInsuranceDocument] = useState(car.insuranceDocument || '');
  const [ownerAadhaarFront, setOwnerAadhaarFront] = useState(car.ownerAadhaarFront || '');
  const [ownerAadhaarBack, setOwnerAadhaarBack] = useState(car.ownerAadhaarBack || '');
  const [ownerContactNumber, setOwnerContactNumber] = useState(car.ownerContactNumber || '');
  const [editError, setEditError] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleting, setDeleting] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const specs = [
    ['Number plate', car.plate],
    ['Make', car.make],
    ['Model', car.model],
    ['Year', car.year ? String(car.year) : '—'],
    ['Color', car.color || '—'],
    ['Seats', car.seats ? String(car.seats) : '—'],
    ['Fuel', car.fuelType || '—'],
    ['RC number', car.rcNumber || '—'],
    ['Owner contact', car.ownerContactNumber ? `+91 ${car.ownerContactNumber}` : '—'],
  ];

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving || !car.id) return;
    if (!plate.trim() || !make.trim() || !model.trim()) {
      setEditError('Enter make, model and number plate.');
      return;
    }
    if (!rcDocument) {
      setEditError('Upload the vehicle RC document.');
      return;
    }
    setEditError('');
    try {
      setSaving(true);
      await updateVehicle(car.id, {
        make,
        model,
        year: year ? Number(year) : undefined,
        color,
        plate,
        seats: seats ? Number(seats) : undefined,
        fuelType: fuelType as Vehicle['fuelType'],
        rcNumber,
        rcDocument,
        insuranceDocument,
        ownerAadhaarFront: ownerAadhaarFront || undefined,
        ownerAadhaarBack: ownerAadhaarBack || undefined,
        ownerContactNumber: ownerContactNumber || undefined,
      });
      setEditing(false);
    } catch (err: any) {
      setEditError(err?.message || 'Could not update vehicle.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!car.id) return;
    setDeleteError('');
    try {
      setDeleteBusy(true);
      await deleteVehicle(car.id);
      onBack();
    } catch (err: any) {
      setDeleteError(err?.message || 'Could not remove vehicle.');
      setDeleteBusy(false);
    }
  };

  if (editing) {
    return (
      <div className="space-y-3">
        <button type="button" onClick={() => setEditing(false)} className="text-xs font-extrabold text-[#F15A24]">
          ← Cancel edit
        </button>
        <form onSubmit={saveEdit} className="p-4 rounded-3xl bg-[#FAF6EE] border border-[#EBE5D8] space-y-2.5">
          <CarMakeModelSelect
            bodyType={bodyType}
            make={make}
            model={model}
            allowAnyBody
            onBodyType={setBodyType}
            onMake={setMake}
            onModel={(next) => {
              setModel(next);
              const match = findTaxiCar(make, next);
              if (match && !seats) setSeats(String(match.seats));
            }}
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              value={year}
              onChange={(e) => setYear(e.target.value)}
              type="number"
              placeholder="Year"
              className="px-3 py-2 rounded-xl bg-white border border-[#EBE5D8] text-xs font-bold"
            />
            <input
              value={color}
              onChange={(e) => setColor(e.target.value)}
              placeholder="Color"
              className="px-3 py-2 rounded-xl bg-white border border-[#EBE5D8] text-xs font-bold"
            />
            <input
              value={plate}
              onChange={(e) => setPlate(e.target.value)}
              placeholder="Number plate *"
              required
              className="px-3 py-2 rounded-xl bg-white border border-[#EBE5D8] text-xs font-bold"
            />
            <input
              value={seats}
              onChange={(e) => setSeats(e.target.value)}
              type="number"
              placeholder="Seats"
              className="px-3 py-2 rounded-xl bg-white border border-[#EBE5D8] text-xs font-bold"
            />
            <select
              value={fuelType}
              onChange={(e) => setFuelType(e.target.value)}
              className="px-3 py-2 rounded-xl bg-white border border-[#EBE5D8] text-xs font-bold"
            >
              <option value="">Fuel type</option>
              <option value="petrol">Petrol</option>
              <option value="diesel">Diesel</option>
              <option value="cng">CNG</option>
              <option value="electric">Electric</option>
              <option value="hybrid">Hybrid</option>
            </select>
            <input
              value={rcNumber}
              onChange={(e) => setRcNumber(e.target.value)}
              placeholder="RC number"
              className="px-3 py-2 rounded-xl bg-white border border-[#EBE5D8] text-xs font-bold"
            />
          </div>
          <FilePick label="RC document *" value={rcDocument} onChange={(url) => setRcDocument(url)} />
          <FilePick label="Insurance document" value={insuranceDocument} onChange={(url) => setInsuranceDocument(url)} />
          <input
            value={ownerContactNumber}
            onChange={(e) => setOwnerContactNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
            placeholder="Vehicle owner's contact number"
            className="w-full px-3 py-2 rounded-xl bg-white border border-[#EBE5D8] text-xs font-bold"
          />
          <FilePick
            label="Vehicle owner's Aadhaar (front)"
            value={ownerAadhaarFront}
            capture="environment"
            onChange={(url) => setOwnerAadhaarFront(url)}
          />
          <FilePick
            label="Vehicle owner's Aadhaar (back)"
            value={ownerAadhaarBack}
            capture="environment"
            onChange={(url) => setOwnerAadhaarBack(url)}
          />
          {editError && <p className="text-[11px] font-bold text-red-600 bg-red-50 p-2 rounded-xl">{editError}</p>}
          <p className="text-[10px] text-[#8A8478]">Editing resends this vehicle to admin for verification.</p>
          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 rounded-2xl brand-gradient text-white text-xs font-extrabold disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Saving…
              </>
            ) : (
              'Save changes'
            )}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <button type="button" onClick={onBack} className="text-xs font-extrabold text-[#F15A24]">
        ← My cars
      </button>

      <div className="rounded-3xl bg-[#FAF6EE] border border-[#EBE5D8] p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#F15A24] flex items-center gap-1">
              <Car className="w-3.5 h-3.5" /> Vehicle details
            </p>
            <h2 className="text-base font-black text-[#1C1C1C] mt-1">
              {car.make} {car.model}
            </h2>
            <p className="font-mono text-[11px] font-extrabold text-[#6B6B6B]">{car.plate}</p>
          </div>
          {status === 'verified' ? (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-extrabold bg-[#EBF7EE] text-[#00A86B] border border-[#BDE8C7]">
              <CheckCircle2 className="w-3 h-3" /> Verified
            </span>
          ) : status === 'rejected' ? (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-extrabold bg-red-50 text-red-600 border border-red-200">
              <XCircle className="w-3 h-3" /> Rejected
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-extrabold bg-amber-50 text-amber-700 border border-amber-200">
              <Clock className="w-3 h-3" /> Pending verification
            </span>
          )}
        </div>

        {status === 'pending_verification' && (
          <p className="text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-2xl p-2.5">
            Ride Bhai is reviewing this vehicle and RC. You will see Verified here after admin approval.
          </p>
        )}
        {status === 'rejected' && (
          <p className="text-[11px] font-bold text-red-600 bg-red-50 border border-red-100 rounded-2xl p-2.5">
            {car.rejectionReason || 'This vehicle was rejected. Update documents and contact Ride Bhai.'}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        {specs.map(([label, value]) => (
          <div key={label} className="rounded-2xl bg-white border border-[#EBE5D8] p-2.5">
            <p className="text-[10px] font-extrabold uppercase text-[#8A8478]">{label}</p>
            <p className="text-xs font-extrabold text-[#1C1C1C] mt-0.5 break-words">{value}</p>
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <p className="text-[10px] font-extrabold uppercase text-[#6B6B6B]">Documents</p>
        {car.rcDocument && isPreviewableImage(car.rcDocument) && (
          <div>
            <p className="text-[10px] font-extrabold text-[#8A8478] mb-1">RC</p>
            <img src={car.rcDocument} alt="RC" className="w-full max-h-56 object-contain rounded-2xl bg-[#FAF6EE] border border-[#EBE5D8]" />
          </div>
        )}
        {car.insuranceDocument && isPreviewableImage(car.insuranceDocument) && (
          <div>
            <p className="text-[10px] font-extrabold text-[#8A8478] mb-1">Insurance</p>
            <img
              src={car.insuranceDocument}
              alt="Insurance"
              className="w-full max-h-56 object-contain rounded-2xl bg-[#FAF6EE] border border-[#EBE5D8]"
            />
          </div>
        )}
        {car.ownerAadhaarFront && isPreviewableImage(car.ownerAadhaarFront) && (
          <div>
            <p className="text-[10px] font-extrabold text-[#8A8478] mb-1">Vehicle owner's Aadhaar (front)</p>
            <img
              src={car.ownerAadhaarFront}
              alt="Owner Aadhaar front"
              className="w-full max-h-56 object-contain rounded-2xl bg-[#FAF6EE] border border-[#EBE5D8]"
            />
          </div>
        )}
        {car.ownerAadhaarBack && isPreviewableImage(car.ownerAadhaarBack) && (
          <div>
            <p className="text-[10px] font-extrabold text-[#8A8478] mb-1">Vehicle owner's Aadhaar (back)</p>
            <img
              src={car.ownerAadhaarBack}
              alt="Owner Aadhaar back"
              className="w-full max-h-56 object-contain rounded-2xl bg-[#FAF6EE] border border-[#EBE5D8]"
            />
          </div>
        )}
        {!car.rcDocument && !car.insuranceDocument && !car.ownerAadhaarFront && !car.ownerAadhaarBack && (
          <p className="text-[11px] text-[#6B6B6B]">No documents attached.</p>
        )}
      </div>

      {car.id && (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="flex-1 py-2.5 rounded-2xl bg-[#F2EEE4] text-[#1C1C1C] text-xs font-extrabold flex items-center justify-center gap-1.5"
          >
            <Pencil className="w-3.5 h-3.5" /> Edit
          </button>
          <button
            type="button"
            onClick={() => {
              setDeleteError('');
              setDeleting(true);
            }}
            className="flex-1 py-2.5 rounded-2xl bg-red-50 text-red-600 text-xs font-extrabold flex items-center justify-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" /> Delete
          </button>
        </div>
      )}

      {deleting && (
        <div className="p-3 rounded-2xl bg-red-50 border border-red-200 space-y-2">
          <p className="text-[11px] font-bold text-red-700">
            Remove this vehicle from your account? Admin will still be able to see it was deleted by you.
          </p>
          {deleteError && <p className="text-[11px] font-bold text-red-700">{deleteError}</p>}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setDeleting(false)}
              className="flex-1 py-2 rounded-xl bg-white border border-red-200 text-[#1C1C1C] text-[11px] font-extrabold"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={confirmDelete}
              disabled={deleteBusy}
              className="flex-1 py-2 rounded-xl bg-red-600 text-white text-[11px] font-extrabold disabled:opacity-60 flex items-center justify-center gap-1.5"
            >
              {deleteBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Yes, delete'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
