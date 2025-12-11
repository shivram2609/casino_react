"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import 'react-phone-number-input/style.css';
import "@/styles/signup.css";
import Link from "next/link";
import PhoneInput, { getCountries } from 'react-phone-number-input';
import { signIn } from "next-auth/react";



export default function SignupPage() {
  const router = useRouter();
  const [phoneNumber, setPhoneNumber] = useState<string>("");
  const [otp, setOtp] = useState<string>("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showOtp, setShowOtp] = useState(false);
  const [showPasscode, setShowPasscode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [resendTimer, setResendTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const [isSignUpEMail, setIsSignUpEmail] = useState(false);
  const [email, setEmail] = useState("");


  useEffect(() => {
    if (otpSent && resendTimer > 0) {
      const timer = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    } else {
      setCanResend(true);
    }
  }, [otpSent, resendTimer]);

  // Function to send OTP
  const handleContinueWithOTP = async (e: React.FormEvent) => {
    e.preventDefault(); // Prevent redirect on button click

    if (!phoneNumber || phoneNumber.length < 10) {
      toast.error("Enter a valid phone number", { autoClose: 2000 });
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/send-otp`, { phone: phoneNumber });
      if (res.data.success){
        toast.success("OTP Sent Successfully!", { autoClose: 2000 });
        setShowOtp(true);
        setOtpSent(true);
        setResendTimer(30);
        setCanResend(false);
      }
      else {
        toast.error("Phone number exists. Continue with login!", { autoClose: 2000 });
        // setTimeout(() => router.push("/login"), 2000);
      }
    } catch (error) {
      console.log(error,"error");
      toast.error("Internal Server Error! ", { autoClose: 2000 });
    } finally {
      setLoading(false);
    }
  };


  // Email validation function
  const isValidEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(email); // Ensures @ and a dot with at least 2 characters
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
    // if (isValidEmail(e.target.value)) {
    //   toast.error("Invalid Email!", { autoClose: 2000 });
    // }
  };

  // Form validation function before submission
  const validateForm = () => {
    
    if (!email.trim()) {
      toast.error("Email is required", { autoClose: 2000 });
      return false;
    } else if (!isValidEmail(email)) {
      toast.error("Enter a valid email (e.g., example@mail.com).", { autoClose: 2000 });
      return false;
    }

    if (!password.trim()) { 
      toast.error("Password is required",{ autoClose: 2000 });
      return false;
    }
    return true; // Return true if no errors
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
  
    if (!validateForm()) return; // Only submit if form is valid
    setLoading(true);
    try {
      const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/signup`, {
        email,
        password,
      });
  
      // Assuming the backend response contains a 'message' field
      const message = response.data.message || "Signup successful! Redirecting to login...";
  
      toast.success(message);
      setTimeout(() => router.push("/login"), 2000);
    } catch (error) {
      // console.error("Signup failed:", error);
      
      // Check if it's an AxiosError and extract the message
      if (axios.isAxiosError(error)) {
        const errorMessage = error.response?.data?.message || "Signup failed! Please try again.";
        toast.error(errorMessage);
      } else {
        toast.error("An unexpected error occurred. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };
  
  

  const showEmailForm= ()=>{
    setIsSignUpEmail(!isSignUpEMail);
  };

  // Function to verify OTP
  const submitPhoneOTP = async (e: React.FormEvent) => {
    e.preventDefault(); // Prevent redirect on button click

    if (!otp || otp.length !== 6) {
      toast.error("Enter a valid 6-digit OTP", { autoClose: 2000 });
      return;
    }

    try {
      const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/verify-otp`, { phone: phoneNumber, otp });

      if (res.data.success) {
        toast.success("OTP Verified Successfully!", { autoClose: 2000 });
        setShowPasscode(true);
      } else {
        toast.error("Invalid OTP. Please try again.", { autoClose: 2000 });
      }
    } catch (error) {
      console.log(error,"error");
      toast.error("OTP Verification Failed. Try again.", { autoClose: 2000 });
    }
  };

  // Function to resend OTP
  const resendOTP = async (e: React.FormEvent) => {
    e.preventDefault(); // Prevent redirect on button click

    if (!canResend) return;

    setLoading(true);
    try {
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/send-otp`, { phone: phoneNumber });
      toast.success("OTP Resent Successfully!", { autoClose: 2000 });
      setResendTimer(30);
      setCanResend(false);
    } catch (error) {
      console.log(error,"error");
      toast.error("Failed to resend OTP. Try again.", { autoClose: 2000 });
    } finally {
      setLoading(false);
    }
  };

  // Function to handle passcode submission
  const handleNewPasscodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); // Prevent redirect on button click

    if (!password || !confirmPassword) {
      toast.error("Enter both passcode fields!", { autoClose: 2000 });
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passcodes do not match!", { autoClose: 2000 });
      return;
    }

    try {
      const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/signup-phone`, { phone: phoneNumber, passcode1: password, passcode2: confirmPassword });
      
      if (res.data.success) {
        toast.success("Signup successful! Please enjoy the games", { autoClose: 3000 });

        // Login user after successful signup
        const result = await signIn("credentials", { phone: phoneNumber, passcode: password, redirect: false });

        if (result?.error) {
          toast.error(result.error, { autoClose: 2000 });
        } else {
          setTimeout(() => router.push("/"), 3000); // Redirect only if login is successful
        }
      } else {
        toast.error("Failed to create account. Try again.", { autoClose: 2000 });
      }
    } catch (error) {
      console.log(error,"error");
      toast.error("Signup Failed. Try again.", { autoClose: 2000 });
    }
  };

  const allowedCountries = getCountries().filter(
    (c) => ! [
      'AE', 'AF', 'AZ', 'BD', 'BE', 'BH', 'BG', 'CN', 'CU', 'CY', 'CZ', 'DE', 'ES', 'ET',
      'FR', 'GI', 'GR', 'HK', 'HR', 'HU', 'ID', 'IL', 'IN', 'IR', 'IS', 'IT', 'JP', 'KP',
      'KW', 'LT', 'LV', 'MT', 'MY', 'NL', 'NO', 'NP', 'OM', 'PK', 'PL', 'PT', 'QA', 'RO',
      'RU', 'SA', 'SD', 'SE', 'SG', 'SI', 'SK', 'SY', 'TR', 'TW', 'UA', 'US', 'VE', 'VN'
    ].includes(c)
  );

  return (
    <>
      <ToastContainer />
      <section className="container mt-5 signupmain">
        <div className="row justify-content-center container">
          <div className="col-md-6 row">
            <div className="card shadow p-4 signupform">
              <h2 className="text-center mb-4">Sign Up</h2>
              {!isSignUpEMail ? (
              <>
                {!showPasscode ? (
                  <form>
                    <div className="mb-3 form-group">
                      <label className="form-label">Phone Number</label>
                      <PhoneInput
                        international
                        defaultCountry="GB"
                        countries={allowedCountries}
                        value={phoneNumber}
                        onChange={(value) => setPhoneNumber(value ?? "")}
                      />
                    </div>

                    {showOtp && (
                      <div className="mb-3 form-group">
                        <label className="form-label">Enter OTP</label>
                        <input type="text" className="form-control" value={otp} onChange={(e) => setOtp(e.target.value)} autoFocus />
                        <div className="d-flex justify-content-between mt-2">
                          <button disabled={!canResend} onClick={resendOTP} className="btn btn-secondary">
                            Resend OTP {resendTimer > 0 && `(${resendTimer}s)`}
                          </button>
                          <button onClick={() => setShowOtp(false)} className="btn btn-link">Edit Phone Number</button>
                        </div>
                      </div>
                    )}

                    {!showOtp ? (
                      <button disabled={loading} onClick={handleContinueWithOTP} className="btn btn-success w-100">
                        {loading ? "Sending OTP..." : "Continue"}
                      </button>
                    ) : (
                      <button disabled={loading} onClick={submitPhoneOTP} className="btn btn-success w-100">
                        {loading ? "Verifying OTP..." : "Submit OTP"}
                      </button>
                    )}
                  </form>
                ) : (
                  <form>
                    <div className="mb-3 form-group">
                      <label className="form-label">Set Passcode</label>
                      <input
                        type="tel" // ✅ Opens numeric keyboard on mobile
                        inputMode="numeric" // ✅ Ensures only numeric input
                        pattern="[0-9]*" // ✅ Restricts input to numbers
                        maxLength={6} // ✅ Limits the passcode to 6 digits
                        className="form-control passcode-input"
                        value={password}
                        onChange={(e) => { const numericValue = e.target.value.replace(/\D/g, "");  setPassword(numericValue); }}
                        autoComplete="off"
                      />
                      
                    </div>

                    <div className="mb-3 form-group">
                      <label className="form-label">Confirm Passcode</label>
                      <input type="tel" inputMode="numeric" maxLength={6} pattern="[0-9]*" className="form-control passcode-input" value={confirmPassword} onChange={(e) => { const numericValue = e.target.value.replace(/\D/g, ""); setConfirmPassword(numericValue); }} />
                    </div>

                    <button onClick={handleNewPasscodeSubmit} className="btn btn-success w-100">Continue</button>
                  </form>
                )}
              </>
              ):(
                <form>
                <div className="mb-3 form-group">
                <label>Email</label>
                  <input
                    type="email"
                    className="form-control"
                    value={email}
                    onChange={handleEmailChange}
                    autoComplete="off"
                  />
                </div>
                <div className="mb-3 form-group">
                <label className="form-label">Passcode</label>
                <input type="password" maxLength={6} pattern="[0-9]*" className="form-control" value={password} onChange={(e) => { const numericValue = e.target.value.replace(/\D/g, "");  setPassword(numericValue); }} />
                </div>

                <button disabled={loading} onClick={handleSignup} className="btn btn-success w-100">Continue</button>
              </form>

              ) }
              <div className="text-center mt-3">
                <button onClick={showEmailForm} className="btn btn-success w-100">
                  {isSignUpEMail ?"Continue With Phone":"Continue with Email"}
                  </button>
                <p>Already have an account? <Link href="/login">Sign In</Link></p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
