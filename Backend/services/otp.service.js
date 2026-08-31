import crypto from "crypto";
import bcrypt from "bcryptjs";

/**
 * otp.service.js
 * ─────────────────────────────────────────────────────────────────
 * Utility helpers for generating, hashing, and verifying OTPs.
 * Using crypto.randomInt for cryptographically secure generation.
 */

/**
 * generateOTP
 * Returns a zero-padded 6-digit OTP string, e.g. "048271"
 */
export const generateOTP = () => {
    // crypto.randomInt(min, max) is CSPRNG — much safer than Math.random()
    const otp = crypto.randomInt(100000, 999999);
    return otp.toString();
};

/**
 * hashOTP
 * Hashes the plain OTP with bcrypt (cost 10) before storing in MongoDB.
 * Protects users in case the database is ever breached.
 *
 * @param {string} plainOTP - The 6-digit OTP string
 * @returns {Promise<string>} - bcrypt hash
 */
export const hashOTP = async (plainOTP) => {
    return await bcrypt.hash(plainOTP, 10);
};

/**
 * verifyOTP
 * Compares a plain OTP against a stored bcrypt hash.
 *
 * @param {string} plainOTP  - OTP entered by the user
 * @param {string} hashedOTP - Hash stored in the database
 * @returns {Promise<boolean>}
 */
export const verifyOTP = async (plainOTP, hashedOTP) => {
    return await bcrypt.compare(plainOTP, hashedOTP);
};

/**
 * isOTPExpired
 * Checks if the OTP expiry timestamp has passed.
 *
 * @param {Date} otpExpires - The expiry Date stored in the user document
 * @returns {boolean}
 */
export const isOTPExpired = (otpExpires) => {
    if (!otpExpires) return true;
    return new Date() > new Date(otpExpires);
};

/**
 * getOTPExpiryDate
 * Returns a Date object `minutes` minutes from now.
 *
 * @param {number} minutes - Default 5
 * @returns {Date}
 */
export const getOTPExpiryDate = (minutes = 5) => {
    const expiry = new Date();
    expiry.setMinutes(expiry.getMinutes() + minutes);
    return expiry;
};
