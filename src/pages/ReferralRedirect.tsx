import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";

const ReferralRedirect = () => {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();

  useEffect(() => {
    const trackAndRedirect = async () => {
      if (!code) {
        navigate("/register", { replace: true });
        return;
      }

      try {
        // Store the referral code in localStorage
        localStorage.setItem("referrer_code", code.toUpperCase());

        // Track the visit via edge function
        await supabase.functions.invoke("track-referral-visit", {
          body: { code: code.toUpperCase() },
        });
      } catch (error) {
        console.error("Error tracking referral visit:", error);
      }

      // Redirect to register page with ref parameter
      navigate(`/register?ref=${code}`, { replace: true });
    };

    trackAndRedirect();
  }, [code, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Loader2 className="w-8 h-8 animate-spin text-primary" />
    </div>
  );
};

export default ReferralRedirect;
