import React, { useState } from "react";
import { OfferDetails, CandidateProfile } from "../../types/candidate";
import {
  FileCheck,
  IndianRupee,
  Award,
  CheckCircle2,
  Download,
  PenTool,
  Sparkles,
  Clock,
  Heart,
} from "lucide-react";
import { toast } from "../../lib/sweetalert";

interface OfferStageViewProps {
  offer: OfferDetails;
  candidate: CandidateProfile;
  onAcceptOffer: (signedName: string) => void;
}

export const OfferStageView: React.FC<OfferStageViewProps> = ({
  offer,
  candidate,
  onAcceptOffer,
}) => {
  const [showSignModal, setShowSignModal] = useState(false);
  const [typedName, setTypedName] = useState(candidate.name);
  const [agreedTerms, setAgreedTerms] = useState(false);

  const isAccepted = offer.status === "accepted";

  const handleSignAndSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedName.trim()) {
      toast.error("Please enter your full legal name");
      return;
    }
    if (!agreedTerms) {
      toast.error("Please accept the offer terms and conditions");
      return;
    }

    onAcceptOffer(typedName);
    setShowSignModal(false);
    toast.success("Offer Accepted! Welcome to the TalentFlow team! 🎉");
  };

  return (
    <div className="space-y-20px font-sans">
      {/* Header */}
      <div className="bg-card border border-border rounded-lg p-20px shadow-card flex flex-col md:flex-row items-start md:items-center justify-between gap-16px">
        <div>
          <div className="flex items-center gap-8px">
            {isAccepted ? (
              <span className="px-10px py-2px rounded-full bg-success/10 text-success text-xs font-semibold border border-success/20 flex items-center gap-4px">
                <CheckCircle2 className="size-14px" />
                <span>Offer Accepted & Executed</span>
              </span>
            ) : (
              <span className="px-10px py-2px rounded-full bg-warning/10 text-warning-foreground text-xs font-semibold border border-warning/30 flex items-center gap-4px animate-pulse">
                <Clock className="size-14px" />
                <span>Action Required: Signature Pending</span>
              </span>
            )}
            <span className="text-xs text-muted-foreground">Offer Ref #{offer.offerId}</span>
          </div>
          <h2 className="text-2xl font-display font-normal text-foreground mt-4px">
            Formal Offer & Equity Compensation
          </h2>
          <p className="text-xs text-muted-foreground">
            Review compensation structure, benefits package, and execute electronic agreement
          </p>
        </div>

        {!isAccepted && (
          <button
            onClick={() => setShowSignModal(true)}
            className="px-20px py-10px rounded-md bg-ember text-ember-foreground font-semibold text-xs shadow-xs hover:bg-ember/90 transition-colors flex items-center gap-6px cursor-pointer"
          >
            <PenTool className="size-14px" />
            <span>Sign & Accept Offer</span>
          </button>
        )}
      </div>

      {/* Compensation Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12px">
        <div className="bg-card border border-border rounded-lg p-16px shadow-card">
          <div className="flex items-center justify-between mb-6px">
            <span className="text-xs font-medium text-muted-foreground">Base Salary (Yearly)</span>
            <div className="p-6px rounded-md bg-surface text-ember border border-border">
              <IndianRupee className="size-14px" />
            </div>
          </div>
          <div className="text-2xl font-display font-normal text-foreground">
            ₹{offer.baseSalaryYearly.toLocaleString("en-IN")}
          </div>
          <div className="text-11px text-success font-medium mt-2px">Paid Bi-Weekly</div>
        </div>

        <div className="bg-card border border-border rounded-lg p-16px shadow-card">
          <div className="flex items-center justify-between mb-6px">
            <span className="text-xs font-medium text-muted-foreground">Sign-On Bonus</span>
            <div className="p-6px rounded-md bg-surface text-success border border-border">
              <Sparkles className="size-14px" />
            </div>
          </div>
          <div className="text-2xl font-display font-normal text-success">
            ₹{offer.signOnBonus.toLocaleString("en-IN")}
          </div>
          <div className="text-11px text-muted-foreground mt-2px">First Paycheck Lump-sum</div>
        </div>

        <div className="bg-card border border-border rounded-lg p-16px shadow-card">
          <div className="flex items-center justify-between mb-6px">
            <span className="text-xs font-medium text-muted-foreground">Equity Grant</span>
            <div className="p-6px rounded-md bg-surface text-ember border border-border">
              <Award className="size-14px" />
            </div>
          </div>
          <div className="text-2xl font-display font-normal text-foreground">
            {offer.equityShares.toLocaleString("en-IN")} Options
          </div>
          <div className="text-11px text-muted-foreground mt-2px">{offer.equityVesting}</div>
        </div>

        <div className="bg-card border border-border rounded-lg p-16px shadow-card">
          <div className="flex items-center justify-between mb-6px">
            <span className="text-xs font-medium text-muted-foreground">Remote Setup Stipend</span>
            <div className="p-6px rounded-md bg-surface text-foreground border border-border">
              <Heart className="size-14px" />
            </div>
          </div>
          <div className="text-2xl font-display font-normal text-foreground">
            ₹{offer.remoteStipend.toLocaleString("en-IN")}
          </div>
          <div className="text-11px text-muted-foreground mt-2px">
            + ₹{Math.round(offer.remoteStipend / 3).toLocaleString("en-IN")} Monthly Tech Allowance
          </div>
        </div>
      </div>

      {/* Offer Letter Document Preview */}
      <div className="bg-card border border-border rounded-lg p-20px shadow-card space-y-16px">
        <div className="flex items-center justify-between border-b border-border pb-12px">
          <div className="flex items-center gap-12px">
            <div className="p-8px bg-surface text-ember rounded-md border border-border">
              <FileCheck className="size-20px" />
            </div>
            <div>
              <h3 className="text-lg font-display font-normal text-foreground">
                Official Offer Contract Document
              </h3>
              <p className="text-xs text-muted-foreground">
                TalentFlow Executive Employment Agreement
              </p>
            </div>
          </div>

          <button
            onClick={() => toast.info("Downloading official PDF document...")}
            className="px-14px py-6px rounded-md bg-surface hover:bg-accent/60 text-foreground border border-border text-xs font-medium flex items-center gap-6px transition-colors cursor-pointer"
          >
            <Download className="size-14px text-ember" />
            <span>Download PDF</span>
          </button>
        </div>

        {/* Document Frame */}
        <div className="bg-surface p-20px rounded-md border border-border space-y-12px font-sans text-xs text-foreground leading-relaxed max-h-384px overflow-y-auto">
          <div className="text-center font-bold text-xs text-muted-foreground uppercase tracking-widest border-b border-border pb-8px">
            TALENTFLOW TECH INC. — EMPLOYMENT OFFER AGREEMENT
          </div>

          <p>
            Dear <strong>{candidate.name}</strong>,
          </p>
          <p>
            On behalf of TalentFlow Tech Inc., we are thrilled to offer you the position of{" "}
            <strong>{offer.positionTitle}</strong>. We were extremely impressed by your experience
            and background, and we believe your skills will be a massive asset to our team.
          </p>

          <div className="bg-card p-14px rounded-md border border-border space-y-4px font-mono text-11px">
            <div>• Position: {offer.positionTitle}</div>
            <div>• Department: {offer.department}</div>
            <div>
              • Annual Base Compensation: ₹{offer.baseSalaryYearly.toLocaleString("en-IN")} INR
            </div>
            <div>• Sign-on Bonus: ₹{offer.signOnBonus.toLocaleString("en-IN")} INR</div>
            <div>
              • Equity Stock Grant: {offer.equityShares.toLocaleString("en-IN")} ISO Stock Options (
              {offer.equityVesting})
            </div>
            <div>• Paid Time Off: {offer.ptoDays} Flexible Days Annually</div>
            <div>• Target Start Date: {candidate.targetStartDate}</div>
          </div>

          <p className="text-muted-foreground">
            This offer is contingent upon successful completion of standard background verification
            checks and submission of required right-to-work documentation.
          </p>

          {isAccepted && (
            <div className="mt-12px p-12px rounded-md bg-success/10 border border-success/20 flex items-center justify-between">
              <div className="flex items-center gap-10px">
                <CheckCircle2 className="size-20px text-success" />
                <div>
                  <div className="text-xs font-bold text-success">Digitally Signed & Validated</div>
                  <div className="text-10px text-muted-foreground">
                    Signed by: {offer.signedName} on{" "}
                    {new Date(offer.signedAt || "").toLocaleString()}
                  </div>
                </div>
              </div>
              <span className="px-10px py-2px bg-success text-success-foreground font-bold text-10px rounded-full uppercase">
                VERIFIED E-SIGN
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Modal for Signing */}
      {showSignModal && (
        <div className="fixed inset-0px z-50 bg-background/80 backdrop-blur-xs flex items-center justify-center p-16px">
          <div className="bg-card border border-border rounded-lg max-w-lg w-full p-24px shadow-lifted space-y-16px animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-border pb-12px">
              <h3 className="text-lg font-display font-normal text-foreground flex items-center gap-8px">
                <PenTool className="size-16px text-ember" />
                <span>Execute Offer E-Signature</span>
              </h3>
              <button
                onClick={() => setShowSignModal(false)}
                className="text-muted-foreground hover:text-foreground text-xs font-medium px-8px py-4px rounded bg-surface border border-border cursor-pointer"
              >
                ✕ Close
              </button>
            </div>

            <form onSubmit={handleSignAndSubmit} className="space-y-16px">
              <div>
                <label className="block text-xs font-semibold text-foreground mb-4px">
                  Full Legal Name (Typed Signature)
                </label>
                <input
                  type="text"
                  value={typedName}
                  onChange={(e) => setTypedName(e.target.value)}
                  className="w-full px-14px py-8px rounded-md bg-surface border border-border text-foreground font-mono text-xs focus:outline-none focus:border-ember"
                  placeholder="e.g. Alex Rivera"
                />
              </div>

              {/* Signature Visual Preview */}
              {typedName && (
                <div className="p-12px bg-surface rounded-md border border-dashed border-border text-center">
                  <div className="text-10px uppercase tracking-wider text-muted-foreground mb-2px">
                    E-Signature Preview
                  </div>
                  <div className="font-display italic text-2xl text-ember tracking-wide">
                    {typedName}
                  </div>
                  <div className="text-9px text-muted-foreground mt-2px font-mono">
                    Timestamp: {new Date().toISOString()}
                  </div>
                </div>
              )}

              <div className="flex items-start gap-8px">
                <input
                  type="checkbox"
                  id="agree"
                  checked={agreedTerms}
                  onChange={(e) => setAgreedTerms(e.target.checked)}
                  className="mt-2px rounded border-border text-ember focus:ring-ember cursor-pointer"
                />
                <label htmlFor="agree" className="text-xs text-muted-foreground cursor-pointer">
                  I agree that my electronic signature above is legally binding and equivalent to a
                  hand-written signature on this employment offer.
                </label>
              </div>

              <div className="flex items-center gap-12px pt-8px">
                <button
                  type="button"
                  onClick={() => setShowSignModal(false)}
                  className="w-1/2 py-8px rounded-md bg-surface hover:bg-accent/60 text-foreground text-xs font-medium border border-border cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-8px rounded-md bg-ember text-ember-foreground font-semibold text-xs shadow-xs hover:bg-ember/90 cursor-pointer"
                >
                  Confirm & Execute Signature
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
