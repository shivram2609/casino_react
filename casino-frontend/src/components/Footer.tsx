"use client";
import { useState, FormEvent, useEffect } from "react";
import Link from "next/link";
import "@/styles/footer.css";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import TermsModal from "./TermsModal";
import AMLModal from "./AMLModal";
import PrivacyModal from "./PrivacyModal"; // Import the missing PrivacyModal component
export default function Footer() {
    const [email, setEmail] = useState<string>("");
    const [showModal, setShowModal] = useState(false);
    const [showAMLModal, setShowAMLModal] = useState(false);
    const [loading, setLoading] = useState<boolean>(false);
    const [termsText, setTermsText] = useState('');
    const [showPrivacyModal, setShowPrivacyModal] = useState<boolean>(false);


    // // Email validation function
    // const isValidEmail = (email: string): boolean => {
    //     return /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2}$/.test(email);
    // }; 
    // Email validation function
    const isValidEmail = (email: string) => {
        return /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(email); // Ensures @ and a dot with at least 2 characters
    };
    useEffect(() => {
        // Load terms from the file
        const fetchTerms = async () => {
            const response = await fetch('/Terms Betsream Casino.txt');
            const text = await response.text();
            setTermsText(text);
        };

        fetchTerms();
    }, []);



    const handleSubscribe = async (e: FormEvent) => {
        e.preventDefault();

        if (!isValidEmail(email)) {
            toast.error("Please enter a valid email address.");
            return;
        }

        setLoading(true);

        try {
            const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/subscribe`, { email });

            if (response.status === 201) {
                toast.success("Thank you for your interest!");
                setEmail(""); // Clear input field
            } else {
                toast.error("Something went wrong. Please try again.");
            }
        } catch (error) {
            toast.error("Failed to connect to the server. Try again later.");
        }

        setLoading(false);
    };
    return (
        <>
            <ToastContainer position="top-right" autoClose={3000} />

            <section className="footermain">
                <div className="container-fluid">
                    <div className="row">
                        <div className="col-lg-6">
                            <div className="footerlogo">
                                <h4>Betstream Casino &ndash; Your Ultimate Online Gaming Destination </h4>
                                <p>Welcome to <strong>Betstream Casino</strong>&#44; where excitement meets opportunity&#33; Dive into a world of <strong>top-rated online casino games</strong>&#44; including thrilling <strong>slots&#44; blackjack&#44; roulette&#44; poker&#44; and live dealer tables.</strong> Our platform offers <strong>high payouts&#44; fast withdrawals&#44; and exclusive bonuses</strong> to keep the action going.
                                </p>
                                <p>New players can claim a <strong>generous welcome bonus</strong> to boost their bankroll&#44; while loyal players enjoy <strong>VIP rewards&#44; free spins&#44; and cashback offers.</strong> Betstream Casino is fully licensed and secure&#44; ensuring <strong>fair play&#44; safe transactions&#44; and 24/7 customer support</strong> for a seamless gaming experience.</p>
                                <p>Whether you play on <strong>desktop or mobile</strong>&#44; our cutting-edge platform delivers <strong>smooth&#44; high-quality gameplay</strong> anytime&#44; anywhere. Don&#8217;t miss out &mdash;<strong>sign up today</strong> and start winning real money at Betstream Casino&#33;</p>
                                <p>Betsream Casino is operated by <strong>AXN Sports Ltd&#44; </strong> registered in <strong>England and Wales (Company No. 15405207) </strong> with its registered office at <strong>27 Old Gloucester Street&#44; London&#44; WC1N 3AX&#44; United Kingdom&#44;</strong> and is licensed and regulated by ORC Ireland under <strong>licence number 1021726.</strong></p>
                                <p>Gamble responsibly. 18+ only. Terms and conditions apply.</p>
                            </div>
                        </div>
                        <div className="col-lg-2 col-6">
                            <div className="ourcompany">
                                <h5>Company</h5>
                                <ul>
                                    <li><Link href="/">Home</Link></li>
                                    <li><Link href="/">Live Games</Link></li>
                                    <li><Link href="/">Top Games</Link></li>
                                    <li><Link href="/">Promotions</Link></li>
                                </ul>
                            </div>
                        </div>
                        {/* <div className="col-lg-2 col-6">
                        <div className="support">
                            <h5>Support</h5>
                            <ul>
                                <li><Link href="/">Our Team</Link></li>
                                <li><Link href="/">Top Winners</Link></li>
                                <li><Link href="/">Testimonial</Link></li>
                                <li><Link href="/">Promotions</Link></li>
                            </ul>
                        </div>
                    </div> */}
                        <div className="col-lg-4">
                            <div className="newletter">
                                <h5>Subscribe To Our Newsletter</h5>
                                <form className="d-flex me-auto searchgame" onSubmit={handleSubscribe}>
                                    <input
                                        className="form-control"
                                        type="email"
                                        placeholder="Enter your email..."
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                    <span
                                        className={`subscribe-btn ${loading ? "disabled" : ""}`}
                                        onClick={!loading ? handleSubscribe : undefined}
                                    >
                                        {loading ? "Subscribing..." : "Subscribe"}
                                    </span>
                                </form>
                                <p>Follow Us</p>
                                <ul>
                                    <li><a href="https://www.facebook.com/61576052633455" target={'_blank'} rel={"noopener noreferrer"}><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><path d="M80 299.3V512H196V299.3h86.5l18-97.8H196V166.9c0-51.7 20.3-71.5 72.7-71.5c16.3 0 29.4 .4 37 1.2V7.9C291.4 4 256.4 0 236.2 0C129.3 0 80 50.5 80 159.4v42.1H14v97.8H80z" /></svg></a></li>
                                    <li><Link href="/"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><path d="M224.1 141c-63.6 0-114.9 51.3-114.9 114.9s51.3 114.9 114.9 114.9S339 319.5 339 255.9 287.7 141 224.1 141zm0 189.6c-41.1 0-74.7-33.5-74.7-74.7s33.5-74.7 74.7-74.7 74.7 33.5 74.7 74.7-33.6 74.7-74.7 74.7zm146.4-194.3c0 14.9-12 26.8-26.8 26.8-14.9 0-26.8-12-26.8-26.8s12-26.8 26.8-26.8 26.8 12 26.8 26.8zm76.1 27.2c-1.7-35.9-9.9-67.7-36.2-93.9-26.2-26.2-58-34.4-93.9-36.2-37-2.1-147.9-2.1-184.9 0-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2 93.9c-2.1 37-2.1 147.9 0 184.9 1.7 35.9 9.9 67.7 36.2 93.9s58 34.4 93.9 36.2c37 2.1 147.9 2.1 184.9 0 35.9-1.7 67.7-9.9 93.9-36.2 26.2-26.2 34.4-58 36.2-93.9 2.1-37 2.1-147.8 0-184.8zM398.8 388c-7.8 19.6-22.9 34.7-42.6 42.6-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c-19.6-7.8-34.7-22.9-42.6-42.6-11.7-29.5-9-99.5-9-132.1s-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6 29.5-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7 22.9 42.6 42.6 11.7 29.5 9 99.5 9 132.1s2.7 102.7-9 132.1z" /></svg></Link></li>
                                    <li><Link href="/"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><path d="M100.3 448H7.4V148.9h92.9zM53.8 108.1C24.1 108.1 0 83.5 0 53.8a53.8 53.8 0 0 1 107.6 0c0 29.7-24.1 54.3-53.8 54.3zM447.9 448h-92.7V302.4c0-34.7-.7-79.2-48.3-79.2-48.3 0-55.7 37.7-55.7 76.7V448h-92.8V148.9h89.1v40.8h1.3c12.4-23.5 42.7-48.3 87.9-48.3 94 0 111.3 61.9 111.3 142.3V448z" /></svg></Link></li>
                                    <li><Link href="/"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path d="M459.4 151.7c.3 4.5 .3 9.1 .3 13.6 0 138.7-105.6 298.6-298.6 298.6-59.5 0-114.7-17.2-161.1-47.1 8.4 1 16.6 1.3 25.3 1.3 49.1 0 94.2-16.6 130.3-44.8-46.1-1-84.8-31.2-98.1-72.8 6.5 1 13 1.6 19.8 1.6 9.4 0 18.8-1.3 27.6-3.6-48.1-9.7-84.1-52-84.1-103v-1.3c14 7.8 30.2 12.7 47.4 13.3-28.3-18.8-46.8-51-46.8-87.4 0-19.5 5.2-37.4 14.3-53 51.7 63.7 129.3 105.3 216.4 109.8-1.6-7.8-2.6-15.9-2.6-24 0-57.8 46.8-104.9 104.9-104.9 30.2 0 57.5 12.7 76.7 33.1 23.7-4.5 46.5-13.3 66.6-25.3-7.8 24.4-24.4 44.8-46.1 57.8 21.1-2.3 41.6-8.1 60.4-16.2-14.3 20.8-32.2 39.3-52.6 54.3z" /></svg></Link></li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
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
                                    {/* <li><Link href="/">Security</Link></li> */}
                                    <li><span className="terms_modal" onClick={() => setShowModal(true)}>Terms</span></li>
                                    <li><span className="privacy_modal" onClick={(e) => { e.preventDefault(); setShowPrivacyModal(true); }}>Privacy</span></li>
                                    <li><span className="aml_modal" onClick={() => setShowAMLModal(true)}>AML</span></li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
            {/* ✅ Render the Terms Modal */}
            <TermsModal
                termsText={termsText}
                show={showModal}
                setShowModal={setShowModal}  // ✅ Add this missing prop
                onClose={() => setShowModal(false)}
            />

            <AMLModal show={showAMLModal} setShowAMLModal={setShowAMLModal} />
            <PrivacyModal show={showPrivacyModal} setShowPrivacyModal={setShowPrivacyModal} />


        </>



    );
}
