import "@/styles/privacymodal.css";

interface PrivacyModalProps {
    show: boolean;
    setShowPrivacyModal: React.Dispatch<React.SetStateAction<boolean>>;
}

const PrivacyModal: React.FC<PrivacyModalProps> = ({ show, setShowPrivacyModal }) => {
    const closePrivacyModal = () => {
        setShowPrivacyModal(false);
    };

    return (
        <div
            className={`modal fade ${show ? "show d-block" : ""} privacy-modal`}
            tabIndex={-1}
            role="dialog"
            aria-labelledby="privacyModalLabel"
            aria-hidden={!show}
            style={{ backgroundColor: show ? "rgba(0, 0, 0, 0.5)" : "transparent" }}
        >
            <div className="modal-dialog modal-dialog-centered privacymodal modal-dialog-scrollable">
                <div className="modal-content">
                    <div className="closebtnmodal">
                        <button type="button" className="btn-close" onClick={closePrivacyModal} aria-label="Close"></button>
                    </div>
                    <div className="modal-body">
                        <div className="amlmodalmain">
                            <div className="amlmodalheader">
                                <h5>Privacy Policy</h5>
                                <p><strong>Effective Date: 01/02/2025</strong></p>
                            </div>
                            <div className="amlmodal-data">
                                <p>This Privacy Policy explains how AXN Sports Ltd (&quot;AXN Sports&quot;, &quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) collects, uses, shares, and protects personal information about individuals who use our websites, mobile applications, and associated services (collectively, the &quot;Services&quot;). We are committed to protecting your privacy and handling your personal data with transparency, integrity, and security.</p>

                                <h6>1. Who We Are</h6>
                                <p>AXN Sports Ltd is a company registered in England and Wales under company number 15405207, with its registered office at: </p>
                                <p>27 Old Gloucester Street, London, WC1N 3AX, United Kingdom.</p>
                                <p>We operate online casino and gaming websites, and are licensed and regulated by ORC Ireland under licence number 1021726.</p>

                                <h6>2. Scope of This Policy</h6>
                                <p>This Privacy Policy applies to personal data that we collect about you when you:</p>
                                <ul>
                                    <li>Register and create an account.</li>
                                    <li>Access and use our Services.</li>
                                    <li>Contact our customer support team.</li>
                                    <li>Participate in promotions or surveys.</li>
                                    <li>Interact with us on social media or other digital channels.</li>
                                </ul>

                                <h6>3. What Data We Collect</h6>
                                <p><strong>a. Information You Provide to Us</strong></p>
                                <ul>
                                    <li>Full name</li>
                                    <li>Email address</li>
                                    <li>Date of birth</li>
                                    <li>Residential address</li>
                                    <li>Phone number</li>
                                    <li>Identity documents (e.g. passport, driving licence)</li>
                                    <li>Payment and financial details (e.g. bank account, debit card)</li>
                                    <li>Communication preferences</li>
                                    <li>Customer support interactions</li>
                                </ul>
                                <p><strong>b. Information Collected Automatically</strong></p>
                                <p>When you use our Services, we automatically collect:</p>
                                <ul>
                                    <li>IP address and device identifiers</li>
                                    <li>Browser type and operating system</li>
                                    <li>Location data (to ensure compliance with licensing laws)</li>
                                    <li>Website usage data (clicks, pages viewed, session duration)</li>
                                    <li>Cookies and tracking technologies</li>
                                </ul>
                                <p><strong>c. Information from Third Parties</strong></p>
                                <ul>
                                    <li>Identity verification partners</li>
                                    <li>Anti-money laundering and fraud prevention databases</li>
                                    <li>Marketing and analytics service providers</li>
                                    <li>Payment providers and financial institutions</li>
                                </ul>

                                <h6>4. How We Use Your Information</h6>
                                <table>
                                    <thead>
                                        <tr><th>Purpose</th><th>Legal Basis</th></tr>
                                    </thead>
                                    <tbody>
                                        <tr><td>To provide access to our Services </td><td>Contractual necessity</td></tr>
                                        <tr><td>To verify your identity and age </td><td>Legal obligation</td></tr>
                                        <tr><td>To prevent fraud and money laundering </td><td>Legal obligation</td></tr>
                                        <tr><td>To process deposits and withdrawals </td><td>Contractual necessity</td></tr>
                                        <tr><td>To comply with licensing and regulatory requirements </td><td>Legal obligation</td></tr>
                                        <tr><td>To personalise and improve the user experience </td><td>Legitimate interests</td></tr>
                                        <tr><td>To send promotional offers and updates </td><td>Consent (where required)</td></tr>
                                        <tr><td>To respond to customer queries </td><td>Contractual necessity</td></tr>
                                        <tr><td>To retain records for audits, tax, and legal compliance </td><td>Legal obligation</td></tr>
                                    </tbody>
                                </table>

                                <br />
                                <h6>5. Cookies and Tracking Technologies</h6>
                                <p>We use cookies, pixels, and similar technologies to:</p>
                                <ul>
                                    <li>Improve website functionality</li>
                                    <li>Remember your preferences</li>
                                    <li>Perform analytics</li>
                                    <li>Deliver relevant advertising</li>
                                </ul>
                                <p>You can manage cookie settings through your browser. For more details, please refer to our Cookie Policy [link or section if available].</p>

                                <h6>6. Sharing Your Information</h6>
                                <p>We may share your personal data with:</p>
                                <ul>
                                    <li>Service providers (e.g. hosting, IT, verification, analytics, payment processors)</li>
                                    <li>Regulatory authorities in the UK, Ireland, and relevant jurisdictions</li>
                                    <li>Law enforcement where required by law or under court order</li>
                                    <li>Affiliated companies within the same group for administrative purposes</li>
                                    <li>Acquirers or potential investors in the event of a merger or acquisition</li>
                                </ul>
                                <p>We ensure all third parties are bound by confidentiality and data protection obligations equivalent to our own.</p>

                                <h6>7. Data Transfers</h6>
                                <p>Where personal data is transferred outside the UK or EEA, we ensure:</p>
                                <ul>
                                    <li>Adequate safeguards are in place, such as Standard Contractual Clauses (SCCs)</li>
                                    <li>Data minimisation and encryption standards are applied</li>
                                    <li>Transfers comply with UK GDPR and Irish data protection laws</li>
                                </ul>

                                <h6>8. Data Retention</h6>
                                <p>We retain personal data for as long as necessary to:</p>
                                <ul>
                                    <li>Provide the Services</li>
                                    <li>Meet regulatory obligations (e.g. anti-money laundering)</li>
                                    <li>Comply with tax, accounting and auditing requirements</li>
                                    <li>Resolve disputes and enforce our rights</li>
                                </ul>
                                <p>Typically, we retain customer account and transaction data for 7 to 10 years from the date of last activity or account closure.</p>

                                <h6>9. Your Data Protection Rights</h6>
                                <p>Under UK GDPR and the Irish Data Protection Act 2018, you have the right to:</p>
                                <ul>
                                    <li>Access your personal data</li>
                                    <li>Rectify inaccurate or incomplete information</li>
                                    <li>Erase your data (&quot;right to be forgotten&quot;) where lawful</li>
                                    <li>Restrict processing under certain circumstances</li>
                                    <li>Object to direct marketing or processing based on legitimate interests</li>
                                    <li>Data portability (receive your data in a structured format)</li>
                                    <li>Withdraw consent at any time where processing is based on consent</li>
                                    <li>Lodge a complaint with the ICO (UK) or DPC (Ireland)</li>
                                </ul>
                                <p>To exercise your rights, please contact us at: office@axnsports.co.uk</p>
                                <p>We may ask for proof of identity before processing your request.</p>

                                <h6>10. Data Security</h6>
                                <p>We apply a range of technical and organisational measures to ensure your personal data is secure, including:</p>
                                <ul>
                                    <li>Secure Socket Layer (SSL) encryption</li>
                                    <li>Firewalls and intrusion detection systems</li>
                                    <li>Regular penetration testing</li>
                                    <li>Access control and staff training</li>
                                    <li>Regular data backups and secure storage</li>
                                </ul>
                                <p>However, no system is entirely risk-free. We encourage users to safeguard their account credentials and report any suspicious activity.</p>

                                <h6>11. Children&apos;s Privacy</h6>
                                <p>Our Services are not intended for individuals under the age of 18. We do not knowingly collect personal data from children. If we become aware that we have collected data from a minor, we will take immediate steps to delete such data.</p>

                                <h6>12. Marketing Preferences</h6>
                                <p>We may send you promotional communications if:</p>
                                <ul>
                                    <li>You have opted in to receive them; or</li>
                                    <li>You are an existing customer and we have a legitimate interest to do so.</li>
                                </ul>
                                <p>You can unsubscribe at any time using the link in our emails or by contacting office@axnsports.co.uk.</p>

                                <h6>13. Changes to This Policy</h6>
                                <p>We may update this Privacy Policy from time to time. When we do, we will:</p>
                                <ul>
                                    <li>Post the updated version on our websites</li>
                                    <li>Notify users where appropriate (e.g., via email or account alert)</li>
                                </ul>

                                <h6>14. Contact Us</h6>
                                <p>If you have any questions about this Privacy Policy or wish to exercise your rights, you can contact us:</p>
                                <p>AXN Sports Ltd<br />27 Old Gloucester Street,<br />London, WC1N 3AX, United Kingdom<br />Email: office@axnsports.co.uk</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PrivacyModal;