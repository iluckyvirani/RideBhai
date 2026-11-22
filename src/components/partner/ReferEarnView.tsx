import React, { useEffect, useState } from 'react';
import { Gift, Copy, Share2, CheckCircle2, Clock, IndianRupee, Users, ShieldCheck, ArrowLeft } from 'lucide-react';
import { api } from '../../lib/api';
import { shareListing } from '../../lib/share';

type ReferralEarning = {
  reason: 'kyc_verified' | 'plan_trial' | 'plan_standard';
  amount: number;
  status: 'pending' | 'paid';
  createdAt: string;
  paidAt?: string | null;
};

type ReferredUser = {
  id: string;
  name: string;
  phone: string;
  profileStatus: string;
  joinedAt: string;
  earnings: ReferralEarning[];
};

type ReferralData = {
  code: string | null;
  referredBy: { name: string; phone: string } | null;
  referrals: ReferredUser[];
  totals: { total: number; paid: number; pending: number };
};

const REASON_LABEL: Record<ReferralEarning['reason'], string> = {
  kyc_verified: 'Profile + KYC verified',
  plan_trial: 'Weekly / trial plan activated',
  plan_standard: 'Monthly / quarterly / yearly plan activated',
};

function maskPhone(phone?: string) {
  if (!phone || phone.length < 4) return phone || '';
  return `${phone.slice(0, 2)}••••${phone.slice(-2)}`;
}

interface ReferEarnViewProps {
  onBack: () => void;
}

export const ReferEarnView: React.FC<ReferEarnViewProps> = ({ onBack }) => {
  const [data, setData] = useState<ReferralData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api<ReferralData>('/me/referrals')
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch((err: any) => {
        if (!cancelled) setError(err?.message || 'Could not load your referrals.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const code = data?.code || '';
  // Google Play passes this `referrer` string through to the app on first open
  // via the Play Install Referrer API — the app reads it and can auto-fill the
  // code (e.g. by opening its webview at /?ref=CODE, which this site already
  // reads in CompleteProfileView). That first-open handoff happens in the
  // Android app itself, not here.
  const playStoreUrl = code
    ? `https://play.google.com/store/apps/details?id=com.ridebhai.vr&hl=en_IN&referrer=${encodeURIComponent(
        `ref_code=${code}`
      )}`
    : '';

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable, ignore */
    }
  };

  const shareCode = () => {
    shareListing({
      title: 'Join Ride Bhai with my referral code',
      text: `Join Ride Bhai using my referral code *${code}* and we both benefit! Download the app, and your code may auto-fill — if not, enter *${code}* when you complete your profile.`,
      url: playStoreUrl,
    });
  };

  return (
    <div className="space-y-3 pb-2 animate-fade-in">
      <button
        type="button"
        onClick={onBack}
        className="text-xs font-extrabold text-[#F15A24] inline-flex items-center gap-1.5 hover:underline"
      >
        <ArrowLeft className="w-4 h-4" /> Back to profile
      </button>

      <div className="p-4 rounded-3xl bg-[#1C1C1C] text-white">
        <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#FF7A45] flex items-center gap-1.5">
          <Gift className="w-3.5 h-3.5" /> Refer and Earn
        </p>
        <h2 className="text-lg font-black mt-1">Earn ₹200 to ₹500 per successful referral</h2>
        <div className="mt-3 space-y-1.5 text-[11px] text-white/80 font-semibold">
          <p>• ₹50 when your referral completes full profile with document verification</p>
          <p>• ₹200 extra when they activate a weekly/trial plan (₹99)</p>
          <p>• ₹500 extra when they activate any monthly, quarterly or yearly plan</p>
        </div>
        <p className="text-[10px] text-white/50 mt-3">
          Terms and conditions apply. Payouts are a manual bank transfer by Ride Bhai admin — there is no in-app
          wallet.
        </p>
      </div>

      {error && <p className="text-xs font-bold text-red-600 bg-red-50 p-3 rounded-2xl">{error}</p>}

      {loading ? (
        <div className="p-8 text-center rounded-3xl bg-white border border-[#EBE5D8] animate-pulse">
          <p className="text-xs font-bold text-[#6B6B6B]">Loading your referral details…</p>
        </div>
      ) : (
        data && (
          <>
            <div className="p-4 rounded-3xl bg-white border border-[#EBE5D8] shadow-card space-y-3">
              <p className="text-[10px] font-extrabold uppercase text-[#6B6B6B]">Your referral code</p>
              {code ? (
                <>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 px-3 py-2.5 rounded-xl bg-[#FAF6EE] border border-dashed border-[#F15A24] text-center">
                      <span className="text-base font-black tracking-wider text-[#F15A24]">{code}</span>
                    </div>
                    <button
                      type="button"
                      onClick={copyCode}
                      className="w-11 h-11 rounded-xl bg-[#FAF6EE] border border-[#EBE5D8] flex items-center justify-center shrink-0 active-press"
                      title="Copy code"
                    >
                      {copied ? (
                        <CheckCircle2 className="w-4 h-4 text-[#00A86B]" />
                      ) : (
                        <Copy className="w-4 h-4 text-[#1C1C1C]" />
                      )}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={shareCode}
                    className="w-full py-3 rounded-2xl brand-gradient text-white text-xs font-extrabold flex items-center justify-center gap-1.5 active-press"
                  >
                    <Share2 className="w-4 h-4" /> Share your code
                  </button>
                </>
              ) : (
                <p className="text-xs font-bold text-[#6B6B6B]">
                  Your code is generated once your profile is set up. Refresh in a moment.
                </p>
              )}
              {data.referredBy && (
                <p className="text-[11px] text-[#6B6B6B] font-bold flex items-center gap-1.5 pt-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#00A86B]" />
                  You were referred by {data.referredBy.name}
                </p>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="p-3 rounded-2xl bg-white border border-[#EBE5D8] text-center">
                <p className="text-[9px] font-extrabold uppercase text-[#6B6B6B]">Total earned</p>
                <p className="text-sm font-extrabold text-[#1C1C1C] flex items-center justify-center mt-0.5">
                  <IndianRupee className="w-3.5 h-3.5" />
                  {data.totals.total.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-[#EBF7F0] border border-[#B8E6CB] text-center">
                <p className="text-[9px] font-extrabold uppercase text-[#1B6B3A]">Paid</p>
                <p className="text-sm font-extrabold text-[#1B6B3A] flex items-center justify-center mt-0.5">
                  <IndianRupee className="w-3.5 h-3.5" />
                  {data.totals.paid.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-[#FFF0EB] border border-[#FFD8CB] text-center">
                <p className="text-[9px] font-extrabold uppercase text-[#F15A24]">Pending</p>
                <p className="text-sm font-extrabold text-[#F15A24] flex items-center justify-center mt-0.5">
                  <IndianRupee className="w-3.5 h-3.5" />
                  {data.totals.pending.toLocaleString('en-IN')}
                </p>
              </div>
            </div>

            <div>
              <p className="text-[11px] font-extrabold uppercase text-[#6B6B6B] mb-2 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" /> Your referrals ({data.referrals.length})
              </p>

              {data.referrals.length === 0 ? (
                <div className="p-6 text-center rounded-3xl bg-white border border-[#EBE5D8]">
                  <p className="text-xs font-bold text-[#6B6B6B]">
                    No referrals yet. Share your code to start earning.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {data.referrals.map((ref) => (
                    <div key={ref.id} className="p-3.5 rounded-2xl bg-white border border-[#EBE5D8]">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-extrabold text-[#1C1C1C]">{ref.name}</p>
                        <span className="text-[10px] font-bold text-[#9E9E9E]">{maskPhone(ref.phone)}</span>
                      </div>
                      {ref.earnings.length === 0 ? (
                        <p className="text-[11px] text-[#9E9E9E] font-semibold mt-1.5">
                          No earning yet — waiting on KYC or a plan activation.
                        </p>
                      ) : (
                        <div className="mt-2 space-y-1.5">
                          {ref.earnings.map((e, i) => (
                            <div key={i} className="flex items-center justify-between gap-2">
                              <span className="text-[11px] text-[#6B6B6B] font-bold">{REASON_LABEL[e.reason]}</span>
                              <span
                                className={`inline-flex items-center gap-1 text-[11px] font-extrabold ${
                                  e.status === 'paid' ? 'text-[#1B6B3A]' : 'text-[#F15A24]'
                                }`}
                              >
                                {e.status === 'paid' ? (
                                  <CheckCircle2 className="w-3 h-3" />
                                ) : (
                                  <Clock className="w-3 h-3" />
                                )}
                                ₹{e.amount} {e.status === 'paid' ? 'Paid' : 'Pending'}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )
      )}
    </div>
  );
};
