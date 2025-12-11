import "@/styles/TermsModal.css";
import "@/styles/AmlModal.css";

interface AMLModalProps {
    show: boolean;
    setShowAMLModal: React.Dispatch<React.SetStateAction<boolean>>;
    // goBack: () => void;
}

const AMLModal: React.FC<AMLModalProps> = ({ show, setShowAMLModal }) => {
    const closeAMLModal = () => {
        setShowAMLModal(false);
    };
    return (
        <div
            className={`modal fade ${show ? "show d-block" : ""} aml-modal `}
            tabIndex={-1}
            role="dialog"
            aria-labelledby="amlModalLabel"
            aria-hidden={!show}
            style={{ backgroundColor: show ? "rgba(0, 0, 0, 0.5)" : "transparent" }}
        >
            <div className="modal-dialog modal-dialog-centered amlmodal modal-dialog-scrollable">
                <div className="modal-content">
                <div className="closebtnmodal">
                        <button type="button" className="btn-close" onClick={closeAMLModal} aria-label="Close"></button>
                    </div>
                    <div className="modal-body">
                        <div className="amlmodalmain">
                            <div className="amlmodalheader">
                                <h5>ANTI-MONEY LAUNDERING AND COUNTER-TERRORISM FINANCING POLICY</h5>
                            </div>
                            <div className="amlmodal-data">
                                <p><strong>AXN SPORTS LTD</strong></p>
                                <h6>1. Policy Statement and Purpose</h6>
                                <p>
                                    AXN Sports Ltd &#40;the Company&#41; takes a zero-tolerance approach to money laundering and terrorist financing.
                                    The purpose of this policy is to:
                                </p>
                                <ul>
                                        <li>Set out the responsibilities of AXN Sports Ltd and its staff in ensuring compliance with Anti-Money Laundering &#40;AML&#41; and Counter-Terrorism Financing &#40;CTF&#41; regulations.</li>
                                        <li>Provide guidance on recognizing and reporting suspicious activities.</li>
                                        <li>Establish a risk-based approach to due diligence and compliance.</li>
                                    </ul>
                                <h6>2. Application of this Policy</h6>
                                <p>
                                    This policy applies to all employees, directors, contractors, and business partners of AXN Sports Ltd. Non-compliance may result in disciplinary action, including termination of employment.
                                </p>
                                <h6>3. Governance and Responsibilities</h6>
                                    <ul>
                                        <li><strong>Money Laundering Reporting Officer &#40;MLRO&#41;:</strong> A designated MLRO is responsible for implementing this policy, ensuring compliance, and reporting suspicious activities.</li>
                                        <li><strong>Board and Senior Management:</strong> Oversee AML/CTF measures and ensure they are integrated into business processes.</li>
                                        <li><strong>Employees:</strong> Must comply with this policy, complete training, and report any suspicious activities.</li>
                                    </ul>

                                <h6>4. Risk Assessment</h6>
                                <p>
                                    AXN Sports Ltd will conduct risk assessments to identify vulnerabilities and implement appropriate controls. This includes evaluating customers, transactions, and business relationships for potential AML/CTF risks.
                                </p>

                                <h6>5. Customer Due Diligence &#40;CDD&#41;</h6>
                                <p>
                                    A risk-based approach to CDD will be applied:
                                </p>
                                <ul>
                                        <li><strong>Standard CDD:</strong> Identification and verification of customers before establishing a business relationship.</li>
                                        <li><strong>Enhanced CDD:</strong> Additional scrutiny for high-risk customers, such as Politically Exposed Persons &#40;PEPs&#41; or transactions involving high-risk jurisdictions.</li>
                                        <li><strong>Ongoing Monitoring:</strong> Regularly reviewing customer transactions to detect unusual activity.</li>
                                    </ul>
                                <h6>6. Suspicious Activity Reporting &#40;SAR&#41;</h6>
                                <p>
                                    Employees must report any suspicious transactions or behaviors to the MLRO. The MLRO will assess and, if necessary, submit a Suspicious Activity Report &#40;SAR&#41; to the appropriate authorities.
                                </p>

                                <h6>7. Record Keeping</h6>
                                <p>
                                    Records will be maintained for at least five years, including:
                                </p>
                                <ul>
                                        <li>Customer identification documents.</li>
                                        <li>Transaction records.</li>
                                        <li>Internal and external reports related to AML/CTF compliance.</li>
                                    </ul>
                                <h6>8. Staff Training and Awareness</h6>
                                <p>
                                    All employees will receive regular training on AML/CTF obligations and the latest regulatory updates.
                                </p>

                                <h6>9. Compliance Monitoring and Review</h6>
                                <p>
                                    The MLRO will conduct periodic reviews to ensure policy effectiveness and compliance. Updates will be made as necessary to reflect regulatory changes.
                                </p>

                                <h6>10. Non-Compliance and Consequences</h6>
                                <p>
                                    Failure to comply with this policy may lead to disciplinary action, including termination of employment, and legal penalties.
                                </p>

                                <h6>11. Approval and Implementation</h6>
                                <p>
                                    This policy has been approved by the company Director and is effective as of 01/02/2025. It will be reviewed annually or as required by regulatory changes.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
             </div>
        </div>
    );
};

export default AMLModal;

// function setShowAMLModal(arg0: boolean) {
//     throw new Error("Function not implemented.");
// }
