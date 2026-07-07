import React, { useState, useEffect } from 'react';
import axios from 'axios';

// Captura automaticamente la URL segun el entorno (XAMPP local o produccion)
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost/ProyectoIngenieriaWeb/analysis/dashboard-api';

function App() {
  // Estados para almacenar datos del Core Financiero
  const [results, setResults] = useState([]);
  const [metadata, setMetadata] = useState({ year: 2026, quarter: 1 });
  
  // FILTRO DINÁMICO (Por Año y Trimestre)
  const [filterYear, setFilterYear] = useState('2026');
  const [filterQuarter, setFilterQuarter] = useState('1');

  // Estados de control de UI
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Función asíncrona para consultar la API de CakePHP
  const loadFinancialMetrics = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(API_BASE_URL, {
        params: {
          year: filterYear,
          quarter: filterQuarter
        }
      });

      if (response.data.success) {
        setResults(response.data.data);
        setMetadata(response.data.metadata);
      } else {
        setError('Error al procesar la respuesta del Core financiero.');
      }
    } catch (err) {
      setError('No se pudo conectar con la API de la base de datos.');
      console.error("API Error: ", err);
    } finally {
      setLoading(false);
    }
  };

  // El Hook useEffect se dispara cada vez que el usuario cambia un filtro
  useEffect(() => {
    loadFinancialMetrics();
  }, [filterYear, filterQuarter]);

  return (
    <div style={{ padding: '30px', fontFamily: 'Segoe UI, Roboto, sans-serif', maxWidth: '1200px', margin: '0 auto' }}>
      <header style={{ borderBottom: '2px solid #eee', paddingBottom: '10px', marginBottom: '25px' }}>
        <h1 style={{ color: '#2c3e50', margin: 0 }}>Dashboard de Análisis Financiero</h1>
        <p style={{ color: '#7f8c8d', margin: '5px 0 0 0' }}>Datos consumidos mediante API REST de CakePHP</p>
      </header>

      {/* SECCIÓN DE FILTROS */}
      <div style={{ 
        background: '#f8f9fa', 
        padding: '15px 20px', 
        borderRadius: '8px', 
        marginBottom: '25px',
        display: 'flex',
        gap: '20px',
        alignItems: 'center',
        border: '1px solid #e9ecef'
      }}>
        <strong style={{ color: '#495057' }}>Filtrar Periodo:</strong>
        
        <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          Año:
          <select 
            value={filterYear} 
            onChange={(e) => setFilterYear(e.target.value)}
            style={{ padding: '6px 12px', borderRadius: '4px', border: '1px solid #ced4da' }}
          >
            <option value="2024">2024</option>
            <option value="2025">2025</option>
            <option value="2026">2026</option>
          </select>
        </label>

        <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          Trimestre:
          <select 
            value={filterQuarter} 
            onChange={(e) => setFilterQuarter(e.target.value)}
            style={{ padding: '6px 12px', borderRadius: '4px', border: '1px solid #ced4da' }}
          >
            <option value="1">Q1 (Trimestre 1)</option>
            <option value="2">Q2 (Trimestre 2)</option>
            <option value="3">Q3 (Trimestre 3)</option>
            <option value="4">Q4 (Trimestre 4)</option>
          </select>
        </label>

        {!loading && (
          <span style={{ fontSize: '0.9rem', color: '#6c757d', marginLeft: 'auto' }}>
            Mostrando: {metadata.year} - Q{metadata.quarter}
          </span>
        )}
      </div>

      {/* MANEJO DE ESTADOS */}
      {loading && <div style={{ textAlign: 'center', padding: '20px', fontSize: '1.2rem', color: '#3498db' }}>Cargando métricas desde el Core...</div>}
      {error && <div style={{ color: '#721c24', background: '#f8d7da', padding: '15px', borderRadius: '4px', marginBottom: '20px' }}>{error}</div>}

      {/* TABLA DE RESULTADOS */}
      {!loading && !error && (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
            <thead>
              <tr style={{ backgroundColor: '#2c3e50', color: '#ffffff', textAlign: 'left' }}>
                <th style={{ padding: '12px 15px' }}>Departamento</th>
                <th style={{ padding: '12px 15px' }}>Presupuesto Límite</th>
                <th style={{ padding: '12px 15px' }}>Total Gastado</th>
                <th style={{ padding: '12px 15px' }}>Índice de Eficiencia (Singleton)</th>
                <th style={{ padding: '12px 15px' }}>Estado Financiero (Factory)</th>
              </tr>
            </thead>
            <tbody>
              {results.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ padding: '20px', textAlign: 'center', color: '#95a5a6' }}>
                    No se encontraron registros financieros para el periodo seleccionado.
                  </td>
                </tr>
              ) : (
                results.map((dept, index) => (
                  <tr key={index} style={{ borderBottom: '1px solid #ddd', backgroundColor: index % 2 === 0 ? '#fff' : '#fdfefe' }}>
                    <td style={{ padding: '12px 15px', fontWeight: 'bold', color: '#34495e' }}>{dept.name}</td>
                    <td style={{ padding: '12px 15px', color: '#27ae60', fontWeight: '500' }}>${parseFloat(dept.total_budget).toLocaleString()}</td>
                    <td style={{ padding: '12px 15px', color: '#c0392b' }}>${parseFloat(dept.total_spent).toLocaleString()}</td>
                    <td style={{ padding: '12px 15px', fontVerdana: true }}>{parseFloat(dept.efficiency_index).toFixed(2)}%</td>
                    <td style={{ padding: '12px 15px' }}>
                      <span style={{
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '0.85rem',
                        fontWeight: 'bold',
                        backgroundColor: dept.status === 'CRÍTICO' ? '#fde8e8' : dept.status === 'EXCELENTE' ? '#e1f5fe' : '#fff3e0',
                        color: dept.status === 'CRÍTICO' ? '#e53935' : dept.status === 'EXCELENTE' ? '#0288d1' : '#f57c00'
                      }}>
                        {dept.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default App;
