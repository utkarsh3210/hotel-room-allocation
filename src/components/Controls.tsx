import React, { useState } from 'react';
import styles from './Controls.module.css';

interface ControlsProps {
    onBook: (count: number) => void;
    onReset: () => void;
    onRandom: () => void;
    onError: (msg: string) => void;
}

export const Controls: React.FC<ControlsProps> = ({ onBook, onReset, onRandom, onError }) => {
    const [inputValue, setInputValue] = useState<string>('');

    const handleBook = () => {
        const count = parseInt(inputValue, 10);
        if (!isNaN(count) && count > 0 && count <= 5) {
            onBook(count);
            // Optionally clear input?
        } else {
            onError("Please enter a number between 1 and 5");
        }
    };


    return (
        <div className={styles.controlsContainer}>
            <input
                className={styles.input}
                type="number"
                min="1"
                max="5"
                placeholder="No of Rooms"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
            />
            <button className={`${styles.button} ${styles.primaryButton}`} onClick={handleBook}>Book</button>
            <button className={styles.button} onClick={onReset}>Reset</button>
            <button className={styles.button} onClick={onRandom}>Random</button>
        </div>
    );
};
