import { AlertTriangle } from 'lucide-react'

export function DemoBanner() {
  return (
    <div
      role="region"
      aria-label="Informasi Lingkungan Demo"
      className="demo-banner"
      style={{
        backgroundColor: '#fef8ee',
        borderBottom: '1px solid #fae4be',
        color: '#8f5b08',
        padding: '6px 14px',
        fontSize: '12px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '10px',
        fontWeight: '500',
        zIndex: 100,
        flexShrink: 0,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
        <AlertTriangle size={13} color="#8f5b08" aria-hidden="true" style={{ flexShrink: 0 }} />
        <span style={{ lineHeight: 1.35 }}>Mode Simulasi: Menggunakan data pratinjau sintetis.</span>
      </div>
      <span
        style={{
          fontSize: '10px',
          background: '#fae4be',
          padding: '2px 7px',
          borderRadius: '4px',
          fontWeight: '700',
          letterSpacing: '0.4px',
          flexShrink: 0,
        }}
      >
        PREVIEW
      </span>
    </div>
  )
}
