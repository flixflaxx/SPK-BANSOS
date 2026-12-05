import {
  Activity,
  Calculator,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Database,
  FileCheck,
  FileEdit,
  FileText,
  History,
  Layers,
  LayoutDashboard,
  Lightbulb,
  Printer,
  Scale,
  Search,
  ShieldCheck,
  Sliders,
  TableProperties,
  Target,
  TrendingUp,
  Trophy,
  Users,
} from 'lucide-react'

const ADMIN_ROLES = ['SUPER_ADMIN', 'ADMIN']
const VERIFIER_ROLES = ['VERIFIER']

export const NAVIGATION_GROUPS = [
  {
    id: 'workspace',
    title: 'Dashboard',
    icon: LayoutDashboard,
    single: true,
    items: [
      { id: 'dashboard', label: 'Dashboard Utama', icon: LayoutDashboard, featureNum: 2, allowedRoles: ADMIN_ROLES },
    ],
  },
  {
    id: 'verifikasi-validasi',
    title: 'Verifikasi & Validasi',
    icon: CheckCircle2,
    items: [
      { id: 'verification', label: 'Verifikasi Data & Berkas', icon: CheckCircle2, featureNum: 5, allowedRoles: VERIFIER_ROLES },
      { id: 'decisions', label: 'Validasi & Persetujuan', icon: FileCheck, featureNum: 15, allowedRoles: VERIFIER_ROLES },
    ],
  },
  {
    id: 'data-master',
    title: 'Data Master',
    icon: Users,
    items: [
      { id: 'residents', label: 'Data Warga', icon: Users, featureNum: 3, allowedRoles: ADMIN_ROLES },
      { id: 'desil', label: 'Tingkat Desil DTKS', icon: Layers, featureNum: '3B', allowedRoles: ADMIN_ROLES },
      { id: 'candidates', label: 'Calon Penerima', icon: ClipboardList, featureNum: 4, allowedRoles: ADMIN_ROLES },
    ],
  },
  {
    id: 'konfigurasi-saw',
    title: 'Konfigurasi SAW',
    icon: Sliders,
    items: [
      { id: 'criteria', label: 'Kriteria', icon: Sliders, featureNum: 6, allowedRoles: ADMIN_ROLES },
      { id: 'subcriteria', label: 'Subkriteria & Bobot', icon: Scale, featureNum: 7, allowedRoles: ADMIN_ROLES },
      { id: 'periods', label: 'Periode Seleksi', icon: Calendar, featureNum: 8, allowedRoles: ADMIN_ROLES },
    ],
  },
  {
    id: 'mesin-perhitungan',
    title: 'Perhitungan SAW',
    icon: Calculator,
    items: [
      { id: 'assessments', label: 'Input Penilaian', icon: FileEdit, featureNum: 9, allowedRoles: ADMIN_ROLES },
      { id: 'saw-calc', label: 'Kalkulasi SAW', icon: Calculator, featureNum: 10, allowedRoles: ADMIN_ROLES },
      { id: 'saw-matrix', label: 'Matriks Normalisasi', icon: TableProperties, featureNum: 11, allowedRoles: ADMIN_ROLES },
      { id: 'saw-preference', label: 'Nilai Preferensi', icon: TrendingUp, featureNum: 12, allowedRoles: ADMIN_ROLES },
      { id: 'saw-ranking', label: 'Perangkingan', icon: Trophy, featureNum: 13, allowedRoles: ADMIN_ROLES },
    ],
  },
  {
    id: 'keputusan-laporan',
    title: 'Rekomendasi & Laporan',
    icon: FileText,
    items: [
      { id: 'recommendations', label: 'Rekomendasi', icon: Lightbulb, featureNum: 14, allowedRoles: ADMIN_ROLES },
      { id: 'quota', label: 'Kuota Bantuan', icon: Target, featureNum: 16, allowedRoles: ADMIN_ROLES },
      { id: 'history', label: 'Riwayat Seleksi', icon: History, featureNum: 17, allowedRoles: ADMIN_ROLES },
      { id: 'reports', label: 'Laporan Resmi', icon: FileText, featureNum: 18, allowedRoles: ADMIN_ROLES },
      { id: 'exports', label: 'Cetak & Ekspor', icon: Printer, featureNum: 19, allowedRoles: ADMIN_ROLES },
    ],
  },
  {
    id: 'administrasi',
    title: 'Administrasi',
    icon: ShieldCheck,
    items: [
      { id: 'users', label: 'Pengguna & Peran', icon: ShieldCheck, featureNum: 20, allowedRoles: ADMIN_ROLES },
      { id: 'audit', label: 'Log Audit', icon: Activity, featureNum: 21, allowedRoles: ADMIN_ROLES },
      { id: 'search', label: 'Pencarian', icon: Search, featureNum: 22, allowedRoles: ADMIN_ROLES },
      { id: 'backup', label: 'Backup Data', icon: Database, featureNum: 23, allowedRoles: ADMIN_ROLES },
    ],
  },
]

export const ALL_NAV_ITEMS = NAVIGATION_GROUPS.flatMap((group) => group.items)

/**
 * Mengembalikan halaman awal default berdasarkan peran pengguna.
 */
export function getDefaultViewForUser(user) {
  if (user?.role === 'VERIFIER') return 'verification'
  return 'dashboard'
}

/**
 * Memeriksa apakah pengguna diizinkan mengakses suatu view (default-deny).
 */
export function canUserAccessView(user, viewId) {
  if (!user?.role || !viewId) return false
  const item = ALL_NAV_ITEMS.find((nav) => nav.id === viewId)
  if (!item) return false
  return item.allowedRoles.includes(user.role)
}

/**
 * Mengembalikan grup navigasi yang HANYA berisi fitur milik peran pengguna aktif.
 */
export function getNavigationGroupsForUser(user) {
  if (!user?.role) return []
  return NAVIGATION_GROUPS.map((group) => {
    const allowedItems = group.items.filter((item) => item.allowedRoles.includes(user.role))
    if (allowedItems.length === 0) return null
    return {
      ...group,
      items: allowedItems,
    }
  }).filter(Boolean)
}
