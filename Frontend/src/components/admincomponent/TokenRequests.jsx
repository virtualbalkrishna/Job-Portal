import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Check, X, Search, RefreshCw, Loader2, Coins, Calendar, User2, CreditCard, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";
import Navbar from "../components_lite/Navbar";
import Footer from "../components_lite/Footer";
import { TOKEN_API_ENDPOINT } from "@/utils/data";

const TokenRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null); // stores the transactionId currently being processed
  const [filterStatus, setFilterStatus] = useState("all"); // 'all' | 'pending' | 'approved' | 'rejected'
  const [searchQuery, setSearchQuery] = useState("");

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${TOKEN_API_ENDPOINT}/admin/requests`, {
        withCredentials: true,
      });
      if (res.data.success) {
        setRequests(res.data.requests || []);
      } else {
        toast.error("Failed to load requests");
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Error loading token requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleAction = async (id, action) => {
    setActionLoading(id);
    try {
      const res = await axios.put(
        `${TOKEN_API_ENDPOINT}/admin/requests/${id}/${action}`,
        {},
        { withCredentials: true }
      );
      if (res.data.success) {
        toast.success(res.data.message);
        // Optimistically update request status in UI
        setRequests((prev) =>
          prev.map((r) => (r._id === id ? { ...r, status: action === "approve" ? "approved" : "rejected" } : r))
        );
      } else {
        toast.error(`Failed to ${action} request`);
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || `Failed to ${action} request`);
    } finally {
      setActionLoading(null);
    }
  };

  // Filter requests based on status and search query (name, email, ref)
  const filteredRequests = requests.filter((req) => {
    const matchesStatus = filterStatus === "all" ? true : req.status === filterStatus;
    
    const userField = req.userId || {};
    const matchesSearch =
      (userField.fullname || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (userField.email || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (req.transactionId || "").toLowerCase().includes(searchQuery.toLowerCase());
      
    return matchesStatus && matchesSearch;
  });

  const getStatusBadge = (status) => {
    const map = {
      pending: "bg-amber-100 text-amber-700 border-amber-200",
      approved: "bg-green-100 text-green-700 border-green-200",
      rejected: "bg-red-100 text-red-700 border-red-200",
    };
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border capitalize ${map[status] || "bg-gray-100 text-gray-700"}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-between">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 py-12 flex-grow w-full">
        {/* Navigation & Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <div>
            <Link to="/admin/companies" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-blue-700 font-semibold mb-2">
              <ArrowLeft className="h-4 w-4" /> Back to Dashboard
            </Link>
            <h1 className="text-3xl font-extrabold text-gray-950 tracking-tight">
              Premium Token Purchase Requests
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Verify and approve user bank transfers and cash deposits to credit tokens.
            </p>
          </div>

          <button
            onClick={fetchRequests}
            className="inline-flex items-center gap-2 border border-gray-200 hover:border-gray-300 hover:bg-gray-50 px-4 py-2.5 rounded-xl text-sm font-semibold text-gray-700 bg-white"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh List
          </button>
        </div>

        {/* Filters and Search toolbar */}
        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-gray-400" />
              <input
                type="text"
                placeholder="Search user name, email, transaction ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-2xl border border-gray-200 outline-none focus:border-[#022bf8] text-sm"
              />
            </div>

            {/* Filter Toggle */}
            <div className="flex bg-gray-100 p-1 rounded-xl shrink-0 self-start md:self-auto overflow-x-auto">
              {["all", "pending", "approved", "rejected"].map((status) => (
                <button
                  key={status}
                  onClick={() => setFilterStatus(status)}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all capitalize ${
                    filterStatus === status ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-800"
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Requests Table */}
        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center text-gray-500">
              <Loader2 className="h-8 w-8 text-[#022bf8] animate-spin mb-4" />
              <span>Fetching purchase requests...</span>
            </div>
          ) : filteredRequests.length === 0 ? (
            <div className="py-20 text-center text-gray-500">
              <Coins className="h-12 w-12 text-gray-300 mx-auto mb-4 animate-pulse" />
              <h4 className="font-bold text-gray-900 text-base mb-1">No Requests Found</h4>
              <p className="text-sm max-w-sm mx-auto">
                No purchase requests match your status filter or query keywords.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/50 text-xs font-bold uppercase tracking-wider text-gray-500 border-b border-gray-200">
                    <th className="px-6 py-4">Applicant / Buyer</th>
                    <th className="px-6 py-4">Request Date</th>
                    <th className="px-6 py-4">Plan & Tokens</th>
                    <th className="px-6 py-4">Cash Amount</th>
                    <th className="px-6 py-4">Method</th>
                    <th className="px-6 py-4">Reference ID</th>
                    <th className="px-6 py-4">Proof</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
                  {filteredRequests.map((req) => {
                    const buyer = req.userId || {};
                    return (
                      <tr key={req._id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-bold text-gray-950">{buyer.fullname || "Unknown User"}</div>
                          <div className="text-xs text-gray-400 mt-0.5">{buyer.email || "No Email"}</div>
                          <div className="text-xs text-gray-400">{buyer.phoneNumber || "No Phone"}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                          {new Date(req.createdAt).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-bold text-gray-950">{req.planName}</div>
                          <div className="text-xs text-blue-600 font-semibold">{req.tokens} Tokens</div>
                        </td>
                        <td className="px-6 py-4 font-semibold text-gray-900">
                          NRs. {req.amount}
                        </td>
                        <td className="px-6 py-4 font-medium text-gray-600">
                          {req.paymentMethod}
                        </td>
                        <td className="px-6 py-4 font-mono text-xs text-gray-500">
                          {req.transactionId || "—"}
                        </td>
                        <td className="px-6 py-4">
                          {req.proofUrl ? (
                            <a
                              href={req.proofUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-2.5 py-1.5 rounded-lg transition-all"
                            >
                              <ExternalLink className="h-3 w-3" />
                              View Proof
                            </a>
                          ) : (
                            <span className="text-xs text-gray-400 italic">No proof</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          {getStatusBadge(req.status)}
                        </td>
                        <td className="px-6 py-4 text-center">
                          {req.status === "pending" ? (
                            <div className="flex gap-2 justify-center">
                              <button
                                onClick={() => handleAction(req._id, "approve")}
                                disabled={actionLoading === req._id}
                                className="inline-flex items-center gap-1 bg-green-605 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold shadow-sm shadow-green-100 disabled:opacity-50"
                                style={{ backgroundColor: "#22c55e" }}
                              >
                                {actionLoading === req._id ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ) : (
                                  <Check className="h-3 w-3" />
                                )}
                                Approve
                              </button>
                              <button
                                onClick={() => handleAction(req._id, "reject")}
                                disabled={actionLoading === req._id}
                                className="inline-flex items-center gap-1 bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold shadow-sm shadow-red-100 disabled:opacity-50"
                              >
                                {actionLoading === req._id ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ) : (
                                  <X className="h-3 w-3" />
                                )}
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs text-gray-400">Processed</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default TokenRequests;
