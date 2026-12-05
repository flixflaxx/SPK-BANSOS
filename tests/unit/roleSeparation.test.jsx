import { describe, it, expect } from 'vitest'
import { renderToString } from 'react-dom/server'
import { App } from '../../src/App.jsx'
import { SidebarNav } from '../../src/components/layout/SidebarNav.jsx'
import { Topbar } from '../../src/components/layout/Topbar.jsx'
import {
  ALL_NAV_ITEMS,
  canUserAccessView,
  getDefaultViewForUser,
  getNavigationGroupsForUser,
} from '../../src/app/navigation.js'
import {
  ROLE_DEFINITIONS,
  isUserAdmin,
  isUserVerifier,
} from '../../src/features/users/userRoleConstants.js'
import { DEMO_USERS, DEMO_PERIODS } from '../../src/services/mockData.js'

describe('Strict Role & Feature Separation (Admin vs Verifikator)', () => {
  const adminUser = DEMO_USERS.find((u) => u.role === 'SUPER_ADMIN')
  const verifierUser = DEMO_USERS.find((u) => u.role === 'VERIFIER')

  it('contains ONLY Admin (SUPER_ADMIN) and Verifikator (VERIFIER) users and roles', () => {
    expect(DEMO_USERS).toHaveLength(2)
    expect(DEMO_USERS.map((u) => u.role)).toEqual(['SUPER_ADMIN', 'VERIFIER'])
    expect(ROLE_DEFINITIONS.map((r) => r.role)).toEqual(['SUPER_ADMIN', 'VERIFIER'])
    expect(isUserAdmin(adminUser)).toBe(true)
    expect(isUserVerifier(adminUser)).toBe(false)
    expect(isUserVerifier(verifierUser)).toBe(true)
    expect(isUserAdmin(verifierUser)).toBe(false)
  })

  it('keeps Admin and Verifikator views 100% mutually exclusive with zero overlap', () => {
    const adminViews = getNavigationGroupsForUser(adminUser)
      .flatMap((g) => g.items)
      .map((i) => i.id)
    const verifierViews = getNavigationGroupsForUser(verifierUser)
      .flatMap((g) => g.items)
      .map((i) => i.id)

    expect(verifierViews).toEqual(['verification', 'decisions'])
    expect(adminViews).not.toContain('verification')
    expect(adminViews).not.toContain('decisions')

    // Zero intersection between admin and verifier views
    const overlap = adminViews.filter((v) => verifierViews.includes(v))
    expect(overlap).toEqual([])

    // Together they cover all 23 views
    expect(adminViews.length + verifierViews.length).toBe(ALL_NAV_ITEMS.length)

    // Guard assertions
    expect(canUserAccessView(adminUser, 'verification')).toBe(false)
    expect(canUserAccessView(adminUser, 'decisions')).toBe(false)
    expect(canUserAccessView(adminUser, 'dashboard')).toBe(true)
    expect(canUserAccessView(adminUser, 'users')).toBe(true)

    expect(canUserAccessView(verifierUser, 'verification')).toBe(true)
    expect(canUserAccessView(verifierUser, 'decisions')).toBe(true)
    expect(canUserAccessView(verifierUser, 'dashboard')).toBe(false)
    expect(canUserAccessView(verifierUser, 'residents')).toBe(false)
    expect(canUserAccessView(verifierUser, 'criteria')).toBe(false)
    expect(canUserAccessView(verifierUser, 'users')).toBe(false)
    expect(canUserAccessView(verifierUser, 'search')).toBe(false)

    // Default landing pages
    expect(getDefaultViewForUser(adminUser)).toBe('dashboard')
    expect(getDefaultViewForUser(verifierUser)).toBe('verification')
  })

  it('renders ONLY verifier navigation in SidebarNav and hides admin search in Topbar for Verifikator', () => {
    const sidebarHtml = renderToString(
      <SidebarNav
        activeView="verification"
        onViewChange={() => {}}
        currentUser={verifierUser}
        isOpen={true}
        onClose={() => {}}
        isCollapsed={false}
      />
    )

    expect(sidebarHtml).toContain('Verifikasi &amp; Validasi')
    expect(sidebarHtml).toContain('Verifikasi Data &amp; Berkas')
    expect(sidebarHtml).toContain('Validasi &amp; Persetujuan')
    expect(sidebarHtml).not.toContain('Data Master')
    expect(sidebarHtml).not.toContain('Konfigurasi SAW')
    expect(sidebarHtml).not.toContain('Pengguna &amp; Peran')
    expect(sidebarHtml).not.toContain('Backup Data')

    const topbarHtml = renderToString(
      <Topbar
        activeView="verification"
        activePeriod={DEMO_PERIODS[0]}
        currentUser={verifierUser}
        onSearchClick={() => {}}
        onLogoutClick={() => {}}
        onToggleMobileMenu={() => {}}
      />
    )
    expect(topbarHtml).toContain('Verifikasi Data &amp; Berkas')
    expect(topbarHtml).not.toContain('Cari data...')
  })

  it('renders ONLY admin navigation in SidebarNav for Admin (no Verifikasi/Validasi features)', () => {
    const sidebarHtml = renderToString(
      <SidebarNav
        activeView="dashboard"
        onViewChange={() => {}}
        currentUser={adminUser}
        isOpen={true}
        onClose={() => {}}
        isCollapsed={false}
      />
    )

    expect(sidebarHtml).toContain('Dashboard')
    expect(sidebarHtml).toContain('Data Master')
    expect(sidebarHtml).toContain('Konfigurasi SAW')
    expect(sidebarHtml).toContain('Administrasi')
    expect(sidebarHtml).not.toContain('Verifikasi &amp; Validasi')
    expect(sidebarHtml).not.toContain('Verifikasi Data &amp; Berkas')
    expect(sidebarHtml).not.toContain('Validasi &amp; Persetujuan')
  })

  it('lands Verifikator directly on VerificationView when logged in via App', () => {
    const originalSessionStorage = globalThis.sessionStorage
    globalThis.sessionStorage = {
      getItem: (key) => {
        if (key === 'spk_is_logged_in_v1') return 'true'
        if (key === 'spk_auth_user_v1') return JSON.stringify(verifierUser)
        return null
      },
      setItem: () => {},
      removeItem: () => {},
    }

    try {
      const html = renderToString(<App />)
      expect(html).toContain('Hendra Wijaya')
      expect(html).toContain('VERIFIER')
      expect(html).toContain('Verifikasi')
      expect(html).not.toContain('Selamat Datang, Admin')
    } finally {
      globalThis.sessionStorage = originalSessionStorage
    }
  })
})
