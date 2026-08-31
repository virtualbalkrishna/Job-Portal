import React from "react";
import { useNavigate } from "react-router-dom";
import { Coins, AlertTriangle, X, ShieldAlert, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const TokenAlertModal = ({ isOpen, onClose, onConfirm, cost, actionName, user }) => {
  const navigate = useNavigate();

  if (!isOpen || !user) return null;

  const isFree = user.freeUsageCount < 3;
  const hasEnoughTokens = user.tokens >= cost;
  const remainingFree = 3 - user.freeUsageCount;

  const handleBuyRedirect = () => {
    onClose();
    navigate("/plans");
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white p-6 shadow-2xl border border-gray-100"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>

          {isFree ? (
            /* CASE 1: Free Trial Option */
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                <Sparkles className="h-7 w-7 animate-pulse" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Use Free Action Slot
              </h3>
              <p className="text-sm text-gray-600 mb-4 font-medium">
                You are using one of your free slots for: <br />
                <span className="text-[#022bf8] font-semibold">{actionName}</span>
              </p>
              <div className="mb-6 rounded-xl bg-gray-50 p-4 border border-gray-100 text-left">
                <div className="flex justify-between text-sm text-gray-600 mb-2">
                  <span>Total Free Trials:</span>
                  <span className="font-semibold text-gray-900">3</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600 mb-2">
                  <span>Slots Used:</span>
                  <span className="font-semibold text-gray-900">{user.freeUsageCount}</span>
                </div>
                <div className="border-t border-gray-200 my-2 pt-2 flex justify-between text-sm font-semibold text-gray-900">
                  <span>Slots Remaining:</span>
                  <span className="text-blue-600">{remainingFree}</span>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={onClose}
                  className="flex-1 rounded-xl border border-gray-200 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={onConfirm}
                  className="flex-1 rounded-xl bg-blue-600 hover:bg-blue-700 py-3 text-sm font-medium text-white shadow-lg shadow-blue-200 transition-all hover:-translate-y-0.5"
                >
                  Proceed (Free)
                </button>
              </div>
            </div>
          ) : hasEnoughTokens ? (
            /* CASE 2: Enough tokens to debit */
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                <Coins className="h-7 w-7 text-indigo-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Token Authorization
              </h3>
              <p className="text-sm text-gray-600 mb-4 font-medium">
                This action requires tokens to proceed: <br />
                <span className="text-indigo-600 font-semibold">{actionName}</span>
              </p>
              <div className="mb-6 rounded-xl bg-indigo-50/50 p-4 border border-indigo-100 text-left">
                <div className="flex justify-between text-sm text-gray-600 mb-2">
                  <span>Current Balance:</span>
                  <span className="font-semibold text-gray-900">{user.tokens} Tokens</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600 mb-2">
                  <span>Action Cost:</span>
                  <span className="font-semibold text-red-600">-{cost} Tokens</span>
                </div>
                <div className="border-t border-indigo-200 my-2 pt-2 flex justify-between text-sm font-semibold text-gray-900">
                  <span>Remaining Balance:</span>
                  <span className="text-green-600 font-bold">{user.tokens - cost} Tokens</span>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={onClose}
                  className="flex-1 rounded-xl border border-gray-200 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={onConfirm}
                  className="flex-1 rounded-xl bg-indigo-650 hover:bg-indigo-700 py-3 text-sm font-medium text-white shadow-lg shadow-indigo-200 transition-all hover:-translate-y-0.5"
                  style={{ backgroundColor: "#4f46e5" }}
                >
                  Confirm & Deduct
                </button>
              </div>
            </div>
          ) : (
            /* CASE 3: Insufficient tokens balance */
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
                <ShieldAlert className="h-7 w-7 text-red-600 animate-bounce" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Insufficient Tokens!
              </h3>
              <p className="text-sm text-gray-600 mb-4 font-medium">
                You do not have enough tokens to perform: <br />
                <span className="text-red-500 font-semibold">{actionName}</span>
              </p>
              <div className="mb-6 rounded-xl bg-red-50/50 p-4 border border-red-150 text-left text-sm text-red-800">
                <p className="mb-2">
                  <strong>Required:</strong> {cost} Tokens
                </p>
                <p>
                  <strong>Available:</strong> {user.tokens} Tokens
                </p>
                <p className="mt-2 border-t border-red-200 pt-2 text-xs font-normal text-red-600">
                  Your free trial has ended. Please purchase a token plan to continue using our premium job search, analysis, and builder automations.
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={onClose}
                  className="flex-1 rounded-xl border border-gray-200 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Close
                </button>
                <button
                  onClick={handleBuyRedirect}
                  className="flex-1 rounded-xl bg-red-600 hover:bg-red-700 py-3 text-sm font-medium text-white shadow-lg shadow-red-200 transition-all hover:-translate-y-0.5"
                >
                  Buy Tokens
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default TokenAlertModal;
