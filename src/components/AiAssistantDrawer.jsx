import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Bot, Sparkles } from 'lucide-react';
import { useFarmSimulation } from '../context/FarmSimulationContext';

const QUICK_PROMPTS = [
  'When should I irrigate?',
  'Is there any leak or sensor fault?',
  'What if water drops by 50%?',
  'Should I pause for today’s rain?',
];

export default function AiAssistantDrawer({ open, onClose }) {
  const { chatMessages, askAssistant } = useFarmSimulation();
  const [input, setInput] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, open]);

  if (!open) return null;

  const submit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    askAssistant(input);
    setInput('');
  };

  return (
    <div
      className="glass-panel-dark"
      style={{
        position: 'fixed',
        right: 20,
        bottom: 20,
        width: 'min(410px, calc(100vw - 32px))',
        height: 'min(540px, calc(100vh - 110px))',
        zIndex: 80,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div
        style={{
          padding: '14px 16px',
          borderBottom: '1px solid var(--gb)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(141, 227, 181, 0.06)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              background: 'rgba(141,227,181,0.16)',
              border: '1px solid var(--gb-mint)',
              display: 'grid',
              placeItems: 'center',
              color: 'var(--mint)',
            }}
          >
            <Bot size={18} />
          </div>
          <div>
            <div style={{ font: '600 14px Sora, sans-serif' }}>AI Irrigation Assistant</div>
            <div style={{ fontSize: 11, color: 'var(--mute)' }}>
              Connected to live Digital Twin telemetry
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          style={{
            background: 'rgba(255,255,255,0.08)',
            border: '1px solid var(--gb)',
            color: 'var(--ink)',
            borderRadius: 8,
            width: 30,
            height: 30,
            display: 'grid',
            placeItems: 'center',
            cursor: 'pointer',
          }}
        >
          <X size={15} />
        </button>
      </div>

      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: 14,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        {chatMessages.map((msg) => (
          <div
            key={msg.id}
            style={{
              alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
              maxWidth: '88%',
              padding: '10px 13px',
              borderRadius: 13,
              fontSize: 13,
              lineHeight: 1.5,
              background:
                msg.role === 'user'
                  ? 'rgba(141, 227, 181, 0.2)'
                  : 'rgba(255, 255, 255, 0.06)',
              border:
                msg.role === 'user'
                  ? '1px solid rgba(141, 227, 181, 0.38)'
                  : '1px solid rgba(255, 255, 255, 0.14)',
              color: 'var(--ink)',
            }}
          >
            {msg.text}
          </div>
        ))}
        <div ref={endRef} />
      </div>

      <div
        style={{
          padding: '8px 12px',
          display: 'flex',
          flexWrap: 'wrap',
          gap: 6,
          borderTop: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => askAssistant(q)}
            style={{
              fontSize: 11,
              padding: '4px 9px',
              borderRadius: 99,
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.15)',
              color: 'var(--mute)',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <Sparkles size={10} style={{ color: 'var(--mint)' }} />
            {q}
          </button>
        ))}
      </div>

      <form
        onSubmit={submit}
        style={{
          padding: 12,
          borderTop: '1px solid var(--gb)',
          display: 'flex',
          gap: 8,
        }}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about zones, rain, leaks, or drought..."
          style={{
            flex: 1,
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid var(--gb)',
            borderRadius: 10,
            padding: '9px 12px',
            color: 'var(--ink)',
            fontSize: 13,
            outline: 'none',
          }}
        />
        <button type="submit" className="btn-primary" style={{ padding: '9px 13px' }}>
          <Send size={15} />
        </button>
      </form>
    </div>
  );
}
