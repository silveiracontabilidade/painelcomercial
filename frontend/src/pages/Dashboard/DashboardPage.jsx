import { useEffect, useState } from 'react'
import { api } from '../../api/axios'

function DashboardPage() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/dashboard/')
        setData(data)
      } catch (err) {
        setError('Não foi possível carregar o dashboard.')
      }
    }
    load()
  }, [])

  if (error) return <div className="alert">{error}</div>
  if (!data) return <div className="muted">Carregando dashboard...</div>

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h2>Resultados de diagnósticos</h2>
        </div>
      </div>
      <section className="card-grid three">
        <div className="card shadow">
          <h4>Percentual geral</h4>
          <div className="metric-big">{data.maturidade.percentual_geral}%</div>
          <p className="muted tiny">
            Peso atingido: {data.maturidade.peso_atingido} / {data.maturidade.peso_total}
          </p>
        </div>
        <div className="card shadow">
          <h4>Diagnósticos por período</h4>
          <div className="list">
            {data.diagnosticos_por_periodo.map((linha) => (
              <div key={linha.mes} className="list-row">
                <span>{new Date(linha.mes).toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' })}</span>
                <strong>{linha.total}</strong>
              </div>
            ))}
          </div>
        </div>
        <div className="card shadow">
          <h4>Clientes vs não clientes</h4>
          <div className="metric-row">
            <div className="metric-card">
              <p className="muted tiny">Clientes</p>
              <strong>{data.clientes_vs_nao_clientes.clientes}</strong>
            </div>
            <div className="metric-card">
              <p className="muted tiny">Não clientes</p>
              <strong>{data.clientes_vs_nao_clientes.nao_clientes}</strong>
            </div>
          </div>
        </div>
      </section>
      <section className="card-grid two">
        <div className="card">
          <h4>Maturidade por departamento</h4>
          <div className="pill-list">
            {data.maturidade.maturidade_departamento.map((item) => (
              <div key={item.departamento} className="pill">
                <div>
                  <div className="pill-title">{item.departamento}</div>
                  <div className="muted tiny">
                    {item.peso_atingido}/{item.peso_total} (peso)
                  </div>
                </div>
                <strong>{item.percentual}%</strong>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <h4>Diagnósticos por usuário</h4>
          <div className="list">
            {data.diagnosticos_por_usuario.map((linha) => (
              <div key={linha.usuario} className="list-row">
                <span>{linha.usuario}</span>
                <strong>{linha.total}</strong>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

export default DashboardPage
