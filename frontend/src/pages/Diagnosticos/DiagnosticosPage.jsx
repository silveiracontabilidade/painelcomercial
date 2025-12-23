import { useEffect, useMemo, useState } from 'react'
import { api } from '../../api/axios'
import { useAuth } from '../../components/AuthProvider.jsx'

const PAGE_SIZE = 20

function DiagnosticosPage() {
  const { user } = useAuth()
  const [empresas, setEmpresas] = useState([])
  const [usuarios, setUsuarios] = useState([])
  const [itens, setItens] = useState([])
  const [diagnosticos, setDiagnosticos] = useState([])
  const [filters, setFilters] = useState({ search: '', ordering: '-data_diagnostico', page: 1 })
  const [pages, setPages] = useState({ page: 1, total: 1 })
  const [selectedEmpresa, setSelectedEmpresa] = useState(null)
  const [detalhes, setDetalhes] = useState([])
  const [relatorio, setRelatorio] = useState(null)
  const [feedback, setFeedback] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState({
    empresa_id: '',
    cod_proposta: '',
    data_diagnostico: new Date().toISOString().slice(0, 10),
    responsavel_id: '',
  })

  useEffect(() => {
    loadCatalogos()
    loadDiagnosticos()
  }, [])

  useEffect(() => {
    if (user?.id) {
      setForm((prev) => ({ ...prev, responsavel_id: user.id }))
    }
  }, [user])

  useEffect(() => {
    loadDiagnosticos()
  }, [filters])

  useEffect(() => {
    setDetalhes(itens.map((item) => ({ cod_item: item.cod_item, maturidade: false })))
  }, [itens])

  const loadCatalogos = async () => {
    const [empresasRes, usuariosRes, itensRes] = await Promise.all([
      api.get('/empresas/', { params: { ordering: 'nome_empresa' } }),
      api.get('/usuarios/', { params: { ordering: 'nome' } }),
      api.get('/itens-diagnostico/', { params: { ordering: 'departamento' } }),
    ])
    setEmpresas(empresasRes.data.results || empresasRes.data)
    setUsuarios(usuariosRes.data.results || usuariosRes.data)
    setItens(itensRes.data.results || itensRes.data)
  }

  const loadDiagnosticos = async () => {
    const { data } = await api.get('/diagnosticos/', { params: filters })
    setDiagnosticos(data.results || data)
    const totalPages = data.count ? Math.ceil(data.count / PAGE_SIZE) : 1
    setPages({ page: filters.page, total: totalPages })
  }

  const handleEmpresaChange = (empresaId) => {
    const empresa = empresas.find((e) => String(e.id) === String(empresaId)) || null
    setSelectedEmpresa(empresa)
    setForm((prev) => ({
      ...prev,
      empresa_id: empresaId,
      responsavel_id: prev.responsavel_id || user?.id,
    }))
  }

  const handleToggleMaturidade = (cod_item, value) => {
    setDetalhes((prev) => prev.map((d) => (d.cod_item === cod_item ? { ...d, maturidade: value } : d)))
  }

  const openForm = () => {
    setFeedback('')
    setEditingId(null)
    setForm({
      empresa_id: '',
      cod_proposta: nextProposta,
      data_diagnostico: new Date().toISOString().slice(0, 10),
      responsavel_id: user?.id || '',
    })
    setSelectedEmpresa(null)
    setDetalhes(itens.map((item) => ({ cod_item: item.cod_item, maturidade: false })))
    setFormOpen(true)
  }

  const openEditForm = async (diagnosticoId) => {
    setFeedback('')
    setEditingId(diagnosticoId)
    try {
      const { data } = await api.get(`/diagnosticos/${diagnosticoId}/`)
      const empresa = empresas.find((e) => String(e.id) === String(data.empresa_id)) || null
      setSelectedEmpresa(empresa)
      setForm({
        empresa_id: data.empresa_id || '',
        cod_proposta: data.cod_proposta || '',
        data_diagnostico: data.data_diagnostico || new Date().toISOString().slice(0, 10),
        responsavel_id: data.responsavel_id || user?.id || '',
      })
      if (Array.isArray(data.detalhes)) {
        setDetalhes(
          itens.map((item) => {
            const detalhe = data.detalhes.find((d) => d.cod_item === item.cod_item)
            return { cod_item: item.cod_item, maturidade: Boolean(detalhe?.maturidade) }
          }),
        )
      } else {
        setDetalhes(itens.map((item) => ({ cod_item: item.cod_item, maturidade: false })))
      }
      setFormOpen(true)
    } catch (err) {
      setFeedback('Não foi possível carregar o diagnóstico.')
      setEditingId(null)
    }
  }

  const handleDelete = async (diagnosticoId) => {
    const confirmed = window.confirm('Deseja excluir este diagnóstico? Esta ação não pode ser desfeita.')
    if (!confirmed) return
    try {
      await api.delete(`/diagnosticos/${diagnosticoId}/`)
      loadDiagnosticos()
    } catch (err) {
      setFeedback('Erro ao excluir diagnóstico.')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!selectedEmpresa) {
      setFeedback('Selecione uma empresa.')
      return
    }
    setFeedback('')
    const payload = {
      ...form,
      cnpj: selectedEmpresa.cnpj,
      codigo_cliente: selectedEmpresa.codigo_cliente,
      detalhes: detalhes.map((d) => ({
        ...d,
        cnpj: selectedEmpresa.cnpj,
      })),
    }
    try {
      if (editingId) {
        await api.put(`/diagnosticos/${editingId}/`, payload)
      } else {
        await api.post('/diagnosticos/', payload)
      }
      setForm({
        empresa_id: '',
        cod_proposta: '',
        data_diagnostico: new Date().toISOString().slice(0, 10),
        responsavel_id: user?.id || '',
      })
      setSelectedEmpresa(null)
      setDetalhes(itens.map((item) => ({ cod_item: item.cod_item, maturidade: false })))
      setFormOpen(false)
      setEditingId(null)
      loadDiagnosticos()
    } catch (err) {
      setFeedback('Erro ao salvar diagnóstico.')
    }
  }

  const gerarRelatorio = async (id) => {
    try {
      const { data } = await api.get(`/diagnosticos/${id}/relatorio/`)
      setRelatorio(data)
    } catch (err) {
      setFeedback('Não foi possível gerar o relatório.')
    }
  }

  const maturidadePreview = useMemo(() => detalhes.filter((d) => d.maturidade).length, [detalhes])
  const itensPorDepartamento = useMemo(() => {
    const groups = new Map()
    itens.forEach((item) => {
      const key = item.departamento || 'Sem departamento'
      if (!groups.has(key)) {
        groups.set(key, [])
      }
      groups.get(key).push(item)
    })
    return Array.from(groups.entries())
  }, [itens])
  const nextProposta = useMemo(() => {
    const existingCodes = new Set(
      diagnosticos.map((d) => String(d.cod_proposta || '').trim()).filter((value) => value.length > 0),
    )
    const numericCodes = Array.from(existingCodes)
      .filter((value) => /^\d+$/.test(value))
      .map((value) => Number(value))
    let candidate = numericCodes.length ? Math.max(...numericCodes) + 1 : 1
    while (existingCodes.has(String(candidate))) {
      candidate += 1
    }
    return String(candidate)
  }, [diagnosticos])

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Diagnósticos</p>
          <h2>Fluxo guiado para novos diagnósticos</h2>
        </div>
        <button className="primary-button" type="button" onClick={openForm}>
          Novo diagnóstico
        </button>
      </div>
      <section className="card-grid stack">
        <div className="card">
          <div className="card-header">
            <h3>Diagnósticos cadastrados</h3>
            <div className="inline-controls">
              <input
                placeholder="Buscar por proposta ou CNPJ"
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
              />
              <select value={filters.ordering} onChange={(e) => setFilters({ ...filters, ordering: e.target.value })}>
                <option value="-data_diagnostico">Mais recentes</option>
                <option value="data_diagnostico">Mais antigos</option>
                <option value="cod_proposta">Código proposta</option>
              </select>
            </div>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Data</th>
                <th>Empresa</th>
                <th>Proposta</th>
                <th>Responsável</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {diagnosticos.map((d) => (
                <tr key={d.id}>
                  <td>{d.data_diagnostico}</td>
                  <td>{d.empresa?.nome_empresa || d.cnpj}</td>
                  <td>{d.cod_proposta}</td>
                  <td>{usuarios.find((u) => u.id === d.responsavel_id)?.nome || d.responsavel_id}</td>
                  <td>
                    <div className="table-actions">
                      <button className="ghost-button icon-button" type="button" onClick={() => openEditForm(d.id)} aria-label="Editar diagnóstico">
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path
                            fill="currentColor"
                            d="M3 17.25V21h3.75l11-11.03-3.75-3.75L3 17.25Zm17.71-10.04c.39-.39.39-1.02 0-1.41l-2.51-2.5a.996.996 0 0 0-1.41 0l-1.95 1.95 3.75 3.75 2.12-1.79Z"
                          />
                        </svg>
                      </button>
                      <button className="ghost-button icon-button danger" type="button" onClick={() => handleDelete(d.id)} aria-label="Excluir diagnóstico">
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path fill="currentColor" d="M6 7h12l-1 14H7L6 7Zm3-3h6l1 2H8l1-2Z" />
                        </svg>
                      </button>
                      <button className="ghost-button icon-button" type="button" onClick={() => gerarRelatorio(d.id)} aria-label="Relatório">
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path
                            fill="currentColor"
                            d="M6 2h8l4 4v14H6V2Zm8 1.5V7h3.5L14 3.5ZM8 10h8v2H8v-2Zm0 4h8v2H8v-2Zm0 4h5v2H8v-2Z"
                          />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Paginator page={pages.page} total={pages.total} onChange={(page) => setFilters({ ...filters, page })} />
          {relatorio && <Relatorio data={relatorio} onClose={() => setRelatorio(null)} />}
        </div>
      </section>
      {formOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal">
            <div className="modal-header">
              <h3>{editingId ? 'Editar diagnóstico' : 'Novo diagnóstico'}</h3>
              <button className="ghost-button icon-button" type="button" onClick={() => setFormOpen(false)} aria-label="Fechar">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="currentColor" d="M18.3 5.71 12 12l6.3 6.29-1.41 1.41L12 13.41l-6.29 6.29-1.41-1.41L10.59 12 4.3 5.71 5.71 4.3 12 10.59l6.29-6.3 1.41 1.42Z" />
                </svg>
              </button>
            </div>
            <form className="form-grid" onSubmit={handleSubmit}>
              <label>
                Empresa
                <select value={form.empresa_id} onChange={(e) => handleEmpresaChange(e.target.value)} required>
                  <option value="">Selecione</option>
                  {empresas.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.nome_empresa} — {e.cnpj}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Código da proposta
                <input value={form.cod_proposta} readOnly />
              </label>
              <label>
                Data do diagnóstico
                <input type="date" value={form.data_diagnostico} onChange={(e) => setForm({ ...form, data_diagnostico: e.target.value })} required />
              </label>
              <label>
                Responsável
                <select value={form.responsavel_id} onChange={(e) => setForm({ ...form, responsavel_id: e.target.value })} required>
                  <option value="">Selecione</option>
                  {usuarios.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.nome} ({u.user_name})
                    </option>
                  ))}
                </select>
              </label>
              <div className="grid-spanned">
                <div className="card subtle">
                  <div className="card-header">
                    <div>
                      <h4>Preenchimento de maturidade</h4>
                      <p className="muted">
                        {maturidadePreview} de {detalhes.length} itens marcados como maduros.
                      </p>
                    </div>
                  </div>
                  <div className="pill-group-list">
                    {itensPorDepartamento.map(([departamento, itensDepto]) => (
                      <div key={departamento} className="pill-group">
                        <div className="pill-group-title">{departamento}</div>
                        <div className="pill-list">
                          {itensDepto.map((item) => {
                            const selecionado = detalhes.find((d) => d.cod_item === item.cod_item)
                            return (
                              <div key={item.cod_item} className="pill">
                                <div>
                                  <div className="pill-title">
                                    #{item.cod_item} — peso {item.peso}
                                  </div>
                                  <div className="muted tiny">{item.pergunta}</div>
                                </div>
                                <label className="switch">
                                  <input
                                    type="checkbox"
                                    checked={selecionado?.maturidade || false}
                                    onChange={(e) => handleToggleMaturidade(item.cod_item, e.target.checked)}
                                  />
                                  <span>Maduro</span>
                                </label>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              {feedback && <div className="alert grid-spanned">{feedback}</div>}
              <div className="modal-actions">
                <button className="ghost-button" type="button" onClick={() => setFormOpen(false)}>
                  Cancelar
                </button>
                <button className="primary-button" type="submit">
                  {editingId ? 'Salvar alterações' : 'Salvar diagnóstico'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function Relatorio({ data, onClose }) {
  const departamentoList = Object.entries(data.pesos.por_departamento || {})
  return (
    <div className="card shadow">
      <div className="card-header">
        <h4>Relatório do diagnóstico #{data.diagnostico.id}</h4>
        <button className="ghost-button" onClick={onClose}>
          Fechar
        </button>
      </div>
      <div className="metric-row">
        <div className="metric-card">
          <p className="muted tiny">Peso total</p>
          <strong>{data.pesos.peso_total}</strong>
        </div>
        <div className="metric-card">
          <p className="muted tiny">Peso atingido</p>
          <strong>{data.pesos.peso_atingido}</strong>
        </div>
        <div className="metric-card">
          <p className="muted tiny">Percentual geral</p>
          <strong>{data.pesos.percentual_geral}%</strong>
        </div>
      </div>
      <h5>Maturidade por departamento</h5>
      <div className="pill-list">
        {departamentoList.map(([departamento, valores]) => (
          <div className="pill" key={departamento}>
            <div>
              <div className="pill-title">{departamento}</div>
              <div className="muted tiny">
                {valores.peso_atingido}/{valores.peso_total} (peso)
              </div>
            </div>
            <strong>{valores.percentual}%</strong>
          </div>
        ))}
      </div>
    </div>
  )
}

function Paginator({ page, total, onChange }) {
  if (total <= 1) return null
  return (
    <div className="paginator">
      <button className="ghost-button" onClick={() => onChange(Math.max(1, page - 1))} disabled={page === 1}>
        Anterior
      </button>
      <span>
        Página {page} de {total}
      </span>
      <button className="ghost-button" onClick={() => onChange(Math.min(total, page + 1))} disabled={page === total}>
        Próxima
      </button>
    </div>
  )
}

export default DiagnosticosPage
