"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getFaziGames } from "@/services/api";
import Select from 'react-select';
import "@/styles/CreateFaziPromotionModal.css";

interface CreateFaziPromotionModalProps {
    showModal: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

interface FaziGame {
    Game: string;
    "Game ID": string;
    "Release Date": string;
    "Demo Link": string;
    "Image Url": string;
}

interface User {
    id: number;
    email: string;
    firstname?: string;
    lastname?: string;
    phone?: string;
}

interface CreatePromotionForm {
    name: string;
    validFrom: string;
    validTo: string;
    freeRoundsCount: number;
    games: string[];
    externalPlayerIds: string[];
    betSelection: "UseBetValue" | "UseBetLevel";
    betLevel?: number | undefined;
    betValue?: number | undefined;
    selectAllPlayers: boolean;
}

const CreateFaziPromotionModal: React.FC<CreateFaziPromotionModalProps> = ({
    showModal,
    onClose,
    onSuccess
}) => {
    const [faziGames, setFaziGames] = useState<FaziGame[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [potentialBets, setPotentialBets] = useState<number[]>([]);
    const [loadingPotentialBets, setLoadingPotentialBets] = useState(false);
    const [creatingPromotion, setCreatingPromotion] = useState(false);

    const [formData, setFormData] = useState<CreatePromotionForm>({
        name: "",
        validFrom: "",
        validTo: "",
        freeRoundsCount: 10,
        games: [],
        externalPlayerIds: [],
        betSelection: "UseBetValue",
        betValue: undefined,
        betLevel: undefined,
        selectAllPlayers: false
    });

    const { data: session } = useSession();
    const accessToken = session?.accessToken;

    const formatUserDisplay = (user: User): string => {
        const name = user.firstname || user.lastname ? `${user.firstname || ''} ${user.lastname || ''}`.trim() : `User ${user.id}`;
        const contact = user.email || user.phone || 'N/A';
        return `${name} (${contact})`;
    };

    const fetchFaziGames = async () => {
        try {
            const games = await getFaziGames();
            // Filter games to only include WildHot40 and BonusEpicCrown
            const filteredGames = games.filter((game: FaziGame) =>
                game["Game ID"] === "WildHot40" || game["Game ID"] === "BonusEpicCrown"
            );
            setFaziGames(filteredGames);
        } catch (err) {
            console.error("Failed to load FAZI games", err);
            toast.error("Failed to load FAZI games");
        }
    };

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
            toast.error("Failed to load users");
        }
    };

    const fetchPotentialBets = async (games: string[], currency: string) => {
        if (games.length === 0) {
            setPotentialBets([]);
            // Clear bet value when no games selected
            setFormData(prev => ({ ...prev, betValue: undefined }));
            return;
        }

        try {
            setLoadingPotentialBets(true);
            // Clear bet value before fetching new values
            setFormData(prev => ({ ...prev, betValue: undefined }));

            const params = new URLSearchParams({
                gameNames: games.join(','),
                currency: currency
            });

            const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/fazi-promotions/potential-bets?${params}`, {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });

            const result = await res.json();
            if (result.success) {
                setPotentialBets(result.data.PotentialTotalBets || []);
            } else {
                setPotentialBets([]);
            }
        } catch (err) {
            console.error("Failed to load potential bets", err);
            toast.error("Failed to load potential bets");
            setPotentialBets([]);
        } finally {
            setLoadingPotentialBets(false);
        }
    };

    const handleCreatePromotion = async () => {
        // Validate form
        if (!formData.name || !formData.validFrom || !formData.validTo ||
            formData.freeRoundsCount <= 0 || formData.games.length === 0 ||
            (!formData.selectAllPlayers && formData.externalPlayerIds.length === 0)) {
            toast.error("Please fill in all required fields");
            return;
        }

        if (formData.betSelection === "UseBetValue" && (!formData.betValue || formData.betValue <= 0)) {
            toast.error("Please enter a valid bet value");
            return;
        }

        if (formData.betSelection === "UseBetLevel" && (!formData.betLevel || formData.betLevel <= 0)) {
            toast.error("Please enter a valid bet level");
            return;
        }

        try {
            setCreatingPromotion(true);

            // Only send user-configurable fields to backend
            const promotionData = {
                name: formData.name,
                validFrom: formData.validFrom,
                validTo: formData.validTo,
                freeRoundsCount: formData.freeRoundsCount,
                games: formData.games,
                externalPlayerIds: formData.externalPlayerIds,
                selectAllPlayers: formData.selectAllPlayers,
                betSelection: formData.betSelection,
                betLevel: formData.betLevel,
                betValue: formData.betValue
            };

            const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/fazi-promotions`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${accessToken}`,
                },
                body: JSON.stringify(promotionData),
            });

            const result = await res.json();
            if (result.success) {
                toast.success("Promotion created successfully");
                handleClose();
                onSuccess();
            } else {
                toast.error(result.message || "Failed to create promotion");
            }
        } catch (error) {
            console.error("Error creating promotion:", error);
            toast.error("Something went wrong");
        } finally {
            setCreatingPromotion(false);
        }
    };

    const handleClose = () => {
        setFormData({
            name: "",
            validFrom: "",
            validTo: "",
            freeRoundsCount: 10,
            games: [],
            externalPlayerIds: [],
            betSelection: "UseBetValue",
            betValue: undefined,
            betLevel: undefined,
            selectAllPlayers: false
        });
        setPotentialBets([]);
        onClose();
    };

    useEffect(() => {
        if (showModal) {
            fetchFaziGames();
            fetchUsers();
        }
    }, [showModal]);

    useEffect(() => {
        if (formData.games.length > 0) {
            fetchPotentialBets(formData.games, "EUR"); // Use default currency from backend
        }
    }, [formData.games]);

    if (!showModal) return null;

    return (
        <>
            <ToastContainer position="bottom-right" autoClose={2000} />
            <div className={`modal fade ${showModal ? 'show d-block' : ''} import-modal`} tabIndex={-1} role="dialog">
                <div className="modal-dialog modal-dialog-centered balancemodal">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h5 className="modal-title">Create New FAZI Promotion</h5>
                            <button type="button" className="btn-close" onClick={handleClose}></button>
                        </div>
                        <div className="modal-body">
                            <div className="mt-3 form-group">
                                <form onSubmit={(e) => { e.preventDefault(); handleCreatePromotion(); }}>
                                    <div className="depositform">
                                        <div className="form-group">
                                            <label>Name *</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder="Promotion Name"
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                required
                                            />
                                        </div>

                                        <div className="namecombine">
                                            <div className="form-group">
                                                <label>Valid From *</label>
                                                <input
                                                    type="datetime-local"
                                                    className="form-control"
                                                    value={formData.validFrom}
                                                    onChange={(e) => setFormData({ ...formData, validFrom: e.target.value })}
                                                    required
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label>Valid To *</label>
                                                <input
                                                    type="datetime-local"
                                                    className="form-control"
                                                    value={formData.validTo}
                                                    onChange={(e) => setFormData({ ...formData, validTo: e.target.value })}
                                                    required
                                                />
                                            </div>
                                        </div>

                                        <div className="namecombine">
                                            <div className="form-group">
                                                <label>Free Rounds Count *</label>
                                                <input
                                                    type="number"
                                                    className="form-control"
                                                    placeholder="Free Rounds Count"
                                                    value={formData.freeRoundsCount}
                                                    onChange={(e) => setFormData({ ...formData, freeRoundsCount: parseInt(e.target.value) })}
                                                    min="1"
                                                    required
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label>Bet Selection *</label>
                                                <select
                                                    className="form-select"
                                                    value={formData.betSelection}
                                                    onChange={(e) => setFormData({ ...formData, betSelection: e.target.value as "UseBetValue" | "UseBetLevel" })}
                                                    required
                                                >
                                                    <option value="UseBetValue">Use Bet Value</option>
                                                    <option value="UseBetLevel">Use Bet Level</option>
                                                </select>
                                            </div>
                                        </div>
                                        <div className="form-group">
                                            <label>Games *</label>
                                            <Select
                                                isMulti
                                                options={faziGames.map((game) => ({
                                                    value: game["Game ID"],
                                                    label: game.Game
                                                }))}
                                                value={formData.games.map(gameId => {
                                                    const game = faziGames.find(g => g["Game ID"] === gameId);
                                                    return game ? { value: game["Game ID"], label: game.Game } : null;
                                                }).filter((option): option is { value: string; label: string } => option !== null)}
                                                onChange={(selected) => {
                                                    const selectedGames = selected ? selected.map(option => option.value) : [];
                                                    setFormData({ ...formData, games: selectedGames });
                                                }}
                                                placeholder="Select games"
                                                className="basic-multi-select"
                                                classNamePrefix="select"
                                                required
                                            />
                                            <small className="form-text text-muted">Select multiple games for this promotion</small>
                                        </div>

                                        {formData.betSelection === "UseBetValue" && (
                                            <div className="form-group">
                                                <label>Bet Value (EUR) *</label>
                                                {loadingPotentialBets ? (
                                                    <div className="d-flex align-items-center spinner-border-parent">
                                                        <div className="spinner-border spinner-border-sm me-2" role="status">
                                                            <span className="visually-hidden">Loading...</span>
                                                        </div>
                                                        <span>Loading supported bet values...</span>
                                                    </div>
                                                ) : (
                                                    <select
                                                        className="form-select"
                                                        value={formData.betValue || ""}
                                                        onChange={(e) => setFormData({ ...formData, betValue: parseFloat(e.target.value) })}
                                                        required
                                                    >
                                                        <option value="">Select bet value</option>
                                                        {potentialBets.map((bet) => (
                                                            <option key={bet} value={bet}>
                                                                €{bet}
                                                            </option>
                                                        ))}
                                                    </select>
                                                )}
                                            </div>
                                        )}

                                        {formData.betSelection === "UseBetLevel" && (
                                            <div className="form-group">
                                                <label>Bet Level *</label>
                                                <select
                                                    className="form-select"
                                                    value={formData.betLevel || ""}
                                                    onChange={(e) => setFormData({ ...formData, betLevel: parseInt(e.target.value) })}
                                                    required
                                                >
                                                    <option value="">Select bet level</option>
                                                    {Array.from({ length: 20 }, (_, i) => i + 1).map((level) => (
                                                        <option key={level} value={level}>
                                                            Level {level}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        )}

                                        <div className="form-group">
                                            <label>Player Selection *</label>
                                            <div className="form-check">
                                                <input
                                                    className="form-check-input"
                                                    type="radio"
                                                    name="playerSelection"
                                                    id="selectAllPlayers"
                                                    checked={formData.selectAllPlayers}
                                                    onChange={() => setFormData({ ...formData, selectAllPlayers: true, externalPlayerIds: [] })}
                                                />
                                                <label className="form-check-label" htmlFor="selectAllPlayers">
                                                    Select All Players
                                                </label>
                                            </div>
                                            <div className="form-check">
                                                <input
                                                    className="form-check-input"
                                                    type="radio"
                                                    name="playerSelection"
                                                    id="selectSpecificPlayers"
                                                    checked={!formData.selectAllPlayers}
                                                    onChange={() => setFormData({ ...formData, selectAllPlayers: false, externalPlayerIds: [] })}
                                                />
                                                <label className="form-check-label" htmlFor="selectSpecificPlayers">
                                                    Select Specific Players
                                                </label>
                                            </div>
                                        </div>

                                        {!formData.selectAllPlayers && (
                                            <div className="form-group">
                                                <label>Players *</label>
                                                <Select
                                                    isMulti
                                                    options={users.map((user) => ({
                                                        value: user.id.toString(),
                                                        label: formatUserDisplay(user)
                                                    }))}
                                                    value={formData.externalPlayerIds.map(playerId => {
                                                        const user = users.find(u => u.id.toString() === playerId);
                                                        return user ? {
                                                            value: user.id.toString(),
                                                            label: formatUserDisplay(user)
                                                        } : null;
                                                    }).filter((option): option is { value: string; label: string } => option !== null)}
                                                    onChange={(selected) => {
                                                        const selectedPlayerIds = selected ? selected.map(option => option.value) : [];
                                                        setFormData({ ...formData, externalPlayerIds: selectedPlayerIds });
                                                    }}
                                                    placeholder="Select players"
                                                    className="basic-multi-select"
                                                    classNamePrefix="select"
                                                    required
                                                />
                                                <small className="form-text text-muted">Select multiple players for this promotion</small>
                                            </div>
                                        )}

                                        <button
                                            className="btn btn-success w-100 mt-2"
                                            disabled={creatingPromotion ||
                                                !formData.name ||
                                                !formData.validFrom ||
                                                !formData.validTo ||
                                                formData.freeRoundsCount <= 0 ||
                                                formData.games.length === 0 ||
                                                (!formData.selectAllPlayers && formData.externalPlayerIds.length === 0) ||
                                                (formData.betSelection === "UseBetValue" && (!formData.betValue || formData.betValue <= 0)) ||
                                                (formData.betSelection === "UseBetLevel" && (!formData.betLevel || formData.betLevel <= 0))
                                            }
                                        >
                                            {creatingPromotion ? (
                                                <>
                                                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                                    Creating...
                                                </>
                                            ) : (
                                                "Create Promotion"
                                            )}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default CreateFaziPromotionModal; 