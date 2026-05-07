const montoInput = document.getElementById('monto');
const monedaSelect = document.getElementById('moneda');
const btnBuscar = document.getElementById('btn-buscar');
const resultadoTexto = document.getElementById('resultado');
const errorMsg = document.getElementById('error-msg');
const chartContainer = document.querySelector('.chart-container');
const ctx = document.getElementById('historial-chart').getContext('2d');
let myChart = null;

async function fetchExchangeData() {
    try {
        const response = await fetch('https://mindicador.cl/api');
        if (!response.ok) {
            throw new Error('Error al obtener los datos de la API');
        }
        return await response.json();
    } catch (error) {
        throw new Error('No se pudo conectar a la API de mindicador.cl');
    }
}

async function fetchHistoryData(moneda) {
    try {
        const response = await fetch(`https://mindicador.cl/api/${moneda}`);
        if (!response.ok) {
            throw new Error('Error al obtener el historial');
        }
        return await response.json();
    } catch (error) {
        throw new Error('No se pudo obtener el historial de la moneda');
    }
}

function showError(message) {
    errorMsg.textContent = message;
    errorMsg.style.display = 'block';
    resultadoTexto.textContent = 'Resultado: $0';
    chartContainer.style.display = 'none';
}

function hideError() {
    errorMsg.style.display = 'none';
}

function renderChart(historyData) {
    const last10Days = historyData.serie.slice(0, 10).reverse();
    
    const labels = last10Days.map(item => {
        const date = new Date(item.fecha);
        return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
    });
    const dataValues = last10Days.map(item => item.valor);

    if (myChart) {
        myChart.destroy();
    }

    chartContainer.style.display = 'block';

    myChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: `Historial últimos 10 días (${historyData.nombre})`,
                data: dataValues,
                borderColor: '#06b6d4',
                backgroundColor: 'rgba(6, 182, 212, 0.2)',
                borderWidth: 2,
                pointBackgroundColor: '#3b82f6',
                pointBorderColor: '#ffffff',
                pointRadius: 4,
                fill: true,
                tension: 0.3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: '#cbd5e1'
                    }
                }
            },
            scales: {
                x: {
                    ticks: {
                        color: '#94a3b8'
                    },
                    grid: {
                        color: '#334155'
                    }
                },
                y: {
                    ticks: {
                        color: '#94a3b8'
                    },
                    grid: {
                        color: '#334155'
                    }
                }
            }
        }
    });
}

btnBuscar.addEventListener('click', async () => {
    const monto = parseFloat(montoInput.value);
    const moneda = monedaSelect.value;

    hideError();

    if (isNaN(monto) || monto <= 0) {
        showError('Por favor, ingrese un monto válido mayor a 0.');
        return;
    }

    try {
        const currentData = await fetchExchangeData();
        const monedaData = currentData[moneda];

        if (!monedaData) {
            showError('Moneda no encontrada en los registros.');
            return;
        }

        const valorActual = monedaData.valor;
        const total = (monto / valorActual).toFixed(2);
        
        resultadoTexto.textContent = `Resultado: $${total}`;

        const historyData = await fetchHistoryData(moneda);
        renderChart(historyData);
        
    } catch (error) {
        showError(error.message);
    }
});
