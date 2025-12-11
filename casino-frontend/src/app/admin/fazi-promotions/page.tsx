"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import CreateFaziPromotionModal from "@/components/CreateFaziPromotionModal";

interface FaziPromotion {
    id: number;
    faziPromotionId: number;
    name: string;
    integrationType: number;
    casinoId: string;
    currency: string;
    validFrom: string;
    validTo: string;
    freeRoundsCount: number;
    games: string[];
    externalPlayerIds: string[];
    betSelection: string;
    betLevel?: number;
    betValue?: number;
    status: string;
    createdAt: string;
}

interface User {
    id: number;
    email: string;
    firstname?: string;
    lastname?: string;
    phone?: string;
}

export default function AdminFaziPromotions() {
    const [promotions, setPromotions] = useState<FaziPromotion[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [cancellingId, setCancellingId] = useState<number | null>(null);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [search, setSearch] = useState("");
    const [filterStatus, setFilterStatus] = useState("ALL");
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(10);
    const [showCreateModal, setShowCreateModal] = useState(false);

    const { data: session, status } = useSession();
    const accessToken = session?.accessToken;

    const fetchUsers = async () => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/users`, {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });

            if (res.ok) {
                const result = await res.json();
                setUsers(result.data || []);
            } else {
                console.error("Failed to load users");
            }
        } catch (err) {
            console.error("Failed to load users", err);
        }
    };

    const formatUserDisplay = (user: User): string => {
        const name = user.firstname || user.lastname ? `${user.firstname || ''} ${user.lastname || ''}`.trim() : `User ${user.id}`;
        const contact = user.email || user.phone || 'N/A';
        return `${name} (${contact})`;
    };

    const fetchPromotions = async () => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/fazi-promotions`, {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });

            const result = await res.json();
            if (result.success) {
                setPromotions(result.data);
            } else {
                toast.error("Failed to load promotions");
            }
        } catch (err) {
            console.error("Failed to load promotions", err);
            toast.error("Failed to load promotions");
        } finally {
            setLoading(false);
        }
    };

    const handleCancelPromotion = async (faziPromotionId: number) => {
        try {
            setCancellingId(faziPromotionId);
            const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/fazi-promotions/cancel`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${accessToken}`,
                },
                body: JSON.stringify({ faziPromotionId }),
            });

            const result = await res.json();
            if (result.success) {
                toast.success("Promotion cancelled successfully");
                fetchPromotions();
            } else {
                toast.error(result.message || "Failed to cancel promotion");
            }
        } catch (error) {
            console.error("Error cancelling promotion:", error);
            toast.error("Something went wrong");
        } finally {
            setCancellingId(null);
        }
    };

    const handleDeletePromotion = async (id: number) => {
        if (!window.confirm('Are you sure you want to delete this promotion? This action cannot be undone.')) {
            return;
        }

        try {
            setDeletingId(id);
            const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/fazi-promotions/${id}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });

            const result = await res.json();
            if (result.success) {
                toast.success("Promotion deleted successfully");
                fetchPromotions();
            } else {
                toast.error(result.message || "Failed to delete promotion");
            }
        } catch (error) {
            console.error("Error deleting promotion:", error);
            toast.error("Something went wrong");
        } finally {
            setDeletingId(null);
        }
    };

    const handleCreateSuccess = () => {
        fetchPromotions();
    };

    const copyToClipboard = async (text: string) => {
        try {
            await navigator.clipboard.writeText(text);
            toast.success("Copied to clipboard!");
        } catch (err) {
            // Fallback for older browsers
            const textArea = document.createElement("textarea");
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();
            try {
                document.execCommand('copy');
                toast.success("Copied to clipboard!");
            } catch (fallbackErr) {
                toast.error("Failed to copy to clipboard");
            }
            document.body.removeChild(textArea);
        }
    };

    useEffect(() => {
        if (status === "authenticated" && accessToken) {
            fetchPromotions();
            fetchUsers();
        }
    }, [accessToken, status]);

    const filteredPromotions = promotions.filter(p => {
        const matchesSearch =
            p.name.toLowerCase().includes(search.toLowerCase()) ||
            p.games.some(game => game.toLowerCase().includes(search.toLowerCase())) ||
            (p.externalPlayerIds.length > 10 ?
                "all players".includes(search.toLowerCase()) :
                p.externalPlayerIds.some(playerId => {
                    const user = users.find(u => u.id.toString() === playerId);
                    if (user) {
                        const userDisplay = formatUserDisplay(user).toLowerCase();
                        return userDisplay.includes(search.toLowerCase());
                    }
                    return false;
                })
            );

        const matchesStatus = filterStatus === "ALL" || p.status === filterStatus;

        return matchesSearch && matchesStatus;
    });

    const indexOfLast = currentPage * itemsPerPage;
    const indexOfFirst = indexOfLast - itemsPerPage;
    const currentPromotions = filteredPromotions.slice(indexOfFirst, indexOfLast);

    const totalPages = Math.ceil(filteredPromotions.length / itemsPerPage);

    const summary = promotions.reduce(
        (acc, p) => {
            acc.total++;
            acc[p.status as keyof typeof acc] = (acc[p.status as keyof typeof acc] || 0) + 1;
            return acc;
        },
        { total: 0, active: 0, cancelled: 0, expired: 0 }
    );

    if (loading) return <p className="text-center">Loading promotions...</p>;

    return (
        <div className="container mt-4">
            <ToastContainer position="bottom-right" autoClose={2000} />
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h2>FAZI Promotions</h2>
                <button
                    className="btn btn-danger"
                    onClick={() => setShowCreateModal(true)}
                >
                    Create New Promotion
                </button>
            </div>

            <div className="d-flex justify-content-between mb-3">
                <input
                    type="text"
                    placeholder="Search by name, games, or players"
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
                    <option value="active">Active</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="expired">Expired</option>
                </select>
            </div>

            <p className="text-white">
                <strong>Total:</strong> {summary.total} |
                <strong>Active:</strong> {summary.active} |
                <strong>Cancelled:</strong> {summary.cancelled} |
                <strong>Expired:</strong> {summary.expired}
            </p>

            <div className="table-responsive">
                <table className="table table-bordered table-striped">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Games</th>
                            <th>Players</th>
                            <th>Free Rounds</th>
                            <th>Bet Value</th>
                            <th>Valid From</th>
                            <th>Valid To</th>
                            <th>Status</th>
                            <th>Created At</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {currentPromotions.map((p) => (
                            <tr key={p.id}>
                                <td>{p.name}</td>
                                <td>
                                    <div style={{ maxWidth: "200px", overflow: "hidden", textOverflow: "ellipsis" }}>
                                        {(() => {
                                            let gamesArray = p.games;
                                            if (typeof gamesArray === 'string') {
                                                try {
                                                    gamesArray = JSON.parse(gamesArray);
                                                } catch (e) {
                                                    gamesArray = [gamesArray + ""];
                                                }
                                            }
                                            if (Array.isArray(gamesArray)) {
                                                return (
                                                    <>
                                                        {gamesArray.slice(0, 3).join(", ")}
                                                        {gamesArray.length > 3 && ` +${gamesArray.length - 3} more`}
                                                    </>
                                                );
                                            }
                                            return String(gamesArray || "");
                                        })()}
                                    </div>
                                </td>
                                <td>
                                    <div
                                        style={{
                                            maxWidth: "150px",
                                            overflow: "hidden",
                                            textOverflow: "ellipsis",
                                            cursor: "pointer",
                                            padding: "8px",
                                            borderRadius: "4px",
                                            transition: "background-color 0.2s"
                                        }}
                                        onClick={(e) => {
                                            // Get the displayed text from the cell
                                            const cellText = e.currentTarget.textContent || "";
                                            copyToClipboard(cellText);
                                        }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.backgroundColor = "#cccccc";
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.backgroundColor = "transparent";
                                        }}
                                        title="Click to copy player IDs"
                                    >
                                        {(() => {
                                            let playerIdsArray = p.externalPlayerIds;
                                            if (typeof playerIdsArray === 'string') {
                                                try {
                                                    playerIdsArray = JSON.parse(playerIdsArray);
                                                } catch (e) {
                                                    playerIdsArray = [playerIdsArray + ""];
                                                }
                                            }
                                            if (Array.isArray(playerIdsArray)) {
                                                if (playerIdsArray.length > 10) {
                                                    return <span className="badge bg-info">All Players ({playerIdsArray.length} users)</span>;
                                                } else {
                                                    return (
                                                        <>
                                                            {playerIdsArray.slice(0, 2).map(playerId => {
                                                                const user = users.find(u => u.id.toString() === playerId);
                                                                return user ? formatUserDisplay(user) : `User ${playerId}`;
                                                            }).join(", ")}
                                                            {playerIdsArray.length > 2 && ` +${playerIdsArray.length - 2} more`}
                                                        </>
                                                    );
                                                }
                                            }
                                            return String(playerIdsArray || "");
                                        })()}
                                    </div>
                                </td>
                                <td>{p.freeRoundsCount}</td>
                                <td>
                                    {p.betSelection === "UseBetValue"
                                        ? `€${p.betValue}`
                                        : `Level ${p.betLevel}`}
                                </td>
                                <td>{new Date(p.validFrom).toLocaleDateString()}</td>
                                <td>{new Date(p.validTo).toLocaleDateString()}</td>
                                <td>
                                    <span className={`badge ${p.status === "active" ? "bg-success" :
                                        p.status === "cancelled" ? "bg-danger" : "bg-warning text-dark"
                                        }`}>
                                        {p.status}
                                    </span>
                                </td>
                                <td>{new Date(p.createdAt).toLocaleString()}</td>
                                <td>
                                    {p.status === "active" && (
                                        <button
                                            className="btn btn-sm btn-danger me-2"
                                            disabled={cancellingId === p.faziPromotionId}
                                            onClick={() => handleCancelPromotion(p.faziPromotionId)}
                                        >
                                            {cancellingId === p.faziPromotionId ? "..." : "Cancel"}
                                        </button>
                                    )}
                                    {p.status === "cancelled" && (
                                        <button
                                            className="btn btn-sm btn-outline-danger"
                                            disabled={deletingId === p.id}
                                            onClick={() => handleDeletePromotion(p.id)}
                                        >
                                            {deletingId === p.id ? "..." : "Delete"}
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {currentPromotions.length === 0 && (
                <div className="alert alert-info text-center" role="alert">
                    No promotions found.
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

            {/* Create Promotion Modal */}
            <CreateFaziPromotionModal
                showModal={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                onSuccess={handleCreateSuccess}
            />
        </div>
    );
} 