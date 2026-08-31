import React, { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import axios from "axios";
import { USER_API_ENDPOINT } from "@/utils/data";
import Navbar from "../components_lite/Navbar";
import { Button } from "../ui/button";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Loader2, ArrowLeft, KeyRound } from "lucide-react";

/**
 * ForgotPassword Component
 *
 * What it does: Two-step flow —
 *   Step 1: User enters email → backend sends a 6-digit OTP.
 *   Step 2: User enters OTP → on success navigate to /reset-password?token=...
 */
function ForgotPassword() {
  const navigate = useNavigate();

  // ── Local State ────────────────────────────────────────────────────────────
  const [step, setStep] = useState(1);             // 1 = enter email, 2 = enter OTP
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const inputRefs = useRef([]);

  // Countdown timer
  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  // ── Step 1: Send OTP to email ──────────────────────────────────────────────
  const handleSendOTP = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error("Please enter your email address.");
      return;
    }
    try {
      setLoading(true);
      const res = await axios.post(`${USER_API_ENDPOINT}/forgot-password`, { email }, {
        headers: { "Content-Type": "application/json" },
        withCredentials: true,
      });

      if (res.data.success) {
        toast.success(res.data.message);
        setStep(2);
        setCountdown(30);
      }
    } catch (error) {
      const data = error.response?.data;
      if (data?.waitSeconds) {
        setCountdown(data.waitSeconds);
        setStep(2);
      }
      toast.error(data?.message || "Failed to send reset code. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ── OTP Input Handlers ─────────────────────────────────────────────────────
  const handleInputChange = (index, value) => {
    if (value && !/^\d$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData("text").trim();
    if (/^\d{6}$/.test(pasteData)) {
      const pasteArray = pasteData.split("");
      setOtp(pasteArray);
      inputRefs.current[5].focus();
    }
  };

  // ── Step 2: Verify OTP ─────────────────────────────────────────────────────
  const handleVerifyOTP = async (e) => {
    if (e) e.preventDefault();
    const otpCode = otp.join("");
    if (otpCode.length !== 6) {
      toast.error("Please enter a complete 6-digit code.");
      return;
    }
    try {
      setLoading(true);
      const res = await axios.post(`${USER_API_ENDPOINT}/verify-forgot-otp`, {
        email,
        otp: otpCode,
      }, {
        headers: { "Content-Type": "application/json" },
        withCredentials: true,
      });

      if (res.data.success) {
        toast.success("Code verified! Please set your new password.");
        navigate(`/reset-password?token=${encodeURIComponent(res.data.resetToken)}`);
      }
    } catch (error) {
      const msg = error.response?.data?.message || "Invalid or expired code.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  // Auto-verify once all 6 OTP fields are filled
  useEffect(() => {
    if (step === 2 && otp.every((val) => val !== "")) {
      handleVerifyOTP();
    }
  }, [otp]);

  // ── Resend OTP ─────────────────────────────────────────────────────────────
  const handleResend = async () => {
    if (countdown > 0) return;
    try {
      setResending(true);
      const res = await axios.post(`${USER_API_ENDPOINT}/forgot-password`, { email }, {
        headers: { "Content-Type": "application/json" },
        withCredentials: true,
      });
      if (res.data.success) {
        toast.success("A new reset code has been sent.");
        setCountdown(30);
        setOtp(["", "", "", "", "", ""]);
        if (inputRefs.current[0]) inputRefs.current[0].focus();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to resend code.");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50/50">
      <Navbar />
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white rounded-2xl p-8 shadow-2xl border border-gray-100 transform transition-all hover:scale-[1.01]">

          {/* Back button */}
          <button
            onClick={() => step === 1 ? navigate("/login") : setStep(1)}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 transition-colors mb-6 group cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
            {step === 1 ? "Back to login" : "Change email"}
          </button>

          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-rose-50 text-rose-500 mb-4">
              <KeyRound className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-extrabold text-gray-900">
              {step === 1 ? "Forgot your password?" : "Enter reset code"}
            </h1>
            <p className="text-gray-500 text-sm mt-2">
              {step === 1
                ? "Enter your email and we'll send you a 6-digit reset code."
                : (
                  <>
                    We sent a reset code to <strong className="text-gray-900">{email}</strong>
                  </>
                )
              }
            </p>
          </div>

          {/* ── STEP 1: Email Form ── */}
          {step === 1 && (
            <form onSubmit={handleSendOTP} className="space-y-5">
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-700">Email Address</Label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  autoComplete="email"
                  required
                  className="h-11 rounded-lg border-gray-200 focus:ring-2 focus:ring-blue-500 transition-all"
                />
              </div>

              {loading ? (
                <Button disabled className="w-full h-11 bg-blue-600 text-white rounded-lg flex items-center justify-center transition-all opacity-80">
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Sending code...
                </Button>
              ) : (
                <Button type="submit" className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-lg shadow-blue-200 transition-all active:scale-95 cursor-pointer">
                  Send Reset Code
                </Button>
              )}

              <div className="text-center pt-4 border-t border-gray-100">
                <p className="text-sm text-gray-500">
                  Remembered your password?{" "}
                  <Link to="/login" className="text-blue-600 font-bold hover:underline ml-1">Sign in</Link>
                </p>
              </div>
            </form>
          )}

          {/* ── STEP 2: OTP Form ── */}
          {step === 2 && (
            <form onSubmit={handleVerifyOTP} className="space-y-6">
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
                      className="w-11 h-12 text-center text-xl font-bold bg-gray-50 border-2 border-gray-200 rounded-lg focus:bg-white focus:border-rose-500 focus:ring-2 focus:ring-rose-100 outline-none transition-all"
                    />
                  ))}
                </div>
              </div>

              {loading ? (
                <Button disabled className="w-full h-11 bg-blue-600 text-white rounded-lg flex items-center justify-center transition-all opacity-80">
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Verifying...
                </Button>
              ) : (
                <Button type="submit" className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-lg shadow-blue-200 transition-all active:scale-95 cursor-pointer">
                  Verify Code
                </Button>
              )}

              <div className="text-center pt-4 border-t border-gray-100">
                <p className="text-sm text-gray-500">
                  Didn't receive the code?{" "}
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
          )}

        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
