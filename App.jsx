import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [display, setDisplay] = useState('');
  const [num1, setNum1] = useState(null);
  const [operation, setOperation] = useState(null);
  const [clearOnNextInput, setClearOnNextInput] = useState(false);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');

  // Configuração da URL do Backend (adaptável conforme o seu docker-compose)
  const API_URL = import.meta.env.VITE_API_URL
    || (window.location.hostname === 'localhost'
      ? 'http://localhost:3000/api'
      : '/api');

  // Buscar o histórico ao carregar o componente
  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await fetch(`${API_URL}/history`);
      if (response.ok) {
        const data = await response.json();
        setHistory(data);
      }
    } catch (err) {
      console.error("Erro ao procurar histórico:", err);
    }
  };

  // Manipular cliques nos números
  const handleNumber = (num) => {
    if (clearOnNextInput) {
      setDisplay(num.toString());
      setClearOnNextInput(false);
    } else {
      setDisplay(display === '0' ? num.toString() : display + num);
    }
    setError('');
  };

  // Manipular cliques nas operações (+, -, *, /)
  const handleOperation = (op) => {
    if (display === '') return;
    setNum1(parseFloat(display));
    setOperation(op);
    setClearOnNextInput(true);
    setError('');
  };

  // Enviar os dados para o Backend calcular e salvar
  const handleCalculate = async () => {
    if (num1 === null || operation === null || display === '') return;

    const num2 = parseFloat(display);

    try {
      const response = await fetch(`${API_URL}/calculate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ num1, num2, operation }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Erro no cálculo');
      }

      setDisplay(data.result.toString());
      setNum1(null);
      setOperation(null);
      setClearOnNextInput(true);
      fetchHistory(); // Atualiza o histórico lateral
    } catch (err) {
      setError(err.message);
      setDisplay('');
    }
  };

  // Limpar o visor atual
  const handleClear = () => {
    setDisplay('');
    setNum1(null);
    setOperation(null);
    setClearOnNextInput(false);
    setError('');
  };

  // Limpar o histórico do Banco de Dados
  const handleClearHistory = async () => {
    try {
      const response = await fetch(`${API_URL}/history`, { method: 'DELETE' });
      if (response.ok) {
        setHistory([]);
      }
    } catch (err) {
      console.error("Erro ao limpar histórico:", err);
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Calculadora Full Stack</h1>
        <p>Operações processadas no Backend com histórico salvo em MongoDB</p>
      </header>

      <main className="main-content">
        {/* Bloco da Calculadora */}
        <div className="calculator-box">
          <div className="calculator-screen">
            {error ? (
              <span className="error-msg">{error}</span>
            ) : (
              <span className="screen-text">{display || '0'}</span>
            )}
            {operation && <span className="operation-indicator">{num1} {operation}</span>}
          </div>

          <div className="calculator-buttons">
            <button className="btn btn-clear" onClick={handleClear}>C</button>
            <button className="btn btn-op" onClick={() => handleOperation('/')}>÷</button>
            <button className="btn btn-op" onClick={() => handleOperation('*')}>×</button>
            <button className="btn btn-op" onClick={() => handleOperation('-')}>-</button>

            <button className="btn" onClick={() => handleNumber(7)}>7</button>
            <button className="btn" onClick={() => handleNumber(8)}>8</button>
            <button className="btn" onClick={() => handleNumber(9)}>9</button>
            <button className="btn btn-op plus-btn" onClick={() => handleOperation('+')}>+</button>

            <button className="btn" onClick={() => handleNumber(4)}>4</button>
            <button className="btn" onClick={() => handleNumber(5)}>5</button>
            <button className="btn" onClick={() => handleNumber(6)}>6</button>

            <button className="btn" onClick={() => handleNumber(1)}>1</button>
            <button className="btn" onClick={() => handleNumber(2)}>2</button>
            <button className="btn" onClick={() => handleNumber(3)}>3</button>
            <button className="btn btn-equals" onClick={handleCalculate}>=</button>

            <button className="btn btn-zero" onClick={() => handleNumber(0)}>0</button>
            <button className="btn" onClick={() => display.includes('.') ? null : setDisplay(display + '.')}>.</button>
          </div>
        </div>

        {/* Bloco do Histórico */}
        <div className="history-box">
          <div className="history-header">
            <h3>Histórico de Operações</h3>
            {history.length > 0 && (
              <button className="btn-clear-history" onClick={handleClearHistory}>Limpar</button>
            )}
          </div>
          
          <div className="history-list">
            {history.length === 0 ? (
              <p className="empty-history">Nenhum cálculo recente.</p>
            ) : (
              history.map((item) => (
                <div key={item._id} className="history-item">
                  <span className="history-calc">
                    {item.num1} {item.operation} {item.num2} =
                  </span>
                  <span className="history-result"> {item.result}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;