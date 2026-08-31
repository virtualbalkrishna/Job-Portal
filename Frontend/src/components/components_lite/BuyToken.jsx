import React, { useState, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Check, ShieldCheck, ChevronRight, Loader2, Sparkles,
  Building2, Upload, X, FileImage, FileText, QrCode,
  Smartphone, Copy, CheckCircle2, ArrowLeft
} from "lucide-react";
import { toast } from "sonner";
import axios from "axios";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { TOKEN_API_ENDPOINT } from "@/utils/data";
import { setUser } from "@/redux/authSlice";

// ─── Payment QR Data ──────────────────────────────────────────────────────────
// Your actual payment details (shown on QR screens users scan to pay)
const PAYMENT_ACCOUNTS = {
  khalti: {
    name: "Balkrishna Thami",
    number: "9843350365",
    label: "Khalti Wallet",
    color: "#5c2d91",
    bgColor: "#f3f0f9",
    // Use a real QR code generator URL with your Khalti number embedded
    qrUrl: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=khalti%3A%2F%2Fpay%3Fphone%3D9843350365%26name%3DBalkrishna%2520Thami`,
    instructions: "Open Khalti app → Scan QR or enter number 9843350365 → Enter amount → Pay"
  },
  laxmiSunrise: {
    name: "BALKRISHNA THAMI",
    number: "00740041657",
    bank: "Laxmi Sunrise Bank",
    label: "Laxmi Sunrise Bank",
    color: "#f97316",
    bgColor: "#fff7ed",
    qrUrl: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=NEPBANKTRANSFER%3A%2F%2F%3Faccount%3D00740041657%26name%3DBALKRISHNA%2520THAMI%26bank%3DLaxmi%2520Sunrise`,
    instructions: "Scan QR using any banking app → Enter amount → Confirm transfer"
  },
  siddhartha: {
    name: "BALKRISHNA THAMI",
    number: "55512267357",
    bank: "Siddhartha Gen-Z Saving Account",
    label: "Siddhartha Bank",
    color: "#eab308",
    bgColor: "#fefce8",
    qrUrl: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=NEPBANKTRANSFER%3A%2F%2F%3Faccount%3D55512267357%26name%3DBALKRISHNA%2520THAMI%26bank%3DSiddhartha`,
    instructions: "Scan QR using ConnectIPS / mobile banking → Enter amount → Confirm transfer"
  }
};

const PLANS = [
  {
    id: "silver",
    name: "Silver Plan",
    price: 500,
    tokens: 100,
    bonus: 0,
    description: "Perfect for occasional job seekers looking to apply to a few positions.",
    features: [
      "100 Token Balance",
      "Apply to 20 Jobs (5 tokens each)",
      "Or 10 AI Resume Analyses (10 tokens each)",
      "Standard support",
    ],
    popular: false,
    gradient: "from-blue-500 to-indigo-600 font-semibold text-white",
  },
  {
    id: "gold",
    name: "Gold Plan",
    price: 1200,
    tokens: 600,
    bonus: 100,
    description: "Best value for active job seekers utilizing AI analysis and tailored resumes.",
    features: [
      "600 Token Balance (500 base + 100 bonus)",
      "Apply to 120 Jobs (5 tokens each)",
      "Or 60 AI Resume Analyses (10 tokens each)",
      "Priority customer support",
      "Resume download access (7 tokens each)",
    ],
    popular: true,
    gradient: "from-[#022bf8] to-purple-600 font-semibold text-white",
  },
  {
    id: "diamond",
    name: "Diamond Plan",
    price: 2500,
    tokens: 2000,
    bonus: 500,
    description: "For power users, developers, and agency job hunters wanting maximum features.",
    features: [
      "2000 Token Balance (1500 base + 500 bonus)",
      "Apply to 400 Jobs (5 tokens each)",
      "Or 200 AI Resume Analyses (10 tokens each)",
      "24/7 Premium dedicated support",
      "Unlimited Resume Builders and ATS exports",
    ],
    popular: false,
    gradient: "from-gray-900 to-black font-semibold text-white",
  },
];

// ─── QR Tab Selector ─────────────────────────────────────────────────────────
const QRPaymentTabs = ({ selectedQR, onSelect }) => {
  const tabs = [
    { key: "khalti", label: "Khalti", color: "#5c2d91" },
    { key: "laxmiSunrise", label: "Laxmi Sunrise", color: "#f97316" },
    { key: "siddhartha", label: "Siddhartha", color: "#eab308" },
  ];
  return (
    <div className="flex gap-2 mb-5">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          onClick={() => onSelect(tab.key)}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all border ${
            selectedQR === tab.key
              ? "text-white shadow-md border-transparent"
              : "text-gray-600 bg-white border-gray-200 hover:border-gray-300"
          }`}
          style={selectedQR === tab.key ? { backgroundColor: tab.color, borderColor: tab.color } : {}}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
};

// ─── QR Code Display Card ─────────────────────────────────────────────────────
const QRCard = ({ account, amount }) => {
  const [copied, setCopied] = useState(false);

  const copyNumber = () => {
    navigator.clipboard.writeText(account.number);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="rounded-2xl p-5 border transition-all"
      style={{ backgroundColor: account.bgColor, borderColor: account.color + "40" }}
    >
      {/* Account Info */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="font-black text-gray-900 text-sm">{account.name}</p>
          {account.bank && <p className="text-xs text-gray-500 font-medium">{account.bank}</p>}
          <div className="flex items-center gap-2 mt-1">
            <p className="text-base font-bold tracking-wider" style={{ color: account.color }}>
              {account.number}
            </p>
            <button
              onClick={copyNumber}
              className="p-1 rounded-lg hover:bg-black/10 transition-colors"
              title="Copy account number"
            >
              {copied ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-gray-400" />
              )}
            </button>
          </div>
        </div>
        <div
          className="text-xs font-bold px-2.5 py-1 rounded-full text-white"
          style={{ backgroundColor: account.color }}
        >
          Primary
        </div>
      </div>

      {/* QR Code */}
      <div className="bg-white rounded-xl p-4 flex flex-col items-center mb-4 border border-gray-100 shadow-sm">
        <img
          src={account.qrUrl}
          alt={`${account.label} payment QR code`}
          className="w-44 h-44 object-contain"
          onError={(e) => {
            // Fallback: show a QR placeholder
            e.target.style.display = "none";
            e.target.nextSibling.style.display = "flex";
          }}
        />
        <div
          className="w-44 h-44 hidden items-center justify-center flex-col gap-2 text-gray-400"
        >
          <QrCode className="h-16 w-16" />
          <span className="text-xs text-center">Scan with {account.label} app</span>
        </div>
      </div>

      {/* Amount to pay */}
      <div className="bg-white rounded-xl px-4 py-3 flex items-center justify-between border border-gray-100">
        <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Amount to Pay</span>
        <span className="font-black text-gray-900 text-base" style={{ color: account.color }}>
          NRs. {amount}
        </span>
      </div>

      {/* Instructions */}
      <p className="text-xs text-gray-500 mt-3 leading-relaxed">
        💡 {account.instructions}
      </p>
    </div>
  );
};

// ─── File Upload Zone ─────────────────────────────────────────────────────────
const ProofUploadZone = ({ file, onFileSelect, onRemove }) => {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) validateAndSelect(droppedFile);
  };

  const validateAndSelect = (f) => {
    const allowed = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
    if (!allowed.includes(f.type)) {
      toast.error("Only JPG, PNG, WebP, or PDF files are allowed");
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      toast.error("File must be smaller than 5MB");
      return;
    }
    onFileSelect(f);
  };

  const isImage = file && file.type.startsWith("image/");
  const previewUrl = isImage ? URL.createObjectURL(file) : null;

  return (
    <div>
      <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-2">
        Payment Proof <span className="text-red-500">*</span>
        <span className="ml-1 text-gray-400 font-normal normal-case">(screenshot or PDF, max 5MB)</span>
      </label>

      {file ? (
        <div className="relative rounded-2xl border-2 border-green-400 bg-green-50 p-4">
          <button
            type="button"
            onClick={onRemove}
            className="absolute top-2 right-2 p-1 rounded-full bg-white shadow hover:bg-red-50 transition"
          >
            <X className="h-3.5 w-3.5 text-red-500" />
          </button>

          <div className="flex items-center gap-3">
            {isImage ? (
              <img
                src={previewUrl}
                alt="Payment proof preview"
                className="w-16 h-16 object-cover rounded-xl border border-green-200"
              />
            ) : (
              <div className="w-16 h-16 bg-red-50 rounded-xl border border-red-200 flex items-center justify-center">
                <FileText className="h-8 w-8 text-red-500" />
              </div>
            )}
            <div>
              <p className="font-bold text-gray-900 text-sm truncate max-w-[200px]">{file.name}</p>
              <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(1)} KB</p>
              <div className="flex items-center gap-1 mt-1">
                <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />
                <span className="text-xs text-green-600 font-semibold">Ready to upload</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center transition-all ${
            dragging
              ? "border-blue-500 bg-blue-50 scale-[0.99]"
              : "border-gray-200 bg-gray-50 hover:border-blue-400 hover:bg-blue-50/40"
          }`}
        >
          <div className="flex flex-col items-center gap-2">
            <div className="w-12 h-12 rounded-2xl bg-white border border-gray-200 shadow-sm flex items-center justify-center">
              <Upload className="h-6 w-6 text-blue-500" />
            </div>
            <div>
              <p className="font-bold text-gray-900 text-sm">Drop your payment proof here</p>
              <p className="text-xs text-gray-500 mt-0.5">or <span className="text-blue-600 font-semibold">browse files</span></p>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <FileImage className="h-3.5 w-3.5" />
              <span>JPG, PNG, WebP</span>
              <span>·</span>
              <FileText className="h-3.5 w-3.5" />
              <span>PDF</span>
            </div>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf"
            className="hidden"
            onChange={(e) => { if (e.target.files[0]) validateAndSelect(e.target.files[0]); }}
          />
        </div>
      )}
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const BuyToken = () => {
  const { user } = useSelector((store) => store.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [selectedPlan, setSelectedPlan] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState(null); // 'eSewa' | 'Khalti' | 'Cash'
  const [checkoutStep, setCheckoutStep] = useState(1); // 1 = Method, 2 = Details, 3 = Spinner, 4 = Success

  // Digital wallet fields
  const [mobileNumber, setMobileNumber] = useState("");
  const [mpin, setMpin] = useState("");

  // Cash/Bank fields
  const [selectedQR, setSelectedQR] = useState("khalti");
  const [cashStep, setCashStep] = useState("qr"); // "qr" | "upload"
  const [referenceId, setReferenceId] = useState("");
  const [proofFile, setProofFile] = useState(null);

  const [loading, setLoading] = useState(false);

  const userRole = user?.role?.toLowerCase();
  const isRecruiter = userRole === "recruiter";

  const getPlanDescription = (planId) => {
    if (planId === "silver") {
      return isRecruiter 
        ? "Ideal for small businesses or startups starting their hiring journey."
        : "Perfect for occasional job seekers looking to apply to a few positions.";
    }
    if (planId === "gold") {
      return isRecruiter
        ? "Best value for active recruiters building teams and posting multiple jobs."
        : "Best value for active job seekers utilizing AI analysis and tailored resumes.";
    }
    if (planId === "diamond") {
      return isRecruiter
        ? "For headhunters and enterprises posting high-volume openings and managing multiple companies."
        : "For power users, developers, and agency job hunters wanting maximum features.";
    }
    return "";
  };

  const getPlanFeatures = (planId) => {
    if (planId === "silver") {
      return [
        "100 Token Balance",
        isRecruiter ? "Register 6 Companies (15 tokens each)" : "Apply to 20 Jobs (5 tokens each)",
        isRecruiter ? "Or Post 10 Jobs (10 tokens each)" : "Or 10 AI Resume Analyses (10 tokens each)",
        "Standard customer support",
      ];
    }
    if (planId === "gold") {
      return [
        "600 Token Balance (500 base + 100 bonus)",
        isRecruiter ? "Register 40 Companies (15 tokens each)" : "Apply to 120 Jobs (5 tokens each)",
        isRecruiter ? "Or Post 60 Jobs (10 tokens each)" : "Or 60 AI Resume Analyses (10 tokens each)",
        "Priority customer support",
        isRecruiter ? "Resume search database access" : "Resume download access (7 tokens each)",
      ];
    }
    if (planId === "diamond") {
      return [
        "2000 Token Balance (1500 base + 500 bonus)",
        isRecruiter ? "Register 133 Companies (15 tokens each)" : "Register unlimited Companies",
        isRecruiter ? "Or Post 200 Jobs (10 tokens each)" : "Or 200 AI Resume Analyses (10 tokens each)",
        "24/7 Premium dedicated support",
        isRecruiter ? "Candidate applications CSV export" : "Unlimited ATS resume formats",
      ];
    }
    return [];
  };

  const handleSelectPlan = (plan) => {
    if (!user) {
      toast.error("Please login to buy tokens!");
      navigate("/login");
      return;
    }
    setSelectedPlan(plan);
    setCheckoutStep(1);
    setPaymentMethod(null);
    setCashStep("qr");
  };

  const handleSelectMethod = (method) => {
    setPaymentMethod(method);
    setCheckoutStep(2);
    if (method === "Cash") {
      setCashStep("qr");
      setSelectedQR("khalti");
    }
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();

    if (paymentMethod === "eSewa" || paymentMethod === "Khalti") {
      if (!mobileNumber || mobileNumber.length < 10) {
        toast.error("Please enter a valid 10-digit mobile number");
        return;
      }
      if (!mpin || mpin.length < 4) {
        toast.error("Please enter your security code / pin");
        return;
      }
    } else {
      // Cash payment validations
      if (!referenceId.trim()) {
        toast.error("Please enter the transaction reference / receipt number");
        return;
      }
      if (!proofFile) {
        toast.error("Please upload your payment proof screenshot or PDF");
        return;
      }
    }

    setCheckoutStep(3);
    setLoading(true);

    try {
      // Use FormData to support file upload for Cash payments
      const formData = new FormData();
      formData.append("planName", selectedPlan.name);
      formData.append("paymentMethod", paymentMethod === "Cash" ? "Cash Payment" : paymentMethod);
      formData.append("tokens", String(selectedPlan.tokens));
      formData.append("amount", String(selectedPlan.price));
      formData.append(
        "transactionId",
        paymentMethod === "Cash"
          ? referenceId
          : `TXN-${paymentMethod.toUpperCase()}-${Date.now().toString().slice(-6)}`
      );
      if (paymentMethod === "Cash" && proofFile) {
        formData.append("file", proofFile);
      }

      const res = await axios.post(`${TOKEN_API_ENDPOINT}/buy`, formData, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.data.success) {
        dispatch(setUser(res.data.user));
        setCheckoutStep(4);
      } else {
        toast.error(res.data.message || "Failed to process payment");
        setCheckoutStep(2);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Payment request failed");
      setCheckoutStep(2);
    } finally {
      setLoading(false);
    }
  };

  const handleCloseCheckout = () => {
    setSelectedPlan(null);
    setCheckoutStep(1);
    setPaymentMethod(null);
    setMobileNumber("");
    setMpin("");
    setReferenceId("");
    setProofFile(null);
    setCashStep("qr");
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-between">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 py-12 flex-grow w-full">
        {/* Title Section */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-semibold mb-4 border border-blue-100">
            <Sparkles className="h-3.5 w-3.5" />
            Premium Feature Access
          </div>
          <h1 className="text-4xl font-extrabold text-gray-950 tracking-tight mb-4">
            Choose Your Plan
          </h1>
          <p className="text-gray-600 text-base leading-relaxed">
            {isRecruiter 
              ? "Purchase tokens to power your recruitment actions. Recruiters get 3 free actions, and can buy tokens to continue registering companies or posting jobs."
              : "Purchase tokens to power your job search automation. Standard users get 3 free actions, and can buy tokens to continue applying, analyzing resumes with AI, or exporting tailored formats."
            }
          </p>
        </div>

        {/* Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch mb-12">
          {PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`relative rounded-3xl bg-white p-8 border transition-all duration-300 flex flex-col justify-between ${
                plan.popular
                  ? "border-[#022bf8] shadow-xl shadow-blue-50 scale-105"
                  : "border-gray-200 hover:border-gray-300 shadow-sm"
              }`}
            >
              {plan.popular && (
                <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#022bf8] text-white text-xs font-bold px-4 py-1 rounded-full tracking-wider uppercase">
                  Best Value
                </span>
              )}

              <div>
                <h3 className="text-2xl font-bold text-gray-950 mb-2">{plan.name}</h3>
                <p className="text-sm text-gray-500 mb-6 min-h-[40px]">{getPlanDescription(plan.id)}</p>
                <div className="flex items-baseline gap-1.5 mb-8">
                  <span className="text-4xl font-black text-gray-950">NRs. {plan.price}</span>
                  <span className="text-gray-500 text-sm font-semibold">one-time</span>
                </div>

                <div className="mb-6 py-4 px-5 rounded-2xl bg-gray-50 border border-gray-100 flex items-center justify-between">
                  <span className="text-sm font-bold text-gray-800">Total Tokens:</span>
                  <span className="text-lg font-black text-blue-700">{plan.tokens}</span>
                </div>

                <ul className="space-y-4 mb-8">
                  {getPlanFeatures(plan.id).map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm text-gray-600">
                      <div className="h-5 w-5 bg-green-50 text-green-600 rounded-full flex items-center justify-center shrink-0 mt-0.5 border border-green-150">
                        <Check className="h-3.5 w-3.5" />
                      </div>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={() => handleSelectPlan(plan)}
                className={`w-full py-4 rounded-2xl font-bold text-sm shadow-md transition-all ${
                  plan.popular
                    ? "bg-[#022bf8] hover:bg-[#0122cc] text-white shadow-blue-200 hover:-translate-y-0.5"
                    : "bg-gray-100 hover:bg-gray-200 text-gray-800 hover:-translate-y-0.5"
                }`}
              >
                Buy Plan
              </button>
            </div>
          ))}
        </div>

        {/* Security badge */}
        <div className="flex items-center justify-center gap-2 text-xs text-gray-500 mb-6 bg-white border border-gray-100 rounded-2xl p-4 max-w-sm mx-auto shadow-sm">
          <ShieldCheck className="h-5 w-5 text-green-600 shrink-0" />
          <span>Secure checkout via eSewa, Khalti, or bank transfer with payment proof upload.</span>
        </div>
      </main>

      <Footer />

      {/* CHECKOUT MODAL OVERLAY */}
      {selectedPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden border border-gray-100 max-h-[90vh] flex flex-col">
            {/* Header */}
            <div className="bg-gray-50 px-6 py-5 border-b border-gray-200 flex justify-between items-center shrink-0">
              <div className="flex items-center gap-3">
                {checkoutStep === 2 && (
                  <button
                    onClick={() => {
                      if (paymentMethod === "Cash" && cashStep === "upload") {
                        setCashStep("qr");
                      } else {
                        setCheckoutStep(1);
                        setPaymentMethod(null);
                      }
                    }}
                    className="p-1.5 rounded-xl hover:bg-gray-200 transition"
                    disabled={loading}
                  >
                    <ArrowLeft className="h-4 w-4 text-gray-600" />
                  </button>
                )}
                <div>
                  <h3 className="text-lg font-extrabold text-gray-950">Secure Checkout</h3>
                  <p className="text-xs text-gray-500">
                    {selectedPlan.name} · NRs. {selectedPlan.price}
                    {paymentMethod === "Cash" && checkoutStep === 2 && (
                      <span className="ml-2 text-blue-600 font-semibold">
                        · {cashStep === "qr" ? "Scan & Pay" : "Submit Proof"}
                      </span>
                    )}
                  </p>
                </div>
              </div>
              <button
                onClick={handleCloseCheckout}
                disabled={loading}
                className="text-gray-400 hover:text-gray-600 transition-colors p-1"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto flex-1">
              {/* ── STEP 1: Select Method ── */}
              {checkoutStep === 1 && (
                <div>
                  <h4 className="text-sm font-bold text-gray-700 mb-4 uppercase tracking-wider">
                    Select payment method
                  </h4>
                  <div className="space-y-3">
                    {/* eSewa */}
                    <button
                      onClick={() => handleSelectMethod("eSewa")}
                      className="w-full flex items-center justify-between p-4 rounded-2xl border border-gray-200 hover:border-green-500 hover:bg-green-50/20 transition-all group"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-green-600 rounded-xl flex items-center justify-center text-white font-black text-xs shadow-sm">
                          eSewa
                        </div>
                        <div className="text-left">
                          <p className="font-bold text-gray-900 group-hover:text-green-700 transition-colors">
                            eSewa Digital Wallet
                          </p>
                          <p className="text-xs text-gray-500">Pay using your eSewa login</p>
                        </div>
                      </div>
                      <ChevronRight className="h-5 w-5 text-gray-400 group-hover:text-green-600 transition-colors" />
                    </button>

                    {/* Khalti */}
                    <button
                      onClick={() => handleSelectMethod("Khalti")}
                      className="w-full flex items-center justify-between p-4 rounded-2xl border border-gray-200 hover:border-purple-500 hover:bg-purple-50/20 transition-all group"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-[#5c2d91] rounded-xl flex items-center justify-center text-white font-black text-xs shadow-sm">
                          Khalti
                        </div>
                        <div className="text-left">
                          <p className="font-bold text-gray-900 group-hover:text-purple-700 transition-colors">
                            Khalti Wallet
                          </p>
                          <p className="text-xs text-gray-500">Instant checkout via Khalti</p>
                        </div>
                      </div>
                      <ChevronRight className="h-5 w-5 text-gray-400 group-hover:text-purple-600 transition-colors" />
                    </button>

                    {/* Cash / Bank Transfer */}
                    <button
                      onClick={() => handleSelectMethod("Cash")}
                      className="w-full flex items-center justify-between p-4 rounded-2xl border-2 border-blue-500 bg-blue-50/30 hover:bg-blue-50 transition-all group"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-sm">
                          <Building2 className="h-6 w-6" />
                        </div>
                        <div className="text-left">
                          <p className="font-bold text-blue-700">
                            Cash Payment / Bank Transfer
                          </p>
                          <p className="text-xs text-gray-500">Scan QR → Upload proof → Manual approval</p>
                        </div>
                      </div>
                      <ChevronRight className="h-5 w-5 text-blue-500 group-hover:text-blue-700 transition-colors" />
                    </button>
                  </div>
                </div>
              )}

              {/* ── STEP 2: Payment Details ── */}
              {checkoutStep === 2 && (
                <form onSubmit={handleCheckoutSubmit}>
                  {paymentMethod === "Cash" ? (
                    <div className="space-y-5">
                      {cashStep === "qr" ? (
                        /* Sub-step A: Show QR codes to scan */
                        <>
                          <div className="flex items-center gap-2 mb-1">
                            <QrCode className="h-4 w-4 text-blue-600" />
                            <h5 className="font-bold text-gray-900 text-sm">Scan to Pay NRs. {selectedPlan.price}</h5>
                          </div>
                          <p className="text-xs text-gray-500 -mt-3">
                            Choose your preferred payment channel, scan the QR code, pay the exact amount, then proceed.
                          </p>

                          {/* QR Tab Selector */}
                          <QRPaymentTabs selectedQR={selectedQR} onSelect={setSelectedQR} />

                          {/* QR Display */}
                          <QRCard
                            account={PAYMENT_ACCOUNTS[selectedQR]}
                            amount={selectedPlan.price}
                          />

                          <button
                            type="button"
                            onClick={() => setCashStep("upload")}
                            className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-2xl transition-all shadow-sm shadow-blue-200 flex items-center justify-center gap-2"
                          >
                            <Upload className="h-4 w-4" />
                            I've Paid — Upload Proof
                          </button>
                        </>
                      ) : (
                        /* Sub-step B: Upload payment proof */
                        <>
                          <div className="flex items-center gap-2 mb-1">
                            <Upload className="h-4 w-4 text-blue-600" />
                            <h5 className="font-bold text-gray-900 text-sm">Upload Payment Proof</h5>
                          </div>
                          <p className="text-xs text-gray-500 -mt-3">
                            Take a screenshot of your payment confirmation and upload it below along with your reference number.
                          </p>

                          {/* File Upload */}
                          <ProofUploadZone
                            file={proofFile}
                            onFileSelect={setProofFile}
                            onRemove={() => setProofFile(null)}
                          />

                          {/* Reference number */}
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block">
                              Transaction Reference / Receipt No. <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              required
                              value={referenceId}
                              onChange={(e) => setReferenceId(e.target.value)}
                              placeholder="e.g. KHALTI-2025-392810 or bank slip number"
                              className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm"
                            />
                            <p className="text-xs text-gray-400">
                              Find this in your payment confirmation message or transaction receipt.
                            </p>
                          </div>

                          {/* Info box */}
                          <div className="flex gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4">
                            <span className="text-amber-500 shrink-0 text-lg">ℹ️</span>
                            <p className="text-xs text-amber-800 leading-relaxed">
                              <strong>Manual review required.</strong> After submission, a recruiter/admin will verify your payment proof and approve your tokens within 24 hours.
                            </p>
                          </div>

                          <button
                            type="submit"
                            className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-2xl transition-all shadow-sm shadow-blue-200 flex items-center justify-center gap-2"
                          >
                            <ShieldCheck className="h-4 w-4" />
                            Submit Payment Request
                          </button>
                        </>
                      )}
                    </div>
                  ) : (
                    /* Digital Wallet Flow */
                    <div className="space-y-4">
                      <div className="flex items-center gap-3 mb-2">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-black text-xs ${
                            paymentMethod === "eSewa" ? "bg-green-600" : "bg-[#5c2d91]"
                          }`}
                        >
                          {paymentMethod}
                        </div>
                        <div>
                          <p className="font-bold text-gray-900 text-sm">
                            {paymentMethod === "eSewa" ? "eSewa Digital Wallet" : "Khalti Wallet"}
                          </p>
                          <p className="text-xs text-gray-500">
                            Sandbox simulation — no real charges
                          </p>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block">
                          {paymentMethod} Registered Mobile Number
                        </label>
                        <div className="relative">
                          <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                          <input
                            type="tel"
                            required
                            maxLength={10}
                            value={mobileNumber}
                            onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ""))}
                            placeholder="98XXXXXXXX"
                            className="w-full rounded-xl border border-gray-200 pl-10 pr-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block">
                          Security PIN / MPIN
                        </label>
                        <input
                          type="password"
                          required
                          maxLength={6}
                          value={mpin}
                          onChange={(e) => setMpin(e.target.value.replace(/\D/g, ""))}
                          placeholder="••••"
                          className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />
                      </div>

                      <p className="text-[10px] text-gray-400 bg-gray-50 rounded-xl p-3 leading-relaxed">
                        🔒 This is a simulated sandbox checkout. Do not enter your real wallet credentials.
                        Enter any mock values to test the payment flow.
                      </p>

                      <button
                        type="submit"
                        className={`w-full py-3.5 text-sm font-bold text-white rounded-2xl transition-all flex items-center justify-center gap-2 ${
                          paymentMethod === "eSewa"
                            ? "bg-green-600 hover:bg-green-700 shadow-green-100"
                            : "bg-[#5c2d91] hover:bg-[#4b2477] shadow-purple-100"
                        } shadow-sm`}
                      >
                        Pay NRs. {selectedPlan.price}
                      </button>
                    </div>
                  )}
                </form>
              )}

              {/* ── STEP 3: Loading ── */}
              {checkoutStep === 3 && (
                <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
                  <Loader2 className="h-10 w-10 text-blue-700 animate-spin" />
                  <div>
                    <h4 className="font-bold text-gray-900 text-lg">
                      {paymentMethod === "Cash" ? "Uploading Proof..." : "Processing Payment..."}
                    </h4>
                    <p className="text-sm text-gray-500 mt-1">
                      {paymentMethod === "Cash"
                        ? "Securely uploading your payment proof and submitting the request..."
                        : `Connecting to ${paymentMethod} gateway securely...`}
                    </p>
                  </div>
                </div>
              )}

              {/* ── STEP 4: Success ── */}
              {checkoutStep === 4 && (
                <div className="py-8 flex flex-col items-center justify-center text-center space-y-5">
                  <div className="h-16 w-16 rounded-full bg-green-50 text-green-600 border border-green-200 flex items-center justify-center shadow-lg shadow-green-100">
                    <CheckCircle2 className="h-9 w-9" />
                  </div>
                  <div>
                    <h4 className="font-black text-gray-900 text-xl">
                      {paymentMethod === "Cash" ? "Request Submitted! 🎉" : "Payment Successful! 🎉"}
                    </h4>
                    <p className="text-sm text-gray-600 mt-2 max-w-sm leading-relaxed">
                      {paymentMethod === "Cash"
                        ? `Your payment proof for NRs. ${selectedPlan.price} has been uploaded. A recruiter/admin will review and approve your ${selectedPlan.tokens} tokens within 24 hours.`
                        : `Your payment was verified successfully. ${selectedPlan.tokens} tokens have been credited to your account instantly!`}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      handleCloseCheckout();
                      navigate("/token-history");
                    }}
                    className="bg-gray-900 text-white font-bold text-sm px-8 py-3 rounded-xl hover:bg-black transition-colors"
                  >
                    View Token History
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BuyToken;
