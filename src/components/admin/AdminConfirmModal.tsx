import React, { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface AdminConfirmModalProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  requireReason?: boolean;
  reasonPlaceholder?: string;
  variant?: 'primary' | 'danger';
  isSubmitting?: boolean;
  onCancel: () => void;
  onConfirm: (reason?: string) => void | Promise<void>;
}

export const AdminConfirmModal: React.FC<AdminConfirmModalProps> = ({
  isOpen,
  title,
  description,
  confirmLabel = 'Confirmer',
  requireReason = false,
  reasonPlaceholder = 'Précisez le motif administratif (obligatoire pour la traçabilité)...',
  variant = 'primary',
  isSubmitting = false,
  onCancel,
  onConfirm,
}) => {
  const [reason, setReason] = useState('');

  if (!isOpen) return null;

  const canConfirm = !requireReason || reason.trim().length >= 3;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-[#1F1F1F]/10 overflow-hidden animate-sapea-fade-up">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#1F1F1F]/10 bg-[#F8F6F1]">
          <div className="flex items-center gap-2">
            <AlertTriangle className={variant === 'danger' ? 'w-5 h-5 text-red-600' : 'w-5 h-5 text-[#F7931E]'} />
            <h3 className="font-heading font-bold text-sm text-[#1F1F1F]">{title}</h3>
          </div>
          <button type="button" onClick={onCancel} className="text-[#1F1F1F]/50 hover:text-[#1F1F1F]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-xs sm:text-sm text-[#1F1F1F]/80 leading-relaxed">{description}</p>
          {requireReason && (
            <div>
              <label className="block text-xs font-heading font-semibold text-[#1F1F1F] mb-1">
                Motif de l’action
              </label>
              <textarea
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder={reasonPlaceholder}
                className="w-full rounded-lg border border-[#1F1F1F]/20 p-2.5 text-xs text-[#1F1F1F] focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]"
              />
            </div>
          )}
        </div>

        <div className="px-5 py-3 bg-[#F8F6F1] flex items-center justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={onCancel} disabled={isSubmitting}>
            Annuler
          </Button>
          <Button
            variant={variant === 'danger' ? 'danger' : 'primary'}
            size="sm"
            isLoading={isSubmitting}
            disabled={!canConfirm}
            onClick={() => onConfirm(requireReason ? reason.trim() : undefined)}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
};
