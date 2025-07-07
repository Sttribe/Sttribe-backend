import { ReferralProgram } from "../components/referral-program";
import { useAuth } from "../hooks/useAuth";

export default function Referrals() {
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <ReferralProgram userId={user.id} />
    </div>
  );
}