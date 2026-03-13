import React from 'react';
import { motion } from 'framer-motion';

export default function ProgressBar({ completed, total, pct }) {
  return (
    <div className="progress-bar-wrap">
      <div className="progress-info">
        <span className="progress-label">Overall Progress</span>
        <span className="progress-pct">{pct}%</span>
      </div>
      <div className="progress-track">
        <motion.div
          className="progress-fill"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: [0.34, 1.56, 0.64, 1] }}
        />
        <div className="progress-glow" style={{ left: `${pct}%` }} />
      </div>
      <div className="progress-sublabel">
        {completed} of {total} tasks completed
      </div>
    </div>
  );
}
