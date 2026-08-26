import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';

const ModalContext = createContext(null);

export const ModalProvider = ({ children }) => {
  const [modal, setModal] = useState(null);
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success', duration = 4000) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
  }, []);

  const showAlert = useCallback(({ title, message, type = 'info', confirmText = 'OK' }) => {
    return new Promise((resolve) => {
      setModal({
        isOpen: true,
        title,
        message,
        type,
        confirmText,
        showCancel: false,
        onConfirm: () => {
          setModal(null);
          resolve(true);
        },
        onClose: () => {
          setModal(null);
          resolve(false);
        }
      });
    });
  }, []);

  const showConfirm = useCallback(({ title, message, type = 'warning', confirmText = 'Confirm', cancelText = 'Cancel' }) => {
    return new Promise((resolve) => {
      setModal({
        isOpen: true,
        title,
        message,
        type,
        confirmText,
        cancelText,
        showCancel: true,
        onConfirm: () => {
          setModal(null);
          resolve(true);
        },
        onClose: () => {
          setModal(null);
          resolve(false);
        }
      });
    });
  }, []);

  const getIcon = (type) => {
    switch (type) {
      case 'success':
        return <CheckCircle2 className="w-10 h-10 text-emerald-600" />;
      case 'error':
        return <XCircle className="w-10 h-10 text-rose-600" />;
      case 'warning':
        return <AlertTriangle className="w-10 h-10 text-amber-600" />;
      default:
        return <Info className="w-10 h-10 text-resort-600" />;
    }
  };

  return (
    <ModalContext.Provider value={{ showToast, showAlert, showConfirm }}>
      {children}

      {modal && modal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-resort-100 transform transition-all scale-100">
            <div className="flex flex-col items-center text-center">
              <div className="p-3 bg-resort-50 rounded-2xl mb-4">
                {getIcon(modal.type)}
              </div>
              {modal.title && (
                <h3 className="text-xl font-bold text-stone-900 font-serif mb-2">
                  {modal.title}
                </h3>
              )}
              <p className="text-stone-600 text-sm sm:text-base leading-relaxed mb-6">
                {modal.message}
              </p>
              <div className="flex items-center gap-3 w-full">
                {modal.showCancel && (
                  <button
                    type="button"
                    onClick={modal.onClose}
                    className="flex-1 py-3 px-4 rounded-xl border border-stone-200 text-stone-700 font-medium hover:bg-stone-50 transition-colors"
                  >
                    {modal.cancelText || 'Cancel'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={modal.onConfirm}
                  className="flex-1 py-3 px-4 rounded-xl bg-resort-600 hover:bg-resort-700 text-white font-medium shadow-md transition-all active:scale-95"
                >
                  {modal.confirmText || 'OK'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="fixed bottom-20 sm:bottom-6 right-4 sm:right-6 z-50 flex flex-col gap-2 pointer-events-none max-w-sm w-full">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between p-4 rounded-2xl shadow-xl border backdrop-blur-md transition-all animate-slideUp ${
              toast.type === 'success'
                ? 'bg-emerald-900/90 text-white border-emerald-700'
                : toast.type === 'error'
                ? 'bg-rose-900/90 text-white border-rose-700'
                : 'bg-stone-900/90 text-white border-stone-700'
            }`}
          >
            <div className="flex items-center gap-3 text-sm font-medium">
              {toast.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0" />}
              {toast.type === 'error' && <XCircle className="w-5 h-5 text-rose-300 shrink-0" />}
              {toast.type === 'info' && <Info className="w-5 h-5 text-resort-300 shrink-0" />}
              <span>{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
              className="p-1 text-stone-300 hover:text-white transition-colors ml-2"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </ModalContext.Provider>
  );
};

export const useModal = () => useContext(ModalContext);
