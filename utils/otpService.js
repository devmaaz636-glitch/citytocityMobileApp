import { Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const OTP_PREFIX = "otp_";
const OTP_EXPIRY_MS = 5 * 60 * 1000;

const generateCode = (length) => {
  const min = Math.pow(10, length - 1);
  const max = Math.pow(10, length) - 1;
  return String(Math.floor(min + Math.random() * (max - min + 1)));
};

export const normalizePhone = (phone) => phone.replace(/\D/g, "");

export const maskPhoneNumber = (phone) => {
  const digits = normalizePhone(phone);
  if (digits.length < 6) return phone;
  const prefix = digits.slice(0, 5);
  const suffix = digits.slice(-2);
  const masked = "*".repeat(Math.max(digits.length - 7, 4));
  return `+${prefix}${masked}${suffix}`;
};

export async function createAndStoreOtp(identifier, length = 4) {
  const key = identifier.trim().toLowerCase();
  const code = generateCode(length);
  const payload = {
    code,
    expiresAt: Date.now() + OTP_EXPIRY_MS,
  };

  await AsyncStorage.setItem(`${OTP_PREFIX}${key}`, JSON.stringify(payload));
  return code;
}

export async function verifyStoredOtp(identifier, enteredCode) {
  const key = identifier.trim().toLowerCase();
  const raw = await AsyncStorage.getItem(`${OTP_PREFIX}${key}`);

  if (!raw) {
    return { valid: false, reason: "No OTP found. Tap Get OTP or Resend Me." };
  }

  const payload = JSON.parse(raw);

  if (Date.now() > payload.expiresAt) {
    await AsyncStorage.removeItem(`${OTP_PREFIX}${key}`);
    return { valid: false, reason: "OTP expired. Please request a new code." };
  }

  if (payload.code !== enteredCode.trim()) {
    return { valid: false, reason: "Incorrect OTP. Please try again." };
  }

  await AsyncStorage.removeItem(`${OTP_PREFIX}${key}`);
  return { valid: true };
}

export async function clearStoredOtp(identifier) {
  const key = identifier.trim().toLowerCase();
  await AsyncStorage.removeItem(`${OTP_PREFIX}${key}`);
}

/**
 * Demo delivery: shows OTP in an alert.
 * In production, replace this with SMS/WhatsApp API (Twilio, Firebase Phone Auth, etc.)
 */
export function showDemoOtpAlert({ code, destination, method = "phone" }) {
  const channel =
    method === "whatsapp"
      ? "WhatsApp"
      : method === "email"
        ? "email"
        : "SMS";

  setPendingAutofillCode(code);

  Alert.alert(
    "OTP Sent",
    `Your code is: ${code}\n\nSent to: ${destination}\n\nThe code will autofill on the next screen. You can also tap the SMS suggestion above the keyboard when it arrives.`
  );
}

let pendingAutofillCode = null;

export function setPendingAutofillCode(code) {
  pendingAutofillCode = code;
}

export function consumePendingAutofillCode() {
  const code = pendingAutofillCode;
  pendingAutofillCode = null;
  return code;
}
