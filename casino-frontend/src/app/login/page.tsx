"use client";
import { useState, useEffect } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import "react-phone-number-input/style.css";
import PhoneInput, { getCountries } from 'react-phone-number-input';
import "@/styles/login.css";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "react-phone-number-input/style.css";
import axios from "axios";

import { isValidPhoneNumber } from 'libphonenumber-js';
export default function LoginPage() {
  const router = useRouter();

  const [passcode, setPasscode] = useState("");
  const [newPasscode, setNewPasscode] = useState("");
  const [confirmNewPasscode, setConfirmNewPasscode] = useState("");
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [verificationMessage, setVerificationMessage] = useState(
    "Verifying your email..."
  );
  const [token, setToken] = useState<string | null>(null);
  const [phoneNumber, setPhoneNumber] = useState<string>("");
  const [resetPasscodeMode, setResetPasscodeMode] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [isLoadingReset, setIsLoadingReset] = useState(false);
  const [email, setEmail] = useState("");
  const [isLoginEmail, setIsLoginEmail] = useState(false);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const tokenFromUrl = urlParams.get("token");
    if (tokenFromUrl) {
      setToken(tokenFromUrl);
      setShowModal(true);
      verifyEmail(tokenFromUrl);
    }
  }, []);

  const verifyEmail = async (token: string) => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/verify-email?token=${token}`,
        { method: "GET" }
      );

      const data = await response.json();
      if (response.ok) {
        setVerificationMessage(
          "✅ Email successfully verified! Redirecting to login..."
        );
        toast.success("Email successfully verified! Redirecting to login...", {
          autoClose: 3000,
        });
        setTimeout(() => {
          window.location.href = "/login";
        }, 3000);
      } else {
        setVerificationMessage(`❌ ${data.message || "Verification failed."}`);
        toast.error(data.message || "Verification failed.", {
          autoClose: 3000,
        });
        setTimeout(() => {
          window.location.href = "/login";
        }, 3000);
      }
    } catch (_error) {
      setVerificationMessage(
        `❌ ${_error || "Verification failed. Please try again."}`
      );
      toast.error("Verification failed. Please try again.", {
        autoClose: 3000,
      });
      setTimeout(() => {
        window.location.href = "/login";
      }, 3000);
    }
  };

  const isValidEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(email);
  };

  const validateEmailLogin = () => {
    if (!email.trim()) {
      toast.error("Email is required");
      return false;
    }
    if (!isValidEmail(email)) {
      toast.error("Enter a valid email (e.g., example@mail.com).");
      return false;
    }
    if (!passcode.trim()) {
      toast.error("Password is required");
      return false;
    }
    return true;
  };

  const validatePhoneLogin = () => {
    if (!phoneNumber) {
      toast.error("Phone number is required");
      return false;
    }
    if (!passcode) {
      toast.error("Passcode is required");
      return false;
    }
    return true;
  };

  const showEmailField = () => {
    setIsLoginEmail(!isLoginEmail);
    // Reset form fields when switching
    setEmail("");
    setPhoneNumber("");
    setPasscode("");
  };

  // const handleLoginWithEmail = async (e: React.FormEvent) => {
  //   e.preventDefault();
  //   if (!validateEmailLogin()) return;

  //   setLoading(true);
  //   try {
  //     await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
  //       email,
  //       passcode,
  //     });

  //     toast.success("Login successful! Redirecting...");
  //     // setTimeout(() => router.push("/"), 2000);
  //     const urlParams = new URLSearchParams(window.location.search);
  //     const redirectUrl = urlParams.get("redirect") || "/";
  //     router.push(redirectUrl);
  //   } catch (_error) {
  //     console.error("Login failed:", error);
  //     toast.error("Invalid credentials! Please try again.");
  //   } finally {
  //     setLoading(false);
  //   }
  // };
  const handleLoginWithEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateEmailLogin()) return;
  
    setLoading(true);
    try {
      // Directly use NextAuth's signIn function
      const result = await signIn("credentials", {
        email,
        passcode,
        redirect: false,
      });
  
      if (result?.error) {
        toast.error(result.error || "Login failed! Invalid credentials.");
      } else {
        toast.success("Login successful! Redirecting...");
        const urlParams = new URLSearchParams(window.location.search);
        const redirectUrl = urlParams.get("redirect") || "/";
        setTimeout(() => {
          window.location.href = redirectUrl;
        }, 1000);
      }
    } catch (_error) {
      console.error("Login error:", _error);
      toast.error("Something went wrong! Please try again.");
    } finally {
      setLoading(false);
    }
  };
  
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validatePhoneLogin()) return;

    setLoading(true);
    try {
      const result = await signIn("credentials", {
        phone: phoneNumber,
        passcode,
        redirect: false,
      });
      console.log(result,"login result")
      if (result?.error) {
        toast.error("Invalid Credentials!");
      } else {
        // toast.success("Login successful! Redirecting...");
        const urlParams = new URLSearchParams(window.location.search);
        const redirectUrl = urlParams.get("redirect") || "/";
        console.log("Redirecting to:", redirectUrl)

        setTimeout(() => {
          // router.replace(redirectUrl);
          window.location.href = redirectUrl;
        }, 1000);
      }
    } finally {
      setLoading(false);
    }
  };

  // const handleForgotPasscode = async () => {
  //   if (!phoneNumber) {
  //     toast.error("Enter phone number");
  //     return;
  //   }

  //   setIsLoadingReset(true);
  //   setLoading(true);
  //   try {
  //     await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/send-otp`, {
  //       phone: phoneNumber,
  //       resetting: "resetting",
  //     });

  //     toast.success("OTP sent to your phone!");
  //     setResetPasscodeMode(true);
  //     setOtpSent(true);
  //   } catch (_error) {
  //     toast.error("Error sending OTP or Invalid Number. Try again.");
  //   } finally {
  //     setLoading(false);
  //     setIsLoadingReset(false);
  //   }
  // };
//   const handleForgotPasscode = async () => {
//   if (!phoneNumber || phoneNumber.length < 10) {
//     toast.error("Enter a valid phone number");
//     return;
//   }

//   setIsLoadingReset(true);
//   setLoading(true);
//   try {
//     await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/send-otp`, {
//       phone: phoneNumber,
//       resetting: "resetting",
//     });

//     toast.success("OTP sent to your phone!");
//     setResetPasscodeMode(true);
//     setOtpSent(true);
//   } catch (_error) {
//     toast.error("Error sending OTP or Invalid Number. Try again.");
//   } finally {
//     setLoading(false);
//     setIsLoadingReset(false);
//   }
// };
  const isValidInternationalPhone = (phone: string) => {
    try {
      if (!phone) return false;
      
      // Try to parse and validate the phone number
      return isValidPhoneNumber(phone);
    } catch (error) {
      return false;
    }
  };

  const handleForgotPasscode = async () => {
    if (!phoneNumber) {
      toast.error("Enter phone number");
      return;
    }

    if (!isValidInternationalPhone(phoneNumber)) {
      toast.error("Please enter a valid phone number");
      return;
    }

    setIsLoadingReset(true);
    setLoading(true);
    try {
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/send-otp`, {
        phone: phoneNumber,
        resetting: "resetting",
      });
      toast.success("OTP sent to your phone!");
      setResetPasscodeMode(true);
      setOtpSent(true);
    } catch (_error) {
      toast.error("Error sending OTP or Invalid Number. Try again.");
    } finally {
      setLoading(false);
      setIsLoadingReset(false);
    }
  };


  const handleVerifyOtp = async () => {
    if (!otp) {
      toast.error("Enter OTP");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/verify-otp`,
        { phone: phoneNumber, otp }
      );

      if (res.data.success) {
        toast.success("OTP verified! Enter a new passcode.", {
          autoClose: 2000,
        });
        setOtpVerified(true);
      } else {
        toast.error("Invalid OTP. Please try again.", { autoClose: 2000 });
      }
    } catch (_error) {
      toast.error("OTP Verification Failed. Try again.", { autoClose: 2000 });
    } finally {
      setLoading(false);
    }
  };

  const handleResetPasscode = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newPasscode || newPasscode.length < 6) {
      toast.error("New passcode must be at least 6 digits");
      return;
    }
    if (newPasscode !== confirmNewPasscode) {
      toast.error("Passcodes do not match");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/signup-phone`,
        {
          phone: phoneNumber,
          passcode1: newPasscode,
          passcode2: confirmNewPasscode,
        }
      );

      if (res.data.success) {
        toast.success("Password Reset Successfully! Please enjoy the games", {
          autoClose: 3000,
        });

        const result = await signIn("credentials", {
          phone: phoneNumber,
          passcode: newPasscode,
          redirect: false,
        });

        if (result?.error) {
          toast.error(result.error, { autoClose: 2000 });
        } else {
          setTimeout(() => router.push("/"), 3000);
        }
      } else {
        toast.error("Failed to Reset Passcode. Try again.", {
          autoClose: 2000,
        });
      }
    } catch (_error) {
      toast.error("Error resetting passcode. Try again.");
    } finally {
      setLoading(false);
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
      <section className="login">
        <div className="container">
          <div className="col-lg-6 mx-auto">
            <div className="loginform">
              <h2>{resetPasscodeMode ? "Reset Passcode" : "Sign In"}</h2>
              <form
                onSubmit={
                  resetPasscodeMode
                    ? handleResetPasscode
                    : isLoginEmail
                    ? handleLoginWithEmail
                    : handleLogin
                }
              >
                {isLoginEmail ? (
                  <div className="form-group">
                    <label>Email</label>
                    <input
                      type="email"
                      className="form-control"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoComplete="off"
                    />
                  </div>
                ) : (
                  <div className="form-group">
                    <label>Phone Number</label>
                    <PhoneInput
                      international
                      defaultCountry="GB"
                      countries={allowedCountries}
                      value={phoneNumber}
                      onChange={(value) => setPhoneNumber(value ?? "")}
                      disabled={otpSent}
                    />
                  </div>
                )}

                {!resetPasscodeMode ? (
                  <>
                    <div className="form-group">
                      <label>Enter Passcode</label>
                      <br />
                      <input
                        type="tel" // ✅ Opens numeric keyboard on mobile
                        inputMode="numeric" // ✅ Ensures only numeric input
                        pattern="[0-9]*" // ✅ Restricts input to numbers
                        maxLength={6} // ✅ Limits the passcode to 6 digits
                        className="form-control passcode-input"
                        value={passcode}
                        onChange={(e) => setPasscode(e.target.value.replace(/\D/g, ""))} // ✅ Prevents non-numeric input
                        autoComplete="off"
                      />
                    </div>

                    <button
                      className="btn btn-primary w-100"
                      disabled={loading}
                    >
                      {loading ? "Signing in..." : "Continue"}
                    </button>

                    <button
                      type="button"
                      onClick={showEmailField}
                      className="mt-3 btn btn-primary w-100"
                    >
                      {isLoginEmail
                        ? "Continue with Phone"
                        : "Continue With Email"}
                    </button>

                    {phoneNumber && isValidInternationalPhone(phoneNumber) && (
                      <div className="forgot-passcode">
                        <button
                          type="button"
                          className="btn btn-link p-0"
                          onClick={handleForgotPasscode}
                        >
                          Forgot Passcode?
                        </button>
                      </div>
                    )}
                  </>
                ) : otpSent && !otpVerified ? (
                  <>
                    <div className="form-group">
                      <label>Enter OTP</label>
                      <input
                        type="text"
                        maxLength={6}
                        className="form-control"
                        value={otp}
                        onChange={(e) =>
                          setOtp(e.target.value.replace(/\D/g, ""))
                        }
                        autoComplete="off"
                      />
                    </div>

                    <button
                      className="btn btn-success w-100"
                      type="button"
                      onClick={handleVerifyOtp}
                      disabled={loading}
                    >
                      {loading ? "Verifying OTP..." : "Verify OTP"}
                    </button>
                  </>
                ) : (
                  <>
                    <div className="form-group">
                      <label>New Passcode</label>
                      <input
                        type="password"
                        maxLength={6}
                        pattern="[0-9]*"
                        className="form-control"
                        value={newPasscode}
                        onChange={(e) =>
                          setNewPasscode(e.target.value.replace(/\D/g, ""))
                        }
                        autoComplete="off"
                      />
                    </div>

                    <div className="form-group">
                      <label>Confirm New Passcode</label>
                      <input
                        type="password"
                        maxLength={6}
                        pattern="[0-9]*"
                        className="form-control"
                        value={confirmNewPasscode}
                        onChange={(e) =>
                          setConfirmNewPasscode(
                            e.target.value.replace(/\D/g, "")
                          )
                        }
                        autoComplete="off"
                      />
                    </div>

                    <button
                      className="btn btn-success w-100"
                      disabled={loading}
                    >
                      {loading ? "Updating Passcode..." : "Reset Passcode"}
                    </button>
                  </>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* <div
        className={`modal fade ${showModal ? "show d-block" : "d-none"}`}
        tabIndex={-1}
        role="dialog"
      >
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title text-white">Email Verification</h5>
              <button
                type="button"
                className="btn-close"
                onClick={() => setShowModal(false)}
              ></button>
            </div>
            <div className="modal-body text-center">
              <p className="text-white">{verificationMessage}</p>
              {token && (
                <div className="spinner-border text-primary mt-2" role="status">
                  <span className="visually-hidden text-white">Loading...</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div> */}
    </>
  );
}
