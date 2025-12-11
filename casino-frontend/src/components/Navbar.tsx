"use client";
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import "@/styles/navbar.css";
import { usePathname, useRouter } from "next/navigation";
import api from "@/services/api";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import ManageFundsModal from "./ManageFundsModal";

interface ManageFundsModalProps {
  showModal: boolean;
  onClose: () => void;
}

export default function Navbar() {
  const { data: session, status } = useSession();
  // const { data: session } = useSession() as {
  //   data: { 
  //     user: { 
  //         id: string; 
  //         name?: string | null; 
  //         email?: string | null; 
  //         role?: string | null;
  //         balance?: any;  
  //     },accessToken:any; 
  //   } | null;
  // };

  // const sessionData = useMemo(() => session, [session]);
  const pathname = usePathname();
  const router = useRouter();
  // Extract user role (assuming session.user.role contains the role)
  const isSuperUser = session?.user?.is_superuser ?? false;
  // const isAccountant = session?.user?.is_accountant ?? false;
  const [balance, setBalance] = useState<number | null>(null);
  const [isBalanceFetched, setIsBalanceFetched] = useState(false);
  const deferredBalance = useDeferredValue(balance);
  const [showModal, setShowModal] = useState(false);
  const [activeTab, setActiveTab] = useState<"deposit" | "withdraw" | "cash">("deposit");
  console.log(activeTab);
  const handleLogout = async () => {
    console.log("Logging out...", window.location.origin);
    await signOut({ callbackUrl: window.location.origin });
  };
  useEffect(() => {
    const refreshBalance = async () => {
      if (!session) return;
      try {
        const res = await api.get("/balance");
        setBalance(res.data.balance); // or update context/store
      } catch (err) {
        console.error("Failed to refresh balance", err);
      }
    };
    window.addEventListener("balance:refresh", refreshBalance);
    // Refresh balance on every page navigation
    refreshBalance();
    return () => {
      window.removeEventListener("balance:refresh", refreshBalance);
    };
  }, [pathname, session]);
  useEffect(() => {
    // console.log('status:', status);
    // console.log('isBalanceFetched:', isBalanceFetched);
    if (status == "authenticated" && !isBalanceFetched) {
      api.get(`/balance`)
        .then((res) => {
          setBalance(res.data.balance);
          localStorage.setItem("oldBalance", res.data.balance.toString());
          setIsBalanceFetched(true);
        })
        .catch((err) => console.error("Balance error:", err));
    }
  }, [status, isBalanceFetched]);

  return (
    <>
      {/* ✅ Navbar */}
      <nav className="navbar navbar-expand-lg navbar-custom">
        <div className="container-fluid">
          <Link className="navbar-brand" href="/">
            <img src="/logo.svg" alt="Logo" />
          </Link>

          <div className="d-flex align-items-center">
            {status == "authenticated" ? (
              <>
                {/* ✅ Clicking balance opens Deposit/Withdraw Modal */}
                <div className="addmoney" onClick={() => setShowModal(true)} style={{ cursor: "pointer" }}>
                  <p><span>€</span> <span className="balance">{deferredBalance ?? "Loading..."}</span></p>
                </div>

                {/* ✅ User Dropdown Menu */}
                <div className="rightnav">
                  <div className="dropdown">
                    <button className="btn btn-secondary dropdown-toggle" type="button" id="dropdownMenuButton1" data-bs-toggle="dropdown" aria-expanded="false">
                      <img src="/user-icon.png" alt="User Icon" />
                    </button>
                    <ul className="dropdown-menu" aria-labelledby="dropdownMenuButton1">
                      {isSuperUser && (
                        <><li><Link href={"/admin/fazi-promotions"}>FAZI Promotions</Link> </li>
                          <li><Link href={"/admin/withdrawals"}>Payouts</Link> </li>
                          <li onClick={() => {
                            setActiveTab("cash");
                            setShowModal(true);
                          }}>Bank Cash</li></>

                      )}

                      {/* <li onClick={() => {
                        setActiveTab("cash");
                        setShowModal(true);
                      }}>Bank Cash</li> */}
                      <li onClick={() => {
                        setActiveTab("withdraw");
                        setShowModal(true);
                      }}>Withdrawal</li>
                      <li onClick={() => {
                        setActiveTab("deposit");
                        setShowModal(true);
                      }}>Deposit</li>

                      <hr className="dropdown-divider" />
                      <li><button className="dropdown-item" onClick={handleLogout}>Logout</button></li>
                    </ul>
                  </div>
                </div>
              </>
            ) : (
              <>
                <Link className={`btn btn-custom me-2 ${pathname === "/signup" ? "active" : ""}`} href="/signup">
                  Sign Up
                </Link>
                <Link className={`btn btn-outline-light ${pathname === "/login" ? "active" : ""}`} href="/login">
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
      <ManageFundsModal
        active_tab={activeTab}
        showModal={showModal}
        visibleImportModal={showModal} // ✅ Pass visibleImportModal
        onClose={() => setShowModal(false)}
        sessionStatus={status}
        isSuperUser={isSuperUser}
        balance={balance}
      />
    </>
  );
}
