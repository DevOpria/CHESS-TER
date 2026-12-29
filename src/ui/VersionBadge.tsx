import { formatVersion, GAME_VERSION } from '../version';
import styles from './VersionBadge.module.css';

export function VersionBadge() {
  if (!GAME_VERSION.visible) return null;
  return (
    <div className={styles.badge} title="Версия игры">
      {formatVersion()}
    </div>
  );
}