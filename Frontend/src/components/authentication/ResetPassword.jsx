import React, { useState, useEffect } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import axios from "axios";
import { USER_API_ENDPOINT } from "@/utils/data";
import Navbar from "../components_lite/Navbar";
import { Button } from "../ui/button";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Loader2, Eye, EyeOff, ShieldCheck } from "lucide-react";

/**
 * ResetPassword Component
 *
 * What it does: Accepts a signed reset token from the URL query string,
 * then lets the user choose a new password with a strength indicator.
 */
function ResetPassword() {
  const [searchParams] = useSearchParams();
  const resetToken = searchParams.get("token") || "";
  const navigate = useNavigate();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [strength, setStrength] = useState(0); // 0-5

  // Redirect if there's no token in URL (direct navigation or expired link)
  useEffect(() => {
    if (!resetToken) {
      toast.error("Invalid or missing reset link. Please request a new one.");
      navigate("/forgot-password");
    }
  }, [resetToken, navigate]);

  // Calculate password strength whenever newPassword changes
  useEffect(() => {
    let score = 0;
    if (newPassword.length >= 8)  score++;
    if (/[a-z]/.test(newPassword)) score++;
    if (/[A-Z]/.test(newPassword)) score++;
    if (/\d/.test(newPassword))   score++;
    if (/[\W_]/.test(newPassword)) score++;
    setStrength(score);
  }, [newPassword]);

  const getStrengthLabel = () => {
    if (strength === 0) return { text: "", color: "" };
    if (strength <= 2)  return { text: "Weak", color: "bg-red-400" };
    if (strength <= 3)  return { text: "Fair", color: "bg-amber-400" };
    if (strength === 4) return { text: "Good", color: "bg-blue-400" };
    return                    { text: "Strong", color: "bg-green-500" };
  };

  const { text: strengthText, color: strengthColor } = getStrengthLabel();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    if (strength < 4) {
      toast.error("Please choose a stronger password.");
      return;
    }

    try {
      setLoading(true);
      const res = await axios.post(`${USER_API_ENDPOINT}/reset-password`, {
        resetToken,
        newPassword,
      }, {
        headers: { "Content-Type": "application/json" },
        withCredentials: true,
      });

      if (res.data.success) {
        toast.success(res.data.message || "Password reset successfully!");
        navigate("/login");
      }
    } catch (error) {
      const msg = error.response?.data?.message || "Failed to reset password. Link may have expired.";
      toast.error(msg);
      if (error.response?.status === 401) {
        navigate("/forgot-password");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50/50">
      <Navbar />
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white rounded-2xl p-8 shadow-2xl border border-gray-100 transform transition-all hover:scale-[1.01]">

          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-green-50 text-green-600 mb-4">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-extrabold text-gray-900">Set new password</h1>
            <p className="text-gray-500 text-sm mt-2">
              Choose a strong password to protect your account.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* New Password */}
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-gray-700">New Password</Label>
              <div className="relative">
                <Input
                  type={showNew ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  autoComplete="new-password"
                  required
                  className="h-11 rounded-lg border-gray-200 focus:ring-2 focus:ring-blue-500 transition-all pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {/* Password strength bar */}
              {newPassword.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex gap-1 h-1">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div
                        key={i}
                        className={`flex-1 rounded-full transition-all duration-300 ${
                          i <= strength ? strengthColor : "bg-gray-100"
                        }`}
                      />
                    ))}
                  </div>
                  {strengthText && (
                    <p className={`text-xs font-semibold ${
                      strength <= 2 ? "text-red-500" :
                      strength <= 3 ? "text-amber-500" :
                      strength === 4 ? "text-blue-500" : "text-green-600"
                    }`}>
                      {strengthText} password
                    </p>
                  )}
                </div>
              )}

              <p className="text-xs text-gray-400">
                Must contain uppercase, lowercase, number and special character.
              </p>
            </div>

            {/* Confirm Password */}
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-gray-700">Confirm Password</Label>
              <div className="relative">
                <Input
                  type={showConfirm ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat your password"
                  autoComplete="new-password"
                  required
                  className={`h-11 rounded-lg border-gray-200 focus:ring-2 focus:ring-blue-500 transition-all pr-10 ${
                    confirmPassword && newPassword !== confirmPassword
                      ? "border-red-400 focus:ring-red-200"
                      : confirmPassword && newPassword === confirmPassword
                      ? "border-green-400 focus:ring-green-200"
                      : ""
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {confirmPassword && newPassword !== confirmPassword && (
                <p className="text-xs text-red-500 font-medium">Passwords do not match.</p>
              )}
              {confirmPassword && newPassword === confirmPassword && (
                <p className="text-xs text-green-600 font-medium">✓ Passwords match!</p>
              )}
            </div>

            {/* Submit Button */}
            {loading ? (
              <Button disabled className="w-full h-11 bg-blue-600 text-white rounded-lg flex items-center justify-center transition-all opacity-80">
                <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Resetting...
              </Button>
            ) : (
              <Button
                type="submit"
                className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-lg shadow-blue-200 transition-all active:scale-95 cursor-pointer"
              >
                Reset Password
              </Button>
            )}

            <div className="text-center pt-4 border-t border-gray-100">
              <p className="text-sm text-gray-500">
                Back to{" "}
                <Link to="/login" className="text-blue-600 font-bold hover:underline ml-1">Sign In</Link>
              </p>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
}

export default ResetPassword;
