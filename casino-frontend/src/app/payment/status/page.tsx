"use client";
import { useEffect } from "react";

export default function PaymentIframeRedirect() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const txid = params.get("txid");
    const status = params.get("status");
    const amount = params.get("amount");

    // Send message to parent
    if (window.parent !== window) {
      window.parent.postMessage(
        {
          type: "payment-complete",
          payload: { status, txid, amount },
        },
        "*"
      );
    }
  }, []);

  return null; // No UI
}

// "use client";

// import { useSearchParams, useRouter } from "next/navigation";
// import { Suspense, useEffect, useState } from "react";
// import "@/styles/paymentSuccess.css";
// import api from "@/services/api";

// function PaymentStatus() {
//   const searchParams = useSearchParams();
//   const router = useRouter();
  
//   const transactionId = searchParams.get("txid");
//   const status = searchParams.get("status");
//   const amount = searchParams.get("amount") || "0";

//   const [isBalanceUpdated, setIsBalanceUpdated] = useState(false);

//   useEffect(() => {
//     window.history.replaceState(null, "", window.location.href);

//     const oldBalance = parseFloat(localStorage.getItem("oldBalance") || "0");
//     const paymentAmount = parseFloat(amount);

//     const updateBalanceWithRetry = async () => {
//       let attempts = 0;
//       const maxAttempts = 5;
//       const delayMs = 2000; // 2 seconds

//       while (attempts < maxAttempts) {
//         try {
//           const response = await api.get("/balance");
//           const newBalance = response.data.balance ?? 0;

//           console.log(`Old Balance: ${oldBalance}, New Balance: ${newBalance}, Payment Amount: ${paymentAmount}`);

//           // Check if balance increased by approximately paymentAmount
//           if (Math.abs((newBalance - oldBalance) - paymentAmount) < 0.01) { 
//             // Payment reflected
//             setIsBalanceUpdated(true);
//             break;
//           }
//         } catch (err) {
//           console.error("Balance fetch error:", err);
//         }

//         attempts++;
//         console.log(`Retrying balance fetch... Attempt ${attempts}`);
//         await new Promise((resolve) => setTimeout(resolve, delayMs)); // Wait before next attempt
//       }

//       // If after retries not updated, allow user to manually refresh
//     };

//     if (status === "APPROVED" && !isBalanceUpdated) {
//       updateBalanceWithRetry();
//     }
//   }, [status, isBalanceUpdated]);

//   useEffect(() => {
//     if (isBalanceUpdated) {
//       const timer = setTimeout(() => {
//         localStorage.removeItem("oldBalance"); // Cleanup old balance
//         if (window.self !== window.top) {
//           if (window.top) {
//             window.top.location.href = "/";
//           }
//         } else {
//           window.location.href = "/";
//         }

//       }, 2000);

//       return () => clearTimeout(timer);
//     }
//   }, [isBalanceUpdated, router]);

//   return (
//     <section className="paymentsuccessfuldonemain">
//       <div className="container">
//         <div className="row">
//           <div className="col-lg-6 mx-auto">
//             <div className="paymentsuccessfuldone">
//               {status === "APPROVED" ? (
//                 <>
//                   <h1 className="text-2xl font-semibold text-green-600">Payment Successful</h1>
//                   <p className="mt-2 text-gray-600">
//                     Transaction ID: <strong>{transactionId}</strong>
//                   </p>
//                   <p className="text-gray-600">Amount: €{amount}</p>
//                   <p className="text-gray-600">Status: <strong>{status}</strong></p>
//                 </>
//               ) : (
//                 <>
//                   <h1 className="text-2xl font-semibold text-red-600">Payment Failed</h1>
//                   <p className="mt-2 text-gray-600">Your transaction could not be completed.</p>
//                 </>
//               )}

//               <button onClick={() => router.push("/")} className="btn-primary">
//                 Back to Home
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// }

// export default function PaymentStatusWrapper() {
//   return (
//     <Suspense fallback={<div>Loading...</div>}>
//       <PaymentStatus />
//     </Suspense>
//   );
// }
