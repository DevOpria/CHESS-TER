import React, { useState } from 'react';
import { isSoundEnabled, setSoundEnabled, playSound } from './sound';
import styles from './SoundToggle.module.css';

export function SoundToggle() {
  const [on, setOn] = useState(isSoundEnabled());

  const toggle = () => {
    const next = !on;
    setOn(next);
    setSoundEnabled(next);
    if (next) playSound('select');
  };

  return (
    <button
      type="button"
      className={styles.toggle}
      onClick={toggle}
      title={on ? 'Выключить звук' : 'Включить звук'}
    >
      {on ? '🔊' : '🔇'}
    </button>
  );
}