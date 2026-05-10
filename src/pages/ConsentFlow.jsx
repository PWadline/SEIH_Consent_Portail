import { useState } from "react";
import { motion } from "framer-motion";
import Input from "../components/Input";
import Button from "../components/Button";
import HospitalCard from "../components/HospitalCard";
import { verify, changeCode, getHospitals, saveConsent, getAuthorizedHospitals } from "../services/api";


const PasswordInput = ({ value, onChange, placeholder, show, setShow }) => {
    return (
        <div className="relative">
            <input
                type={show ? "text" : "password"}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                className="w-full px-4 py-3 rounded-xl bg-white/20 text-white placeholder-white/50 outline-none pr-12"
            />

            <button
                type="button"
                onClick={() => setShow(!show)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/70 hover:text-white"
            >
                {show ? "🙈" : "👁️"}
            </button>
        </div>
    );
};


export default function ConsentFlow() {
    const [step, setStep] = useState("login");

    const [patientReference, setPatientReference] = useState("");
    const [code, setCode] = useState("");
    const [recordId, setRecordId] = useState(null);

    const [newCode, setNewCode] = useState("");
    const [confirmCode, setConfirmCode] = useState("");

    const [hospitals, setHospitals] = useState([]);
    const [selected, setSelected] = useState([]);

    const [error, setError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const [showCode, setShowCode] = useState(false);
    const [showOldCode, setShowOldCode] = useState(false);
    const [showNewCode, setShowNewCode] = useState(false);
    const [showConfirmCode, setShowConfirmCode] = useState(false);

    // =====================
    // LOGIN
    // =====================
    const handleVerify = async () => {
        setLoading(true);
        setError("");

        try {
            const res = await verify({
                patientReference,
                patientCode: code,
            });

            const id = res.data;

            setRecordId(id);

            // ✅ UTILISATION PROPRE
            await loadHospitalsWithSelection(id);

            setStep("select");

        }

        catch (err) {
            console.log("❌ FULL ERROR:", err);

            console.log("➡️ REQUEST SENT:", err.config);

            console.log("➡️ RESPONSE OBJECT:", err.response);

            console.log("➡️ STATUS (http):", err.response?.status);

            console.log("➡️ STATUS (json):", err.response?.data?.status);

            console.log("➡️ MESSAGE:", err.response?.data?.message);

            console.log("➡️ FULL DATA:", err.response?.data);

            const status =
                err.response?.data?.status ??
                err.response?.status;

            const message = err.response?.data?.message;

            if (status === 409 && message === "CHANGE_CODE_REQUIRED") {
                setError("Vous devez changer votre code pour continuer.");
                setStep("changeCode");
            }
            else if (status === 409 && message === "CODE_NOT_INITIALIZED") {
                setError("Veuillez définir votre code d'accès.");
                setStep("changeCode");
            }
            else if (status === 403 && message === "INVALID_CODE") {
                setError("Code incorrect");
            }
            else if (status === 404) {
                setError("Patient introuvable");
            }
            else {
                setError(`Erreur serveur (${status})`);
            }
        }

        setLoading(false);
    };



    const loadHospitalsWithSelection = async (recordId) => {
        try {
            console.log("🔍 recordId envoyé:", recordId);

            const [allRes, authorizedRes] = await Promise.all([
                getHospitals(),
                getAuthorizedHospitals(recordId),
            ]);

            console.log("🏥 ALL:", allRes.data);
            console.log("✅ AUTHORIZED:", authorizedRes.data);

            const allHospitals = allRes.data.data;
            const authorized = authorizedRes.data;

            setHospitals(allHospitals);

            const selectedIds = authorized.map((h) => h.id);

            console.log("🎯 SELECTED IDS:", selectedIds);

            setSelected(selectedIds);

        } catch (err) {
            console.error("❌ Erreur chargement hôpitaux:", err);
            setError("Impossible de charger les hôpitaux");
        }
    };

    const handleChangeCode = async () => {
        if (newCode !== confirmCode) {
            setError("Les codes ne correspondent pas");
            return;
        }

        setLoading(true);
        setError("");

        try {
            await changeCode({
                patientReference,
                oldCode: code,
                newCode,
            });

            // 🔥 RESET FLOW → retour login
            setStep("login");
            setCode("");
            setNewCode("");
            setConfirmCode("");
            setError("Code mis à jour. Veuillez vous reconnecter.");

        } catch (err) {
            setError("Erreur lors du changement de code");
        }

        setLoading(false);
    };

    // =====================
    // LOAD HOSPITALS
    // =====================
    const loadHospitals = async () => {
        const res = await getHospitals();
        setHospitals(res.data);
    };

    // =====================
    // SAVE CONSENT
    // =====================
    const handleSubmit = async () => {
        setLoading(true);
        setError("");
        setSuccessMessage("");

        try {
            await saveConsent({
                recordId,
                targetHospitalIds: selected,
            });

            setSuccessMessage("Votre consentement a été enregistré.");

        } catch {
            setError("Erreur lors de l'enregistrement");
        }

        setLoading(false);
    };

    // =====================
    // UI
    // =====================

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#1e293b] to-[#475569] p-6">

            <motion.div
                key={step}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                className="
                    w-full
                    max-w-7xl
                    bg-white/10
                    backdrop-blur-xl
                    p-6 md:p-8
                    rounded-2xl
                    shadow-xl
                "
            >

                {/* LOGIN */}
                {step === "login" && (
                    <>
                        <h2 className="text-white text-2xl mb-4">Accès patient</h2>

                        <Input
                            placeholder="Patient Reference"
                            value={patientReference}
                            onChange={(e) => setPatientReference(e.target.value)}
                        />

                        <div className="mt-3" />

                        <PasswordInput
                            placeholder="Code"
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            show={showCode}
                            setShow={setShowCode}
                        />

                        {error && <p className="text-red-400 text-sm mt-3">{error}</p>}

                        <div className="mt-4" />

                        <Button onClick={handleVerify}>
                            {loading ? "Chargement..." : "Continuer"}
                        </Button>
                    </>
                )}

                {/* CHANGE CODE */}
                {step === "changeCode" && (
                    <>
                        <h2 className="text-white text-xl mb-2">🔐 Mise à jour du code</h2>

                        <p className="text-yellow-300 text-sm mb-4">
                            {error}
                        </p>

                        <PasswordInput
                            placeholder="Ancien code"
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            show={showOldCode}
                            setShow={setShowOldCode}
                        />

                        <div className="mt-3" />

                        <PasswordInput
                            placeholder="Nouveau code"
                            value={newCode}
                            onChange={(e) => setNewCode(e.target.value)}
                            show={showNewCode}
                            setShow={setShowNewCode}
                        />

                        <div className="mt-3" />

                        <PasswordInput
                            placeholder="Confirmer le nouveau code"
                            value={confirmCode}
                            onChange={(e) => setConfirmCode(e.target.value)}
                            show={showConfirmCode}
                            setShow={setShowConfirmCode}
                        />

                        {error && <p className="text-red-400 text-sm mt-3">{error}</p>}

                        <div className="mt-4" />

                        <Button onClick={handleChangeCode}>
                            {loading ? "Mise à jour..." : "Mettre à jour"}
                        </Button>
                    </>
                )}

                {/* SELECT */}
                {successMessage && (
                    <div
                        className="
                            mb-4
                            rounded-xl
                            bg-emerald-500/20
                            border border-emerald-400/30
                            px-4 py-3
                            text-emerald-200
                        "
                    >
                        ✅ {successMessage}
                    </div>
                )}
                {step === "select" && (
                    <>
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">

                            <h2 className="text-white text-2xl font-semibold">
                                Autoriser les hôpitaux
                            </h2>

                            <div className="flex gap-2 flex-wrap">

                                {/* CHANGER MOT DE PASSE */}
                                <button
                                    onClick={() => {
                                        setStep("changeCode");
                                        setError("");
                                        setSuccessMessage("");
                                    }}
                                    className="
                                        px-4 py-2 rounded-xl
                                        bg-blue-500 hover:bg-blue-600
                                        text-white text-sm font-medium
                                        transition
                                    "
                                >
                                    Changer mot de passe
                                </button>

                                {/* SORTIR */}
                                <button
                                    onClick={() => {
                                        setStep("login");

                                        setPatientReference("");
                                        setCode("");
                                        setNewCode("");
                                        setConfirmCode("");

                                        setSelected([]);
                                        setHospitals([]);

                                        setError("");
                                        setSuccessMessage("");
                                    }}
                                    className="
                                        px-4 py-2 rounded-xl
                                        bg-red-500 hover:bg-red-600
                                        text-white text-sm font-medium
                                        transition
                                    "
                                >
                                    Sortir
                                </button>

                                {/* TOUT SELECTIONNER */}
                                <button
                                    onClick={() =>
                                        setSelected(hospitals.map((h) => h.id))
                                    }
                                    className="
                                        px-4 py-2 rounded-xl
                                        bg-emerald-500 hover:bg-emerald-600
                                        text-white text-sm font-medium
                                        transition
                                    "
                                >
                                    Tout sélectionner
                                </button>

                                {/* TOUT DESELECTIONNER */}
                                <button
                                    onClick={() => setSelected([])}
                                    className="
                                        px-4 py-2 rounded-xl
                                        bg-white/10 hover:bg-white/20
                                        border border-white/10
                                        text-white text-sm font-medium
                                        transition
                                    "
                                >
                                    Effacer
                                </button>

                            </div>
                        </div>

                        {/* LISTE HOPITAUX */}
                        <div
                            className="
                                grid
                                grid-cols-1
                                sm:grid-cols-2
                                xl:grid-cols-3
                                gap-4

                                max-h-[55vh]
                                overflow-y-auto

                                pr-2
                            "
                        >
                            {hospitals.map((h) => (
                                <div
                                    key={h.id}
                                    className="w-full"
                                >
                                    <HospitalCard
                                        hospital={h}
                                        selected={selected.includes(h.id)}
                                        onClick={() =>
                                            setSelected((prev) =>
                                                prev.includes(h.id)
                                                    ? prev.filter((x) => x !== h.id)
                                                    : [...prev, h.id]
                                            )
                                        }
                                    />
                                </div>
                            ))}
                        </div>

                        {/* COMPTEUR */}
                        <div className="mt-4 text-white/70 text-sm">
                            {selected.length} hôpital(s) sélectionné(s)
                        </div>

                        {error && (
                            <p className="text-red-400 text-sm mt-3">
                                {error}
                            </p>
                        )}

                        <div className="mt-6" />

                        <Button onClick={handleSubmit}>
                            {loading ? "Enregistrement..." : "Confirmer"}
                        </Button>
                    </>
                )}

                {/* DONE */}
                {step === "done" && (
                    <div className="text-white text-center">
                        <h2 className="text-2xl mb-2">✅ Succès</h2>
                        <p className="text-white/70">
                            Votre consentement a été enregistré.
                        </p>
                    </div>
                )}

            </motion.div>
        </div>
    );
}