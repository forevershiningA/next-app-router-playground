'use client';

import SaveDesignModal from '#/components/designer/actions/SaveDesignModal';
import GuestCheckoutModal from '#/components/checkout/GuestCheckoutModal';
import type { useDesignerSaveWorkflow } from '#/components/designer/navigation/useDesignerSaveWorkflow';

type WorkflowState = ReturnType<typeof useDesignerSaveWorkflow>;
type DesignerWorkflowModalsProps = Pick<
  WorkflowState,
  | 'showSaveDesignModal'
  | 'setShowSaveDesignModal'
  | 'isSavingDesign'
  | 'saveError'
  | 'showGuestCheckout'
  | 'setShowGuestCheckout'
  | 'handleSaveDesign'
  | 'handleGuestCheckoutSuccess'
>;

export default function DesignerWorkflowModals({
  showSaveDesignModal,
  setShowSaveDesignModal,
  isSavingDesign,
  saveError,
  showGuestCheckout,
  setShowGuestCheckout,
  handleSaveDesign,
  handleGuestCheckoutSuccess,
}: DesignerWorkflowModalsProps) {
  return (
    <>
      <SaveDesignModal
        isOpen={showSaveDesignModal}
        onClose={() => setShowSaveDesignModal(false)}
        onSave={handleSaveDesign}
        isSaving={isSavingDesign}
        saveError={saveError}
      />
      <GuestCheckoutModal
        isOpen={showGuestCheckout}
        onClose={() => setShowGuestCheckout(false)}
        onSuccess={handleGuestCheckoutSuccess}
      />
    </>
  );
}
