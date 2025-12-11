"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

interface Withdrawal {
  id: number;
  user: {
    phone: string; id: number; firstname: string; lastname: string; email: string 
};
  amount: number;
  iban?: string;
  status: string;
  ipAddress: string;
  createdAt: string;
}

export default function AdminWithdrawals() {
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [ibanPrefillMap, setIbanPrefillMap] = useState<Record<string, string>>({});
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  const { data: session, status } = useSession();
  const accessToken = session?.accessToken;

  const fetchWithdrawals = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/payment/getAllWithdrawals`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const result = await res.json();
      const withdrawals = result.withdrawals || [];
      setWithdrawals(withdrawals);

      // 🔁 Fetch IBANs (Separate Table)
      const ibanRes = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/payment/getAllUserBankDetails`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const ibanData = await ibanRes.json();
      const map: Record<string, string> = {};
      ibanData.bankDetails.forEach((entry: { userId: string; iban: string }) => {
        map[entry.userId] = entry.iban;
      });

      setIbanPrefillMap(map);
    } catch (err) {
      console.error("Failed to load withdrawals", err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id: number, status: "APPROVED" | "DECLINED") => {
    try {
      setUpdatingId(id);
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/payment/updateWithdrawalStatus`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ id, status }),
      });

      const result = await res.json();
      if (result.success) {
        toast.success(`Withdrawal ${status.toLowerCase()} successfully.`);
        // fetchWithdrawals();
        window.location.reload();
      } else {
        toast.error("Failed to update status.");
      }
    } catch (error) {
      console.error("Error updating status:", error);
      toast.error("Something went wrong.");
    } finally {
      setUpdatingId(null);
    }
  };

  useEffect(() => {
    if (status === "authenticated" && accessToken) {
      fetchWithdrawals();
    }
  }, [accessToken, status]);

  const filteredWithdrawals = withdrawals.filter(w => {
    const matchesSearch =
      (w.user?.firstname && w.user.firstname.toLowerCase().includes(search.toLowerCase())) ||
      (w.user?.lastname && w.user.lastname.toLowerCase().includes(search.toLowerCase())) ||
      (w.user?.email && w.user.email.toLowerCase().includes(search.toLowerCase())) ||
      (w.user?.phone && w.user.phone.toLowerCase().includes(search.toLowerCase()));


    const matchesStatus = filterStatus === "ALL" || w.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentWithdrawals = filteredWithdrawals.slice(indexOfFirst, indexOfLast);

  const totalPages = Math.ceil(filteredWithdrawals.length / itemsPerPage);

  const summary = withdrawals.reduce(
    (acc, w) => {
      acc.total++;
      acc[w.status as keyof typeof acc] = (acc[w.status as keyof typeof acc] || 0) + 1;
      return acc;
    },
    { total: 0, PENDING: 0, APPROVED: 0, DECLINED: 0 }
  );

  if (loading) return <p className="text-center">Loading withdrawal requests...</p>;

  return (
    <div className="container mt-4">
      <ToastContainer position="bottom-right" autoClose={2000} />
      <h2 className="mb-3">Withdrawal Requests</h2>

      <div className="d-flex justify-content-between mb-3">
        <input
          type="text"
          placeholder="Search by name or email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="form-control w-50 me-2"
        />
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="form-select w-25"
        >
          <option value="ALL">All Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="DECLINED">Declined</option>
        </select>
      </div>

      <p className="text-white"><strong>Total:</strong> {summary.total} | <strong>Pending:</strong> {summary.PENDING} | <strong>Approved:</strong> {summary.APPROVED} | <strong>Declined:</strong> {summary.DECLINED}</p>
      <div className="table-responsive">
        <table className="table table-bordered table-striped">
          <thead>
            <tr>
              <th>First Name</th>
              <th>Last Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Amount (€)</th>
              <th>IBAN</th>
              <th>Status</th>
              <th>IP</th>
              <th>Requested At</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentWithdrawals.map((w) => (
              <tr key={w.id}>
                <td>{w.user?.firstname || "-"}</td>
                <td>{w.user?.lastname || "-"}</td>
                <td>{w.user?.email || "-"}</td>
                <td>{w.user?.phone || "-"}</td>
                <td>{w.amount}</td>
                <td>{w.iban
                  ? w.iban
                  : ibanPrefillMap[w.user.id]
                    ? ibanPrefillMap[w.user.id]
                    : "-"}
                </td>
                <td>
                  <span className={`badge ${w.status === "PENDING" ? "bg-warning text-dark" : w.status === "APPROVED" ? "bg-success" : "bg-danger"}`}>
                    {w.status}
                  </span>
                </td>
                <td>{w.ipAddress}</td>
                <td>{new Date(w.createdAt).toLocaleString()}</td>
                <td>
                  {w.status === "PENDING" && (
                    <>
                      <button
                        className="btn btn-sm btn-success me-2"
                        disabled={updatingId === w.id}
                        onClick={() => handleStatusUpdate(w.id, "APPROVED")}
                      >
                        {updatingId === w.id ? "..." : "Approve"}
                      </button>
                      <button
                        className="btn btn-sm btn-danger"
                        disabled={updatingId === w.id}
                        onClick={() => handleStatusUpdate(w.id, "DECLINED")}
                      >
                        {updatingId === w.id ? "..." : "Decline"}
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {currentWithdrawals.length === 0 && (
        <div className="alert alert-info text-center" role="alert">
          No withdrawals found.
        </div>
      )}
      {/* Pagination */}
      {totalPages > 1 && (
        <nav>
          <ul className="pagination justify-content-center">
            {[...Array(totalPages)].map((_, idx) => (
              <li key={idx} className={`page-item ${currentPage === idx + 1 ? "active" : ""}`}>
                <button className="page-link" onClick={() => setCurrentPage(idx + 1)}>
                  {idx + 1}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}

