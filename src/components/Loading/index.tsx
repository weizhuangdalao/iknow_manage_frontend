import React from 'react';
import './index.css';
const Loading: React.FC<any> = () => {
  return (
    <div className="loader">
      <div className="loader__inner"></div>
      <div className="loader__orbit">
        <div className="loader__dot"></div>
        <div className="loader__dot"></div>
        <div className="loader__dot"></div>
        <div className="loader__dot"></div>
      </div>
    </div>
  );
}
export default Loading;
