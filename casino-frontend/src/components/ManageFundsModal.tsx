import { useEffect, useState } from "react";
import "@/styles/ManageFundsModal.css"
import api from "@/services/api";
import { useSession } from "next-auth/react";
import PhoneInput from "react-phone-number-input";
import "react-phone-number-input/style.css";
import { E164Number, parsePhoneNumber, parsePhoneNumberFromString } from "libphonenumber-js/max";
import countryToCurrency, {Currencies, Countries} from "country-to-currency";
import Select from 'react-select';
import countries from "world-countries";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { fstat } from "fs";

interface ManageFundsModalProps {
    visibleImportModal: boolean;
    active_tab: "deposit" | "withdraw" | "cash";
    showModal: boolean;
    onClose: () => void;
    sessionStatus: string
    isSuperUser:boolean;
    balance?: number | null;
}

const ManageFundsModal: React.FC<ManageFundsModalProps> = ({ visibleImportModal,showModal, active_tab, onClose,sessionStatus,isSuperUser,balance }) => {
  const [activeTab, setActiveTab] = useState<"deposit" | "withdraw" | "cash">(active_tab);
  // console.log(activeTab,"kjkkk")
  const [amount, setAmount] = useState<number | "">("");
  const [bankCash, setBankCash] = useState<number | null>(null);
  const [isBankCashFetched, setIsBankCashFetched] = useState(false);
  const [redirectUrl,setRedirectUrl] = useState<string | null>(null);
  // const [upiId, setUpiId] = useState("");
  // State for user details (Only fetched from API)
  const [userDetails, setUserDetails] = useState({
    firstname: "",
    lastname: "",
    email: "",
    phone: "",
    address: "",   // ✅ new
    postal_code: "",  // ✅ new
    city: "",      // ✅ new
    country: "",   // ✅ new
  });
  const countryOptions = countries.map((country) => ({
    value: country.cca2,      // ISO Alpha-2 Code like 'US', 'IN'
    label: country.name.common, // Full country name like 'United States'
  }));
  const cityOptions: { [key: string]: { value: string, label: string }[] } = {
    US: [
      { value: "New York", label: "New York" },
      { value: "Los Angeles", label: "Los Angeles" },
      { value: "Chicago", label: "Chicago" },
    ],
    GB: [
      { value: "London", label: "London" },
      { value: "Manchester", label: "Manchester" },
      { value: "Birmingham", label: "Birmingham" },
    ],
    IN: [
      { value: "Mumbai", label: "Mumbai" },
      { value: "Delhi", label: "Delhi" },
      { value: "Bangalore", label: "Bangalore" },
    ],
    // You can add more countries/cities here later
  };
  const minAmount = 10;
  const maxAmount = 2000;

  const { data: session } = useSession() as {
    data: {
      user: {
        id: string;
        firstname?: string | null;
        lastname?: string | null;
        phone?: string | null;
        email?: string | null;
        balance?: string | null;
        // role?: string | null;
        // image?: string | null;
      };
      accessToken?: string;
    } | null;
  };

  // const userId = session?.user.id || "";
  // const userPhone = session?.user?.phone || "";
  // // const userBalance = session?.user?.balance || "";
  // const userFirstName = session?.user?.firstname || "";
  // const userLastName = session?.user?.lastname || "";
  // const userEmail = session?.user?.email || "";
  const accessToken = session?.accessToken;

  const [isLoading, setIsLoading] = useState(false);
  const [emailError, setEmailError] = useState(""); // Email validation message
  const [phoneError, setPhoneError] = useState(""); // Phone validation message
  const [isEmailFetched, setIsEmailFetched] = useState(false);
  const [isPhoneFetched, setIsPhoneFetched] = useState(false);
  const [isIframeLoading, setIsIframeLoading] = useState(false);
  const [expirationMonth, setExpirationMonth] = useState("");
  const [expirationYear, setExpirationYear] = useState("");
  const [iban, setIban] = useState("");


  const fetchUserDetails = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/getUser`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      });
  
      if (!response.ok) throw new Error("Failed to fetch user details");
  
      const data = await response.json();
      return data.user;
    } catch (error) {
      console.error("Error fetching user details:", error);
      return null;
    }
  };
  
  useEffect(() => {
    const handlePaymentMessage = async (event: MessageEvent) => {
      // console.log("Received message from iframe:", event.data);
      if (event.data?.type === "payment-complete") {
        const { status, amount } = event.data.payload;
  
        if (status === "APPROVED") {
          setIsLoading(true); // show spinner
          await waitForBalanceUpdate(amount); // wait until balance increases
          localStorage.setItem("depositAmount", amount); // store for homepage
          localStorage.setItem("status", status); // store for homepage
          handleClose(); // ✅
          window.location.href = "/"; // redirect to homepage
        }
        if (status === "FAILED" || status === "CANCELLED") {
          // Handle payment failure
          localStorage.setItem("status", status); // store for homepage
          localStorage.setItem("depositAmount", amount); // store for homepage
          handleClose(); // ✅
          window.location.href = "/"; // redirect to homepage
        }
      }
    };
  
    window.addEventListener("message", handlePaymentMessage);
    return () => window.removeEventListener("message", handlePaymentMessage);
  }, []);
  
  
  const waitForBalanceUpdate = async (amount: string | number) => {
    const oldBalance = parseFloat(localStorage.getItem("oldBalance") || "0");
    const expectedIncrease = parseFloat(amount as string);
    let attempts = 0;
    const maxAttempts = 5;
    const delayMs = 2000;
  
    while (attempts < maxAttempts) {
      try {
        const response = await api.get("/balance");
        const newBalance = response.data.balance ?? 0;
  
        if (Math.abs((newBalance - oldBalance) - expectedIncrease) < 0.01) {
          window.dispatchEvent(new Event("balance:refresh"));
          return true;
        }
      } catch (err) {
        console.error("Balance fetch error:", err);
      }
  
      await new Promise((resolve) => setTimeout(resolve, delayMs));
      attempts++;
    }
  
    console.warn("Balance not updated after max attempts");
  };
  const resetModal = () => {
    setRedirectUrl(null);
    setAmount("");
    setIsLoading(false);
  };
  
  const handleClose = () => {
    resetModal();
    onClose(); // Notify parent to close modal
  };
  
  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
  
    if (!amount || parseFloat(amount.toString()) < 10) {
      toast.error("Please enter a valid amount (minimum €10)");
      return;
    }
    if(!iban){
      toast.error("Please enter a valid IBAN");
      return;
    }
    const parsedAmount = parseFloat(amount.toString());
    const withdrawalData: any = {
      amount: parsedAmount,
      iban: iban,
    };
  
  
    try {
      // Get client IP address (if your backend handles this, you can skip fetching IP here)
      const ipRes = await fetch("https://api.ipify.org?format=json");
      const ipData = await ipRes.json();
      withdrawalData.ip_address = ipData.ip;
  
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/payment/withdraw`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(withdrawalData),
      });
  
      const result = await res.json();
  
      if (res.ok && result.success) {
        // toast.success("✅ Withdrawal request submitted.");
        setAmount("");
        setExpirationMonth("");
        setExpirationYear("");
        setIban("");
        localStorage.setItem("withdrawalAmount", parsedAmount.toString()); // store for homepage
        handleClose(); // ✅
        window.location.href = "/"; // redirect to homepage
      } else {
        toast.error(result.message || "❌ Withdrawal failed.");
      }
    } catch (err) {
      console.error("Withdraw Error:", err);
      toast.error("An error occurred while processing your request.");
    }
  };
  
  

  // ✅ Sync state when `active_tab` changes
  useEffect(() => {
    setActiveTab(active_tab);
    if (activeTab !== "withdraw") {
      setIban("");
    }
  }, [active_tab]); // Runs whenever `active_tab` updates

  useEffect(() => {
    const fetchUserBankDetails = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/payment/getUserBankDetails`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
        });

        if (!res.ok) throw new Error("Failed to fetch bank details");

        const data = await res.json();
        if (data?.bankDetails?.iban) {
          setIban(data.bankDetails.iban);
        } else {
          console.log("No bank details found for user.");
        }
      } catch (err) {
        console.warn("User has no saved bank details or API failed:", err);
      }
    };

    if (activeTab === "withdraw" && sessionStatus === "authenticated" && accessToken) {
      fetchUserBankDetails();
    }
  }, [activeTab, sessionStatus, accessToken]);
  
  useEffect(() => {
    const fetchAndSetUserDetails = async () => {
      if (sessionStatus !== "authenticated" || !accessToken) return;
  
      try {
        const user = await fetchUserDetails();
        if (user) {
          setUserDetails({
            firstname: user.firstname || "",
            lastname: user.lastname || "",
            email: user.email || "",
            phone: user.phone || "",
            address: user.address || "",     // ✅
            postal_code: user.postal_code || "",   // ✅
            city: user.city || "",           // ✅
            country: user.country || "",     // ✅
          });
          // ✅ Set `isEmailFetched` to `true` if email exists in the database
          if (user.email) {
            setIsEmailFetched(true);
          }
          if (user.phone) {
            setIsPhoneFetched(true);
          }
        }
      } catch (error) {
        console.error("Error fetching user details:", error);
      }
    };
  
    fetchAndSetUserDetails();
  }, [sessionStatus, accessToken]); // Run when session is authenticated
  
  
  useEffect(()=>{
    if(sessionStatus === "authenticated" && !isBankCashFetched){
      api.get(`/bankCash/get-bank-cash`)
        .then((res) => {
          setBankCash(res.data.bank_cash);
          setIsBankCashFetched(true);
        })
        .catch((err) => console.error("Balance error:", err));
    }
  }, [sessionStatus,isBankCashFetched])  
  if (!showModal) return null;

  const checkUserExists = async (type: "email" | "phone", value: string) => { 
    if (!value) return;
  
    try {
      const encodedValue = encodeURIComponent(value); // ✅ Ensure `+` is preserved
  
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/check-user-exist/?${type}=${encodedValue}`,
        {
          method: "GET",
        }
      );
  
      if (!response.ok) throw new Error("Failed to fetch user details");
  
      const data = await response.json();
  
      if (data.exists) {
        if (type === "email") setEmailError("Email already exists. Please use another one.");
        if (type === "phone") setPhoneError("Phone number already exists. Please use another one.");
      } else {
        if (type === "email") setEmailError("");
        if (type === "phone") setPhoneError("");
      }
    } catch (error) {
      console.error(`Error checking ${type}:`, error);
      if (type === "email") setEmailError("Error checking email. Please try again.");
      if (type === "phone") setPhoneError("Error checking phone. Please try again.");
    }
  };
    
  const isValidEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(email);
  };
  
  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const email = e.target.value;
    setUserDetails({ ...userDetails, email });
  
    if (email === "") {
      setEmailError(""); // Reset error if empty
      return;
    }
  
    if (!isValidEmail(email)) {
      setEmailError("Enter a valid Email i.e., abc@gmail.com");
      return;
    }
  
    setEmailError(""); // Reset error before making API call
    checkUserExists("email", email); // Check only if valid email
  };
  

  const isValidPhone = (phone: string) => {
    const phoneNumber = parsePhoneNumberFromString(phone);
    return phoneNumber ? phoneNumber.isValid(): false;
  };

  const handlePhoneChange = (value?: E164Number) => {
    const phone = value || "";
    
    setUserDetails({ ...userDetails, phone });
  
    if (phone === "") {
      setPhoneError(""); // Reset error if empty
      return;
    }
  
    if (!isValidPhone(phone)) {
      setPhoneError("Enter a valid phone number.");
      return;
    }
  
    setPhoneError(""); // Reset error before making API call
    checkUserExists("phone", phone); // Check only if valid phone
  };
  


  const handleAmountChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(event.target.value);
    setAmount(isNaN(value) ? "" : value); // Prevents NaN values when deleting input
  };
  
  const handleSubmit = async (e: any) => {
    e.preventDefault();

    setIsLoading(true);

    // Ensure user details are updated before sending
    const updatedUserDetails = {
        ...userDetails,
        email: userDetails.email,
        phone: userDetails.phone,
        firstname:  userDetails.firstname,
        lastname: userDetails.lastname,
        address: userDetails.address,
        postal_code: userDetails.postal_code,
        city: userDetails.city,
        country: userDetails.country,
    };

    console.log("Final User Details:", updatedUserDetails); // Debugging

    const { countryCode, currency } = getCountryFromPhone(updatedUserDetails.phone);

    const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/payment/deposit`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({
            amount,
            user: updatedUserDetails,
            currency,
            country: countryCode,
        }),
    });

    const data = await response.json();
    // console.log("Payment Response: ", response); // Debugging
    console.log("Payment Data: ", data); // Debugging

    if (data.success) {
        // window.location.href = data.redirect_url;
        setRedirectUrl(data.redirect_url);
        // console.log("Redirect URL: ", redirectUrl); // Debugging
        setIsIframeLoading(true);
        setIsLoading(false);
    } else {
        toast.error("Payment initiation failed.");
        setIsLoading(false);
    }
};

  // Function to extract country code from phone number
  const getCountryFromPhone = (phone: string):{countryCode: string; currency: string} => {
    try {
        const phoneNumber = parsePhoneNumberFromString(phone);
        if (!phoneNumber || typeof phoneNumber.country !== "string") {
          // console.error("Invalid phone number or missing country code.");
          return {countryCode: "GB", currency: "GBP"};
        }
        const countryCode = phoneNumber.country.trim().toUpperCase(); // Ensure it's a properly formatted string
        
        const currency = countryToCurrency[countryCode as keyof typeof countryToCurrency];
        // const currency = countryToCurrency[countryCode];
        return {countryCode,currency};
      } catch (error) {
        console.error("Error parsing phone number:", error);
        return {countryCode: "GB", currency: "GBP"};
    }
  };
  


  // const handlePhoneChange = (value: string) => {
  //   if (!value) return;

  //   const countryCode = getCountryFromPhone(value);
  //   countryCode = String(countryCode);
  //   const currency = countryToCurrency[countryCode as keyof typeof countryToCurrency];
  //   const currency = countryToCurrency[countryCode];
  //   setUserCountry(countryCode);
  //   setUserCurrency(currency);

  //   console.log(`🌍 Country: ${countryCode}, 💰 Currency: ${currency}`);
  // };
  
  return (
    <>
    
    <ToastContainer position="bottom-right" autoClose={3000} hideProgressBar={false} />
    <div className={`modal fade ${visibleImportModal ? 'show d-block' : ''} import-modal`} tabIndex={-1} role="dialog">
      <div className="modal-dialog modal-dialog-centered balancemodal">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Manage Funds</h5>
            <button type="button" className="btn-close" onClick={handleClose}></button>
          </div>
          <div className="modal-body">
          {isLoading ? (
            <div className="mt-3">
            <div className="d-flex justify-content-center align-items-center flex-column py-5">
              <div className="spinner-border text-danger p-4" role="status" />
              <p className="mt-3 mb-0 text-white">Finalizing deposit...</p>
            </div>
            </div>
          ) : redirectUrl ? (
              <div className="mt-3">
                {isIframeLoading && (
                  <div className="iframe-loader d-flex justify-content-center align-items-center flex-column py-5" >
                    <div className="spinner-border text-danger p-4" role="status" />
                    <p className="mt-3 mb-0 text-white">Loading payment gateway...</p>
                  </div>
                )}
                <iframe 
                  src={redirectUrl}
                  allow="payment *"
                  sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-top-navigation"
                  // sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
                  title="Deposit Payment"
                  width="100%"
                  height="600px"
                  style={{ border: "none" }}
                  onLoad={() => setIsIframeLoading(false)}  // or hide spinner
                />
              </div>
              ) : (
            <>
            <ul className="nav nav-tabs">
              <li className="nav-item">
                <button
                  className={`nav-link ${activeTab === "deposit" ? "active" : ""}`}
                  onClick={() => setActiveTab("deposit")}
                >
                  Deposit
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link ${activeTab === "withdraw" ? "active" : ""}`}
                  onClick={() => setActiveTab("withdraw")}
                >
                  Withdraw
                </button>
              </li>
              {isSuperUser && (
                <li className="nav-item">
                  <button
                    className={`nav-link ${activeTab === "cash" ? "active" : ""}`}
                    onClick={() => setActiveTab("cash")}
                  >
                    Cash
                  </button>
                </li>
              )}
            </ul>

            {activeTab === "deposit" && (
              <div className="mt-3 form-group">

                {/* <label>Enter Amount (€)</label>
            <input type="number" className="form-control" placeholder="Enter amount" min={minAmount} max={maxAmount} onChange={handleAmountChange} /> */}
                
                <form onSubmit={handleSubmit}>
                  <div className="depositform">
                    <div className="form-group">
                      <label>Enter Amount (€)</label>
                      <input
                        type="text"
                        inputMode="decimal"
                        pattern="[0-9]*"
                        className="form-control"
                        placeholder="Amount"
                        value={amount}
                        onChange={handleAmountChange}
                        required />
                      {amount !== "" && amount < minAmount ? (
                        <p className="text-danger mt-2">Minimum {activeTab} amount is €{minAmount}</p>
                      ) : ""}
                      {amount !== "" && amount > maxAmount ? (
                        <p className="text-danger mt-2">Maximum {activeTab} amount is €{maxAmount}</p>
                      ) : ""}
                      {/* <label>Enter UPI ID</label>
            <input
              type="text"
              className="form-control"
              placeholder="UPI ID (e.g., 1234567890@paytm)"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              required
            /> */}
                    </div>
                    <div className="namecombine">
                      <div className="form-group">
                        <label>First Name</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="First Name"
                          value={userDetails.firstname}
                          onChange={(e) => { const value = e.target.value.replace(/[^A-Za-z]/g, ''); setUserDetails({ ...userDetails, firstname: value }); } }
                          required />
                        {userDetails.firstname !== "" && userDetails.firstname.length < 1 ?
                          (<p className="text-danger mt-2">Enter at least two letters</p>) : ("")}
                      </div>
                      <div className="form-group">
                        <label>Last Name</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Last Name"
                          value={userDetails.lastname}
                          onChange={(e) => { const value = e.target.value.replace(/[^A-Za-z]/g, ''); setUserDetails({ ...userDetails, lastname: value }); } }
                          required />
                        {userDetails.lastname !== "" && userDetails.lastname.length < 1 ?
                          (<p className="text-danger mt-2">Enter at least two letters</p>) : ("")}
                      </div>
                    </div>
                    {/* <div className="form-group">
                      <label>Email</label>
                      <input
                        type="email"
                        className="form-control"
                        placeholder="Email"
                        value={userDetails.email}
                        disabled={isEmailFetched}
                        onChange={handleEmailChange}
                        required />
                      {emailError && <p className="text-danger mt-2">{emailError}</p>}
                    </div> */}
                    <div className="namecombine">
                      <div className="form-group">
                        <label>Address</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Address"
                          value={userDetails.address}
                          onChange={(e) => setUserDetails({ ...userDetails, address: e.target.value })}
                          required />
                          {userDetails.address == ""?
                            (<p className="text-danger mt-2">Please enter address</p>) : ("")}
                      </div>

                      <div className="form-group">
                        <label>Postcode</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Postcode"
                          value={userDetails.postal_code}
                          onChange={(e) => setUserDetails({ ...userDetails, postal_code: e.target.value })}
                          required />
                          {userDetails.postal_code == ""?
                            (<p className="text-danger mt-2">Please enter postal code</p>) : ("")}
                      </div>
                    </div>
                    <div className="form-group">
                      <label>Country</label>
                      <Select
                        options={countryOptions}
                        value={countryOptions.find(option => option.value === userDetails.country)}
                        onChange={(selectedOption) => setUserDetails({ ...userDetails, country: selectedOption?.value || "" })}
                        placeholder="Select your country"
                        isSearchable
                        required />
                    </div>
                    <div className="form-group">
                      <label>City</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="City"
                        value={userDetails.city}
                        onChange={(e) => setUserDetails({ ...userDetails, city: e.target.value })}
                        required
                      />
                      {userDetails.city == ""?
                          (<p className="text-danger mt-2">Please enter city</p>) : ("")}
                    </div>
{/* 
                      <div className="form-group">
                        <label>Phone</label>
                    
                        <PhoneInput
                          international
                          defaultCountry="GB"
                          countrySelectProps={{ unicodeFlags: true }}
                          value={userDetails.phone}
                          disabled={isPhoneFetched}
                          // onChange={(value) => handlePhoneChange(value)}
                          onChange={(value) => handlePhoneChange(value)}
                          // onChange={(e) => setUserDetails({ ...userDetails, phone: e.target.value || "" })}
                          required />
                        {phoneError && <p className="text-danger mt-2">{phoneError}</p>}

                      </div> */}
                    <button className="btn btn-success w-100 mt-2"
                      disabled={!amount || amount < minAmount ||
                        !amount || amount > maxAmount ||
                        // !isValidPhone(userDetails.phone) ||
                        // !isValidEmail(userDetails.email) ||
                        !(userDetails.firstname.length >= 1) ||
                        !(userDetails.lastname.length >= 1) ||
                        !(userDetails.address.length >= 3) ||       
                        !(userDetails.postal_code.length >= 2) ||       
                        !(userDetails.city.length >= 2) ||    
                        !(userDetails.country.length === 2)}    
                    >
                      {isLoading ? (<span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>) : "Deposit"}
                    </button>

                  </div>
                </form>
              </div>

            )}

            {activeTab === "withdraw" && (
              <div className="mt-3 form-group">
                <form onSubmit={handleWithdraw}>
                <div className="depositform">
                  <div className="form-group">
                    <label>Enter Amount (€)</label>
                    <input
                      type="number"
                      className="form-control"
                      placeholder="Enter amount"
                      value={amount}
                      onChange={handleAmountChange}
                      min={minAmount}
                      required
                    />
                    {/* Show real-time balance info */}
                    {balance !== null && (
                      <p className="mt-2 text-secondary" style={{ fontSize: "0.9rem" }}>
                        Available Balance: <strong>€{(balance ?? 0)}</strong>
                      </p>
                    )}
                    {amount !== "" && amount < minAmount && (
                      <p className="text-danger mt-2">Minimum withdrawal amount is €{minAmount}</p>
                    )}
                    {amount !== "" && amount > (balance ?? 0) && (
                      <p className="text-danger mt-2">Withdrawal amount exceeds available balance</p>
                    )}
                  </div>
                  
                  <div className="form-group">
                    <label>IBAN</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Enter IBAN"
                      value={iban}
                      onChange={(e) => setIban(e.target.value)}
                      required
                    />
                  </div>
                  {/* Dynamic fields based on amount */}
                  {/* {amount !== "" && parseFloat(amount.toString()) > 2000 ? (
                    <div className="form-group">
                      <label>IBAN</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Enter IBAN"
                        value={iban}
                        onChange={(e) => setIban(e.target.value)}
                        required
                      />
                    </div>
                  ) : amount !== "" && parseFloat(amount.toString()) > 0 && parseFloat(amount.toString()) <= 2000 ? (
                    <>
                      <div className="form-group">
                        <label>Card Expiry Month</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="MM"
                          value={expirationMonth}
                          onChange={(e) => setExpirationMonth(e.target.value)}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Card Expiry Year</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="YY"
                          value={expirationYear}
                          onChange={(e) => setExpirationYear(e.target.value)}
                          required
                        />
                      </div>
                    </>
                  ) : null} */}

            
                  
            
                  {/* <div className="withdrawformbtn"> */}
                    <button className="btn btn-success w-100 mt-2"
                        disabled={!amount || amount < minAmount || amount > (balance ?? 0) || !iban} type="submit">
                      {isLoading ? (
                        <span className="spinner-border spinner-border-sm me-2" role="status" />
                      ) : (
                        "Withdraw"
                      )}
                    </button>
                  {/* </div> */}
                </div>
                </form>
              </div>
              // <div className="mt-3 form-group">
              //   <label>Enter Amount (€)</label>
              //   <input type="number" className="form-control" placeholder="Enter amount" min={minAmount} onChange={handleAmountChange} />
              //   {amount !== "" && amount < minAmount ? (
              //     <p className="text-danger mt-2">Minimum {activeTab} amount is €{minAmount}</p>
              //   ) : ""}
              //   <button className="btn btn-danger w-100 mt-2" disabled={amount === "" || amount < minAmount}>Withdraw</button>
              // </div>
            )}
            {activeTab === "cash" && (
              <div className="cashamoutshow">
                <p><span>€</span> {bankCash ? bankCash : 0}</p>
              </div>
            )}
            </>
            )}
          </div>
        </div>
      </div>
    </div></>
  );
}

export default ManageFundsModal
