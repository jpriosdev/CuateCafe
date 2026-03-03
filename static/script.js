// Variables globales para los datos
let datos = {};
let charts = {};

// Inicializar la aplicación
document.addEventListener('DOMContentLoaded', () => {
    cargarDatos();
    setupEventListeners();
    mostrarFecha();
});

// Setup de event listeners
function setupEventListeners() {
    // Tabs
    document.querySelectorAll('.nav-tab').forEach(tab => {
        tab.addEventListener('click', (e) => {
            const tabName = e.target.getAttribute('data-tab');
            switchTab(tabName);
        });
    });
}

// Cambiar de tab
function switchTab(tabName) {
    // Remover active de todos los tabs
    document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

    // Activar el tab seleccionado
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    document.getElementById(tabName).classList.add('active');

    // Si se activa la tab de gráficas, dibujar las gráficas
    if (tabName === 'graficas' && Object.keys(charts).length === 0) {
        setTimeout(dibujarGraficas, 300);
    }
}

// Cargar datos del servidor
async function cargarDatos() {
    try {
        const response = await axios.get('/api/datos');
        datos = response.data;
        console.log('Datos cargados:', datos);
        
        // Llenar las diferentes secciones
        await actualizarResumen();
        llenarTablaPresentaciones();
        await llenarSupuestos();
        llenarTablaCostosKg();
    } catch (error) {
        console.error('Error al cargar datos:', error);
        mostrarError('No se pudieron cargar los datos');
    }
}

// Actualizar resumen
async function actualizarResumen() {
    try {
        const response = await axios.get('/api/resumen');
        const resumen = response.data;

        document.getElementById('total-productos').textContent = resumen.productos_totales;
        document.getElementById('costo-promedio').textContent = formatearMoneda(resumen.costo_promedio);
        document.getElementById('precio-promedio').textContent = formatearMoneda(resumen.precio_promedio);
        document.getElementById('margen-promedio').textContent = (resumen.margen_promedio_pct).toFixed(2) + '%';
        document.getElementById('margen-unitario').textContent = formatearMoneda(resumen.margen_promedio);
        document.getElementById('utilidad-kg').textContent = formatearMoneda(resumen.utilidad_total_kg);

        // Gráfica de distribución por tipo
        dibujarChartTipos(resumen.productos_por_tipo);
    } catch (error) {
        console.error('Error al actualizar resumen:', error);
    }
}

// Llenar tabla de presentaciones
function llenarTablaPresentaciones() {
    try {
        console.log('Iniciando llenarTablaPresentaciones');
        console.log('datos.presentaciones:', datos.presentaciones);
        
        const tbody = document.getElementById('tabla-presentaciones');
        if (!tbody) {
            console.error('No se encontró el elemento tabla-presentaciones');
            return;
        }
        tbody.innerHTML = '';

        if (!datos.presentaciones || datos.presentaciones.length === 0) {
            console.warn('No hay presentaciones para mostrar');
            tbody.innerHTML = '<tr><td colspan="9" style="text-align:center; padding:20px;">No hay datos disponibles</td></tr>';
            return;
        }

        console.log('Cantidad de presentaciones:', datos.presentaciones.length);
        datos.presentaciones.forEach((producto, index) => {
            console.log(`Procesando producto ${index}:`, producto);
            const row = document.createElement('tr');
            row.innerHTML = `
                <td><strong>${producto.Producto || '-'}</strong></td>
                <td>${producto.Peso_g || '-'}</td>
                <td><span class="badge badge-${(producto.Tipo || '').toLowerCase()}">${producto.Tipo || '-'}</span></td>
                <td>${formatearMoneda(producto.Costo_cafe)}</td>
                <td>${formatearMoneda(producto.Costo_empaque)}</td>
                <td><strong>${formatearMoneda(producto.Costo_total_unidad)}</strong></td>
                <td><strong>${formatearMoneda(producto.Precio_venta)}</strong></td>
                <td>${formatearMoneda(producto.Margen_unitario)}</td>
                <td><span class="margen-badge">${(producto.Porc_margen * 100).toFixed(2)}%</span></td>
            `;
            tbody.appendChild(row);
        });
        console.log('Tabla de presentaciones llenada correctamente');
    } catch (error) {
        console.error('Error al llenar tabla de presentaciones:', error);
        console.error('Stack trace:', error.stack);
    }
}

// Llenar supuestos
async function llenarSupuestos() {
    try {
        const response = await axios.get('/api/supuestos');
        const supuestos = response.data;
        const grid = document.getElementById('supuestos-grid');
        
        if (!grid) {
            console.error('No se encontró el elemento supuestos-grid');
            return;
        }
        
        grid.innerHTML = '';

        if (!supuestos || Object.keys(supuestos).length === 0) {
            grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 20px;">No hay datos disponibles</div>';
            return;
        }

        for (const [concepto, valor] of Object.entries(supuestos)) {
            if (valor !== null && valor !== undefined && concepto && concepto.trim() !== '') {
                const card = document.createElement('div');
                card.className = 'supuesto-card';
                card.innerHTML = `
                    <div class="supuesto-label">${concepto}</div>
                    <div class="supuesto-valor">${formatearMoneda(valor)}</div>
                `;
                grid.appendChild(card);
            }
        }
    } catch (error) {
        console.error('Error al llenar supuestos:', error);
        const grid = document.getElementById('supuestos-grid');
        if (grid) {
            grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 20px; color: red;">Error al cargar datos</div>';
        }
    }
}

// Llenar tabla de costos/kg
function llenarTablaCostosKg() {
    try {
        const tbody = document.getElementById('tabla-costos-kg');
        if (!tbody) {
            console.error('No se encontró el elemento tabla-costos-kg');
            return;
        }
        tbody.innerHTML = '';

        if (!datos.costos_kg || datos.costos_kg.length === 0) {
            tbody.innerHTML = '<tr><td colspan="3" style="text-align:center; padding:20px;">No hay datos disponibles</td></tr>';
            return;
        }

        datos.costos_kg.forEach(item => {
            if (item.Concepto) {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td><strong>${item.Concepto}</strong></td>
                    <td><strong>${formatearMoneda(item.Formula_en_Excel)}</strong></td>
                    <td>${item.Nota || '-'}</td>
                `;
                tbody.appendChild(row);
            }
        });
    } catch (error) {
        console.error('Error al llenar tabla de costos/kg:', error);
    }
}

// Dibujar gráficas
async function dibujarGraficas() {
    try {
        const response = await axios.get('/api/datos-graficas');
        const datosGraficas = response.data;

        // Gráfica de márgenes
        dibujarChartMargenes(datosGraficas);

        // Gráfica costo vs precio
        dibujarChartCostoVsPrecio(datosGraficas);

        // Gráfica distribución de costos
        dibujarChartDistribucionCostos();

        // Gráfica margen por tipo
        dibujarChartMargenPorTipo(datosGraficas);
    } catch (error) {
        console.error('Error al dibujar gráficas:', error);
    }
}

// Gráfica: Márgenes por producto
function dibujarChartMargenes(datosGraficas) {
    const ctx = document.getElementById('chartMargenes').getContext('2d');
    
    if (charts.margenes) {
        charts.margenes.destroy();
    }

    charts.margenes = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: datosGraficas.productos,
            datasets: [{
                label: 'Margen Unitario ($)',
                data: datosGraficas.margenes,
                backgroundColor: '#8B4513',
                borderColor: '#652C0C',
                borderWidth: 1,
                borderRadius: 5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '$' + value.toLocaleString();
                        }
                    }
                }
            }
        }
    });
}

// Gráfica: Costo vs Precio
function dibujarChartCostoVsPrecio(datosGraficas) {
    const ctx = document.getElementById('chartCostoVsPrecio').getContext('2d');
    
    if (charts.costoVsPrecio) {
        charts.costoVsPrecio.destroy();
    }

    charts.costoVsPrecio = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: datosGraficas.productos,
            datasets: [
                {
                    label: 'Costo Total',
                    data: datosGraficas.costos,
                    backgroundColor: '#E74C3C'
                },
                {
                    label: 'Precio Venta',
                    data: datosGraficas.precios,
                    backgroundColor: '#27AE60'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '$' + value.toLocaleString();
                        }
                    }
                }
            }
        }
    });
}

// Gráfica: Distribución de costos
function dibujarChartDistribucionCostos() {
    const ctx = document.getElementById('chartDistribucionCostos').getContext('2d');
    
    if (charts.distribucion) {
        charts.distribucion.destroy();
    }

    // Calcular promedios
    const presentaciones = datos.presentaciones;
    const promedioCafe = presentaciones.reduce((a, b) => a + b.Costo_cafe, 0) / presentaciones.length;
    const promedioEmpaque = presentaciones.reduce((a, b) => a + b.Costo_empaque, 0) / presentaciones.length;
    const promedioDrip = presentaciones.reduce((a, b) => a + b.Costo_drip, 0) / presentaciones.length;

    charts.distribucion = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Costo Café', 'Empaque', 'Drip'],
            datasets: [{
                data: [promedioCafe, promedioEmpaque, promedioDrip],
                backgroundColor: ['#8B4513', '#A0522D', '#D4AF37'],
                borderColor: '#fff',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

// Gráfica: Margen por tipo
function dibujarChartMargenPorTipo(datosGraficas) {
    const ctx = document.getElementById('chartMargenPorTipo').getContext('2d');
    
    if (charts.margenTipo) {
        charts.margenTipo.destroy();
    }

    // Agrupar por tipo
    const tiposUnicos = [...new Set(datosGraficas.tipos)];
    const margenesPorTipo = tiposUnicos.map((tipo, idx) => {
        const indices = datosGraficas.tipos
            .map((t, i) => t === tipo ? i : -1)
            .filter(i => i !== -1);
        const promedio = indices.reduce((sum, i) => sum + datosGraficas.margenes[i], 0) / indices.length;
        return promedio;
    });

    charts.margenTipo = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: tiposUnicos,
            datasets: [{
                label: 'Margen Promedio %',
                data: margenesPorTipo.map(m => m * 100),
                backgroundColor: ['#8B4513', '#2E5266'],
                borderColor: ['#652C0C', '#1a2f42'],
                borderWidth: 1,
                borderRadius: 5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                        callback: function(value) {
                            return value + '%';
                        }
                    }
                }
            }
        }
    });
}

// Gráfica: Distribución por tipo
function dibujarChartTipos(tipos) {
    const ctx = document.getElementById('chartTipos');
    
    if (!ctx) return;
    
    if (charts.tipos) {
        charts.tipos.destroy();
    }

    charts.tipos = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: Object.keys(tipos),
            datasets: [{
                data: Object.values(tipos),
                backgroundColor: ['#8B4513', '#2E5266'],
                borderColor: '#fff',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true
        }
    });
}

// Funciones de utilidad
function formatearMoneda(valor) {
    if (typeof valor !== 'number') valor = parseFloat(valor);
    return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(valor);
}

function mostrarFecha() {
    const options = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    const fecha = new Date().toLocaleDateString('es-CO', options);
    document.getElementById('fecha-actualizacion').textContent = fecha;
}

function mostrarError(mensaje) {
    console.error(mensaje);
    alert('Error: ' + mensaje);
}
