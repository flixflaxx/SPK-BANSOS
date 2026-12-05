/**
 * userRoleConstants.js
 * Konfigurasi peran pengguna, hak akses, dan pemisahan kewenangan ketat antara
 * Admin (SUPER_ADMIN) dan Verifikator (VERIFIER) di SPK Bansos Bulak Amah.
 */

export const ALLOWED_ROLES = ['SUPER_ADMIN', 'VERIFIER']

export const ROLE_DEFINITIONS = [
  {
    role: 'SUPER_ADMIN',
    label: 'Super Admin',
    description:
      'Pengelolaan data warga, calon penerima, kriteria & bobot SAW, penilaian, kalkulasi SAW, laporan resmi, pengguna, audit, dan backup (tanpa hak verifikasi/validasi)',
    badgeColor: '#087A59',
    bgColor: '#E8F5EF',
    permissions: [
      'resident.manage',
      'candidate.manage',
      'assessment.input',
      'saw.run',
      'criteria.edit',
      'report.read',
      'history.read',
      'audit.read',
      'backup.trigger',
      'user.manage',
    ],
  },
  {
    role: 'VERIFIER',
    label: 'Verifikator',
    description:
      'Khusus memverifikasi berkas/data calon penerima serta memvalidasi dan mengesahkan hasil rekomendasi bansos (tanpa akses fitur Admin)',
    badgeColor: '#16A34A',
    bgColor: '#DCFCE7',
    permissions: [
      'verification.review',
      'decision.approve',
      'decision.reject',
      'resident.read',
      'candidate.read',
    ],
  },
]

export function getRoleMeta(role) {
  const found = ROLE_DEFINITIONS.find((r) => r.role === role)
  if (found) {
    return {
      ...found,
      canManageUsers:
        found.permissions.includes('user.manage') ||
        found.role === 'SUPER_ADMIN' ||
        found.role === 'ADMIN',
    }
  }
  return {
    role: role || 'VERIFIER',
    label: role === 'ADMIN' ? 'Super Admin' : 'Verifikator',
    description: 'Pengguna sistem terdaftar',
    badgeColor: '#475569',
    bgColor: '#F1F5F9',
    permissions: ['verification.review'],
    canManageUsers: role === 'ADMIN',
  }
}

export function isUserAdmin(user) {
  if (!user) return false
  return user.role === 'SUPER_ADMIN' || user.role === 'ADMIN'
}

export function isUserVerifier(user) {
  if (!user) return false
  return user.role === 'VERIFIER'
}
