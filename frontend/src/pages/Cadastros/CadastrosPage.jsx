import { useEffect, useMemo, useState } from 'react'
import { api } from '../../api/axios'

const PAGE_SIZE = 20

function CadastrosPage() {
  const [tab, setTab] = useState('empresas')

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Cadastros</p>
        </div>
        <div className="tabs">
          <button className={tab === 'empresas' ? 'tab active' : 'tab'} onClick={() => setTab('empresas')}>
            Empresas
          </button>
          <button className={tab === 'usuarios' ? 'tab active' : 'tab'} onClick={() => setTab('usuarios')}>
            Usuários
          </button>
          <button className={tab === 'itens' ? 'tab active' : 'tab'} onClick={() => setTab('itens')}>
            Itens do diagnóstico
          </button>
        </div>
      </div>
      {tab === 'empresas' && <EmpresasSection />}
      {tab === 'usuarios' && <UsuariosSection />}
      {tab === 'itens' && <ItensSection />}
    </div>
  )
}

function EmpresasSection() {
  const [empresas, setEmpresas] = useState([])
  const [form, setForm] = useState({ nome_empresa: '', cliente: false, cnpj: '', codigo_cliente: '' })
  const [filters, setFilters] = useState({ search: '', ordering: 'nome_empresa', page: 1 })
  const [pages, setPages] = useState({ page: 1, total: 1 })
  const [loading, setLoading] = useState(false)
  const [formFeedback, setFormFeedback] = useState('')
  const [listFeedback, setListFeedback] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editForm, setEditForm] = useState(null)

  const loadEmpresas = async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/empresas/', { params: filters })
      setEmpresas(data.results || data)
      const totalPages = data.count ? Math.ceil(data.count / PAGE_SIZE) : 1
      setPages({ page: filters.page, total: totalPages })
      setListFeedback('')
    } catch (err) {
      setListFeedback('Não foi possível carregar empresas.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadEmpresas()
  }, [filters])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.cliente && !form.codigo_cliente) {
      setFormFeedback('Código do cliente é obrigatório para empresas clientes.')
      return
    }
    setFormFeedback('')
    try {
      await api.post('/empresas/', form)
      setForm({ nome_empresa: '', cliente: false, cnpj: '', codigo_cliente: '' })
      loadEmpresas()
    } catch (err) {
      setFormFeedback('Erro ao salvar empresa.')
    }
  }

  const startEdit = (empresa) => {
    setEditingId(empresa.id)
    setEditForm({
      nome_empresa: empresa.nome_empresa || '',
      cliente: Boolean(empresa.cliente),
      cnpj: empresa.cnpj || '',
      codigo_cliente: empresa.codigo_cliente || '',
    })
    setListFeedback('')
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditForm(null)
  }

  const handleEditSave = async () => {
    if (!editForm) return
    if (editForm.cliente && !editForm.codigo_cliente) {
      setListFeedback('Código do cliente é obrigatório para empresas clientes.')
      return
    }
    try {
      await api.put(`/empresas/${editingId}/`, editForm)
      cancelEdit()
      loadEmpresas()
    } catch (err) {
      setListFeedback('Erro ao atualizar empresa.')
    }
  }

  const handleDelete = async (empresa) => {
    const confirmed = window.confirm('Excluir a empresa remove também os diagnósticos vinculados. Deseja continuar?')
    if (!confirmed) return
    try {
      await api.delete(`/empresas/${empresa.id}/`)
      if (editingId === empresa.id) {
        cancelEdit()
      }
      loadEmpresas()
    } catch (err) {
      setListFeedback('Erro ao excluir empresa.')
    }
  }

  return (
    <section className="card-grid stack">
      <div className="card">
        <h3>Nova empresa</h3>
        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            Nome da empresa
            <input value={form.nome_empresa} onChange={(e) => setForm({ ...form, nome_empresa: e.target.value })} required />
          </label>
          <label className="checkbox">
            <input type="checkbox" checked={form.cliente} onChange={(e) => setForm({ ...form, cliente: e.target.checked })} /> Cliente
          </label>
          <label>
            CNPJ
            <input value={form.cnpj} onChange={(e) => setForm({ ...form, cnpj: e.target.value })} required />
          </label>
          <label>
            Código do cliente
            <input value={form.codigo_cliente} onChange={(e) => setForm({ ...form, codigo_cliente: e.target.value })} placeholder="Obrigatório se cliente" />
          </label>
          {formFeedback && <div className="alert">{formFeedback}</div>}
          <button className="primary-button compact form-action" type="submit">
            Salvar empresa
          </button>
        </form>
      </div>
      <div className="card">
        <div className="card-header">
          <h3>Lista de empresas</h3>
          <div className="inline-controls">
            <input
              placeholder="Buscar por nome ou CNPJ"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
            />
            <select value={filters.ordering} onChange={(e) => setFilters({ ...filters, ordering: e.target.value })}>
              <option value="nome_empresa">A-Z</option>
              <option value="-nome_empresa">Z-A</option>
              <option value="-criado_em">Recentes</option>
            </select>
          </div>
        </div>
        {listFeedback && <div className="alert">{listFeedback}</div>}
        {loading ? (
          <div className="muted">Carregando...</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Empresa</th>
                <th>CNPJ</th>
                <th>Cliente</th>
                <th>Código</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {empresas.map((empresa) => (
                <tr key={empresa.id}>
                  <td>
                    {editingId === empresa.id ? (
                      <input value={editForm?.nome_empresa || ''} onChange={(e) => setEditForm({ ...editForm, nome_empresa: e.target.value })} />
                    ) : (
                      empresa.nome_empresa
                    )}
                  </td>
                  <td>
                    {editingId === empresa.id ? (
                      <input value={editForm?.cnpj || ''} onChange={(e) => setEditForm({ ...editForm, cnpj: e.target.value })} />
                    ) : (
                      empresa.cnpj
                    )}
                  </td>
                  <td>
                    {editingId === empresa.id ? (
                      <input
                        type="checkbox"
                        checked={Boolean(editForm?.cliente)}
                        onChange={(e) => setEditForm({ ...editForm, cliente: e.target.checked })}
                      />
                    ) : empresa.cliente ? (
                      'Sim'
                    ) : (
                      'Não'
                    )}
                  </td>
                  <td>
                    {editingId === empresa.id ? (
                      <input value={editForm?.codigo_cliente || ''} onChange={(e) => setEditForm({ ...editForm, codigo_cliente: e.target.value })} />
                    ) : (
                      empresa.codigo_cliente || '-'
                    )}
                  </td>
                  <td>
                    {editingId === empresa.id ? (
                      <div className="table-actions">
                        <button className="primary-button" type="button" onClick={handleEditSave}>
                          Salvar
                        </button>
                        <button className="ghost-button" type="button" onClick={cancelEdit}>
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <div className="table-actions">
                        <button className="ghost-button icon-button" type="button" onClick={() => startEdit(empresa)} aria-label="Editar empresa">
                          <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path
                              fill="currentColor"
                              d="M3 17.25V21h3.75l11-11.03-3.75-3.75L3 17.25Zm17.71-10.04c.39-.39.39-1.02 0-1.41l-2.51-2.5a.996.996 0 0 0-1.41 0l-1.95 1.95 3.75 3.75 2.12-1.79Z"
                            />
                          </svg>
                        </button>
                        <button className="ghost-button icon-button danger" type="button" onClick={() => handleDelete(empresa)} aria-label="Excluir empresa">
                          <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path
                              fill="currentColor"
                              d="M6 7h12l-1 14H7L6 7Zm3-3h6l1 2H8l1-2Z"
                            />
                          </svg>
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <Paginator page={pages.page} total={pages.total} onChange={(page) => setFilters({ ...filters, page })} />
      </div>
    </section>
  )
}

function UsuariosSection() {
  const [usuarios, setUsuarios] = useState([])
  const defaultPassword = 'Mudar123'
  const [form, setForm] = useState({ nome: '', email: '', user_name: '', password: '' })
  const [filters, setFilters] = useState({ search: '', ordering: 'nome', page: 1 })
  const [pages, setPages] = useState({ page: 1, total: 1 })
  const [formFeedback, setFormFeedback] = useState('')
  const [listFeedback, setListFeedback] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editForm, setEditForm] = useState(null)

  const loadUsuarios = async () => {
    try {
      const { data } = await api.get('/usuarios/', { params: filters })
      setUsuarios(data.results || data)
      const totalPages = data.count ? Math.ceil(data.count / PAGE_SIZE) : 1
      setPages({ page: filters.page, total: totalPages })
      setListFeedback('')
    } catch (err) {
      setListFeedback('Erro ao carregar usuários.')
    }
  }

  useEffect(() => {
    loadUsuarios()
  }, [filters])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormFeedback('')
    try {
      await api.post('/usuarios/', {
        nome: form.nome,
        email: form.email,
        user_name: form.user_name,
        password: defaultPassword,
      })
      setForm({ nome: '', email: '', user_name: '', password: '' })
      loadUsuarios()
    } catch (err) {
      setFormFeedback('Erro ao salvar usuário.')
    }
  }

  const startEdit = (usuario) => {
    setEditingId(usuario.id)
    setEditForm({
      nome: usuario.nome || '',
      email: usuario.email || '',
      user_name: usuario.user_name || '',
    })
    setListFeedback('')
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditForm(null)
  }

  const handleEditSave = async () => {
    if (!editForm) return
    try {
      await api.put(`/usuarios/${editingId}/`, editForm)
      cancelEdit()
      loadUsuarios()
    } catch (err) {
      setListFeedback('Erro ao atualizar usuário.')
    }
  }

  const handleDelete = async (usuario) => {
    const confirmed = window.confirm('Deseja excluir este usuário? Esta ação não pode ser desfeita.')
    if (!confirmed) return
    try {
      await api.delete(`/usuarios/${usuario.id}/`)
      if (editingId === usuario.id) {
        cancelEdit()
      }
      loadUsuarios()
    } catch (err) {
      setListFeedback('Erro ao excluir usuário.')
    }
  }

  const handleResetPassword = async (usuario) => {
    const confirmed = window.confirm(`Resetar senha de ${usuario.nome || usuario.user_name} para ${defaultPassword}?`)
    if (!confirmed) return
    try {
      await api.put(`/usuarios/${usuario.id}/`, { password: defaultPassword })
      setListFeedback(`Senha resetada para ${defaultPassword}.`)
    } catch (err) {
      setListFeedback('Erro ao resetar senha.')
    }
  }

  return (
    <section className="card-grid stack">
      <div className="card">
        <h3>Novo usuário</h3>
        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            Nome
            <input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} required />
          </label>
          <label>
            E-mail
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </label>
          <label>
            user_name
            <input value={form.user_name} onChange={(e) => setForm({ ...form, user_name: e.target.value })} required />
          </label>
          <label>
            Senha
            <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          </label>
          {formFeedback && <div className="alert">{formFeedback}</div>}
          <button type="submit" className="primary-button form-action">
            Criar usuário
          </button>
        </form>
      </div>
      <div className="card">
        <div className="card-header">
          <h3>Usuários</h3>
          <div className="inline-controls">
            <input placeholder="Buscar" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })} />
            <select value={filters.ordering} onChange={(e) => setFilters({ ...filters, ordering: e.target.value })}>
              <option value="nome">Nome</option>
              <option value="email">E-mail</option>
              <option value="-date_joined">Recentes</option>
            </select>
          </div>
        </div>
        {listFeedback && <div className="alert">{listFeedback}</div>}
        <table className="data-table">
          <thead>
            <tr>
              <th>Nome</th>
              <th>E-mail</th>
              <th>Usuário</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((u) => (
              <tr key={u.id}>
                <td>
                  {editingId === u.id ? (
                    <input value={editForm?.nome || ''} onChange={(e) => setEditForm({ ...editForm, nome: e.target.value })} />
                  ) : (
                    u.nome
                  )}
                </td>
                <td>
                  {editingId === u.id ? (
                    <input value={editForm?.email || ''} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} />
                  ) : (
                    u.email
                  )}
                </td>
                <td>
                  {editingId === u.id ? (
                    <input value={editForm?.user_name || ''} onChange={(e) => setEditForm({ ...editForm, user_name: e.target.value })} />
                  ) : (
                    u.user_name
                  )}
                </td>
                <td>
                  {editingId === u.id ? (
                    <div className="table-actions">
                      <button className="primary-button" type="button" onClick={handleEditSave}>
                        Salvar
                      </button>
                      <button className="ghost-button" type="button" onClick={cancelEdit}>
                        Cancelar
                      </button>
                    </div>
                  ) : (
                    <div className="table-actions">
                      <button className="ghost-button icon-button" type="button" onClick={() => startEdit(u)} aria-label="Editar usuário">
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path
                            fill="currentColor"
                            d="M3 17.25V21h3.75l11-11.03-3.75-3.75L3 17.25Zm17.71-10.04c.39-.39.39-1.02 0-1.41l-2.51-2.5a.996.996 0 0 0-1.41 0l-1.95 1.95 3.75 3.75 2.12-1.79Z"
                          />
                        </svg>
                      </button>
                      <button className="ghost-button icon-button" type="button" onClick={() => handleResetPassword(u)} aria-label="Resetar senha">
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path
                            fill="currentColor"
                            d="M7.5 14a4.5 4.5 0 1 1 4.13 2.68l-1.63 1.64h-2v2h-2v-2.36l3.02-3.02A4.46 4.46 0 0 1 7.5 14Zm4.5-2.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z"
                          />
                        </svg>
                      </button>
                      <button className="ghost-button icon-button danger" type="button" onClick={() => handleDelete(u)} aria-label="Excluir usuário">
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path
                            fill="currentColor"
                            d="M6 7h12l-1 14H7L6 7Zm3-3h6l1 2H8l1-2Z"
                          />
                        </svg>
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Paginator page={pages.page} total={pages.total} onChange={(page) => setFilters({ ...filters, page })} />
      </div>
    </section>
  )
}

function ItensSection() {
  const [itens, setItens] = useState([])
  const [form, setForm] = useState({ departamento: '', pergunta: '', peso: 0 })
  const [filters, setFilters] = useState({ search: '', ordering: 'departamento', page: 1 })
  const [pages, setPages] = useState({ page: 1, total: 1 })
  const [formFeedback, setFormFeedback] = useState('')
  const [listFeedback, setListFeedback] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editForm, setEditForm] = useState(null)

  const loadItens = async () => {
    try {
      const { data } = await api.get('/itens-diagnostico/', { params: filters })
      setItens(data.results || data)
      const totalPages = data.count ? Math.ceil(data.count / PAGE_SIZE) : 1
      setPages({ page: filters.page, total: totalPages })
      setListFeedback('')
    } catch (err) {
      setListFeedback('Erro ao carregar itens.')
    }
  }

  useEffect(() => {
    loadItens()
  }, [filters])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormFeedback('')
    try {
      await api.post('/itens-diagnostico/', form)
      setForm({ departamento: '', pergunta: '', peso: 0 })
      loadItens()
    } catch (err) {
      setFormFeedback('Erro ao salvar item.')
    }
  }

  const startEdit = (item) => {
    setEditingId(item.cod_item)
    setEditForm({
      departamento: item.departamento || '',
      pergunta: item.pergunta || '',
      peso: item.peso ?? 0,
    })
    setListFeedback('')
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditForm(null)
  }

  const handleEditSave = async () => {
    if (!editForm) return
    try {
      await api.put(`/itens-diagnostico/${editingId}/`, editForm)
      cancelEdit()
      loadItens()
    } catch (err) {
      setListFeedback('Erro ao atualizar item.')
    }
  }

  const handleDelete = async (item) => {
    const confirmed = window.confirm('Deseja excluir este item? Esta ação não pode ser desfeita.')
    if (!confirmed) return
    try {
      await api.delete(`/itens-diagnostico/${item.cod_item}/`)
      if (editingId === item.cod_item) {
        cancelEdit()
      }
      loadItens()
    } catch (err) {
      setListFeedback('Erro ao excluir item.')
    }
  }

  return (
    <section className="card-grid stack">
      <div className="card">
        <h3>Novo item</h3>
        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            Departamento
            <input value={form.departamento} onChange={(e) => setForm({ ...form, departamento: e.target.value })} required />
          </label>
          <label>
            Pergunta
            <textarea value={form.pergunta} onChange={(e) => setForm({ ...form, pergunta: e.target.value })} required />
          </label>
          <label>
            Peso
            <input type="number" value={form.peso} min="0" onChange={(e) => setForm({ ...form, peso: Number(e.target.value) })} required />
          </label>
          {formFeedback && <div className="alert">{formFeedback}</div>}
          <button className="primary-button form-action" type="submit">
            Adicionar item
          </button>
        </form>
      </div>
      <div className="card">
        <div className="card-header">
          <h3>Itens cadastrados</h3>
          <div className="inline-controls">
            <input placeholder="Buscar" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })} />
            <select value={filters.ordering} onChange={(e) => setFilters({ ...filters, ordering: e.target.value })}>
              <option value="departamento">Departamento</option>
              <option value="-peso">Maior peso</option>
              <option value="peso">Menor peso</option>
            </select>
          </div>
        </div>
        {listFeedback && <div className="alert">{listFeedback}</div>}
        <table className="data-table">
          <thead>
            <tr>
              <th>Cód.</th>
              <th>Departamento</th>
              <th>Pergunta</th>
              <th>Peso</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {itens.map((item) => (
              <tr key={item.cod_item}>
                <td>{item.cod_item}</td>
                <td>
                  {editingId === item.cod_item ? (
                    <input value={editForm?.departamento || ''} onChange={(e) => setEditForm({ ...editForm, departamento: e.target.value })} />
                  ) : (
                    item.departamento
                  )}
                </td>
                <td>
                  {editingId === item.cod_item ? (
                    <input value={editForm?.pergunta || ''} onChange={(e) => setEditForm({ ...editForm, pergunta: e.target.value })} />
                  ) : (
                    item.pergunta
                  )}
                </td>
                <td>
                  {editingId === item.cod_item ? (
                    <input
                      type="number"
                      min="0"
                      value={editForm?.peso ?? 0}
                      onChange={(e) => setEditForm({ ...editForm, peso: Number(e.target.value) })}
                    />
                  ) : (
                    item.peso
                  )}
                </td>
                <td>
                  {editingId === item.cod_item ? (
                    <div className="table-actions">
                      <button className="primary-button" type="button" onClick={handleEditSave}>
                        Salvar
                      </button>
                      <button className="ghost-button" type="button" onClick={cancelEdit}>
                        Cancelar
                      </button>
                    </div>
                  ) : (
                    <div className="table-actions">
                      <button className="ghost-button icon-button" type="button" onClick={() => startEdit(item)} aria-label="Editar item">
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path
                            fill="currentColor"
                            d="M3 17.25V21h3.75l11-11.03-3.75-3.75L3 17.25Zm17.71-10.04c.39-.39.39-1.02 0-1.41l-2.51-2.5a.996.996 0 0 0-1.41 0l-1.95 1.95 3.75 3.75 2.12-1.79Z"
                          />
                        </svg>
                      </button>
                      <button className="ghost-button icon-button danger" type="button" onClick={() => handleDelete(item)} aria-label="Excluir item">
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path
                            fill="currentColor"
                            d="M6 7h12l-1 14H7L6 7Zm3-3h6l1 2H8l1-2Z"
                          />
                        </svg>
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Paginator page={pages.page} total={pages.total} onChange={(page) => setFilters({ ...filters, page })} />
      </div>
    </section>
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

export default CadastrosPage
