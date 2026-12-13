import React, { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Users, CheckCircle2, AlertCircle } from 'lucide-react';
import { supabase } from '@/services/supabase/client';

export const InviteAcceptPage: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [invite, setInvite] = useState<{ email: string; role: string; status: string } | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    supabase
      .from('organization_invitations')
      .select('email, role, status')
      .eq('token', token)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error || !data) {
          setErrorMsg('Invitation link is invalid or has expired.');
        } else {
          setInvite(data);
        }
        setLoading(false);
      });
  }, [token]);

  const handleAccept = async () => {
    if (!token) return;
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) {
      navigate(`/login?redirect=/invite/${token}`);
      return;
    }
    const { error } = await supabase
      .from('organization_invitations')
      .update({ status: 'ACCEPTED', accepted_at: new Date().toISOString() })
      .eq('token', token);
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    setAccepted(true);
    setTimeout(() => navigate('/dashboard', { replace: true }), 1200);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-8 shadow-lg text-center space-y-5">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-[#EEF0FF] text-[#5B5BF6] flex items-center justify-center">
          <Users className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-bold text-slate-900">Team Workspace Invitation</h1>

        {loading ? (
          <p className="text-xs text-slate-500">Verifying invitation token...</p>
        ) : errorMsg ? (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center justify-center gap-2">
            <AlertCircle className="w-4 h-4" /> <span>{errorMsg}</span>
          </div>
        ) : accepted ? (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> <span>Invitation accepted! Redirecting...</span>
          </div>
        ) : invite ? (
          <div className="space-y-4">
            <p className="text-xs text-slate-600">
              Invited email: <strong className="text-slate-900">{invite.email}</strong>
              <br />
              Assigned role: <span className="capitalize font-semibold">{invite.role.replace('_', ' ')}</span>
            </p>
            <button
              type="button"
              onClick={handleAccept}
              className="w-full h-10 rounded-xl bg-[#5B5BF6] hover:bg-[#4A47E0] text-white text-xs font-bold cursor-pointer"
            >
              Accept Invitation &amp; Join Workspace
            </button>
          </div>
        ) : null}

        <Link to="/login" className="block text-xs font-semibold text-slate-500 hover:text-[#5B5BF6]">
          Back to Sign In
        </Link>
      </div>
    </div>
  );
};
