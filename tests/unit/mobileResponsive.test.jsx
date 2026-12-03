import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { renderToString } from 'react-dom/server'
import { SidebarNav } from '../../src/components/layout/SidebarNav.jsx'
import { Topbar } from '../../src/components/layout/Topbar.jsx'
import { DataTable } from '../../src/components/common/DataTable.jsx'
import { Toast } from '../../src/components/common/Toast.jsx'
import { DemoBanner } from '../../src/components/common/DemoBanner.jsx'
import { DEMO_USERS, DEMO_PERIODS } from '../../src/services/mockData.js'

const fintechCss = readFileSync(
  new URL('../../src/styles/fintech-dashboard.css', import.meta.url),
  'utf8'
)

describe('Mobile Responsiveness & Drawer UX Regression Tests', () => {
  it('forces SidebarNav into expanded drawer mode with labels when mobile drawer is open even if desktop rail is collapsed', () => {
    const html = renderToString(
      <SidebarNav
        activeView="residents"
        onViewChange={() => {}}
        isOpen={true}
        onClose={() => {}}
        isCollapsed={true}
        onToggleCollapse={() => {}}
      />
    )

    expect(html).toContain('expanded')
    expect(html).toContain('drawer-open')
    expect(html).toContain('Bansos Bulak Amah')
    expect(html).toContain('Tutup menu navigasi')
    expect(html).toContain('fintech-nav-label')
    expect(html).toContain('Data Warga')
    expect(html).toContain('desktop-only-footer')
  })

  it('displays the real active view label in Topbar breadcrumb and includes mobile compact classes', () => {
    const html = renderToString(
      <Topbar
        activeView="residents"
        activePeriod={DEMO_PERIODS[0]}
        currentUser={DEMO_USERS[0]}
        onSearchClick={() => {}}
        onLogoutClick={() => {}}
        onToggleMobileMenu={() => {}}
      />
    )

    expect(html).toContain('Data Warga')
    expect(html).toContain('mobile-menu-btn')
    expect(html).toContain('topbar-logout-text')
    expect(html).toContain('topbar-notif-btn')
  })

  it('renders horizontal scroll hint for DataTable and responsive classes on Toast and DemoBanner', () => {
    const tableHtml = renderToString(
      <DataTable
        columns={[{ key: 'name', label: 'Nama' }]}
        data={[{ id: '1', name: 'Kuswanto' }]}
      />
    )
    expect(tableHtml).toContain('mobile-table-scroll-hint')
    expect(tableHtml).toContain('table-responsive-container')

    const toastHtml = renderToString(
      <Toast toast={{ type: 'success', message: 'Berhasil disimpan' }} onDismiss={() => {}} />
    )
    expect(toastHtml).toContain('app-toast')

    const bannerHtml = renderToString(<DemoBanner />)
    expect(bannerHtml).toContain('demo-banner')
  })

  it('prevents bottom viewport clipping in mobile AppShell CSS and stacks dashboard rows cleanly', () => {
    expect(fintechCss).not.toMatch(/\.fintech-app-surface\s*\{[^}]*min-height:\s*100vh/)
    expect(fintechCss).toContain('.official-letter-header')
    expect(fintechCss).toContain('.fintech-ranking-top')
    expect(fintechCss).toContain('.fintech-audit-row')
  })
})
