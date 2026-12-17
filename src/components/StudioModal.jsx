import { useEffect, useMemo, useRef, useState } from 'react'
import { getExtension, isExternalUrl } from '../data.js'

const TABS = [
  { id: 'projets', label: 'Projets' },
  { id: 'futur', label: 'Projets futurs' },
  { id: 'veille', label: 'Veille' },
  { id: 'autres', label: 'Autres / Ressources' },
  { id: 'docs', label: 'CV & Synthèse' },
  { id: 'profil', label: 'Profil & Contact' },
  { id: 'publish', label: 'Mise en ligne' },
]

const ICON_OPTIONS = [
  { value: 'bi-code-slash', label: 'Code' },
  { value: 'bi-controller', label: 'Jeux vidéo' },
  { value: 'bi-hdd-network', label: 'DevOps / Infra' },
  { value: 'bi-code-square', label: 'Développement' },
  { value: 'bi-bar-chart-line', label: 'Dashboard' },
  { value: 'bi-diagram-3', label: 'Architecture' },
  { value: 'bi-globe', label: 'Application Web' },
  { value: 'bi-terminal', label: 'Script / CLI' },
  { value: 'bi-database', label: 'Base de données' },
  { value: 'bi-shield-check', label: 'Sécurité / RGPD' },
  { value: 'bi-file-earmark-text', label: 'Document' },
  { value: 'bi-award', label: 'Certification' },
  { value: 'bi-easel', label: 'Support d’oral' },
  { value: 'bi-bookmark-star', label: 'Ressource' },
]

const makeId = (prefix) => `${prefix}-${Date.now().toString(36)}`

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = String(reader.result || '')
      const comma = result.indexOf(',')
      resolve(comma >= 0 ? result.slice(comma + 1) : result)
    }
    reader.onerror = () => reject(new Error('Impossible de lire le fichier.'))
    reader.readAsDataURL(file)
  })
}

function moveItem(arr, index, delta) {
  const next = index + delta
  if (next < 0 || next >= arr.length) return arr
  const copy = [...arr]
  const [item] = copy.splice(index, 1)
  copy.splice(next, 0, item)
  return copy
}

function UploadControl({ folder, accept, label, onUploaded, setNotice }) {
  const inputRef = useRef(null)
  const [busy, setBusy] = useState(false)

  const handleFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setBusy(true)
    try {
      const contentBase64 = await fileToBase64(file)
      const res = await fetch('/__studio/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          folder,
          fileName: file.name,
          contentBase64,
        }),
      })
      const data = await res.json()
      if (!res.ok || !data.ok) throw new Error(data.error || "Échec de l'envoi")
      onUploaded(data.path, file.name)
      setNotice({ kind: 'ok', text: `Fichier envoyé dans public/${data.path}` })
    } catch (err) {
      setNotice({ kind: 'error', text: err.message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <input ref={inputRef} type="file" accept={accept} className="sr-only" onChange={handleFile} />
      <button
        type="button"
        className="btn btn--ghost btn--sm"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
      >
        <i className="bi bi-upload" aria-hidden="true" /> {busy ? 'Envoi…' : label}
      </button>
    </>
  )
}

export default function StudioModal({ portfolio, localFiles = [], onFilesChange, onSavePortfolio, onClose }) {
  const dialogRef = useRef(null)
  const [draft, setDraft] = useState(() => structuredClone(portfolio))
  const [tab, setTab] = useState('projets')
  const [selectedId, setSelectedId] = useState(() => portfolio.projets?.[0]?.id || null)
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState({ kind: 'idle', text: '' })

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  const refreshFiles = async () => {
    try {
      const res = await fetch('/__studio/status')
      const data = await res.json()
      if (data?.ok) onFilesChange(data.files || [])
    } catch {
      // ignore
    }
  }

  const updateDraft = (updater) => {
    setDraft((prev) => {
      const next = typeof updater === 'function' ? updater(structuredClone(prev)) : updater
      return next
    })
    setDirty(true)
  }

  const saveAll = async () => {
    setSaving(true)
    setNotice({ kind: 'idle', text: '' })
    try {
      const res = await fetch('/__studio/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft),
      })
      const data = await res.json()
      if (!res.ok || !data.ok) throw new Error(data.error || 'Erreur lors de la sauvegarde.')
      onSavePortfolio(draft)
      setDirty(false)
      setNotice({ kind: 'ok', text: 'Enregistré dans src/data/portfolio.json !' })
    } catch (err) {
      setNotice({ kind: 'error', text: err.message })
    } finally {
      setSaving(false)
    }
  }

  const handleClose = () => {
    if (dirty && !window.confirm('Des modifications ne sont pas encore enregistrées. Fermer quand même ?')) {
      return
    }
    onClose()
  }

  const switchTab = (nextTab) => {
    setTab(nextTab)
    if (nextTab === 'projets') setSelectedId(draft.projets?.[0]?.id || null)
    if (nextTab === 'veille') setSelectedId(draft.veille?.[0]?.id || null)
    if (nextTab === 'autres') setSelectedId(draft.autres?.[0]?.id || null)
  }

  const fileSet = useMemo(() => new Set(localFiles), [localFiles])

  // Vérifie si les chemins locaux référencés existent sur disque dans public/
  const missingLocalFiles = useMemo(() => {
    const refs = []
    const check = (label, rawPath) => {
      if (!rawPath || isExternalUrl(rawPath)) return
      const clean = rawPath.replace(/^\.?\//, '')
      if (!fileSet.has(clean)) refs.push({ label, path: clean })
    }
    for (const p of draft.projets || []) {
      if (p.document?.path) check(`Projet "${p.titre}"`, p.document.path)
      for (const img of p.images || []) {
        if (img.path) check(`Image "${p.titre}"`, img.path)
      }
    }
    for (const v of draft.veille || []) {
      if (v.path) check(`Veille "${v.titre}"`, v.path)
    }
    for (const a of draft.autres || []) {
      if (a.path) check(`Ressource "${a.titre}"`, a.path)
    }
    check('Tableau de synthèse', draft.synthese?.path)
    check('CV', draft.cv?.path)
    return refs
  }, [draft, fileSet])

  const selectedProjet = draft.projets?.find((p) => p.id === selectedId) || null
  const selectedVeille = draft.veille?.find((v) => v.id === selectedId) || null
  const selectedAutre = draft.autres?.find((a) => a.id === selectedId) || null

  const patchItem = (listKey, id, patch) => {
    updateDraft((next) => {
      const idx = next[listKey].findIndex((item) => item.id === id)
      if (idx >= 0) next[listKey][idx] = { ...next[listKey][idx], ...patch }
      return next
    })
  }

  const addProjet = () => {
    const item = {
      id: makeId('projet'),
      categorie: 'perso',
      periode: 'Perso · 2026',
      titre: 'Nouveau projet personnel',
      icon: 'bi-code-slash',
      description: 'Courte présentation du projet pour les entreprises et le jury.',
      details: '',
      tags: ['React'],
      demoUrl: '',
      githubUrl: '',
      document: null,
      images: [],
    }
    updateDraft((next) => {
      next.projets.unshift(item)
      return next
    })
    setSelectedId(item.id)
  }

  const addVeille = () => {
    const item = {
      id: makeId('veille'),
      titre: 'Nouveau sujet de veille',
      theme: 'Développement Web',
      date: '2026',
      description: 'Problématique et synthèse de la veille technologique.',
      pointsCles: ['Point clé à retenir pour l’oral'],
      sources: [],
      path: '',
      format: 'PDF',
    }
    updateDraft((next) => {
      next.veille.unshift(item)
      return next
    })
    setSelectedId(item.id)
  }

  const addAutre = () => {
    const item = {
      id: makeId('autre'),
      categorie: 'Certification',
      titre: 'Nouvelle ressource',
      description: 'Certification, support de présentation d’oral ou lien complémentaire.',
      icon: 'bi-award',
      tags: [],
      path: '',
      format: 'PDF',
      cta: 'Télécharger',
    }
    updateDraft((next) => {
      next.autres.unshift(item)
      return next
    })
    setSelectedId(item.id)
  }

  return (
    <dialog
      ref={dialogRef}
      className="modal modal--studio"
      aria-labelledby="studio-title"
      onCancel={(e) => {
        e.preventDefault()
        handleClose()
      }}
    >
      <div className="modal__box studio">
        <div className="modal__bar">
          <div>
            <h3 id="studio-title">Atelier du portfolio (mode local)</h3>
            <p className="modal__sub">
              Ajoute tes projets perso, ta veille et tes fichiers. Clique sur Enregistrer puis publie sur GitHub Pages / Vercel.
            </p>
          </div>
          <button type="button" className="modal__close" onClick={handleClose}>
            <span className="sr-only">Fermer</span>
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>
        </div>

        <nav className="studio__tabs" aria-label="Sections de l'atelier">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`studio__tab ${tab === t.id ? 'is-active' : ''}`}
              onClick={() => switchTab(t.id)}
            >
              {t.label}
              {t.id === 'publish' && missingLocalFiles.length > 0 && (
                <span className="studio__warn-dot" title={`${missingLocalFiles.length} fichier(s) manquant(s)`}>
                  {missingLocalFiles.length}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="studio__content">
          {/* ---------------- PROJETS ---------------- */}
          {tab === 'projets' && (
            <div className="studio__split">
              <div className="studio__list">
                <button type="button" className="btn btn--gold btn--sm studio__add" onClick={addProjet}>
                  <i className="bi bi-plus-lg" aria-hidden="true" /> Ajouter un projet
                </button>
                {draft.projets.map((p, idx) => (
                  <div
                    key={p.id}
                    className={`studio__item ${selectedId === p.id ? 'is-selected' : ''}`}
                  >
                    <button type="button" className="studio__item-btn" onClick={() => setSelectedId(p.id)}>
                      <span className={`badge ${p.categorie === 'perso' ? 'badge--perso' : 'badge--formation'}`}>
                        {p.categorie === 'perso' ? 'Perso' : 'BTS'}
                      </span>
                      <strong>{p.titre || 'Sans titre'}</strong>
                    </button>
                    <div className="studio__item-ops">
                      <button
                        type="button"
                        aria-label="Monter"
                        disabled={idx === 0}
                        onClick={() => updateDraft((n) => ({ ...n, projets: moveItem(n.projets, idx, -1) }))}
                      >
                        <i className="bi bi-arrow-up" />
                      </button>
                      <button
                        type="button"
                        aria-label="Descendre"
                        disabled={idx === draft.projets.length - 1}
                        onClick={() => updateDraft((n) => ({ ...n, projets: moveItem(n.projets, idx, 1) }))}
                      >
                        <i className="bi bi-arrow-down" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="studio__editor">
                {selectedProjet ? (
                  <div className="studio__form">
                    <div className="studio__row">
                      <label className="field">
                        <span>Catégorie</span>
                        <select
                          value={selectedProjet.categorie || 'formation'}
                          onChange={(e) => patchItem('projets', selectedProjet.id, { categorie: e.target.value })}
                        >
                          <option value="perso">Projet perso</option>
                          <option value="formation">BTS SIO / Stage</option>
                        </select>
                      </label>
                      <label className="field">
                        <span>Période / contexte</span>
                        <input
                          type="text"
                          value={selectedProjet.periode || ''}
                          placeholder="ex: Perso · 2026"
                          onChange={(e) => patchItem('projets', selectedProjet.id, { periode: e.target.value })}
                        />
                      </label>
                    </div>

                    <div className="studio__row">
                      <label className="field">
                        <span>Titre du projet</span>
                        <input
                          type="text"
                          value={selectedProjet.titre || ''}
                          onChange={(e) => patchItem('projets', selectedProjet.id, { titre: e.target.value })}
                        />
                      </label>
                      <label className="field">
                        <span>Icône</span>
                        <select
                          value={selectedProjet.icon || 'bi-code-slash'}
                          onChange={(e) => patchItem('projets', selectedProjet.id, { icon: e.target.value })}
                        >
                          {ICON_OPTIONS.map((o) => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <label className="field">
                      <span>Résumé court (affiché sur la carte)</span>
                      <textarea
                        rows="2"
                        value={selectedProjet.description || ''}
                        onChange={(e) => patchItem('projets', selectedProjet.id, { description: e.target.value })}
                      />
                    </label>

                    <label className="field">
                      <span>Présentation détaillée / notes pour l'oral (facultatif)</span>
                      <textarea
                        rows="3"
                        value={selectedProjet.details || ''}
                        placeholder="Objectif, stack, architecture, difficultés résolues…"
                        onChange={(e) => patchItem('projets', selectedProjet.id, { details: e.target.value })}
                      />
                    </label>

                    <label className="field">
                      <span>Technologies / tags (séparés par des virgules)</span>
                      <input
                        type="text"
                        value={(selectedProjet.tags || []).join(', ')}
                        onChange={(e) =>
                          patchItem('projets', selectedProjet.id, {
                            tags: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                          })
                        }
                      />
                    </label>

                    <div className="studio__row">
                      <label className="field">
                        <span>Lien site / démo (https://...)</span>
                        <input
                          type="url"
                          value={selectedProjet.demoUrl || ''}
                          placeholder="https://mon-projet.vercel.app"
                          onChange={(e) => patchItem('projets', selectedProjet.id, { demoUrl: e.target.value })}
                        />
                      </label>
                      <label className="field">
                        <span>Lien GitHub (https://...)</span>
                        <input
                          type="url"
                          value={selectedProjet.githubUrl || ''}
                          placeholder="https://github.com/..."
                          onChange={(e) => patchItem('projets', selectedProjet.id, { githubUrl: e.target.value })}
                        />
                      </label>
                    </div>

                    <div className="studio__box">
                      <div className="studio__box-head">
                        <span>Document joint (PDF, DOCX, cahier des charges…)</span>
                        <UploadControl
                          folder="projets"
                          accept=".pdf,.doc,.docx,.xlsx,.pptx,.txt"
                          label="Téléverser un document"
                          setNotice={setNotice}
                          onUploaded={(filePath, fileName) => {
                            refreshFiles()
                            patchItem('projets', selectedProjet.id, {
                              document: {
                                label: selectedProjet.document?.label || 'Dossier du projet',
                                path: filePath,
                                format: getExtension(fileName) || 'PDF',
                              },
                            })
                          }}
                        />
                      </div>
                      <div className="studio__row">
                        <label className="field">
                          <span>Chemin ou URL du document</span>
                          <input
                            type="text"
                            value={selectedProjet.document?.path || ''}
                            placeholder="documents/projets/mon-dossier.pdf"
                            onChange={(e) => {
                              const path = e.target.value
                              patchItem('projets', selectedProjet.id, {
                                document: path
                                  ? {
                                      label: selectedProjet.document?.label || 'Dossier du projet',
                                      path,
                                      format: getExtension(path, selectedProjet.document?.format) || 'PDF',
                                    }
                                  : null,
                              })
                            }}
                          />
                        </label>
                        <label className="field">
                          <span>Libellé du bouton</span>
                          <input
                            type="text"
                            value={selectedProjet.document?.label || ''}
                            placeholder="Télécharger le dossier"
                            onChange={(e) =>
                              patchItem('projets', selectedProjet.id, {
                                document: {
                                  ...(selectedProjet.document || { path: '', format: 'PDF' }),
                                  label: e.target.value,
                                },
                              })
                            }
                          />
                        </label>
                      </div>
                    </div>

                    <div className="studio__box">
                      <div className="studio__box-head">
                        <span>Images / captures d'écran ({selectedProjet.images?.length || 0})</span>
                        <UploadControl
                          folder="projets"
                          accept="image/*"
                          label="Ajouter une image"
                          setNotice={setNotice}
                          onUploaded={(filePath, fileName) => {
                            refreshFiles()
                            const nextImages = [
                              ...(selectedProjet.images || []),
                              { path: filePath, alt: `${selectedProjet.titre} — ${fileName}` },
                            ]
                            patchItem('projets', selectedProjet.id, { images: nextImages })
                          }}
                        />
                      </div>
                      {(selectedProjet.images || []).map((img, i) => (
                        <div key={i} className="studio__inline-item">
                          <input
                            type="text"
                            value={img.path}
                            placeholder="Chemin image"
                            onChange={(e) => {
                              const copy = [...selectedProjet.images]
                              copy[i] = { ...copy[i], path: e.target.value }
                              patchItem('projets', selectedProjet.id, { images: copy })
                            }}
                          />
                          <input
                            type="text"
                            value={img.alt || ''}
                            placeholder="Description (alt)"
                            onChange={(e) => {
                              const copy = [...selectedProjet.images]
                              copy[i] = { ...copy[i], alt: e.target.value }
                              patchItem('projets', selectedProjet.id, { images: copy })
                            }}
                          />
                          <button
                            type="button"
                            className="btn btn--ghost btn--sm"
                            aria-label="Retirer l'image"
                            onClick={() => {
                              const copy = selectedProjet.images.filter((_, idx) => idx !== i)
                              patchItem('projets', selectedProjet.id, { images: copy })
                            }}
                          >
                            <i className="bi bi-trash" />
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="studio__danger">
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => {
                          const nextList = draft.projets.filter((p) => p.id !== selectedProjet.id)
                          updateDraft((n) => ({ ...n, projets: nextList }))
                          setSelectedId(nextList[0]?.id || null)
                        }}
                      >
                        <i className="bi bi-trash" aria-hidden="true" /> Supprimer ce projet
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="empty-state">Sélectionne ou ajoute un projet à gauche.</p>
                )}
              </div>
            </div>
          )}

          {/* ---------------- PROJETS FUTURS ---------------- */}
          {tab === 'futur' && (
            <div className="studio__form studio__form--single">
              <div className="studio__box">
                <div className="studio__box-head">
                  <span>Introduction de la section</span>
                </div>
                <label className="field">
                  <span>Sous-titre affiché</span>
                  <textarea
                    rows="2"
                    value={draft.futur?.description || ''}
                    onChange={(e) =>
                      updateDraft((n) => ({
                        ...n,
                        futur: { ...(n.futur || { items: [] }), description: e.target.value },
                      }))
                    }
                  />
                </label>
              </div>

              <div className="studio__box">
                <div className="studio__box-head">
                  <span>Objectifs &amp; domaines visés ({draft.futur?.items?.length || 0})</span>
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() =>
                      updateDraft((n) => ({
                        ...n,
                        futur: {
                          ...(n.futur || {}),
                          items: [
                            ...(n.futur?.items || []),
                            {
                              id: makeId('futur'),
                              titre: 'Nouveau domaine visé',
                              horizon: 'Objectif post-diplôme',
                              icon: 'bi-compass',
                              description: 'Ce que je souhaite faire ou apprendre dans ce domaine.',
                              tags: ['À explorer'],
                            },
                          ],
                        },
                      }))
                    }
                  >
                    <i className="bi bi-plus-lg" /> Ajouter un objectif
                  </button>
                </div>

                {(draft.futur?.items || []).map((item, idx) => (
                  <div key={item.id} className="studio__box">
                    <div className="studio__row">
                      <label className="field">
                        <span>Titre</span>
                        <input
                          type="text"
                          value={item.titre || ''}
                          onChange={(e) =>
                            updateDraft((n) => {
                              n.futur.items[idx].titre = e.target.value
                              return n
                            })
                          }
                        />
                      </label>
                      <label className="field">
                        <span>Icône</span>
                        <select
                          value={item.icon || 'bi-compass'}
                          onChange={(e) =>
                            updateDraft((n) => {
                              n.futur.items[idx].icon = e.target.value
                              return n
                            })
                          }
                        >
                          {ICON_OPTIONS.map((o) => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <div className="studio__row">
                      <label className="field">
                        <span>Horizon (badge)</span>
                        <input
                          type="text"
                          value={item.horizon || ''}
                          onChange={(e) =>
                            updateDraft((n) => {
                              n.futur.items[idx].horizon = e.target.value
                              return n
                            })
                          }
                        />
                      </label>
                      <label className="field">
                        <span>Tags (séparés par des virgules)</span>
                        <input
                          type="text"
                          value={(item.tags || []).join(', ')}
                          onChange={(e) =>
                            updateDraft((n) => {
                              n.futur.items[idx].tags = e.target.value
                                .split(',')
                                .map((s) => s.trim())
                                .filter(Boolean)
                              return n
                            })
                          }
                        />
                      </label>
                    </div>
                    <label className="field">
                      <span>Description</span>
                      <textarea
                        rows="2"
                        value={item.description || ''}
                        onChange={(e) =>
                          updateDraft((n) => {
                            n.futur.items[idx].description = e.target.value
                            return n
                          })
                        }
                      />
                    </label>
                    <div className="studio__danger">
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() =>
                          updateDraft((n) => {
                            n.futur.items = n.futur.items.filter((_, i) => i !== idx)
                            return n
                          })
                        }
                      >
                        <i className="bi bi-trash" aria-hidden="true" /> Supprimer
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ---------------- VEILLE ---------------- */}
          {tab === 'veille' && (
            <div className="studio__split">
              <div className="studio__list">
                <button type="button" className="btn btn--gold btn--sm studio__add" onClick={addVeille}>
                  <i className="bi bi-plus-lg" aria-hidden="true" /> Ajouter une veille
                </button>
                {draft.veille.map((v, idx) => (
                  <div key={v.id} className={`studio__item ${selectedId === v.id ? 'is-selected' : ''}`}>
                    <button type="button" className="studio__item-btn" onClick={() => setSelectedId(v.id)}>
                      <span className="badge badge--neutral">{v.theme || 'Veille'}</span>
                      <strong>{v.titre || 'Sans titre'}</strong>
                    </button>
                    <div className="studio__item-ops">
                      <button
                        type="button"
                        aria-label="Monter"
                        disabled={idx === 0}
                        onClick={() => updateDraft((n) => ({ ...n, veille: moveItem(n.veille, idx, -1) }))}
                      >
                        <i className="bi bi-arrow-up" />
                      </button>
                      <button
                        type="button"
                        aria-label="Descendre"
                        disabled={idx === draft.veille.length - 1}
                        onClick={() => updateDraft((n) => ({ ...n, veille: moveItem(n.veille, idx, 1) }))}
                      >
                        <i className="bi bi-arrow-down" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="studio__editor">
                {selectedVeille ? (
                  <div className="studio__form">
                    <label className="field">
                      <span>Titre du sujet de veille</span>
                      <input
                        type="text"
                        value={selectedVeille.titre || ''}
                        onChange={(e) => patchItem('veille', selectedVeille.id, { titre: e.target.value })}
                      />
                    </label>
                    <div className="studio__row">
                      <label className="field">
                        <span>Thème</span>
                        <input
                          type="text"
                          value={selectedVeille.theme || ''}
                          placeholder="ex: Cybersécurité, IA, React…"
                          onChange={(e) => patchItem('veille', selectedVeille.id, { theme: e.target.value })}
                        />
                      </label>
                      <label className="field">
                        <span>Date / période</span>
                        <input
                          type="text"
                          value={selectedVeille.date || ''}
                          placeholder="ex: 2025 - 2026"
                          onChange={(e) => patchItem('veille', selectedVeille.id, { date: e.target.value })}
                        />
                      </label>
                    </div>

                    <label className="field">
                      <span>Synthèse</span>
                      <textarea
                        rows="3"
                        value={selectedVeille.description || ''}
                        onChange={(e) => patchItem('veille', selectedVeille.id, { description: e.target.value })}
                      />
                    </label>

                    <label className="field">
                      <span>Points clés pour l'oral (un point par ligne)</span>
                      <textarea
                        rows="4"
                        value={(selectedVeille.pointsCles || []).join('\n')}
                        onChange={(e) =>
                          patchItem('veille', selectedVeille.id, {
                            pointsCles: e.target.value.split('\n').map((l) => l.trim()).filter(Boolean),
                          })
                        }
                      />
                    </label>

                    <div className="studio__box">
                      <div className="studio__box-head">
                        <span>Articles &amp; sources web ({selectedVeille.sources?.length || 0})</span>
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          onClick={() =>
                            patchItem('veille', selectedVeille.id, {
                              sources: [...(selectedVeille.sources || []), { label: '', url: '' }],
                            })
                          }
                        >
                          <i className="bi bi-plus-lg" /> Ajouter une source
                        </button>
                      </div>
                      {(selectedVeille.sources || []).map((s, i) => (
                        <div key={i} className="studio__inline-item">
                          <input
                            type="text"
                            value={s.label || ''}
                            placeholder="Nom de l'article / site"
                            onChange={(e) => {
                              const copy = [...selectedVeille.sources]
                              copy[i] = { ...copy[i], label: e.target.value }
                              patchItem('veille', selectedVeille.id, { sources: copy })
                            }}
                          />
                          <input
                            type="url"
                            value={s.url || ''}
                            placeholder="https://..."
                            onChange={(e) => {
                              const copy = [...selectedVeille.sources]
                              copy[i] = { ...copy[i], url: e.target.value }
                              patchItem('veille', selectedVeille.id, { sources: copy })
                            }}
                          />
                          <button
                            type="button"
                            className="btn btn--ghost btn--sm"
                            aria-label="Supprimer la source"
                            onClick={() => {
                              const copy = selectedVeille.sources.filter((_, idx) => idx !== i)
                              patchItem('veille', selectedVeille.id, { sources: copy })
                            }}
                          >
                            <i className="bi bi-trash" />
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="studio__box">
                      <div className="studio__box-head">
                        <span>Dossier PDF ou lien associé</span>
                        <UploadControl
                          folder="veille"
                          accept=".pdf,.doc,.docx,.pptx,.png,.jpg"
                          label="Téléverser un dossier"
                          setNotice={setNotice}
                          onUploaded={(filePath, fileName) => {
                            refreshFiles()
                            patchItem('veille', selectedVeille.id, {
                              path: filePath,
                              format: getExtension(fileName) || 'PDF',
                            })
                          }}
                        />
                      </div>
                      <div className="studio__row">
                        <label className="field">
                          <span>Chemin local ou URL</span>
                          <input
                            type="text"
                            value={selectedVeille.path || ''}
                            placeholder="documents/veille/ma-veille.pdf"
                            onChange={(e) => patchItem('veille', selectedVeille.id, { path: e.target.value })}
                          />
                        </label>
                        <label className="field">
                          <span>Format affiché</span>
                          <input
                            type="text"
                            value={selectedVeille.format || ''}
                            placeholder="PDF"
                            onChange={(e) => patchItem('veille', selectedVeille.id, { format: e.target.value })}
                          />
                        </label>
                      </div>
                    </div>

                    <div className="studio__danger">
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => {
                          const nextList = draft.veille.filter((v) => v.id !== selectedVeille.id)
                          updateDraft((n) => ({ ...n, veille: nextList }))
                          setSelectedId(nextList[0]?.id || null)
                        }}
                      >
                        <i className="bi bi-trash" aria-hidden="true" /> Supprimer cette veille
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="empty-state">Sélectionne ou ajoute une entrée de veille à gauche.</p>
                )}
              </div>
            </div>
          )}

          {/* ---------------- AUTRES ---------------- */}
          {tab === 'autres' && (
            <div className="studio__split">
              <div className="studio__list">
                <button type="button" className="btn btn--gold btn--sm studio__add" onClick={addAutre}>
                  <i className="bi bi-plus-lg" aria-hidden="true" /> Ajouter une ressource
                </button>
                {draft.autres.map((a, idx) => (
                  <div key={a.id} className={`studio__item ${selectedId === a.id ? 'is-selected' : ''}`}>
                    <button type="button" className="studio__item-btn" onClick={() => setSelectedId(a.id)}>
                      <span className="badge badge--neutral">{a.categorie || 'Autre'}</span>
                      <strong>{a.titre || 'Sans titre'}</strong>
                    </button>
                    <div className="studio__item-ops">
                      <button
                        type="button"
                        aria-label="Monter"
                        disabled={idx === 0}
                        onClick={() => updateDraft((n) => ({ ...n, autres: moveItem(n.autres, idx, -1) }))}
                      >
                        <i className="bi bi-arrow-up" />
                      </button>
                      <button
                        type="button"
                        aria-label="Descendre"
                        disabled={idx === draft.autres.length - 1}
                        onClick={() => updateDraft((n) => ({ ...n, autres: moveItem(n.autres, idx, 1) }))}
                      >
                        <i className="bi bi-arrow-down" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="studio__editor">
                {selectedAutre ? (
                  <div className="studio__form">
                    <div className="studio__row">
                      <label className="field">
                        <span>Catégorie</span>
                        <input
                          type="text"
                          value={selectedAutre.categorie || ''}
                          placeholder="Certification, Oral, Compte-rendu, Lien…"
                          onChange={(e) => patchItem('autres', selectedAutre.id, { categorie: e.target.value })}
                        />
                      </label>
                      <label className="field">
                        <span>Icône</span>
                        <select
                          value={selectedAutre.icon || 'bi-bookmark-star'}
                          onChange={(e) => patchItem('autres', selectedAutre.id, { icon: e.target.value })}
                        >
                          {ICON_OPTIONS.map((o) => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <label className="field">
                      <span>Titre</span>
                      <input
                        type="text"
                        value={selectedAutre.titre || ''}
                        onChange={(e) => patchItem('autres', selectedAutre.id, { titre: e.target.value })}
                      />
                    </label>

                    <label className="field">
                      <span>Description</span>
                      <textarea
                        rows="3"
                        value={selectedAutre.description || ''}
                        onChange={(e) => patchItem('autres', selectedAutre.id, { description: e.target.value })}
                      />
                    </label>

                    <label className="field">
                      <span>Tags (séparés par des virgules)</span>
                      <input
                        type="text"
                        value={(selectedAutre.tags || []).join(', ')}
                        onChange={(e) =>
                          patchItem('autres', selectedAutre.id, {
                            tags: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                          })
                        }
                      />
                    </label>

                    <div className="studio__box">
                      <div className="studio__box-head">
                        <span>Fichier ou lien externe</span>
                        <UploadControl
                          folder="autres"
                          accept=".pdf,.png,.jpg,.jpeg,.webp,.docx,.xlsx,.pptx"
                          label="Téléverser un fichier"
                          setNotice={setNotice}
                          onUploaded={(filePath, fileName) => {
                            refreshFiles()
                            patchItem('autres', selectedAutre.id, {
                              path: filePath,
                              format: getExtension(fileName) || 'PDF',
                            })
                          }}
                        />
                      </div>
                      <div className="studio__row">
                        <label className="field">
                          <span>Chemin local ou URL (https://...)</span>
                          <input
                            type="text"
                            value={selectedAutre.path || ''}
                            placeholder="documents/autres/certif.pdf ou https://..."
                            onChange={(e) => patchItem('autres', selectedAutre.id, { path: e.target.value })}
                          />
                        </label>
                        <label className="field">
                          <span>Format</span>
                          <input
                            type="text"
                            value={selectedAutre.format || ''}
                            placeholder="PDF, PNG, Lien…"
                            onChange={(e) => patchItem('autres', selectedAutre.id, { format: e.target.value })}
                          />
                        </label>
                      </div>
                    </div>

                    <div className="studio__danger">
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => {
                          const nextList = draft.autres.filter((a) => a.id !== selectedAutre.id)
                          updateDraft((n) => ({ ...n, autres: nextList }))
                          setSelectedId(nextList[0]?.id || null)
                        }}
                      >
                        <i className="bi bi-trash" aria-hidden="true" /> Supprimer cette ressource
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="empty-state">
                    Ajoute ici tes certifications (SecNumAcadémie, Pix…), supports d'oral, comptes-rendus ou liens externes.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* ---------------- CV & SYNTHÈSE ---------------- */}
          {tab === 'docs' && (
            <div className="studio__form studio__form--single">
              <div className="studio__box">
                <div className="studio__box-head">
                  <span>Curriculum Vitæ (CV)</span>
                  <UploadControl
                    folder="cv"
                    accept=".pdf,.png,.jpg,.jpeg,.webp"
                    label="Téléverser mon CV"
                    setNotice={setNotice}
                    onUploaded={(filePath, fileName) => {
                      refreshFiles()
                      updateDraft((n) => ({
                        ...n,
                        cv: { ...n.cv, path: filePath, format: getExtension(fileName) || 'PDF' },
                      }))
                    }}
                  />
                </div>
                <div className="studio__row">
                  <label className="field">
                    <span>Titre</span>
                    <input
                      type="text"
                      value={draft.cv?.titre || ''}
                      onChange={(e) => updateDraft((n) => ({ ...n, cv: { ...n.cv, titre: e.target.value } }))}
                    />
                  </label>
                  <label className="field">
                    <span>Format</span>
                    <input
                      type="text"
                      value={draft.cv?.format || ''}
                      onChange={(e) => updateDraft((n) => ({ ...n, cv: { ...n.cv, format: e.target.value } }))}
                    />
                  </label>
                </div>
                <label className="field">
                  <span>Description</span>
                  <input
                    type="text"
                    value={draft.cv?.description || ''}
                    onChange={(e) => updateDraft((n) => ({ ...n, cv: { ...n.cv, description: e.target.value } }))}
                  />
                </label>
                <label className="field">
                  <span>Chemin du fichier</span>
                  <input
                    type="text"
                    value={draft.cv?.path || ''}
                    onChange={(e) => updateDraft((n) => ({ ...n, cv: { ...n.cv, path: e.target.value } }))}
                  />
                </label>
              </div>

              <div className="studio__box">
                <div className="studio__box-head">
                  <span>Tableau de synthèse (épreuve E5)</span>
                  <UploadControl
                    folder="synthese"
                    accept=".xlsx,.xls,.pdf,.ods"
                    label="Téléverser le tableau"
                    setNotice={setNotice}
                    onUploaded={(filePath, fileName) => {
                      refreshFiles()
                      updateDraft((n) => ({
                        ...n,
                        synthese: { ...n.synthese, path: filePath, format: getExtension(fileName) || 'XLSX' },
                      }))
                    }}
                  />
                </div>
                <div className="studio__row">
                  <label className="field">
                    <span>Titre</span>
                    <input
                      type="text"
                      value={draft.synthese?.titre || ''}
                      onChange={(e) => updateDraft((n) => ({ ...n, synthese: { ...n.synthese, titre: e.target.value } }))}
                    />
                  </label>
                  <label className="field">
                    <span>Format</span>
                    <input
                      type="text"
                      value={draft.synthese?.format || ''}
                      onChange={(e) => updateDraft((n) => ({ ...n, synthese: { ...n.synthese, format: e.target.value } }))}
                    />
                  </label>
                </div>
                <label className="field">
                  <span>Description</span>
                  <input
                    type="text"
                    value={draft.synthese?.description || ''}
                    onChange={(e) => updateDraft((n) => ({ ...n, synthese: { ...n.synthese, description: e.target.value } }))}
                  />
                </label>
                <label className="field">
                  <span>Chemin du fichier</span>
                  <input
                    type="text"
                    value={draft.synthese?.path || ''}
                    onChange={(e) => updateDraft((n) => ({ ...n, synthese: { ...n.synthese, path: e.target.value } }))}
                  />
                </label>
              </div>
            </div>
          )}

          {/* ---------------- PROFIL & CONTACT ---------------- */}
          {tab === 'profil' && (
            <div className="studio__form studio__form--single">
              <div className="studio__box">
                <div className="studio__box-head">
                  <span>Présentation (accueil)</span>
                </div>
                <div className="studio__row">
                  <label className="field">
                    <span>Sur-titre</span>
                    <input
                      type="text"
                      value={draft.hero?.kicker || ''}
                      onChange={(e) => updateDraft((n) => ({ ...n, hero: { ...n.hero, kicker: e.target.value } }))}
                    />
                  </label>
                  <label className="field">
                    <span>Rôle affiché</span>
                    <input
                      type="text"
                      value={draft.hero?.role || ''}
                      onChange={(e) => updateDraft((n) => ({ ...n, hero: { ...n.hero, role: e.target.value } }))}
                    />
                  </label>
                </div>
                <label className="field">
                  <span>Phrase d'accroche</span>
                  <textarea
                    rows="2"
                    value={draft.hero?.lead || ''}
                    onChange={(e) => updateDraft((n) => ({ ...n, hero: { ...n.hero, lead: e.target.value } }))}
                  />
                </label>
              </div>

              <div className="studio__box">
                <div className="studio__box-head">
                  <span>Fiche de présentation (encadré)</span>
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() => updateDraft((n) => ({ ...n, fiche: [...n.fiche, ['Nouveau', 'Valeur']] }))}
                  >
                    <i className="bi bi-plus-lg" /> Ajouter une ligne
                  </button>
                </div>
                {(draft.fiche || []).map(([k, v], i) => (
                  <div key={i} className="studio__inline-item">
                    <input
                      type="text"
                      value={k}
                      placeholder="Clé"
                      onChange={(e) =>
                        updateDraft((n) => {
                          n.fiche[i] = [e.target.value, v]
                          return n
                        })
                      }
                    />
                    <input
                      type="text"
                      value={v}
                      placeholder="Valeur"
                      onChange={(e) =>
                        updateDraft((n) => {
                          n.fiche[i] = [k, e.target.value]
                          return n
                        })
                      }
                    />
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      aria-label="Supprimer la ligne"
                      onClick={() =>
                        updateDraft((n) => {
                          n.fiche = n.fiche.filter((_, idx) => idx !== i)
                          return n
                        })
                      }
                    >
                      <i className="bi bi-trash" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="studio__box">
                <div className="studio__box-head">
                  <span>Compétences (séparées par des virgules)</span>
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() =>
                      updateDraft((n) => ({
                        ...n,
                        competences: [...(n.competences || []), { groupe: 'Nouveau groupe', items: [] }],
                      }))
                    }
                  >
                    <i className="bi bi-plus-lg" /> Ajouter un groupe
                  </button>
                </div>
                {(draft.competences || []).map((g, i) => (
                  <div key={i} className="studio__inline-item">
                    <input
                      type="text"
                      value={g.groupe}
                      placeholder="Groupe"
                      onChange={(e) =>
                        updateDraft((n) => {
                          n.competences[i].groupe = e.target.value
                          return n
                        })
                      }
                    />
                    <input
                      type="text"
                      value={(g.items || []).join(', ')}
                      placeholder="Compétences séparées par des virgules"
                      onChange={(e) =>
                        updateDraft((n) => {
                          n.competences[i].items = e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean)
                          return n
                        })
                      }
                    />
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      aria-label="Supprimer le groupe"
                      onClick={() =>
                        updateDraft((n) => {
                          n.competences = n.competences.filter((_, idx) => idx !== i)
                          return n
                        })
                      }
                    >
                      <i className="bi bi-trash" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="studio__box">
                <div className="studio__box-head">
                  <span>Contact &amp; réseaux</span>
                </div>
                <div className="studio__row">
                  <label className="field">
                    <span>E-mail</span>
                    <input
                      type="email"
                      value={draft.config?.email || ''}
                      onChange={(e) => updateDraft((n) => ({ ...n, config: { ...n.config, email: e.target.value } }))}
                    />
                  </label>
                  <label className="field">
                    <span>Lien GitHub</span>
                    <input
                      type="url"
                      value={draft.config?.github || ''}
                      placeholder="https://github.com/ton-profil"
                      onChange={(e) => updateDraft((n) => ({ ...n, config: { ...n.config, github: e.target.value } }))}
                    />
                  </label>
                </div>
                <div className="studio__row">
                  <label className="field">
                    <span>Lien LinkedIn</span>
                    <input
                      type="url"
                      value={draft.config?.linkedin || ''}
                      onChange={(e) => updateDraft((n) => ({ ...n, config: { ...n.config, linkedin: e.target.value } }))}
                    />
                  </label>
                  <label className="field">
                    <span>URL Formspree (formulaire)</span>
                    <input
                      type="url"
                      value={draft.config?.formspreeUrl || ''}
                      onChange={(e) => updateDraft((n) => ({ ...n, config: { ...n.config, formspreeUrl: e.target.value } }))}
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* ---------------- MISE EN LIGNE ---------------- */}
          {tab === 'publish' && (
            <div className="studio__form studio__form--single">
              <div className="studio__box">
                <div className="studio__box-head">
                  <span>Vérification des fichiers pour l'oral &amp; les entreprises</span>
                  <button type="button" className="btn btn--ghost btn--sm" onClick={refreshFiles}>
                    <i className="bi bi-arrow-clockwise" /> Actualiser
                  </button>
                </div>
                {missingLocalFiles.length === 0 ? (
                  <p className="studio__ok">
                    <i className="bi bi-check-circle" aria-hidden="true" /> Tous les documents et images référencés sont bien présents dans <code>public/</code>.
                  </p>
                ) : (
                  <div className="studio__warn">
                    <p>
                      <i className="bi bi-exclamation-triangle" aria-hidden="true" /> {missingLocalFiles.length} fichier(s) référencé(s) n'existent pas encore dans <code>public/</code> (téléverse-les depuis les onglets ci-dessus ou copie-les dans <code>public/documents/</code>) :
                    </p>
                    <ul>
                      {missingLocalFiles.map((m, idx) => (
                        <li key={idx}>
                          <strong>{m.label}</strong> : <code>public/{m.path}</code>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="studio__box">
                <div className="studio__box-head">
                  <span>Comment rendre le site accessible aux entreprises et pendant l'oral</span>
                </div>
                <ol className="studio__steps">
                  <li>
                    <strong>Enregistre</strong> tes ajouts avec le bouton doré ci-dessous (tout est sauvegardé dans <code>src/data/portfolio.json</code> et <code>public/documents/</code>).
                  </li>
                  <li>
                    <strong>Mets ton code sur GitHub</strong> (dépôt public ou privé selon l'hébergeur).
                  </li>
                  <li>
                    <strong>Déploie gratuitement</strong> en 2 minutes :
                    <ul>
                      <li><strong>Vercel / Netlify</strong> : importe le dépôt GitHub — build <code>npm run build</code>, dossier <code>dist</code>. Chaque <code>git push</code> mettra automatiquement à jour ton portfolio public !</li>
                      <li><strong>GitHub Pages</strong> : active Pages dans les paramètres du dépôt (via GitHub Actions ou la branche <code>gh-pages</code> avec le contenu de <code>dist/</code>).</li>
                    </ul>
                  </li>
                  <li>
                    <strong>Partage le lien</strong> sur ton CV, ton LinkedIn et garde-le prêt pour ton oral BTS SIO : les PDF et images s'ouvrent directement en plein écran sans quitter le site.
                  </li>
                </ol>
              </div>
            </div>
          )}
        </div>

        <div className="modal__foot">
          <div className="studio__status">
            {notice.text ? (
              <span className={`form__status form__status--${notice.kind}`}>{notice.text}</span>
            ) : (
              <span className="modal__hint">
                {dirty ? 'Modifications non enregistrées' : 'À jour avec src/data/portfolio.json'}
              </span>
            )}
          </div>
          <div className="modal__actions">
            <button type="button" className="btn btn--ghost btn--sm" onClick={handleClose}>
              Fermer
            </button>
            <button
              type="button"
              className="btn btn--gold btn--sm"
              disabled={saving}
              onClick={saveAll}
            >
              <i className="bi bi-floppy" aria-hidden="true" /> {saving ? 'Enregistrement…' : 'Enregistrer les modifications'}
            </button>
          </div>
        </div>
      </div>
    </dialog>
  )
}
