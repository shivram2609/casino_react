import "@/styles/TermsModal.css";

interface TermsModalProps {
  show: boolean;
  setShowModal?: React.Dispatch<React.SetStateAction<boolean>>; 
  onClose: () => void;
  termsText: string;
}

const TermsModal: React.FC<TermsModalProps> = ({ termsText,show, setShowModal,onClose }) => {
  const closeAMLModal = () => {
    if (setShowModal) {
      setShowModal(false);
    }
  };
  
  return (
    <div className={`modal fade ${show ? "show d-block" : ""} term-modal `}
    tabIndex={-1}
    role="dialog"
    aria-labelledby="termModalLabel"
    aria-hidden={!show}
    style={{ backgroundColor: show ? "rgba(0, 0, 0, 0.5)" : "transparent" }}>
      <div className="modal-dialog modal-dialog-centered termmodal modal-dialog-scrollable">
        <div className="modal-content">
        <div className="closebtnmodal">
                        <button type="button" className="btn-close" onClick={closeAMLModal} aria-label="Close"></button>
                    </div>
          <div className="modal-body">
          <h5 className="modal-title">Terms & Conditions</h5>
            <div dangerouslySetInnerHTML={{ __html: termsText }} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default TermsModal