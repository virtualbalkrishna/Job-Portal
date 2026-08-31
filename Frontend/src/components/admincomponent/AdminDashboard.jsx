import React, { useEffect, useState } from 'react';
import Navbar from '../components_lite/Navbar';
import Footer from '../components_lite/Footer';
import { USER_API_ENDPOINT, TOKEN_API_ENDPOINT } from '@/utils/data';
import axios from 'axios';
import { toast } from 'sonner';
import { Button } from '../ui/button';
import {
  CheckCircle, XCircle, Users, Briefcase, Clock,
  UserCheck, UserX, BarChart3, Building2, Trash2,
  Mail, Phone, ShieldAlert, UserCog, Settings,
  ExternalLink, Coins, TrendingUp, DollarSign,
  CreditCard, Award, AlertCircle, Download
} from 'lucide-react';

/**
 * Animated counter component for the dashboard statistics.
 */
const CountUp = ({ target }) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (target === 0) return;
    let start = 0;
    const duration = 1000;
    const steps = 40;
    const increment = target / steps;
    const interval = setInterval(() => {
      start += increment;
      if (start >= target) {
        setCount(target);
        clearInterval(interval);
      } else {
        setCount(Math.floor(start));
      }
    }, duration / steps);
    return () => clearInterval(interval);
  }, [target]);
  return <span>{count}</span>;
};

const StatCard = ({ icon: Icon, label, value, color, bg, border }) => (
  <div className={`relative overflow-hidden rounded-2xl border ${border} ${bg} p-6 shadow-sm flex items-center gap-5`}>
    <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl ${color} shadow`}>
      <Icon className="h-7 w-7 text-white" />
    </div>
    <div>
      <p className="text-sm font-medium text-gray-500">{label}</p>
      <p className="mt-1 text-3xl font-extrabold text-gray-900">
        <CountUp target={value} />
      </p>
    </div>
    <div className={`absolute -right-4 -top-4 h-20 w-20 rounded-full opacity-10 ${color}`} />
  </div>
);

const AdminDashboard = () => {
  const [recruiters, setRecruiters] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview"); // "overview" | "users" | "jobs" | "companies"

  // Lists states
  const [usersList, setUsersList] = useState([]);
  const [jobsList, setJobsList] = useState([]);
  const [companiesList, setCompaniesList] = useState([]);

  // Loading states
  const [usersLoading, setUsersLoading] = useState(false);
  const [jobsLoading, setJobsLoading] = useState(false);
  const [companiesLoading, setCompaniesLoading] = useState(false);

  // Search & Filter
  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("all");
  const [jobSearch, setJobSearch] = useState("");
  const [companySearch, setCompanySearch] = useState("");

  // Revenue state
  const [revenueData, setRevenueData] = useState(null);
  const [revenueLoading, setRevenueLoading] = useState(false);
  const [revenueSearch, setRevenueSearch] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      const [pendingRes, statsRes] = await Promise.all([
        axios.get(`${USER_API_ENDPOINT}/admin/pending-recruiters`, { withCredentials: true }),
        axios.get(`${USER_API_ENDPOINT}/admin/stats`, { withCredentials: true }),
      ]);
      
      if (pendingRes.data.success) setRecruiters(pendingRes.data.recruiters);
      if (statsRes.data.success) setStats(statsRes.data.stats);
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchUsers = async () => {
    setUsersLoading(true);
    try {
      const res = await axios.get(`${USER_API_ENDPOINT}/admin/users`, { withCredentials: true });
      if (res.data.success) setUsersList(res.data.users);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to fetch users');
    } finally {
      setUsersLoading(false);
    }
  };

  const fetchJobsList = async () => {
    setJobsLoading(true);
    try {
      const res = await axios.get(`${USER_API_ENDPOINT}/admin/jobs`, { withCredentials: true });
      if (res.data.success) setJobsList(res.data.jobs);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to fetch jobs');
    } finally {
      setJobsLoading(false);
    }
  };

  const fetchCompaniesList = async () => {
    setCompaniesLoading(true);
    try {
      const res = await axios.get(`${USER_API_ENDPOINT}/admin/companies`, { withCredentials: true });
      if (res.data.success) setCompaniesList(res.data.companies);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to fetch companies');
    } finally {
      setCompaniesLoading(false);
    }
  };

  // Trigger dynamic fetching when tabs switch
  useEffect(() => {
    if (activeTab === "users") fetchUsers();
    if (activeTab === "jobs") fetchJobsList();
    if (activeTab === "companies") fetchCompaniesList();
    if (activeTab === "revenue") fetchRevenue();
  }, [activeTab]);

  const fetchRevenue = async () => {
    setRevenueLoading(true);
    try {
      const res = await axios.get(`${TOKEN_API_ENDPOINT}/admin/revenue`, { withCredentials: true });
      if (res.data.success) setRevenueData(res.data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to fetch revenue data');
    } finally {
      setRevenueLoading(false);
    }
  };

  const handleVerify = async (id, status) => {
    try {
      const res = await axios.put(
        `${USER_API_ENDPOINT}/admin/verify-recruiter/${id}`,
        { status },
        { withCredentials: true }
      );
      
      if (res.data.success) {
        toast.success(res.data.message);
        setRecruiters(recruiters.filter((r) => r._id !== id));
        fetchData();
        if (activeTab === "users") fetchUsers();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update status');
    }
  };

  // Admin User Actions
  const handleUpdateRole = async (userId, newRole) => {
    try {
      const res = await axios.put(
        `${USER_API_ENDPOINT}/admin/users/${userId}`,
        { role: newRole },
        { withCredentials: true }
      );
      if (res.data.success) {
        toast.success(res.data.message);
        setUsersList(usersList.map(u => u._id === userId ? { ...u, role: newRole } : u));
        fetchData();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update role');
    }
  };

  const handleUpdateStatus = async (userId, newStatus) => {
    try {
      const res = await axios.put(
        `${USER_API_ENDPOINT}/admin/users/${userId}`,
        { status: newStatus },
        { withCredentials: true }
      );
      if (res.data.success) {
        toast.success(res.data.message);
        setUsersList(usersList.map(u => u._id === userId ? { ...u, status: newStatus } : u));
        fetchData();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update status');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user account permanently?")) return;
    try {
      const res = await axios.delete(`${USER_API_ENDPOINT}/admin/users/${userId}`, { withCredentials: true });
      if (res.data.success) {
        toast.success(res.data.message);
        setUsersList(usersList.filter(u => u._id !== userId));
        fetchData();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete user');
    }
  };

  // Admin Job Actions
  const handleDeleteJob = async (jobId) => {
    if (!window.confirm("Are you sure you want to delete this job posting permanently?")) return;
    try {
      const res = await axios.delete(`${USER_API_ENDPOINT}/admin/jobs/${jobId}`, { withCredentials: true });
      if (res.data.success) {
        toast.success(res.data.message);
        setJobsList(jobsList.filter(j => j._id !== jobId));
        fetchData();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete job');
    }
  };

  // Admin Company Actions
  const handleDeleteCompany = async (companyId) => {
    if (!window.confirm("Are you sure you want to delete this company registry permanently?")) return;
    try {
      const res = await axios.delete(`${USER_API_ENDPOINT}/admin/companies/${companyId}`, { withCredentials: true });
      if (res.data.success) {
        toast.success(res.data.message);
        setCompaniesList(companiesList.filter(c => c._id !== companyId));
        fetchData();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete company');
    }
  };

  // Filters
  const filteredUsers = usersList.filter(u => {
    const matchesSearch = u.fullname.toLowerCase().includes(userSearch.toLowerCase()) || 
                          u.email.toLowerCase().includes(userSearch.toLowerCase());
    const matchesRole = userRoleFilter === "all" ? true : u.role === userRoleFilter;
    return matchesSearch && matchesRole;
  });

  const filteredJobs = jobsList.filter(j => {
    const title = j.title || "";
    const company = j.company?.name || "";
    const recruiter = j.created_by?.fullname || "";
    return title.toLowerCase().includes(jobSearch.toLowerCase()) ||
           company.toLowerCase().includes(jobSearch.toLowerCase()) ||
           recruiter.toLowerCase().includes(jobSearch.toLowerCase());
  });

  const filteredCompanies = companiesList.filter(c => {
    const name = c.name || "";
    const owner = c.userId?.fullname || "";
    return name.toLowerCase().includes(companySearch.toLowerCase()) ||
           owner.toLowerCase().includes(companySearch.toLowerCase());
  });

  const statCards = stats
    ? [
        { icon: Users,      label: 'Total Users',         value: stats.totalUsers,         color: 'bg-blue-500',   bg: 'bg-blue-50',   border: 'border-blue-100' },
        { icon: Users,      label: 'Students',            value: stats.totalStudents,       color: 'bg-indigo-500', bg: 'bg-indigo-50', border: 'border-indigo-100' },
        { icon: Briefcase,  label: 'Total Recruiters',    value: stats.totalRecruiters,     color: 'bg-violet-500', bg: 'bg-violet-50', border: 'border-violet-100' },
        { icon: UserCheck,  label: 'Approved Recruiters', value: stats.approvedRecruiters,  color: 'bg-green-500',  bg: 'bg-green-50',  border: 'border-green-100' },
        { icon: Clock,      label: 'Pending Approval',    value: stats.pendingRecruiters,   color: 'bg-amber-500',  bg: 'bg-amber-50',  border: 'border-amber-100' },
        { icon: UserX,      label: 'Rejected Recruiters', value: stats.rejectedRecruiters,  color: 'bg-red-500',    bg: 'bg-red-50',    border: 'border-red-100' },
        { icon: BarChart3,  label: 'Total Jobs Posted',   value: stats.totalJobs,           color: 'bg-teal-500',   bg: 'bg-teal-50',   border: 'border-teal-100' },
      ]
    : [];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-between">
      <div>
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-10">

          {/* Header */}
          <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">System Control Panel</h1>
              <p className="text-gray-500 mt-1">Platform management and analytics</p>
            </div>
            
            {/* Tabs Selector */}
            <div className="flex bg-white p-1 rounded-xl border border-gray-200 self-start shadow-sm">
              <button
                onClick={() => setActiveTab("overview")}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                  activeTab === "overview"
                    ? "bg-[#022bf8] text-white shadow-sm"
                    : "text-gray-500 hover:text-gray-900"
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab("users")}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                  activeTab === "users"
                    ? "bg-[#022bf8] text-white shadow-sm"
                    : "text-gray-500 hover:text-gray-900"
                }`}
              >
                Manage Users
              </button>
              <button
                onClick={() => setActiveTab("jobs")}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                  activeTab === "jobs"
                    ? "bg-[#022bf8] text-white shadow-sm"
                    : "text-gray-500 hover:text-gray-900"
                }`}
              >
                Manage Jobs
              </button>
              <button
                onClick={() => setActiveTab("companies")}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                  activeTab === "companies"
                    ? "bg-[#022bf8] text-white shadow-sm"
                    : "text-gray-500 hover:text-gray-900"
                }`}
              >
                Manage Companies
              </button>
              <button
                onClick={() => setActiveTab("revenue")}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                  activeTab === "revenue"
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-gray-500 hover:text-gray-900"
                }`}
              >
                💰 Token Revenue
              </button>
            </div>
          </div>

          {/* ──────────────── TAB 1: OVERVIEW ──────────────── */}
          {activeTab === "overview" && (
            <>
              {/* Stat Cards */}
              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
                  {[...Array(7)].map((_, i) => (
                    <div key={i} className="h-28 rounded-2xl bg-gray-200 animate-pulse border border-transparent" />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
                  {statCards.map((card) => (
                    <StatCard key={card.label} {...card} />
                  ))}
                </div>
              )}

              {/* Pending Approvals Table */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">Pending Recruiter Approvals</h2>
                    <p className="text-sm text-gray-500 mt-0.5">Review and approve or reject new recruiter accounts</p>
                  </div>
                  {recruiters.length > 0 && (
                    <span className="inline-flex items-center rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-700">
                      {recruiters.length} Pending
                    </span>
                  )}
                </div>

                {loading ? (
                  <p className="text-gray-500 py-4">Loading...</p>
                ) : recruiters.length === 0 ? (
                  <div className="text-center py-14">
                    <CheckCircle className="mx-auto h-14 w-14 text-green-400 mb-3" />
                    <p className="text-gray-500 text-lg font-medium">All caught up!</p>
                    <p className="text-gray-400 text-sm">No pending recruiters to review right now.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-gray-150">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-gray-50">
                        <tr className="border-b border-gray-150 text-gray-600 font-semibold">
                          <th className="py-3.5 px-4">Name</th>
                          <th className="py-3.5 px-4">Email</th>
                          <th className="py-3.5 px-4">Phone</th>
                          <th className="py-3.5 px-4">Registered Date</th>
                          <th className="py-3.5 px-4 text-center">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {recruiters.map((recruiter) => (
                          <tr key={recruiter._id} className="hover:bg-gray-50 transition-colors">
                            <td className="py-3.5 px-4 font-bold text-gray-950">{recruiter.fullname}</td>
                            <td className="py-3.5 px-4 text-gray-600 font-mono text-xs">{recruiter.email}</td>
                            <td className="py-3.5 px-4 text-gray-600">{recruiter.phoneNumber}</td>
                            <td className="py-3.5 px-4 text-gray-500">
                              {new Date(recruiter.createdAt).toLocaleDateString()}
                            </td>
                            <td className="py-3.5 px-4 flex gap-2 justify-center">
                              <Button
                                size="sm"
                                className="bg-green-600 hover:bg-green-700 text-white flex items-center gap-1 shadow-sm font-bold"
                                onClick={() => handleVerify(recruiter._id, 'approved')}
                              >
                                <CheckCircle className="h-4 w-4" /> Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                className="flex items-center gap-1 shadow-sm font-bold"
                                onClick={() => handleVerify(recruiter._id, 'rejected')}
                              >
                                <XCircle className="h-4 w-4" /> Reject
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}

          {/* ──────────────── TAB 2: MANAGE USERS ──────────────── */}
          {activeTab === "users" && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">User Directory</h2>
                  <p className="text-sm text-gray-500 mt-0.5">Manage all students, recruiters, and administrative accounts</p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {/* Role filter */}
                  <select
                    value={userRoleFilter}
                    onChange={(e) => setUserRoleFilter(e.target.value)}
                    className="border border-gray-200 rounded-xl px-3 py-2 text-xs font-bold text-gray-700 outline-none"
                  >
                    <option value="all">All Roles</option>
                    <option value="student">Students</option>
                    <option value="recruiter">Recruiters</option>
                    <option value="admin">Admins</option>
                  </select>

                  {/* Search query */}
                  <input
                    type="text"
                    placeholder="Search name or email..."
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    className="border border-gray-200 rounded-xl px-4 py-2 text-xs outline-none focus:border-blue-500 w-56"
                  />
                </div>
              </div>

              {usersLoading ? (
                <div className="py-20 flex flex-col items-center justify-center text-gray-400 gap-2">
                  <Coins className="animate-spin h-8 w-8 text-blue-600" />
                  <span className="text-xs font-semibold">Loading users...</span>
                </div>
              ) : filteredUsers.length === 0 ? (
                <div className="text-center py-20 text-gray-400">
                  <Users className="h-12 w-12 mx-auto text-gray-300 mb-2" />
                  <p className="text-sm">No users match your query criteria.</p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-gray-150">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50">
                      <tr className="border-b border-gray-150 text-gray-600 font-semibold">
                        <th className="py-3 px-4">User Details</th>
                        <th className="py-3 px-4">Role</th>
                        <th className="py-3 px-4">Tokens & Usage</th>
                        <th className="py-3 px-4">Email Verification</th>
                        <th className="py-3 px-4">Recruiter Approval</th>
                        <th className="py-3 px-4 text-center">Administrative Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredUsers.map((item) => (
                        <tr key={item._id} className="hover:bg-gray-50/50 transition-colors">
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-gray-950">{item.fullname}</div>
                            <div className="flex flex-col gap-0.5 text-xs text-gray-400 mt-1 font-mono">
                              <span className="flex items-center gap-1"><Mail className="h-3.5 w-3.5 text-gray-400" />{item.email}</span>
                              <span className="flex items-center gap-1"><Phone className="h-3.5 w-3.5 text-gray-400" />{item.phoneNumber || "No phone"}</span>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <select
                              value={item.role}
                              onChange={(e) => handleUpdateRole(item._id, e.target.value)}
                              className="border border-gray-200 rounded-lg py-1 px-2.5 text-xs font-bold text-gray-700 bg-white"
                            >
                              <option value="student">Student</option>
                              <option value="recruiter">Recruiter</option>
                              <option value="admin">Admin</option>
                            </select>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="text-xs font-semibold text-gray-800">
                              Tokens: <span className="text-blue-600 font-bold">{item.tokens ?? 0}</span>
                            </div>
                            <div className="text-[10px] text-gray-400 mt-0.5">
                              Free actions: {item.freeUsageCount ?? 0}/3
                            </div>
                          </td>

                          {/* Email OTP Verification Status */}
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            {item.emailVerified ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-green-50 text-green-700 border border-green-200">
                                <CheckCircle className="w-3.5 h-3.5 text-green-600" />
                                <span>Verified</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                                <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                                <span>Unverified (OTP Pending)</span>
                              </span>
                            )}
                          </td>

                          {/* Recruiter Admin Approval Status */}
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            {item.role === "recruiter" ? (
                              <select
                                value={item.status || "pending"}
                                onChange={(e) => handleUpdateStatus(item._id, e.target.value)}
                                className={`border rounded-lg py-1 px-2 text-xs font-bold ${
                                  item.status === "approved" ? "border-green-200 text-green-700 bg-green-50/40" :
                                  item.status === "rejected" ? "border-red-200 text-red-700 bg-red-50/40" :
                                  "border-amber-200 text-amber-700 bg-amber-50/40"
                                }`}
                              >
                                <option value="pending">Pending</option>
                                <option value="approved">Approved</option>
                                <option value="rejected">Rejected</option>
                              </select>
                            ) : (
                              <span className="text-xs text-gray-400 font-medium">N/A ({item.role})</span>
                            )}
                          </td>

                          <td className="py-3.5 px-4 text-center whitespace-nowrap">
                            <button
                              onClick={() => handleDeleteUser(item._id)}
                              className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-xl transition"
                              title="Delete user permanently"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ──────────────── TAB 3: MANAGE JOBS ──────────────── */}
          {activeTab === "jobs" && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Job Control</h2>
                  <p className="text-sm text-gray-500 mt-0.5">Moderate job listings and remove inappropriate posts</p>
                </div>

                <input
                  type="text"
                  placeholder="Search job title, company, recruiter..."
                  value={jobSearch}
                  onChange={(e) => setJobSearch(e.target.value)}
                  className="border border-gray-200 rounded-xl px-4 py-2 text-xs outline-none focus:border-blue-500 w-64"
                />
              </div>

              {jobsLoading ? (
                <div className="py-20 flex flex-col items-center justify-center text-gray-400 gap-2">
                  <Coins className="animate-spin h-8 w-8 text-blue-600" />
                  <span className="text-xs font-semibold">Loading job listings...</span>
                </div>
              ) : filteredJobs.length === 0 ? (
                <div className="text-center py-20 text-gray-400">
                  <Briefcase className="h-12 w-12 mx-auto text-gray-300 mb-2" />
                  <p className="text-sm">No job postings found matching search criteria.</p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-gray-150">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50">
                      <tr className="border-b border-gray-150 text-gray-600 font-semibold">
                        <th className="py-3 px-4">Job Title & Company</th>
                        <th className="py-3 px-4">Recruiter / Contact</th>
                        <th className="py-3 px-4">Posted Date</th>
                        <th className="py-3 px-4">Applicants</th>
                        <th className="py-3 px-4 text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredJobs.map((job) => (
                        <tr key={job._id} className="hover:bg-gray-50/50 transition-colors">
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              {job.company?.logo ? (
                                <img src={job.company.logo} alt="" className="w-9 h-9 object-cover rounded-xl border border-gray-100" />
                              ) : (
                                <div className="w-9 h-9 bg-gray-100 text-gray-400 flex items-center justify-center rounded-xl font-black text-xs">J</div>
                              )}
                              <div>
                                <div className="font-bold text-gray-950 flex items-center gap-1.5">
                                  {job.title}
                                  <a href={`/description/${job._id}`} target="_blank" rel="noreferrer" title="View details page">
                                    <ExternalLink className="h-3 w-3 text-gray-400 hover:text-blue-600" />
                                  </a>
                                </div>
                                <div className="text-xs text-gray-500 font-semibold mt-0.5">{job.company?.name || "No Company"}</div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-gray-800">{job.created_by?.fullname || "Unknown"}</div>
                            <div className="text-xs text-gray-400 font-mono mt-0.5">{job.created_by?.email || ""}</div>
                          </td>
                          <td className="py-3.5 px-4 text-gray-500 whitespace-nowrap">
                            {new Date(job.createdAt).toLocaleDateString()}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="inline-flex items-center justify-center bg-indigo-50 border border-indigo-150 px-2 py-0.5 rounded-lg text-xs font-bold text-indigo-700">
                              {job.applications?.length || 0}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <button
                              onClick={() => handleDeleteJob(job._id)}
                              className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-xl transition"
                              title="Delete job posting"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ──────────────── TAB 4: MANAGE COMPANIES ──────────────── */}
          {activeTab === "companies" && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Company Registry</h2>
                  <p className="text-sm text-gray-500 mt-0.5">View and moderate all registered companies</p>
                </div>

                <input
                  type="text"
                  placeholder="Search company or owner..."
                  value={companySearch}
                  onChange={(e) => setCompanySearch(e.target.value)}
                  className="border border-gray-200 rounded-xl px-4 py-2 text-xs outline-none focus:border-blue-500 w-64"
                />
              </div>

              {companiesLoading ? (
                <div className="py-20 flex flex-col items-center justify-center text-gray-400 gap-2">
                  <Coins className="animate-spin h-8 w-8 text-blue-600" />
                  <span className="text-xs font-semibold">Loading companies...</span>
                </div>
              ) : filteredCompanies.length === 0 ? (
                <div className="text-center py-20 text-gray-400">
                  <Building2 className="h-12 w-12 mx-auto text-gray-300 mb-2" />
                  <p className="text-sm">No companies registered matching your criteria.</p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-gray-150">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50">
                      <tr className="border-b border-gray-150 text-gray-600 font-semibold">
                        <th className="py-3 px-4">Company Details</th>
                        <th className="py-3 px-4">Created by / Owner</th>
                        <th className="py-3 px-4">Registered Date</th>
                        <th className="py-3 px-4 text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredCompanies.map((company) => (
                        <tr key={company._id} className="hover:bg-gray-50/50 transition-colors">
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              {company.logo ? (
                                <img src={company.logo} alt="" className="w-10 h-10 object-cover rounded-xl border border-gray-100 shadow-sm" />
                              ) : (
                                <div className="w-10 h-10 bg-gray-100 text-gray-400 flex items-center justify-center rounded-xl font-black text-xs">C</div>
                              )}
                              <div>
                                <div className="font-bold text-gray-950">{company.name}</div>
                                {company.website && (
                                  <a
                                    href={company.website.startsWith("http") ? company.website : `https://${company.website}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-xs text-blue-600 hover:underline mt-0.5 block font-mono"
                                  >
                                    {company.website}
                                  </a>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-gray-800">{company.userId?.fullname || "Unknown"}</div>
                            <div className="text-xs text-gray-400 font-mono mt-0.5">{company.userId?.email || ""}</div>
                          </td>
                          <td className="py-3.5 px-4 text-gray-500 whitespace-nowrap">
                            {new Date(company.createdAt).toLocaleDateString()}
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <button
                              onClick={() => handleDeleteCompany(company._id)}
                              className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-xl transition"
                              title="Delete company registry"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ──────────────── TAB 5: TOKEN REVENUE ──────────────── */}
          {activeTab === "revenue" && (
            <div>
              {/* Header bar */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-extrabold text-gray-900">Token Revenue Analytics</h2>
                  <p className="text-sm text-gray-500 mt-0.5">All token purchases — who bought, how much, and your total earnings</p>
                </div>
                <button
                  onClick={fetchRevenue}
                  className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white text-sm font-semibold rounded-xl hover:bg-emerald-700 transition"
                >
                  <TrendingUp className="h-4 w-4" /> Refresh
                </button>
              </div>

              {revenueLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-28 rounded-2xl bg-gray-200 animate-pulse" />
                  ))}
                </div>
              ) : revenueData ? (
                <>
                  {/* ── Summary Cards ── */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                    <div className="relative overflow-hidden rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-emerald-100 p-6 shadow-sm flex items-center gap-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-emerald-600 shadow">
                        <DollarSign className="h-7 w-7 text-white" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-emerald-700">Total Revenue</p>
                        <p className="mt-1 text-2xl font-extrabold text-emerald-900">NRs. {(revenueData.summary.totalRevenue || 0).toLocaleString()}</p>
                      </div>
                      <div className="absolute -right-4 -top-4 h-20 w-20 rounded-full opacity-10 bg-emerald-600" />
                    </div>

                    <div className="relative overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-blue-100 p-6 shadow-sm flex items-center gap-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-blue-600 shadow">
                        <Coins className="h-7 w-7 text-white" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-blue-700">Tokens Sold</p>
                        <p className="mt-1 text-2xl font-extrabold text-blue-900">{(revenueData.summary.totalTokensSold || 0).toLocaleString()}</p>
                      </div>
                      <div className="absolute -right-4 -top-4 h-20 w-20 rounded-full opacity-10 bg-blue-600" />
                    </div>

                    <div className="relative overflow-hidden rounded-2xl border border-violet-100 bg-gradient-to-br from-violet-50 to-violet-100 p-6 shadow-sm flex items-center gap-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-violet-600 shadow">
                        <Award className="h-7 w-7 text-white" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-violet-700">Completed Orders</p>
                        <p className="mt-1 text-2xl font-extrabold text-violet-900">{revenueData.summary.totalTransactions || 0}</p>
                      </div>
                      <div className="absolute -right-4 -top-4 h-20 w-20 rounded-full opacity-10 bg-violet-600" />
                    </div>

                    <div className="relative overflow-hidden rounded-2xl border border-amber-100 bg-gradient-to-br from-amber-50 to-amber-100 p-6 shadow-sm flex items-center gap-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-amber-500 shadow">
                        <AlertCircle className="h-7 w-7 text-white" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-amber-700">Pending Revenue</p>
                        <p className="mt-1 text-2xl font-extrabold text-amber-900">NRs. {(revenueData.summary.pendingRevenue || 0).toLocaleString()}</p>
                        <p className="text-xs text-amber-600">{revenueData.summary.pendingTransactions} awaiting approval</p>
                      </div>
                      <div className="absolute -right-4 -top-4 h-20 w-20 rounded-full opacity-10 bg-amber-500" />
                    </div>
                  </div>

                  {/* ── Breakdown Row ── */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    {/* By Plan */}
                    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
                      <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2"><Award className="h-4 w-4 text-violet-600" /> Revenue by Plan</h3>
                      {Object.keys(revenueData.byPlan || {}).length === 0 ? (
                        <p className="text-sm text-gray-400 text-center py-6">No data yet</p>
                      ) : (
                        <div className="space-y-3">
                          {Object.entries(revenueData.byPlan).map(([plan, data]) => (
                            <div key={plan} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition">
                              <div>
                                <p className="font-semibold text-gray-800 text-sm">{plan}</p>
                                <p className="text-xs text-gray-500">{data.count} purchase{data.count !== 1 ? 's' : ''} · {data.tokens.toLocaleString()} tokens</p>
                              </div>
                              <span className="font-bold text-emerald-700 text-sm">NRs. {data.revenue.toLocaleString()}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* By Payment Method */}
                    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
                      <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2"><CreditCard className="h-4 w-4 text-blue-600" /> Revenue by Payment Method</h3>
                      {Object.keys(revenueData.byMethod || {}).length === 0 ? (
                        <p className="text-sm text-gray-400 text-center py-6">No data yet</p>
                      ) : (
                        <div className="space-y-3">
                          {Object.entries(revenueData.byMethod).map(([method, data]) => (
                            <div key={method} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition">
                              <div>
                                <p className="font-semibold text-gray-800 text-sm">{method}</p>
                                <p className="text-xs text-gray-500">{data.count} transaction{data.count !== 1 ? 's' : ''}</p>
                              </div>
                              <span className="font-bold text-blue-700 text-sm">NRs. {data.revenue.toLocaleString()}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* ── By User Role ── */}
                  <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 mb-8">
                    <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2"><Users className="h-4 w-4 text-indigo-600" /> Revenue by User Type</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {Object.entries(revenueData.byRole || {}).map(([role, data]) => (
                        <div key={role} className="flex flex-col items-center p-4 rounded-xl bg-indigo-50 border border-indigo-100">
                          <span className={`text-xs font-bold px-3 py-1 rounded-full mb-2 ${
                            role === 'student' ? 'bg-blue-100 text-blue-700' :
                            role === 'recruiter' ? 'bg-violet-100 text-violet-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>{role.charAt(0).toUpperCase() + role.slice(1)}</span>
                          <p className="text-2xl font-extrabold text-gray-900">NRs. {data.revenue.toLocaleString()}</p>
                          <p className="text-xs text-gray-500 mt-1">{data.count} purchase{data.count !== 1 ? 's' : ''} · {data.tokens.toLocaleString()} tokens</p>
                        </div>
                      ))}
                      {Object.keys(revenueData.byRole || {}).length === 0 && (
                        <div className="col-span-3 text-center py-6 text-gray-400 text-sm">No approved purchases yet</div>
                      )}
                    </div>
                  </div>

                  {/* ── All Transactions Table ── */}
                  <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-bold text-gray-900 flex items-center gap-2"><TrendingUp className="h-4 w-4 text-emerald-600" /> All Purchase Transactions</h3>
                      <input
                        type="text"
                        placeholder="Search buyer name or email..."
                        value={revenueSearch}
                        onChange={e => setRevenueSearch(e.target.value)}
                        className="text-sm border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400 w-64"
                      />
                    </div>
                    {revenueData.transactions.length === 0 ? (
                      <p className="text-center text-gray-400 py-10">No approved transactions yet.</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b border-gray-100">
                              <th className="text-left py-3 px-3 text-xs font-bold text-gray-400 uppercase tracking-wider">#</th>
                              <th className="text-left py-3 px-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Buyer</th>
                              <th className="text-left py-3 px-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Role</th>
                              <th className="text-left py-3 px-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Plan</th>
                              <th className="text-left py-3 px-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Tokens</th>
                              <th className="text-left py-3 px-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Amount</th>
                              <th className="text-left py-3 px-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Method</th>
                              <th className="text-left py-3 px-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Date</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-50">
                            {revenueData.transactions
                              .filter(t => {
                                const q = revenueSearch.toLowerCase();
                                return !q ||
                                  (t.userId?.fullname || '').toLowerCase().includes(q) ||
                                  (t.userId?.email || '').toLowerCase().includes(q);
                              })
                              .map((t, idx) => (
                              <tr key={t._id} className="hover:bg-gray-50 transition">
                                <td className="py-3 px-3 text-gray-400 font-mono text-xs">{idx + 1}</td>
                                <td className="py-3 px-3">
                                  <div className="font-semibold text-gray-900 text-sm">{t.userId?.fullname || 'Unknown'}</div>
                                  <div className="text-xs text-gray-400">{t.userId?.email || ''}</div>
                                  {t.userId?.phoneNumber && <div className="text-xs text-gray-400">{t.userId.phoneNumber}</div>}
                                </td>
                                <td className="py-3 px-3">
                                  <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                                    t.userId?.role === 'student' ? 'bg-blue-100 text-blue-700' :
                                    t.userId?.role === 'recruiter' ? 'bg-violet-100 text-violet-700' :
                                    'bg-gray-100 text-gray-600'
                                  }`}>
                                    {(t.userId?.role || 'N/A').charAt(0).toUpperCase() + (t.userId?.role || 'N/A').slice(1)}
                                  </span>
                                </td>
                                <td className="py-3 px-3">
                                  <span className="font-semibold text-gray-800 text-sm">{t.planName}</span>
                                </td>
                                <td className="py-3 px-3">
                                  <span className="font-bold text-indigo-700">{(t.tokens || 0).toLocaleString()}</span>
                                </td>
                                <td className="py-3 px-3">
                                  <span className="font-bold text-emerald-700">NRs. {(t.amount || 0).toLocaleString()}</span>
                                </td>
                                <td className="py-3 px-3">
                                  <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full font-medium">{t.paymentMethod}</span>
                                </td>
                                <td className="py-3 px-3 text-gray-500 text-xs whitespace-nowrap">
                                  {new Date(t.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                                  <div className="text-gray-400">{new Date(t.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="text-center py-20 text-gray-400">No revenue data available.</div>
              )}
            </div>
          )}

        </div>
      </div>
      <Footer />
    </div>
  );
};

export default AdminDashboard;
