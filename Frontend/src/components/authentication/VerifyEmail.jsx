import React, { useState, useEffect, useRef } from "react";
import { useSearchParams, useNavigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import axios from "axios";
import { USER_API_ENDPOINT } from "@/utils/data";
import Navbar from "../components_lite/Navbar";
import { Button } from "../ui/button";
import { Loader2, ArrowLeft, ShieldCheck } from "lucide-react";

/**
 * VerifyEmail Component
 *
 * What it does: Renders the OTP verification code page.
 * Why it exists: Allows users to input the 6-digit OTP code received in their email.
 */
function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const email = searchParams.get("email") || "";
  const navigate = useNavigate();
  const location = useLocation();

  const storedDevOtp = sessionStorage.getItem("verifyEmailDevOtp");
  const storedEmailSent = sessionStorage.getItem("verifyEmailEmailSent");

  const [devOtp, setDevOtp] = useState(location.state?.devOtp ?? storedDevOtp ?? null);
  const [emailWasSent, setEmailWasSent] = useState(
    location.state?.emailSent !== false && storedEmailSent !== "false"
  );
  const [autoResendRequested, setAutoResendRequested] = useState(
    location.state?.sendNewOtp === true
  );

  // Preserve dev OTP / email state across refreshes
  useEffect(() => {
    if (location.state?.devOtp) {
      sessionStorage.setItem("verifyEmailDevOtp", location.state.devOtp);
      setDevOtp(location.state.devOtp);
    }
    if (location.state?.emailSent !== undefined) {
      sessionStorage.setItem("verifyEmailEmailSent", String(location.state.emailSent));
      setEmailWasSent(location.state.emailSent !== false);
    }
    if (location.state?.sendNewOtp) {
      setAutoResendRequested(true);
    }
  }, [location.state]);

  // Clear storage after successful verification
  const clearStoredVerifyState = () => {
    sessionStorage.removeItem("verifyEmailDevOtp");
    sessionStorage.removeItem("verifyEmailEmailSent");
  };

  // State to manage the 6 digit verification code as an array of strings
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  // Countdown timer state for rate-limiting OTP resends
  const [countdown, setCountdown] = useState(30);

  // Ref array for the 6 input elements to control focus behavior programmatically
  const inputRefs = useRef([]);

  // Setup countdown effect
  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  // Handle single digit input value changes
  const handleInputChange = (index, value) => {
    // Only accept numeric inputs
    if (value && !/^\d$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input field if typing a digit
    if (value && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  // Handle backspace key press to clear and shift focus left
  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace") {
      if (!otp[index] && index > 0) {
        // Focus the previous field if current field is empty
        inputRefs.current[index - 1].focus();
      }
    }
  };

  // Handle pasting code (e.g. standard user copy-pasting from their email)
  const handlePaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData("text").trim();
    
    // Check if pasted value is a numeric 6-digit string
    if (/^\d{6}$/.test(pasteData)) {
      const pasteArray = pasteData.split("");
      setOtp(pasteArray);
      // Focus on the last block
      inputRefs.current[5].focus();
    }
  };

  // Submit OTP handler
  const handleVerify = async (e) => {
    if (e) e.preventDefault();

    const otpCode = otp.join("");
    if (otpCode.length !== 6) {
      toast.error("Please enter a complete 6-digit verification code.");
      return;
    }

    try {
      setLoading(true);
      const res = await axios.post(`${USER_API_ENDPOINT}/verify-email`, {
        email,
        otp: otpCode,
      }, {
        headers: { "Content-Type": "application/json" },
        withCredentials: true,
      });

      if (res.data.success) {
        clearStoredVerifyState();
        toast.success(res.data.message || "Email verified successfully!");
        navigate("/login");
      }
    } catch (error) {
      console.error(error);
      const msg = error.response?.data?.message || "Invalid or expired verification code.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP handler
  const handleResend = async (force = false) => {
    if (!force && countdown > 0) return;

    try {
      setResending(true);
      const res = await axios.post(`${USER_API_ENDPOINT}/resend-otp`, {
        email,
      }, {
        headers: { "Content-Type": "application/json" },
        withCredentials: true,
      });

      if (res.data.success) {
        toast.success(res.data.message || "A new verification code has been sent.");
        setEmailWasSent(true);
        if (res.data.devOtp) {
          setDevOtp(res.data.devOtp);
          sessionStorage.setItem("verifyEmailDevOtp", res.data.devOtp);
        }
        setCountdown(30);
        setOtp(["", "", "", "", "", ""]);
        inputRefs.current[0]?.focus();
      }
    } catch (error) {
      console.error(error);
      const msg = error.response?.data?.message || "Failed to resend verification code.";
      toast.error(msg);
    } finally {
      setResending(false);
    }
  };

  // Auto-verify once all 6 blocks are filled
  useEffect(() => {
    if (otp.every((val) => val !== "")) {
      handleVerify();
    }
  }, [otp]);

  // Automatically request a fresh OTP when redirected from login
  useEffect(() => {
    if (autoResendRequested && email) {
      handleResend(true);
      setAutoResendRequested(false);
    }
  }, [autoResendRequested, email]);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50/50">
      <Navbar />
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white rounded-2xl p-8 shadow-2xl border border-gray-100 transform transition-all hover:scale-[1.01]">
          {/* Back button */}
          <button
            onClick={() => navigate("/login")}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 transition-colors mb-6 group cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
            Back to login
          </button>

          {/* Heading */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-blue-50 text-blue-600 mb-4">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-extrabold text-gray-900">Verify your email</h1>
            <p className="text-gray-500 text-sm mt-2">
              We've sent a 6-digit verification code to
            </p>
            <p className="text-gray-900 font-bold text-sm mt-1 select-all">
              {email}
            </p>
          </div>

          {devOtp && (
            <div className="mb-6 rounded-xl border-2 border-amber-300 bg-amber-50 p-4 text-center">
              <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">
                Development code (email not configured)
              </p>
              <p className="mt-2 text-3xl font-extrabold tracking-[0.3em] text-amber-900">
                {devOtp}
              </p>
              <p className="mt-2 text-xs text-amber-700">
                Use this code to verify. Configure EMAIL_USER and EMAIL_PASS in Backend/.env for real emails.
              </p>
            </div>
          )}

          {emailWasSent && !devOtp && (
            <p className="mb-6 rounded-lg bg-blue-50 px-4 py-3 text-center text-xs text-blue-700">
              Check your inbox and Spam/Promotions folder. The email may take 1–2 minutes to arrive.
            </p>
          )}

          <form onSubmit={handleVerify} className="space-y-6">
            {/* 6 Digit Inputs */}
            <div>
              <div className="flex justify-between gap-2 max-w-xs mx-auto" onPaste={handlePaste}>
                {otp.map((digit, idx) => (
                  <input
                    key={idx}
                    type="text"
                    maxLength={1}
                    value={digit}
                    ref={(el) => (inputRefs.current[idx] = el)}
                    onChange={(e) => handleInputChange(idx, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(idx, e)}
                    className="w-11 h-12 text-center text-xl font-bold bg-gray-50 border-2 border-gray-200 rounded-lg focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                  />
                ))}
              </div>
            </div>

            {/* Verify Button */}
            {loading ? (
              <Button disabled className="w-full h-11 bg-blue-600 text-white rounded-lg flex items-center justify-center transition-all opacity-80">
                <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Verifying...
              </Button>
            ) : (
              <Button type="submit" className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-lg shadow-blue-200 transition-all active:scale-95 cursor-pointer">
                Verify Address
              </Button>
            )}

            {/* Resend Option */}
            <div className="text-center pt-4 border-t border-gray-100">
              <p className="text-sm text-gray-500">
                Didn't receive the email?{" "}
                {countdown > 0 ? (
                  <span className="font-semibold text-gray-400 ml-1">
                    Resend in {countdown}s
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={resending}
                    onClick={handleResend}
                    className="text-blue-600 font-bold hover:underline ml-1 cursor-pointer disabled:opacity-55"
                  >
                    {resending ? "Sending..." : "Resend Code"}
                  </button>
                )}
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default VerifyEmail;
