import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';
import Button from './Button';

const ConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'تأكيد',
  cancelText = 'إلغاء',
  variant = 'danger',
}) => {
  const variants = {
    danger: {
      iconColor: 'text-danger-500',
      bgColor: 'bg-danger-100 dark:bg-danger-900/20',
      buttonVariant: 'danger',
    },
    warning: {
      iconColor: 'text-warning-500',
      bgColor: 'bg-warning-100 dark:bg-warning-900/20',
      buttonVariant: 'warning',
    },
  };

  const selectedVariant = variants[variant];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-60"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="relative w-full max-w-md bg-white dark:bg-gray-800 rounded-lg shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <div className="flex items-start">
                <div className={`mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full ${selectedVariant.bgColor} sm:mx-0 sm:h-10 sm:w-10`}>
                  <AlertTriangle className={`h-6 w-6 ${selectedVariant.iconColor}`} aria-hidden="true" />
                </div>
                <div className="mt-3 text-center sm:mt-0 sm:mr-4 sm:text-right flex-1">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white" id="modal-title">
                    {title}
                  </h3>
                  <div className="mt-2">
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {message}
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 dark:bg-gray-800/50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse rounded-b-lg">
              <Button
                variant={selectedVariant.buttonVariant}
                onClick={onConfirm}
                className="w-full sm:w-auto sm:ml-3"
              >
                {confirmText}
              </Button>
              <Button
                variant="ghost"
                onClick={onClose}
                className="mt-3 w-full sm:mt-0 sm:w-auto"
              >
                {cancelText}
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ConfirmationModal;
