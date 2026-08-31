import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { Coins, Plus, Minus, ArrowLeft, ArrowUpRight, ArrowDownLeft, Sparkles, RefreshCw, Calendar, Loader2 } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { TOKEN_API_ENDPOINT } from "@/utils/data";

const TokenHistory = () => {
  const { user } = useSelector((store) => store.auth);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState("all"); // 'all' | 'purchase' | 'consume'

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${TOKEN_API_ENDPOINT}/history`, {
        withCredentials: true,
      });
      if (res.data.success) {
        setTransactions(res.data.transactions || []);
      } else {
        toast.error("Failed to load transactions");
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Error loading transactions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchHistory();
    }
  }, [user]);

  // Compute stats
  const availableTokens = user?.tokens || 0;
  const totalPurchased = transactions
    .filter((t) => t.type === "purchase" && t.status === "approved")
    .reduce((sum, t) => sum + t.tokens, 0);
  const totalUsed = transactions
    .filter((t) => t.type === "consume")
    .reduce((sum, t) => sum + t.tokens, 0);

  // Filtered transactions list
  const filteredTransactions = transactions.filter((t) => {
    if (filterType === "all") return true;
    return t.type === filterType;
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
            <Link to="/profile" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-blue-700 font-semibold mb-2">
              <ArrowLeft className="h-4 w-4" /> Back to Profile
            </Link>
            <h1 className="text-3xl font-extrabold text-gray-950 tracking-tight">
              Token Transaction History
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              View all your token purchases, usage deductions, and pending requests.
            </p>
          </div>

          <div className="flex gap-2 shrink-0">
            <button
              onClick={fetchHistory}
              className="inline-flex items-center gap-2 border border-gray-200 hover:border-gray-300 hover:bg-gray-50 px-4 py-2.5 rounded-xl text-sm font-semibold text-gray-700 bg-white"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <Link
              to="/plans"
              className="inline-flex items-center gap-2 bg-[#022bf8] hover:bg-[#0122cc] px-5 py-2.5 rounded-xl text-sm font-semibold text-white shadow-md shadow-blue-100"
            >
              <Coins className="h-4 w-4" />
              Buy Tokens
            </Link>
          </div>
        </div>

        {/* Stats Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {/* Card 1: Balance */}
          <div className="bg-gradient-to-br from-[#022bf8] to-indigo-700 rounded-3xl p-6 text-white shadow-lg shadow-blue-100 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute right-4 bottom-4 opacity-15">
              <Coins className="h-28 w-28 text-white" />
            </div>
            <div>
              <p className="text-sm text-blue-100 font-semibold uppercase tracking-wider mb-1">
                Available Tokens
              </p>
              <h2 className="text-5xl font-black">{availableTokens}</h2>
            </div>
            <p className="text-xs text-blue-100 mt-6 font-medium">
              Free usages left: {3 - (user?.freeUsageCount || 0) < 0 ? 0 : 3 - (user?.freeUsageCount || 0)}
            </p>
          </div>

          {/* Card 2: Total Purchased */}
          <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm flex flex-col justify-between">
            <div>
              <p className="text-sm text-gray-500 font-semibold uppercase tracking-wider mb-1">
                Total Purchased
              </p>
              <h2 className="text-4xl font-extrabold text-gray-950">{totalPurchased}</h2>
            </div>
            <div className="flex items-center gap-1.5 text-green-600 text-xs font-bold mt-6">
              <ArrowUpRight className="h-4 w-4 bg-green-50 rounded-full" />
              <span>Added via digital wallets / approved cash</span>
            </div>
          </div>

          {/* Card 3: Total Used */}
          <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm flex flex-col justify-between">
            <div>
              <p className="text-sm text-gray-500 font-semibold uppercase tracking-wider mb-1">
                Total Consumed
              </p>
              <h2 className="text-4xl font-extrabold text-gray-950">{totalUsed}</h2>
            </div>
            <div className="flex items-center gap-1.5 text-amber-600 text-xs font-bold mt-6">
              <ArrowDownLeft className="h-4 w-4 bg-amber-50 rounded-full" />
              <span>Deducted for premium job applications & AI resume services</span>
            </div>
          </div>
        </div>

        {/* Filter & Transactions List */}
        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
          {/* List Toolbar */}
          <div className="p-6 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h3 className="font-extrabold text-gray-990 text-lg">Transaction Log</h3>
            
            {/* Filter Toggle */}
            <div className="flex bg-gray-100 p-1 rounded-xl">
              <button
                onClick={() => setFilterType("all")}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  filterType === "all" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-800"
                }`}
              >
                All Transactions
              </button>
              <button
                onClick={() => setFilterType("purchase")}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  filterType === "purchase" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-800"
                }`}
              >
                Purchased
              </button>
              <button
                onClick={() => setFilterType("consume")}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  filterType === "consume" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-800"
                }`}
              >
                Consumed
              </button>
            </div>
          </div>

          {/* List Table */}
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center text-gray-500">
              <Loader2 className="h-8 w-8 text-[#022bf8] animate-spin mb-4" />
              <span>Fetching transaction history...</span>
            </div>
          ) : filteredTransactions.length === 0 ? (
            <div className="py-20 text-center text-gray-500">
              <Coins className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h4 className="font-bold text-gray-900 text-base mb-1">No Transactions Found</h4>
              <p className="text-sm max-w-xs mx-auto">
                There are no transaction records matching your current filter selection.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/50 text-xs font-bold uppercase tracking-wider text-gray-500 border-b border-gray-200">
                    <th className="px-6 py-4">Transaction ID</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Detail</th>
                    <th className="px-6 py-4">Type</th>
                    <th className="px-6 py-4">Tokens</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Gateway</th>
                    <th className="px-6 py-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
                  {filteredTransactions.map((tx) => (
                    <tr key={tx._id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4 font-mono text-xs text-gray-500">
                        {tx.transactionId || tx._id.slice(-8).toUpperCase()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                        {new Date(tx.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-semibold text-gray-950">{tx.planName}</div>
                        {tx.description && <div className="text-xs text-gray-400 mt-0.5">{tx.description}</div>}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 text-xs font-bold ${tx.type === "purchase" ? "text-green-600" : "text-amber-600"}`}>
                          {tx.type === "purchase" ? "Credit" : "Debit"}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-extrabold text-gray-900">
                        {tx.type === "purchase" ? (
                          <span className="text-green-600">+{tx.tokens}</span>
                        ) : (
                          <span className="text-amber-600">-{tx.tokens}</span>
                        )}
                      </td>
                      <td className="px-6 py-4 font-semibold text-gray-500">
                        {tx.amount > 0 ? `NRs. ${tx.amount}` : "—"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-600">
                        {tx.paymentMethod}
                      </td>
                      <td className="px-6 py-4 text-right">
                        {getStatusBadge(tx.status)}
                      </td>
                    </tr>
                  ))}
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

export default TokenHistory;
