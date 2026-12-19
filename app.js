import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";

import {
  getAuth,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyA9-8L7Uog1irzxF9r9r7H7guxWN7FND78",
  authDomain: "jeet-online-shopping.firebaseapp.com",
  projectId: "jeet-online-shopping",
  storageBucket: "jeet-online-shopping.firebasestorage.app",
  messagingSenderId: "468788771178",
  appId: "1:468788771178:web:01da4eac4d06713d9dcd13",
  measurementId: "G-5FVTVXBCXG"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const authDialog = document.getElementById("authDialog");
const authOpen = document.getElementById("authOpen");
const sendOtp = document.getElementById("sendOtp");
const verifyOtp = document.getElementById("verifyOtp");
const phoneInput = document.getElementById("phone");
const otpInput = document.getElementById("otp");
const otpArea = document.getElementById("otpArea");
const authMessage = document.getElementById("authMessage");
const userLabel = document.getElementById("userLabel");
const account = document.getElementById("account");
const logout = document.getElementById("logout");

let confirmationResult = null;
let recaptchaVerifier = null;

function showMessage(message) {
  authMessage.textContent = message;
}

function getPhoneNumber() {
  let number = phoneInput.value.trim().replace(/\s/g, "");

  if (number.startsWith("+234")) {
    return number;
  }

  if (number.startsWith("0")) {
    number = number.substring(1);
  }

  if (!/^[0-9]{10}$/.test(number)) {
    throw new Error("Enter a valid Nigerian phone number.");
  }

  return "+234" + number;
}

authOpen.addEventListener("click", () => {
  if (!authDialog.open) authDialog.showModal();
});

function getRecaptcha() {
  if (!recaptchaVerifier) {
    recaptchaVerifier = new RecaptchaVerifier(
      auth,
      "recaptcha-container",
      { size: "invisible" }
    );
  }

  return recaptchaVerifier;
}

sendOtp.addEventListener("click", async () => {
  try {
    sendOtp.disabled = true;
    showMessage("Preparing phone verification...");

    const phoneNumber = getPhoneNumber();
    const verifier = getRecaptcha();

    confirmationResult = await signInWithPhoneNumber(
      auth,
      phoneNumber,
      verifier
    );

    otpArea.classList.remove("hidden");
    showMessage("Verification code sent. Check your phone.");

  } catch (error) {
    console.error(error);
    showMessage(error.message || "Could not send OTP. Please try again.");

    if (recaptchaVerifier) {
      recaptchaVerifier.clear();
      recaptchaVerifier = null;
    }
  } finally {
    sendOtp.disabled = false;
  }
});

verifyOtp.addEventListener("click", async () => {
  try {
    const code = otpInput.value.trim();

    if (!confirmationResult) {
      throw new Error("Please request a verification code first.");
    }

    if (!/^[0-9]{6}$/.test(code)) {
      throw new Error("Enter the six-digit verification code.");
    }

    verifyOtp.disabled = true;
    showMessage("Verifying your code...");

    await confirmationResult.confirm(code);

    showMessage("Your JEET account is verified!");
    authDialog.close();

  } catch (error) {
    console.error(error);
    showMessage(error.message || "Verification failed. Try again.");
  } finally {
    verifyOtp.disabled = false;
  }
});

onAuthStateChanged(auth, (user) => {
  if (user) {
    userLabel.textContent = user.phoneNumber || "Customer";
    authOpen.classList.add("hidden");
    account.classList.remove("hidden");
  } else {
    userLabel.textContent = "Guest";
    authOpen.classList.remove("hidden");
    account.classList.add("hidden");
  }
});

logout.addEventListener("click", async () => {
  try {
    await signOut(auth);
    showMessage("You have signed out.");
  } catch (error) {
    showMessage("Unable to sign out. Please try again.");
  }
});

console.log("JEET Firebase authentication initialized.");
