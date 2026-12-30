import React, { useEffect, useRef, useState } from 'react';
import { useGameStore } from './store';
import styles from './ModifierToast.module.css';

export function ModifierToast() {
  const toast = useGameStore(s => s.modToast);
  const hide = useGameStore(s => s.hideModToast);
  const finalize = useGameStore(s => s.finalizeModToast);

  const [showDesc, setShowDesc] = useState(false);
  const [showClose, setShowClose] = useState(false);
  const timersRef = useRef<{ t1?: number; t2?: number }>({});

  useEffect(() => {
    if (!toast) {
      setShowDesc(false);
      setShowClose(false);
      if (timersRef.current.t1) window.clearTimeout(timersRef.current.t1);
      if (timersRef.current.t2) window.clearTimeout(timersRef.current.t2);
      timersRef.current = {};
      return;
    }

    if (toast.fromActivation) {
      setShowDesc(false);
      setShowClose(false);
      timersRef.current.t1 = window.setTimeout(() => setShowDesc(true), 1800);
      timersRef.current.t2 = window.setTimeout(() => setShowClose(true), 6000);
    } else {
      setShowDesc(true);
      setShowClose(true);
    }

    return () => {
      if (timersRef.current.t1) window.clearTimeout(timersRef.current.t1);
      if (timersRef.current.t2) window.clearTimeout(timersRef.current.t2);
      timersRef.current = {};
    };
  }, [toast?.id, toast?.fromActivation]);

  if (!toast) return null;

  const handleOverlayClick = () => {
    if (showClose && !toast.leaving) hide();
  };

  return (
    <div
      className={`${styles.overlay} ${showClose ? styles.overlayActive : ''}`}
      onClick={handleOverlayClick}
    >
      <div
        className={`${styles.toast} ${toast.leaving ? styles.leaving : ''}`}
        onClick={e => e.stopPropagation()}
        onAnimationEnd={e => {
          if (e.animationName.includes('toastOut') && toast.leaving) {
            finalize();
          }
        }}
      >
        <div className={styles.title}>Время хаоса!</div>

        <div className={`${styles.desc} ${showDesc ? styles.descOpen : ''}`}>
          <div className={styles.descInner}>
            <div className={styles.descTitle}>{toast.title}</div>
            <div className={styles.descText}>{toast.description}</div>
          </div>
        </div>

        {showClose && (
          <button
            type="button"
            className={styles.closeButton}
            onClick={hide}
            title="Закрыть"
          >
            ×
          </button>
        )}
      </div>
    </div>
  );
}