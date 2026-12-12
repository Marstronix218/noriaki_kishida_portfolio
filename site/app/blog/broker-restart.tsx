'use client';

import { useState } from 'react';
import styles from './broker-restart.module.css';

const copies = [2, 4, 5];

export default function BrokerRestart() {
  const [started, setStarted] = useState<number[]>([]);
  const hasLeader = started.includes(3);
  const status = hasLeader
    ? 'Broker 3 leads. All five records are readable. The other brokers copy what they missed as they come online.'
    : started.length === 0
      ? 'All three brokers are down. The numbers show what each saved on disk.'
      : started.length === 2
        ? 'Two brokers are up. Neither has record 4, so the controller leaves the partition offline.'
        : 'This broker is alive, but it missed record 4. The partition stays offline.';

  return (
    <figure className={styles.figure}>
      <figcaption>Restart the brokers in any order</figcaption>
      {copies.map((count, index) => {
        const id = index + 1;
        const online = started.includes(id);
        const saved = online && hasLeader ? 5 : count;
        return (
          <div className={styles.row} key={id}>
            <button
              type="button"
              disabled={online}
              aria-label={online ? `Broker ${id} online` : `Start broker ${id}`}
              onClick={() => setStarted(previous => [...previous, id])}
            >
              {online ? `B${id} up` : `Start B${id}`}
            </button>
            <span className={styles.records} aria-label={`Broker ${id} has records 0 through ${saved - 1}`} role="img">
              {[0, 1, 2, 3, 4].map(offset => (
                <span key={offset} data-online={online} data-missing={offset >= saved}>
                  {offset < saved ? offset : '–'}
                </span>
              ))}
            </span>
          </div>
        );
      })}
      <div className={styles.outcome}>
        <span role="status">{status}</span>
        <button type="button" onClick={() => setStarted([])}>Reset</button>
      </div>
    </figure>
  );
}
