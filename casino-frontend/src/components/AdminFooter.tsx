"use client";
import { useState, useEffect } from "react";
import "@/styles/footer.css";
import "@/styles/adminFooter.css";
import TermsModal from "./TermsModal";
import AMLModal from "./AMLModal";
import PrivacyModal from "./PrivacyModal";

export default function AdminFooter() {
    const [showModal, setShowModal] = useState(false);
    const [showAMLModal, setShowAMLModal] = useState(false);
    const [showPrivacyModal, setShowPrivacyModal] = useState<boolean>(false);
    const [termsText, setTermsText] = useState('');

    // Load terms from the file
    useEffect(() => {
        const fetchTerms = async () => {
            const response = await fetch('/Terms Betsream Casino.txt');
            const text = await response.text();
            setTermsText(text);
        };
        fetchTerms();
    }, []);

    return (
        <>
            <div className="admin-footer-container">
                <section className="footerbottom">
                    <div className="container-fluid">
                        <div className="row">
                            <div className="col-lg-6">
                                <div className="allrightfooter">
                                    <p>Copyright 2024. <span>Betstream Casino</span> All rights reserved.</p>
                                </div>
                            </div>
                            <div className="col-lg-6">
                                <div className="termscondtions">
                                    <ul>
                                        <li><span className="terms_modal" onClick={() => setShowModal(true)}>Terms</span></li>
                                        <li><span className="privacy_modal" onClick={(e) => { e.preventDefault(); setShowPrivacyModal(true); }}>Privacy</span></li>
                                        <li><span className="aml_modal" onClick={() => setShowAMLModal(true)}>AML</span></li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </div>

            {/* Modals */}
            <TermsModal
                termsText={termsText}
                show={showModal}
                setShowModal={setShowModal}
                onClose={() => setShowModal(false)}
            />
            <AMLModal show={showAMLModal} setShowAMLModal={setShowAMLModal} />
            <PrivacyModal show={showPrivacyModal} setShowPrivacyModal={setShowPrivacyModal} />
        </>
    );
} 