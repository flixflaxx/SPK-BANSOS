import { useState, useEffect } from 'react'
import { AppShell } from './components/layout/AppShell.jsx'
import { Toast } from './components/common/Toast.jsx'
import { DEFAULT_CRITERIA, DEFAULT_SUBCRITERIA_RULES, buildRunFromCriteria } from './features/criteria/criteriaConstants.js'
import {
  ALL_NAV_ITEMS,
  canUserAccessView,
  getDefaultViewForUser,
} from './app/navigation.js'
import {
  ALLOWED_ROLES,
  isUserAdmin,
  isUserVerifier,
} from './features/users/userRoleConstants.js'

// Features
import { LoginView } from './features/auth/LoginView.jsx'
import { DashboardView } from './features/dashboard/DashboardView.jsx'
import { ResidentsView } from './features/residents/ResidentsView.jsx'
import { DesilView } from './features/residents/DesilView.jsx'
import { CandidatesView } from './features/candidates/CandidatesView.jsx'
import { VerificationView } from './features/verification/VerificationView.jsx'
import { CriteriaView } from './features/criteria/CriteriaView.jsx'
import { SubcriteriaView } from './features/criteria/SubcriteriaView.jsx'
import { PeriodsView } from './features/periods/PeriodsView.jsx'
import { AssessmentsView } from './features/assessments/AssessmentsView.jsx'
import { SawCalculationView } from './features/saw/SawCalculationView.jsx'
import { SawMatrixView } from './features/saw/SawMatrixView.jsx'
import { SawPreferenceView } from './features/saw/SawPreferenceView.jsx'
import { SawRankingView } from './features/saw/SawRankingView.jsx'
import { RecommendationsView } from './features/decisions/RecommendationsView.jsx'
import { DecisionsView } from './features/decisions/DecisionsView.jsx'
import { QuotaView } from './features/decisions/QuotaView.jsx'
import { HistoryView } from './features/history/HistoryView.jsx'
import { ReportsView } from './features/reports/ReportsView.jsx'
import { ExportsView } from './features/reports/ExportsView.jsx'
import { UsersView } from './features/users/UsersView.jsx'
import { AuditView } from './features/audit/AuditView.jsx'
import { SearchView } from './features/search/SearchView.jsx'
import { BackupView } from './features/backup/BackupView.jsx'

// Seed & Mock Data
import {
  DEMO_USERS,
  DEMO_PERIODS,
  DEMO_RESIDENTS,
  DEMO_CANDIDATES,
  DEMO_ASSESSMENTS,
  DEMO_AUDIT_LOGS,
  DEMO_BACKUP_JOBS,
  createDemoCalculationRun,
} from './services/mockData.js'

export function App() {
  // Authentication state - Default: wajib login terlebih dahulu saat pertama kali buka
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = sessionStorage.getItem('spk_auth_user_v1')
      if (!saved) return null
      const parsed = JSON.parse(saved)
      if (!parsed || !ALLOWED_ROLES.includes(parsed.role)) return null
      return parsed
    } catch {
      return null
    }
  })
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    try {
      const flag = sessionStorage.getItem('spk_is_logged_in_v1') === 'true'
      const saved = sessionStorage.getItem('spk_auth_user_v1')
      if (!flag || !saved) return false
      const parsed = JSON.parse(saved)
      return Boolean(parsed && ALLOWED_ROLES.includes(parsed.role))
    } catch {
      return false
    }
  })

  // Navigation state - disinkronkan dengan URL Hash & dikunci sesuai peran (Admin vs Verifikator)
  const [activeView, setActiveView] = useState(() => {
    const defaultView = getDefaultViewForUser(currentUser)
    if (typeof window !== 'undefined') {
      const hash = window.location.hash.replace(/^#\/?/, '').trim()
      if (hash && ALL_NAV_ITEMS.some((item) => item.id === hash)) {
        if (!currentUser || canUserAccessView(currentUser, hash)) {
          return hash
        }
      }
    }
    return defaultView
  })

  // Fungsi navigasi yang mencatat riwayat history ke browser dan memvalidasi izin peran
  function handleNavigate(viewId, userOverride = null) {
    if (!viewId) return
    const activeActor = userOverride || currentUser
    if (activeActor && !canUserAccessView(activeActor, viewId)) {
      const fallbackView = getDefaultViewForUser(activeActor)
      setActiveView(fallbackView)
      if (typeof window !== 'undefined') {
        window.history.replaceState({ view: fallbackView }, '', `#/${fallbackView}`)
      }
      showToast('Akses ditolak: fitur tersebut tidak tersedia untuk peran Anda.', 'error')
      return
    }
    setActiveView(viewId)
    if (typeof window !== 'undefined') {
      const currentHash = window.location.hash.replace(/^#\/?/, '').trim()
      if (currentHash !== viewId) {
        window.history.pushState({ view: viewId }, '', `#/${viewId}`)
      }
    }
  }

  // Listener untuk tombol Back & Forward browser (Google Chrome, Firefox, dsb.)
  useEffect(() => {
    if (typeof window === 'undefined') return

    function handleLocationChange() {
      const hash = window.location.hash.replace(/^#\/?/, '').trim()
      const defaultView = getDefaultViewForUser(currentUser)
      if (hash && ALL_NAV_ITEMS.some((item) => item.id === hash)) {
        if (!currentUser || canUserAccessView(currentUser, hash)) {
          setActiveView(hash)
        } else {
          setActiveView(defaultView)
          window.history.replaceState({ view: defaultView }, '', `#/${defaultView}`)
        }
      } else if (!hash) {
        setActiveView(defaultView)
      }
    }

    window.addEventListener('popstate', handleLocationChange)
    window.addEventListener('hashchange', handleLocationChange)

    // Inisialisasi hash di URL saat pertama kali load jika sudah login
    if (isLoggedIn && currentUser) {
      const defaultView = getDefaultViewForUser(currentUser)
      const currentHash = window.location.hash.replace(/^#\/?/, '').trim()
      if (!currentHash) {
        const safeView = canUserAccessView(currentUser, activeView) ? activeView : defaultView
        window.history.replaceState({ view: safeView }, '', `#/${safeView}`)
      } else if (ALL_NAV_ITEMS.some((item) => item.id === currentHash) && canUserAccessView(currentUser, currentHash)) {
        setActiveView(currentHash)
      } else {
        setActiveView(defaultView)
        window.history.replaceState({ view: defaultView }, '', `#/${defaultView}`)
      }
    }

    return () => {
      window.removeEventListener('popstate', handleLocationChange)
      window.removeEventListener('hashchange', handleLocationChange)
    }
  }, [isLoggedIn, activeView, currentUser])

  // Domain Data States
  const [activePeriod, setActivePeriod] = useState(DEMO_PERIODS[0])
  const [periods, setPeriods] = useState(DEMO_PERIODS)
  const [residents, setResidents] = useState(DEMO_RESIDENTS)
  const [candidates, setCandidates] = useState(DEMO_CANDIDATES)
  const [assessments, setAssessments] = useState(() => {
    try {
      const saved = localStorage.getItem('spk_assessments_list_v1')
      return saved ? JSON.parse(saved) : DEMO_ASSESSMENTS
    } catch {
      return DEMO_ASSESSMENTS
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem('spk_assessments_list_v1', JSON.stringify(assessments))
    } catch {
      // Ignore in private browsing
    }
  }, [assessments])

  // Criteria & Subcriteria States (Single Source of Truth)
  const [criteria, setCriteria] = useState(() => {
    try {
      const saved = localStorage.getItem('spk_criteria_list_v1')
      return saved ? JSON.parse(saved) : DEFAULT_CRITERIA
    } catch {
      return DEFAULT_CRITERIA
    }
  })

  const [calculationRun, setCalculationRun] = useState(() => {
    try {
      const savedCriteria = (() => {
        try {
          const saved = localStorage.getItem('spk_criteria_list_v1')
          return saved ? JSON.parse(saved) : DEFAULT_CRITERIA
        } catch {
          return DEFAULT_CRITERIA
        }
      })()
      const run = buildRunFromCriteria({
        criteria: savedCriteria,
        candidates: DEMO_CANDIDATES,
        residents: DEMO_RESIDENTS,
        assessments: DEMO_ASSESSMENTS,
        period: DEMO_PERIODS[0],
        currentUser: null,
      })
      return run || createDemoCalculationRun()
    } catch {
      return null
    }
  })
  const [decisions, setDecisions] = useState([])
  const [auditLogs, setAuditLogs] = useState(DEMO_AUDIT_LOGS)
  const [backupJobs, setBackupJobs] = useState(DEMO_BACKUP_JOBS)

  // User Management State - Hanya Admin & Verifikator (Disimpan ke localStorage v2)
  const [users, setUsers] = useState(() => {
    try {
      const saved = localStorage.getItem('spk_users_list_v2')
      if (saved) {
        const parsed = JSON.parse(saved)
        const filtered = Array.isArray(parsed)
          ? parsed.filter((u) => ALLOWED_ROLES.includes(u.role))
          : []
        if (filtered.length > 0) return filtered
      }
      return DEMO_USERS
    } catch {
      return DEMO_USERS
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem('spk_users_list_v2', JSON.stringify(users))
    } catch {
      // Ignore in private browsing
    }
  }, [users])

  const [subcriteriaRules, setSubcriteriaRules] = useState(() => {
    try {
      const saved = localStorage.getItem('spk_subcriteria_rules_v1')
      return saved ? JSON.parse(saved) : DEFAULT_SUBCRITERIA_RULES
    } catch {
      return DEFAULT_SUBCRITERIA_RULES
    }
  })

  // Persist Criteria & Subcriteria
  useEffect(() => {
    try {
      localStorage.setItem('spk_criteria_list_v1', JSON.stringify(criteria))
    } catch {
      // Ignore in private browsing
    }
  }, [criteria])

  useEffect(() => {
    try {
      localStorage.setItem('spk_subcriteria_rules_v1', JSON.stringify(subcriteriaRules))
    } catch {
      // Ignore in private browsing
    }
  }, [subcriteriaRules])

  // Otomatis sinkronisasi perhitungan SAW saat kriteria atau bobot di halaman kriteria berubah
  useEffect(() => {
    try {
      const updatedRun = buildRunFromCriteria({
        criteria,
        candidates,
        residents,
        assessments,
        period: activePeriod,
        currentUser,
      })
      if (updatedRun) {
        setCalculationRun(updatedRun)
      }
    } catch (e) {
      console.warn('Otomatis kalkulasi ulang SAW saat perubahan kriteria:', e)
    }
  }, [criteria, candidates, residents, assessments, activePeriod, currentUser])

  // Toast feedback state
  const [toast, setToast] = useState(null)

  function showToast(message, type = 'info') {
    setToast({ message, type })
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev))
    }, 4000)
  }

  function handleRecordAudit({ action, targetType, targetId, requestSummary }) {
    const actor = currentUser || DEMO_USERS[0]
    const newLog = {
      id: `aud-${Date.now()}`,
      actorId: actor.id,
      actorName: actor.displayName.split(' ')[0],
      role: actor.role,
      action,
      targetType,
      targetId,
      outcome: 'SUCCESS',
      occurredAt: new Date().toISOString(),
      requestSummary,
    }
    setAuditLogs((prev) => [newLog, ...prev])
  }

  // User Management Handlers (Admin CRUD)
  function handleAddUser(newUser) {
    setUsers((prev) => [newUser, ...prev])
    handleRecordAudit({
      action: 'USER_CREATED',
      targetType: 'USER',
      targetId: newUser.id,
      requestSummary: `Menambahkan pengguna baru: ${newUser.displayName} (${newUser.role})`,
    })
    showToast(`Pengguna "${newUser.displayName}" berhasil ditambahkan.`, 'success')
  }

  function handleUpdateUser(updatedUser) {
    setUsers((prev) =>
      prev.map((u) => (u.id === updatedUser.id ? { ...u, ...updatedUser } : u))
    )
    handleRecordAudit({
      action: 'USER_UPDATED',
      targetType: 'USER',
      targetId: updatedUser.id,
      requestSummary: `Memperbarui data pengguna: ${updatedUser.displayName} (${updatedUser.role})`,
    })
    showToast(`Data pengguna "${updatedUser.displayName}" berhasil diperbarui.`, 'success')
  }

  function handleDeleteUser(userId) {
    const targetUser = users.find((u) => u.id === userId)
    if (!targetUser) return
    setUsers((prev) => prev.filter((u) => u.id !== userId))
    handleRecordAudit({
      action: 'USER_DELETED',
      targetType: 'USER',
      targetId: userId,
      requestSummary: `Menghapus akun pengguna: ${targetUser.displayName} (${targetUser.role})`,
    })
    showToast(`Pengguna "${targetUser.displayName}" berhasil dihapus.`, 'info')
  }

  // Feature Handlers
  function handleAddResident(newResident) {
    setResidents((prev) => [newResident, ...prev])
    handleRecordAudit({
      action: 'RESIDENT_CREATED',
      targetType: 'Resident',
      targetId: newResident.id,
      requestSummary: `Menambahkan warga baru: ${newResident.name}`,
    })
    showToast(`Warga ${newResident.name} berhasil ditambahkan.`, 'success')
  }

  function handleUpdateResident(updatedResident) {
    setResidents((prev) =>
      prev.map((r) => (r.id === updatedResident.id ? { ...r, ...updatedResident } : r))
    )
    handleRecordAudit({
      action: 'RESIDENT_UPDATED',
      targetType: 'Resident',
      targetId: updatedResident.id,
      requestSummary: `Profil warga ${updatedResident.name} berhasil diperbarui`,
    })
    showToast(`Data profil warga ${updatedResident.name} berhasil diperbarui.`, 'success')
  }

  function handleUpdateResidentDesil(updatedResident) {
    setResidents((prev) => prev.map((r) => (r.id === updatedResident.id ? updatedResident : r)))
    handleRecordAudit({
      action: 'RESIDENT_DESIL_UPDATED',
      targetType: 'Resident',
      targetId: updatedResident.id,
      requestSummary: `Memperbarui klasifikasi desil ${updatedResident.name} menjadi ${updatedResident.desilLabel}`,
    })
    showToast(`Klasifikasi ${updatedResident.name} diperbarui ke ${updatedResident.desilLabel}.`, 'success')
  }

  function handleRegisterCandidate(newCandidate) {
    setCandidates((prev) => [newCandidate, ...prev])
    const res = residents.find((r) => r.id === newCandidate.residentId)
    handleRecordAudit({
      action: 'CANDIDATE_REGISTERED',
      targetType: 'Candidate',
      targetId: newCandidate.id,
      requestSummary: `Mendaftarkan calon ${res?.name || newCandidate.id} ke periode ${activePeriod.name}`,
    })
    showToast('Calon alternatif berhasil didaftarkan.', 'success')
  }

  function handleUpdateVerification({ candidateId, status, notes, verifierId, verifiedAt }) {
    if (!isUserVerifier(currentUser)) {
      showToast('Akses ditolak: hanya Verifikator yang berhak memverifikasi data.', 'error')
      return
    }
    setCandidates((prev) =>
      prev.map((c) =>
        c.id === candidateId
          ? { ...c, verificationStatus: status, verificationNotes: notes, verifiedBy: verifierId, verifiedAt }
          : c
      )
    )
    handleRecordAudit({
      action: 'CANDIDATE_VERIFIED',
      targetType: 'Candidate',
      targetId: candidateId,
      requestSummary: `Memperbarui status verifikasi calon ${candidateId} menjadi ${status}`,
    })
    showToast(`Status verifikasi berhasil diperbarui (${status}).`, 'success')
  }

  function handleSaveAssessments(candidateId, newValuesMap) {
    setAssessments((prev) => {
      const filtered = prev.filter((a) => a.candidateId !== candidateId)
      const updated = [...filtered]
      Object.entries(newValuesMap).forEach(([code, val]) => {
        if (val !== '' && val !== null && val !== undefined) {
          updated.push({
            id: `ass-${candidateId}-${code}-${Date.now()}`,
            candidateId,
            criterionCode: code,
            rawValue: String(val),
            status: 'VALID',
            authorId: currentUser?.id || 'usr-operator',
            createdAt: new Date().toISOString(),
          })
        }
      })
      return updated
    })
    const cand = candidates.find((c) => c.id === candidateId)
    const res = residents.find((r) => r.id === cand?.residentId)
    handleRecordAudit({
      action: 'ASSESSMENT_UPDATED',
      targetType: 'Assessment',
      targetId: candidateId,
      requestSummary: `Menyimpan penilaian kriteria calon ${res?.name || candidateId}`,
    })
    showToast('Nilai kriteria calon berhasil disimpan dan matriks diperbarui.', 'success')
  }

  function handleRunCalculated(newRun) {
    setCalculationRun(newRun)
    handleRecordAudit({
      action: 'CALCULATION_RUN_CREATED',
      targetType: 'CalculationRun',
      targetId: newRun.id,
      requestSummary: `Kalkulasi SAW baru dieksekusi (${newRun.counts.eligible} alternatif).`,
    })
    showToast(`Kalkulasi SAW berhasil! ${newRun.results.length} alternatif masuk ranking.`, 'success')
    handleNavigate('saw-ranking')
  }

  function handleRecordDecision(newDecision) {
    if (!isUserVerifier(currentUser)) {
      showToast('Akses ditolak: hanya Verifikator yang berhak memvalidasi & mengesahkan penerima.', 'error')
      return
    }
    setDecisions((prev) => [...prev, newDecision])
    handleRecordAudit({
      action: `DECISION_${newDecision.outcome}`,
      targetType: 'ApprovalDecision',
      targetId: newDecision.id,
      requestSummary: `Keputusan ${newDecision.outcome} untuk calon ${newDecision.candidateId}: "${newDecision.reason}"`,
    })
    showToast(`Keputusan ${newDecision.outcome} berhasil dicatat.`, 'success')
  }

  function handleUpdateQuota(payload) {
    const isObj = typeof payload === 'object' && payload !== null
    const newQuota = isObj ? payload.total : payload
    const breakdown = isObj
      ? payload.breakdown
      : {
          sembako: Math.ceil(newQuota / 2),
          pkh: Math.floor(newQuota / 4),
          pbijk: Math.max(0, newQuota - Math.ceil(newQuota / 2) - Math.floor(newQuota / 4)),
        }
    const updated = { ...activePeriod, quota: newQuota, quotaBreakdown: breakdown }
    setActivePeriod(updated)
    setPeriods((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
    handleRecordAudit({
      action: 'QUOTA_UPDATED',
      targetType: 'SelectionPeriod',
      targetId: activePeriod.id,
      requestSummary: `Pagu kuota periode diperbarui menjadi ${newQuota} calon (Sembako: ${breakdown.sembako}, PKH: ${breakdown.pkh}, PBI-JK: ${breakdown.pbijk}).`,
    })
    showToast(`Pagu kuota diperbarui: ${newQuota} calon (Sembako: ${breakdown.sembako}, PKH: ${breakdown.pkh}, PBI-JK: ${breakdown.pbijk}).`, 'success')
  }

  function handleTriggerBackup(newJob) {
    setBackupJobs((prev) => [newJob, ...prev])
    showToast('Snapshot backup berhasil dibuat dan diuji restore.', 'success')
  }

  // Criteria & Subcriteria Handlers (Synchronized)
  function handleUpdateCriteria(updatedCriteria, reason = 'CRITERIA_UPDATED') {
    setCriteria(updatedCriteria)

    // Automatically ensure all active criteria have subcriteria rules initialized
    setSubcriteriaRules((prev) => {
      const nextRules = { ...prev }
      updatedCriteria.forEach((c) => {
        if (!nextRules[c.code] || nextRules[c.code].length === 0) {
          nextRules[c.code] = [
            { category: `Kategori Sangat Tinggi (Level 4)`, rawScore: '4', priorityImpact: c.type === 'COST' ? 'Prioritas Rendah (Cost)' : 'Prioritas Tertinggi (Benefit)' },
            { category: `Kategori Tinggi (Level 3)`, rawScore: '3', priorityImpact: c.type === 'COST' ? 'Prioritas Sedang' : 'Prioritas Tinggi' },
            { category: `Kategori Sedang (Level 2)`, rawScore: '2', priorityImpact: c.type === 'COST' ? 'Prioritas Tinggi' : 'Prioritas Sedang' },
            { category: `Kategori Rendah (Level 1)`, rawScore: '1', priorityImpact: c.type === 'COST' ? 'Prioritas Paling Utama (Cost: nilai kecil)' : 'Prioritas Rendah' },
          ]
        }
      })
      return nextRules
    })

    handleRecordAudit({
      action: reason,
      targetType: 'Criteria',
      targetId: 'criteria-active',
      requestSummary: `Pembaruan konfigurasi kriteria penilaian SAW (${updatedCriteria.length} kriteria aktif)`,
    })
    showToast('Kriteria dan subkriteria berhasil disinkronkan.', 'success')
  }

  function handleResetCriteria() {
    setCriteria(DEFAULT_CRITERIA)
    setSubcriteriaRules(DEFAULT_SUBCRITERIA_RULES)
    handleRecordAudit({
      action: 'CRITERIA_RESET',
      targetType: 'Criteria',
      targetId: 'criteria-active',
      requestSummary: 'Reset kriteria dan subkriteria ke konfigurasi awal standar',
    })
    showToast('Kriteria dan subkriteria berhasil direset ke standar awal.', 'info')
  }

  function handleAddSubcriteriaRule(criterionCode, newRule) {
    setSubcriteriaRules((prev) => ({
      ...prev,
      [criterionCode]: [...(prev[criterionCode] || []), newRule],
    }))
    handleRecordAudit({
      action: 'SUBCRITERIA_RULE_ADDED',
      targetType: 'Subcriteria',
      targetId: criterionCode,
      requestSummary: `Menambahkan aturan subkriteria baru untuk ${criterionCode}: ${newRule.category}`,
    })
    showToast(`Aturan subkriteria baru untuk ${criterionCode} berhasil ditambahkan.`, 'success')
  }

  function handleDeleteSubcriteriaRule(criterionCode, ruleIndex) {
    setSubcriteriaRules((prev) => {
      const existing = prev[criterionCode] || []
      return {
        ...prev,
        [criterionCode]: existing.filter((_, idx) => idx !== ruleIndex),
      }
    })
    handleRecordAudit({
      action: 'SUBCRITERIA_RULE_DELETED',
      targetType: 'Subcriteria',
      targetId: criterionCode,
      requestSummary: `Menghapus aturan subkriteria pada ${criterionCode}`,
    })
    showToast(`Aturan subkriteria pada ${criterionCode} berhasil dihapus.`, 'info')
  }

  if (!isLoggedIn) {
    return (
      <LoginView
        users={users}
        onLoginSuccess={(user) => {
          const initialView = getDefaultViewForUser(user)
          setCurrentUser(user)
          setIsLoggedIn(true)
          handleNavigate(initialView, user)
          try {
            sessionStorage.setItem('spk_is_logged_in_v1', 'true')
            sessionStorage.setItem('spk_auth_user_v1', JSON.stringify(user))
          } catch {
            // Ignore in private browsing
          }
          showToast(`Selamat datang kembali, ${user.displayName}!`, 'success')
        }}
      />
    )
  }

  const effectiveUser = currentUser || DEMO_USERS[0]
  const isViewAllowed = canUserAccessView(effectiveUser, activeView)
  const effectiveView = isViewAllowed ? activeView : getDefaultViewForUser(effectiveUser)

  return (
    <AppShell
      activeView={effectiveView}
      onViewChange={handleNavigate}
      activePeriod={activePeriod}
      currentUser={effectiveUser}
      onLogoutClick={() => {
        setIsLoggedIn(false)
        setCurrentUser(null)
        setActiveView('dashboard')
        if (typeof window !== 'undefined') {
          window.history.replaceState(null, '', window.location.pathname)
        }
        try {
          sessionStorage.removeItem('spk_is_logged_in_v1')
          sessionStorage.removeItem('spk_auth_user_v1')
        } catch {
          // Ignore
        }
        showToast('Anda telah keluar dari aplikasi.', 'info')
      }}
    >
      {/* Pemisahan Fitur Ketat Berdasarkan Peran (Admin vs Verifikator) */}
      {effectiveView === 'dashboard' && isUserAdmin(effectiveUser) && (
        <DashboardView
          activePeriod={activePeriod}
          residents={residents}
          candidates={candidates}
          calculationRun={calculationRun}
          auditLogs={auditLogs}
          onNavigate={handleNavigate}
        />
      )}

      {effectiveView === 'residents' && isUserAdmin(effectiveUser) && (
        <ResidentsView
          residents={residents}
          onAddResident={handleAddResident}
          onUpdateResident={handleUpdateResident}
        />
      )}

      {effectiveView === 'desil' && isUserAdmin(effectiveUser) && (
        <DesilView
          residents={residents}
          onUpdateResidentDesil={handleUpdateResidentDesil}
        />
      )}

      {effectiveView === 'candidates' && isUserAdmin(effectiveUser) && (
        <CandidatesView
          candidates={candidates}
          residents={residents}
          activePeriod={activePeriod}
          onRegisterCandidate={handleRegisterCandidate}
        />
      )}

      {effectiveView === 'verification' && isUserVerifier(effectiveUser) && (
        <VerificationView
          candidates={candidates}
          residents={residents}
          currentUser={effectiveUser}
          onUpdateVerification={handleUpdateVerification}
        />
      )}

      {effectiveView === 'criteria' && isUserAdmin(effectiveUser) && (
        <CriteriaView
          criteria={criteria}
          subcriteriaRules={subcriteriaRules}
          onUpdateCriteria={handleUpdateCriteria}
          onResetCriteria={handleResetCriteria}
          onNavigate={handleNavigate}
        />
      )}

      {effectiveView === 'subcriteria' && isUserAdmin(effectiveUser) && (
        <SubcriteriaView
          criteria={criteria}
          subcriteriaRules={subcriteriaRules}
          onAddRule={handleAddSubcriteriaRule}
          onDeleteRule={handleDeleteSubcriteriaRule}
          onNavigate={handleNavigate}
        />
      )}

      {effectiveView === 'periods' && isUserAdmin(effectiveUser) && (
        <PeriodsView
          periods={periods}
          activePeriod={activePeriod}
          onSelectPeriod={(p) => {
            setActivePeriod(p)
            showToast(`Periode aktif beralih ke: ${p.name}`, 'info')
          }}
        />
      )}

      {effectiveView === 'assessments' && isUserAdmin(effectiveUser) && (
        <AssessmentsView
          candidates={candidates}
          residents={residents}
          assessments={assessments}
          criteria={criteria}
          subcriteriaRules={subcriteriaRules}
          onSaveAssessments={handleSaveAssessments}
        />
      )}

      {effectiveView === 'saw-calc' && isUserAdmin(effectiveUser) && (
        <SawCalculationView
          activePeriod={activePeriod}
          candidates={candidates}
          residents={residents}
          assessments={assessments}
          calculationRun={calculationRun}
          currentUser={effectiveUser}
          onRunCalculated={handleRunCalculated}
          criteria={criteria}
        />
      )}

      {effectiveView === 'saw-matrix' && isUserAdmin(effectiveUser) && (
        <SawMatrixView
          calculationRun={calculationRun}
          residents={residents}
          candidates={candidates}
          criteria={criteria}
        />
      )}

      {effectiveView === 'saw-preference' && isUserAdmin(effectiveUser) && (
        <SawPreferenceView
          calculationRun={calculationRun}
          residents={residents}
          candidates={candidates}
          criteria={criteria}
        />
      )}

      {effectiveView === 'saw-ranking' && isUserAdmin(effectiveUser) && (
        <SawRankingView
          calculationRun={calculationRun}
          activePeriod={activePeriod}
          residents={residents}
          candidates={candidates}
          onNavigate={handleNavigate}
          criteria={criteria}
        />
      )}

      {effectiveView === 'recommendations' && isUserAdmin(effectiveUser) && (
        <RecommendationsView
          calculationRun={calculationRun}
          activePeriod={activePeriod}
          residents={residents}
          candidates={candidates}
          onNavigate={handleNavigate}
        />
      )}

      {effectiveView === 'decisions' && isUserVerifier(effectiveUser) && (
        <DecisionsView
          calculationRun={calculationRun}
          activePeriod={activePeriod}
          residents={residents}
          candidates={candidates}
          decisions={decisions}
          currentUser={effectiveUser}
          onRecordDecision={handleRecordDecision}
        />
      )}

      {effectiveView === 'quota' && isUserAdmin(effectiveUser) && (
        <QuotaView
          key={activePeriod?.id}
          activePeriod={activePeriod}
          calculationRun={calculationRun}
          decisions={decisions}
          onUpdateQuota={handleUpdateQuota}
        />
      )}

      {effectiveView === 'history' && isUserAdmin(effectiveUser) && (
        <HistoryView
          calculationRun={calculationRun}
          activePeriod={activePeriod}
          periods={periods}
        />
      )}

      {effectiveView === 'reports' && isUserAdmin(effectiveUser) && (
        <ReportsView
          calculationRun={calculationRun}
          activePeriod={activePeriod}
          residents={residents}
          candidates={candidates}
          decisions={decisions}
        />
      )}

      {effectiveView === 'exports' && isUserAdmin(effectiveUser) && (
        <ExportsView
          calculationRun={calculationRun}
          activePeriod={activePeriod}
          residents={residents}
          candidates={candidates}
          onRecordAudit={handleRecordAudit}
        />
      )}

      {effectiveView === 'users' && isUserAdmin(effectiveUser) && (
        <UsersView
          users={users}
          currentUser={effectiveUser}
          onAddUser={handleAddUser}
          onUpdateUser={handleUpdateUser}
          onDeleteUser={handleDeleteUser}
        />
      )}

      {effectiveView === 'audit' && isUserAdmin(effectiveUser) && <AuditView auditLogs={auditLogs} />}

      {effectiveView === 'search' && isUserAdmin(effectiveUser) && (
        <SearchView
          residents={residents}
          candidates={candidates}
          auditLogs={auditLogs}
          onNavigate={handleNavigate}
        />
      )}

      {effectiveView === 'backup' && isUserAdmin(effectiveUser) && (
        <BackupView
          backupJobs={backupJobs}
          onTriggerBackup={handleTriggerBackup}
          onRecordAudit={handleRecordAudit}
        />
      )}

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </AppShell>
  )
}
export default App
