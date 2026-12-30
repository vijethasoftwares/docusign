import React, { useRef, useState, useEffect } from 'react';

export default function SignaturePad({ onChange }) {
  const canvasRef = useRef(null);
  const [mode, setMode] = useState('draw'); // 'draw' | 'type' | 'upload'
  const [typedName, setTypedName] = useState('');
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || mode !== 'draw') return;
    const ctx = canvas.getContext('2d');
    ctx.strokeStyle = '#151815';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }, [mode]);

  const getPos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const startDraw = (e) => {
    e.preventDefault();
    const ctx = canvasRef.current.getContext('2d');
    const { x, y } = getPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e) => {
    if (!isDrawing) return;
    e.preventDefault();
    const ctx = canvasRef.current.getContext('2d');
    const { x, y } = getPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    if (!hasDrawn) setHasDrawn(true);
  };

  const endDraw = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    if (hasDrawn && onChange) {
      onChange(canvasRef.current.toDataURL('image/png'));
    }
  };

  const clear = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    setHasDrawn(false);
    setTypedName('');
    if (onChange) onChange(null);
  };

  const handleTypedChange = (e) => {
    const val = e.target.value;
    setTypedName(val);
    if (!val.trim()) {
      if (onChange) onChange(null);
      return;
    }
    const offscreen = document.createElement('canvas');
    offscreen.width = 460;
    offscreen.height = 140;
    const ctx = offscreen.getContext('2d');
    ctx.fillStyle = '#151815';
    ctx.font = 'italic 42px Georgia, "Times New Roman", serif';
    ctx.textBaseline = 'middle';
    ctx.fillText(val, 20, 72);
    if (onChange) onChange(offscreen.toDataURL('image/png'));
  };

  const handleUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onChange && onChange(reader.result);
    reader.readAsDataURL(file);
  };

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
        {[
          { id: 'draw', label: 'Draw' },
          { id: 'type', label: 'Type' },
          { id: 'upload', label: 'Upload' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setMode(tab.id);
              if (onChange) onChange(null);
            }}
            style={{
              padding: '5px 12px',
              borderRadius: 6,
              fontSize: 12.5,
              fontWeight: 600,
              border: mode === tab.id ? '1px solid #144d39' : '1px solid #e5e3dc',
              background: mode === tab.id ? '#144d39' : '#fff',
              color: mode === tab.id ? '#fff' : '#5c615c',
              cursor: 'pointer',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {mode === 'draw' && (
        <>
          <div style={{ border: '1.5px dashed #c5c2b8', borderRadius: 8, background: '#fcfbf9', overflow: 'hidden' }}>
            <canvas
              ref={canvasRef}
              width={460}
              height={150}
              style={{ width: '100%', height: 150, display: 'block', cursor: 'crosshair', touchAction: 'none' }}
              onMouseDown={startDraw}
              onMouseMove={draw}
              onMouseUp={endDraw}
              onMouseLeave={endDraw}
              onTouchStart={startDraw}
              onTouchMove={draw}
              onTouchEnd={endDraw}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
            <span style={{ fontSize: 12, color: '#7e837e' }}>Draw your signature above</span>
            <button
              type="button"
              onClick={clear}
              style={{ background: 'none', border: 'none', color: '#144d39', fontSize: 12.5, fontWeight: 600, cursor: 'pointer' }}
            >
              Clear signature
            </button>
          </div>
        </>
      )}

      {mode === 'type' && (
        <div>
          <input
            type="text"
            className="field-input"
            placeholder="Type your full name as signature"
            value={typedName}
            onChange={handleTypedChange}
          />
          {typedName && (
            <div
              style={{
                marginTop: 8,
                padding: '14px 18px',
                border: '1px solid #e5e3dc',
                borderRadius: 8,
                background: '#fcfbf9',
                fontFamily: 'Georgia, serif',
                fontStyle: 'italic',
                fontSize: 28,
                color: '#151815',
              }}
            >
              {typedName}
            </div>
          )}
        </div>
      )}

      {mode === 'upload' && (
        <div>
          <input type="file" accept="image/*" onChange={handleUpload} />
          <p style={{ fontSize: 12, color: '#7e837e', marginTop: 4 }}>Upload a PNG/JPG image of your signature.</p>
        </div>
      )}
    </div>
  );
}
