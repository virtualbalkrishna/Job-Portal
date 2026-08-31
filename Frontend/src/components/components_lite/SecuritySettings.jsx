import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "sonner";
import { useDispatch, useSelector } from "react-redux";
import { setUser } from "@/redux/authSlice";
import { USER_API_ENDPOINT } from "@/utils/data";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog";
import { ShieldCheck, Eye, EyeOff, ScanFace, KeyRound, CheckCircle2, XCircle, ToggleLeft, ToggleRight, Loader2 } from "lucide-react";
import WebcamCaptureModal from "./WebcamCaptureModal";

/**
 * SecuritySettings modal
 * Lets any logged-in user:
 *  1. Change their password (current → new)
 *  2. Register / re-scan their biometric face reference
 *  3. Enable / disable Face Lock on the login page
 */
export default function SecuritySettings({ open, setOpen, initialTab = "password" }) {
    const dispatch = useDispatch();
    const { user } = useSelector((store) => store.auth);

    // ── active tab ────────────────────────────────────────────────────────────
    const [tab, setTab] = useState(initialTab); // "password" | "facelock"

    useEffect(() => {
        if (open) {
            setTab(initialTab);
        }
    }, [open, initialTab]);

    // ── Change Password form state ────────────────────────────────────────────
    const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [pwLoading, setPwLoading] = useState(false);

    // ── Face Lock state ───────────────────────────────────────────────────────
    const [isCamOpen, setIsCamOpen] = useState(false);
    const [faceLoading, setFaceLoading] = useState(false);

    const faceScanRegistered = !!(user?.profile?.hasFaceScan ?? user?.profile?.faceScan);
    const faceLockEnabled    = !!(user?.profile?.faceLockEnabled);

    // ─────────────────────────────────────────────────────────────────────────
    // Password handlers
    // ─────────────────────────────────────────────────────────────────────────
    const handlePwChange = (e) => setPwForm({ ...pwForm, [e.target.name]: e.target.value });

    // Password strength helper
    const getStrength = (pw) => {
        if (!pw) return null;
        let score = 0;
        if (pw.length >= 8)   score++;
        if (/[A-Z]/.test(pw)) score++;
        if (/[0-9]/.test(pw)) score++;
        if (/[^A-Za-z0-9]/.test(pw)) score++;
        if (score <= 1) return { label: "Weak",   color: "#ef4444", pct: 25  };
        if (score === 2) return { label: "Fair",   color: "#f59e0b", pct: 50  };
        if (score === 3) return { label: "Good",   color: "#3b82f6", pct: 75  };
        return              { label: "Strong", color: "#22c55e", pct: 100 };
    };

    const strength = getStrength(pwForm.newPassword);
    const passwordsMatch = pwForm.newPassword && pwForm.confirmPassword && pwForm.newPassword === pwForm.confirmPassword;

    const handleChangePassword = async (e) => {
        e.preventDefault();
        if (!pwForm.currentPassword || !pwForm.newPassword || !pwForm.confirmPassword) {
            return toast.error("Please fill in all password fields.");
        }
        if (pwForm.newPassword.length < 6) {
            return toast.error("New password must be at least 6 characters.");
        }
        if (pwForm.newPassword !== pwForm.confirmPassword) {
            return toast.error("New passwords do not match.");
        }
        try {
            setPwLoading(true);
            const res = await axios.post(`${USER_API_ENDPOINT}/change-password`, {
                currentPassword: pwForm.currentPassword,
                newPassword: pwForm.newPassword,
            }, { withCredentials: true });

            if (res.data.success) {
                toast.success(res.data.message);
                setPwForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
                setOpen(false);
            }
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to change password.");
        } finally {
            setPwLoading(false);
        }
    };

    // ─────────────────────────────────────────────────────────────────────────
    // Face Lock handlers
    // ─────────────────────────────────────────────────────────────────────────
    const handleFaceCapture = async (base64Image) => {
        try {
            setFaceLoading(true);
            const toastId = toast.loading("Saving biometric face signature…");
            const res = await axios.post(`${USER_API_ENDPOINT}/facelock/register`, { faceScan: base64Image }, {
                headers: { "Content-Type": "application/json" },
                withCredentials: true,
            });
            if (res.data.success) {
                dispatch(setUser(res.data.user));
                toast.success(res.data.message, { id: toastId });
            }
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to register face signature.");
        } finally {
            setFaceLoading(false);
        }
    };

    const handleToggleFaceLock = async () => {
        try {
            setFaceLoading(true);
            const newState = !faceLockEnabled;
            const toastId = toast.loading(newState ? "Enabling Face Lock…" : "Disabling Face Lock…");
            const res = await axios.post(`${USER_API_ENDPOINT}/facelock/toggle`, { enabled: newState }, {
                headers: { "Content-Type": "application/json" },
                withCredentials: true,
            });
            if (res.data.success) {
                dispatch(setUser(res.data.user));
                toast.success(res.data.message, { id: toastId });
            }
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to toggle Face Lock.");
        } finally {
            setFaceLoading(false);
        }
    };

    // ─────────────────────────────────────────────────────────────────────────
    // Render
    // ─────────────────────────────────────────────────────────────────────────
    return (
        <>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent
                    className="max-w-md w-full max-h-[90vh] overflow-y-auto rounded-2xl p-0 border-0 shadow-2xl z-[100]"
                    aria-describedby={undefined}
                >
                    {/* ── Header ───────────────────────────────────────────── */}
                    <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-5 flex items-center gap-3">
                        <div className="bg-white/20 rounded-full p-2">
                            <ShieldCheck className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <DialogTitle className="text-white font-bold text-lg leading-none">
                                Security &amp; Sign-in
                            </DialogTitle>
                            <p className="text-blue-100 text-xs mt-0.5">Manage your password and biometric access</p>
                        </div>
                    </div>

                    {/* ── Tabs ─────────────────────────────────────────────── */}
                    <div className="flex border-b border-gray-100 bg-gray-50">
                        <button
                            onClick={() => setTab("password")}
                            className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold transition-all
                                ${tab === "password"
                                    ? "border-b-2 border-blue-600 text-blue-600 bg-white"
                                    : "text-gray-500 hover:text-gray-700"}`}
                        >
                            <KeyRound className="h-4 w-4" />
                            Change Password
                        </button>
                        <button
                            onClick={() => setTab("facelock")}
                            className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold transition-all
                                ${tab === "facelock"
                                    ? "border-b-2 border-blue-600 text-blue-600 bg-white"
                                    : "text-gray-500 hover:text-gray-700"}`}
                        >
                            <ScanFace className="h-4 w-4" />
                            Face Lock
                        </button>
                    </div>

                    {/* ── Tab: Change Password ─────────────────────────────── */}
                    {tab === "password" && (
                        <form onSubmit={handleChangePassword} className="px-6 py-5 space-y-4">
                            {/* Current Password */}
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Current Password</label>
                                <div className="relative">
                                    <input
                                        type={showCurrent ? "text" : "password"}
                                        name="currentPassword"
                                        value={pwForm.currentPassword}
                                        onChange={handlePwChange}
                                        placeholder="Enter your current password"
                                        className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 transition bg-gray-50"
                                    />
                                    <button type="button" onClick={() => setShowCurrent(v => !v)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                                        {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </button>
                                </div>
                            </div>

                            {/* New Password */}
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 mb-1.5">New Password</label>
                                <div className="relative">
                                    <input
                                        type={showNew ? "text" : "password"}
                                        name="newPassword"
                                        value={pwForm.newPassword}
                                        onChange={handlePwChange}
                                        placeholder="At least 6 characters"
                                        className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 transition bg-gray-50"
                                    />
                                    <button type="button" onClick={() => setShowNew(v => !v)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                                        {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </button>
                                </div>

                                {/* Strength meter */}
                                {strength && (
                                    <div className="mt-2">
                                        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                            <div
                                                className="h-full rounded-full transition-all duration-300"
                                                style={{ width: `${strength.pct}%`, background: strength.color }}
                                            />
                                        </div>
                                        <p className="text-[11px] mt-1 font-semibold" style={{ color: strength.color }}>
                                            {strength.label}
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Confirm Password */}
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Confirm New Password</label>
                                <div className="relative">
                                    <input
                                        type={showConfirm ? "text" : "password"}
                                        name="confirmPassword"
                                        value={pwForm.confirmPassword}
                                        onChange={handlePwChange}
                                        placeholder="Repeat new password"
                                        className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 transition bg-gray-50"
                                    />
                                    <button type="button" onClick={() => setShowConfirm(v => !v)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                                        {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </button>
                                    {/* Match indicator */}
                                    {pwForm.confirmPassword && (
                                        <div className="absolute right-9 top-1/2 -translate-y-1/2">
                                            {passwordsMatch
                                                ? <CheckCircle2 className="h-4 w-4 text-green-500" />
                                                : <XCircle className="h-4 w-4 text-red-400" />}
                                        </div>
                                    )}
                                </div>
                                {pwForm.confirmPassword && !passwordsMatch && (
                                    <p className="text-[11px] text-red-400 mt-1">Passwords do not match</p>
                                )}
                            </div>

                            {/* Forgot password link */}
                            <p className="text-xs text-gray-500">
                                Forgot your current password?{" "}
                                <a href="/forgot-password" className="text-blue-600 font-semibold hover:underline">
                                    Reset via email
                                </a>
                            </p>

                            <button
                                type="submit"
                                disabled={pwLoading}
                                className="w-full h-10 bg-blue-600 hover:bg-blue-700 disabled:opacity-70 text-white font-bold text-sm rounded-xl shadow transition flex items-center justify-center gap-2"
                            >
                                {pwLoading ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</> : "Update Password"}
                            </button>
                        </form>
                    )}

                    {/* ── Tab: Face Lock ───────────────────────────────────── */}
                    {tab === "facelock" && (
                        <div className="px-6 py-5 space-y-5">
                            {/* Status banner */}
                            <div className={`rounded-xl p-4 flex items-start gap-3 ${faceScanRegistered ? "bg-green-50 border border-green-100" : "bg-amber-50 border border-amber-100"}`}>
                                <div className={`mt-0.5 flex-shrink-0 rounded-full p-1.5 ${faceScanRegistered ? "bg-green-100" : "bg-amber-100"}`}>
                                    <ScanFace className={`h-4 w-4 ${faceScanRegistered ? "text-green-600" : "text-amber-600"}`} />
                                </div>
                                <div>
                                    <p className={`text-sm font-semibold ${faceScanRegistered ? "text-green-700" : "text-amber-700"}`}>
                                        {faceScanRegistered ? "Face signature registered" : "No face signature yet"}
                                    </p>
                                    <p className={`text-xs mt-0.5 ${faceScanRegistered ? "text-green-600" : "text-amber-600"}`}>
                                        {faceScanRegistered
                                            ? "You can enable Face Lock to skip password entry on login."
                                            : "Scan your face once to enable one-tap biometric login."}
                                    </p>
                                </div>
                            </div>

                            {/* Scan / re-scan button */}
                            <button
                                onClick={() => setIsCamOpen(true)}
                                disabled={faceLoading}
                                className="w-full flex items-center justify-center gap-2 h-11 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-70 text-white font-bold text-sm rounded-xl shadow transition"
                            >
                                <ScanFace className="h-4 w-4" />
                                {faceScanRegistered ? "Re-scan Face" : "Setup Face Lock"}
                            </button>

                            {/* Enable / disable toggle — only show if face is registered */}
                            {faceScanRegistered && (
                                <div className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3 border border-gray-100">
                                    <div>
                                        <p className="text-sm font-semibold text-gray-800">Face Lock Autologin</p>
                                        <p className="text-xs text-gray-500 mt-0.5">
                                            {faceLockEnabled
                                                ? "Enabled — you can skip password on login."
                                                : "Currently disabled. Enable to use face autologin."}
                                        </p>
                                    </div>
                                    <button
                                        onClick={handleToggleFaceLock}
                                        disabled={faceLoading}
                                        aria-label="Toggle Face Lock"
                                        className="flex-shrink-0 ml-3 transition-transform hover:scale-105 disabled:opacity-60"
                                    >
                                        {faceLockEnabled
                                            ? <ToggleRight className="h-8 w-8 text-blue-600" />
                                            : <ToggleLeft  className="h-8 w-8 text-gray-400" />}
                                    </button>
                                </div>
                            )}

                            {/* How it works */}
                            <div className="bg-blue-50 rounded-xl px-4 py-3 border border-blue-100">
                                <p className="text-xs font-semibold text-blue-700 mb-1.5">How Face Lock works</p>
                                <ul className="text-xs text-blue-600 space-y-1 list-disc list-inside">
                                    <li>Your face is stored securely on our server.</li>
                                    <li>On login, enter your email, then click "Sign In with Face Lock".</li>
                                    <li>Our AI compares your live scan to your saved reference.</li>
                                    <li>You can disable or re-scan at any time from this screen.</li>
                                </ul>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Webcam scanner for face registration */}
            <WebcamCaptureModal
                isOpen={isCamOpen}
                onClose={() => setIsCamOpen(false)}
                onCapture={handleFaceCapture}
                title="Register Your Face Signature"
            />
        </>
    );
}
