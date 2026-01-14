// ==========================================
// 1. DATOS GLOBALES
// ==========================================
let dataCentros = [
    { id: 1, nombre: "Mendizabala", municipio: "Vitoria-Gasteiz", alumnos: 620, consumo: 280000, color: '#2563eb', cert: 'C', gas: 60, elec: 40, ineficiencia: "Aislamiento térmico deficiente.", recomendacion: "Paneles solares (80kWp)." },
    { id: 2, nombre: "Egibide (Nieves Cano)", municipio: "Vitoria-Gasteiz", alumnos: 1100, consumo: 495000, color: '#dc2626', cert: 'D', gas: 70, elec: 30, ineficiencia: "Caldera antigua.", recomendacion: "Aerotermia + Gas." },
    { id: 3, nombre: "Ciudad Jardín", municipio: "Vitoria-Gasteiz", alumnos: 450, consumo: 202500, color: '#059669', cert: 'B', gas: 40, elec: 60, ineficiencia: "Iluminación obsoleta.", recomendacion: "Plan LED completo." },
    { id: 4, nombre: "Construcción", municipio: "Vitoria-Gasteiz", alumnos: 380, consumo: 171000, color: '#d97706', cert: 'E', gas: 80, elec: 20, ineficiencia: "Fachada sin aislar.", recomendacion: "Rehabilitación SATE." },
    { id: 5, nombre: "Escuela Hostelería", municipio: "Gamarra", alumnos: 320, consumo: 144000, color: '#7c3aed', cert: 'C', gas: 55, elec: 45, ineficiencia: "Cámaras frigoríficas.", recomendacion: "Renovación frío industrial." },
    { id: 6, nombre: "Murgia", municipio: "Zuia", alumnos: 150, consumo: 67500, color: '#db2777', cert: 'B', gas: 65, elec: 35, ineficiencia: "Ventanas viejas.", recomendacion: "Cambio carpintería." },
    { id: 7, nombre: "Laudio Aretta", municipio: "Laudio", alumnos: 210, consumo: 94500, color: '#0d9488', cert: 'C', gas: 50, elec: 50, ineficiencia: "Calefacción sin zonas.", recomendacion: "Válvulas IoT." }
];

const dataMedidas = [
    { id: 1, titulo: "Instalación Fotovoltaica", categoria: "Renovables", descripcion: "Autoconsumo en cubierta. Potencia est. 50kWp.", coste: "Alto", impacto: "Muy Alto", roi: "5 años", icon: "sun", progreso: 15, votos: 12 },
    { id: 2, titulo: "Sustitución LED", categoria: "Eficiencia", descripcion: "Reemplazo a LED inteligente con sensores.", coste: "Bajo", impacto: "Medio", roi: "1.5 años", icon: "lightbulb", progreso: 85, votos: 24 },
    { id: 3, titulo: "Monitorización IoT", categoria: "Gestión", descripcion: "Sensores de red para medir consumo real.", coste: "Medio", impacto: "Medio", roi: "2 años", icon: "activity", progreso: 40, votos: 8 },
    { id: 4, titulo: "Aislamiento Fachada", categoria: "Climatización", descripcion: "Mejora envolvente térmica (SATE).", coste: "Muy Alto", impacto: "Alto", roi: "12 años", icon: "home", progreso: 0, votos: 5 },
    { id: 5, titulo: "Puntos de Carga EV", categoria: "Movilidad", descripcion: "4 puntos de recarga en parking.", coste: "Medio", impacto: "Bajo", roi: "N/A", icon: "zap", progreso: 60, votos: 15 }
];

let dashboardChart = null;
let modalChart = null;

// ==========================================
// 2. FUNCIONES GLOBALES
// ==========================================

function getColorForCert(letra) {
    return ['A', 'B'].includes(letra) ? 'emerald' : ['C', 'D'].includes(letra) ? 'yellow' : 'red';
}

window.openAuditModal = function(id) {
    const c = dataCentros.find(x => x.id === id);
    if (!c) return;

    document.getElementById('modal-title').textContent = c.nombre;
    document.getElementById('modal-location').textContent = c.municipio;
    document.getElementById('modal-cert').textContent = `Clase ${c.cert}`;
    document.getElementById('modal-emisiones').textContent = (c.consumo * 0.00025).toFixed(1);
    document.getElementById('modal-ineficiencia').textContent = c.ineficiencia;
    document.getElementById('modal-recomendacion').textContent = c.recomendacion;

    document.getElementById('audit-modal').classList.remove('hidden');

    const container = document.getElementById('chart-container');
    container.innerHTML = '<canvas id="auditChart"></canvas>';
    
    setTimeout(() => {
        const ctx = document.getElementById('auditChart').getContext('2d');
        modalChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Gas Natural', 'Electricidad'],
                datasets: [{
                    data: [c.gas, c.elec],
                    backgroundColor: ['#ef4444', '#3b82f6'],
                    borderWidth: 0,
                    hoverOffset: 10
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '70%',
                animation: { animateScale: true, animateRotate: true, duration: 1500 },
                plugins: { legend: { position: 'bottom', labels: { color: '#9ca3af' } } }
            }
        });
    }, 50);
};

window.closeAuditModal = function() {
    document.getElementById('audit-modal').classList.add('hidden');
    if (modalChart) { modalChart.destroy(); modalChart = null; }
};

window.openAddModal = () => document.getElementById('add-modal').classList.remove('hidden');
window.closeAddModal = () => document.getElementById('add-modal').classList.add('hidden');

window.voteMedida = (id) => {
    const m = dataMedidas.find(x => x.id === id);
    if (m) { m.votos++; renderMedidasGrid(); }
};

window.resetFilters = () => {
    document.querySelectorAll('.filter-checkbox').forEach(cb => cb.checked = true);
    renderMedidasGrid();
};

// ==========================================
// 3. RENDERIZADO
// ==========================================

function animateValue(id, start, end, duration, isFloat = false) {
    const obj = document.getElementById(id);
    if (!obj) return;
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const val = progress * (end - start) + start;
        obj.innerHTML = isFloat ? val.toFixed(1) : Math.floor(val).toLocaleString();
        if (progress < 1) window.requestAnimationFrame(step);
        else obj.innerHTML = isFloat ? end.toFixed(1) : end.toLocaleString();
    };
    window.requestAnimationFrame(step);
}

function updateDashboard() {
    const totalConsumo = dataCentros.reduce((sum, c) => sum + c.consumo, 0);
    const totalAlumnos = dataCentros.reduce((sum, c) => sum + c.alumnos, 0);

    animateValue('kpi-centros', 0, dataCentros.length, 1000);
    animateValue('kpi-alumnos', 0, totalAlumnos, 1500);
    animateValue('kpi-consumo', 0, totalConsumo / 1000, 2000, true);
    animateValue('kpi-huella', 0, totalConsumo * 0.00025, 2000, true);

    const tbody = document.getElementById('table-body');
    tbody.innerHTML = '';
    dataCentros.forEach(c => {
        tbody.innerHTML += `
            <tr class="border-b border-gray-700 hover:bg-gray-700/50 transition">
                <td class="p-3 text-white flex items-center gap-2"><div class="w-2 h-2 rounded-full" style="background-color: ${c.color}"></div>${c.nombre}</td>
                <td class="p-3 text-right text-emerald-400 font-bold">${(c.consumo * 0.00025).toFixed(1)}</td>
                <td class="p-3 text-center"><span class="bg-gray-700 text-xs px-2 py-1 rounded border border-gray-600 font-bold">Clase ${c.cert}</span></td>
            </tr>`;
    });

    const ctx = document.getElementById('emissionsChart');
    if(dashboardChart) dashboardChart.destroy();
    dashboardChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: dataCentros.map(c => c.nombre),
            datasets: [{ label: 'tCO2', data: dataCentros.map(c => c.consumo * 0.00025), backgroundColor: dataCentros.map(c => c.color), borderRadius: 4 }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true, grid: { color: '#374151' }, ticks: { color: '#9ca3af' } }, x: { display: false } }
        }
    });
}

function renderCentrosGrid(list = dataCentros) {
    const grid = document.getElementById('centros-grid');
    grid.innerHTML = list.length ? '' : '<p class="text-gray-500 col-span-full text-center py-8">No se encontraron centros.</p>';
    list.forEach(c => {
        grid.innerHTML += `
            <div class="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden hover:border-blue-500 transition group animate-fade-in">
                <div class="h-24 bg-gradient-to-r from-gray-700 to-gray-800 relative">
                    <div class="absolute bottom-3 left-4 bg-gray-900/80 px-2 py-1 rounded text-xs text-white border border-gray-700">${c.municipio}</div>
                    <div class="absolute top-3 right-4 bg-${getColorForCert(c.cert)}-600 text-white w-8 h-8 flex items-center justify-center rounded-lg font-bold">${c.cert}</div>
                </div>
                <div class="p-5">
                    <h3 class="text-lg font-bold text-white mb-4 group-hover:text-blue-400 transition">${c.nombre}</h3>
                    <button onclick="openAuditModal(${c.id})" class="w-full py-2 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-lg text-sm border border-gray-600 hover:text-white transition">Ver Auditoría Detallada</button>
                </div>
            </div>`;
    });
    lucide.createIcons();
}

function renderMedidasGrid() {
    const grid = document.getElementById('medidas-grid');
    const filters = Array.from(document.querySelectorAll('.filter-checkbox:checked')).map(cb => cb.value);
    const filtered = dataMedidas.filter(m => filters.includes(m.categoria));
    grid.innerHTML = '';
    filtered.forEach(m => {
        grid.innerHTML += `
            <div class="bg-gray-800 rounded-xl border border-gray-700 p-5 flex gap-4 animate-fade-in">
                <div class="p-3 bg-blue-900/20 text-blue-400 rounded-lg h-fit"><i data-lucide="${m.icon}"></i></div>
                <div class="w-full">
                    <div class="flex justify-between mb-2">
                        <h4 class="text-white font-bold">${m.titulo}</h4>
                        <button onclick="voteMedida(${m.id})" class="bg-gray-700 px-2 py-1 rounded text-xs text-gray-300 flex items-center gap-1"><i data-lucide="thumbs-up" class="w-3 h-3"></i> ${m.votos}</button>
                    </div>
                    <p class="text-gray-400 text-sm mb-3">${m.descripcion}</p>
                    <div class="w-full bg-gray-700 rounded-full h-1.5"><div class="bg-blue-600 h-1.5 rounded-full" style="width: ${m.progreso}%"></div></div>
                </div>
            </div>`;
    });
    lucide.createIcons();
}

// ==========================================
// 4. INICIALIZACIÓN
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    updateDashboard();
    renderCentrosGrid();
    renderMedidasGrid();
    lucide.createIcons();

    const tabs = { 'dashboard': 'view-dashboard', 'centros': 'view-centros', 'medidas': 'view-medidas' };
    const btns = { 'dashboard': 'nav-dashboard', 'centros': 'nav-centros', 'medidas': 'nav-medidas' };

    Object.keys(btns).forEach(key => {
        document.getElementById(btns[key]).addEventListener('click', () => {
            Object.values(tabs).forEach(id => document.getElementById(id).classList.add('hidden'));
            Object.values(btns).forEach(id => document.getElementById(id).className = "nav-btn w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-400 hover:bg-gray-800 transition");
            
            document.getElementById(tabs[key]).classList.remove('hidden');
            document.getElementById(btns[key]).className = "nav-btn w-full flex items-center gap-3 px-4 py-3 rounded-lg bg-blue-600/10 text-blue-400 border border-blue-600/20 transition";
            document.getElementById('page-title').textContent = key === 'dashboard' ? 'Huella de Carbono FP Araba' : key === 'centros' ? 'Gestión de Centros' : 'Catálogo de Medidas';
            lucide.createIcons();
        });
    });

    document.getElementById('add-center-form').addEventListener('submit', (e) => {
        e.preventDefault();
        dataCentros.push({
            id: Date.now(),
            nombre: document.getElementById('new-nombre').value,
            municipio: document.getElementById('new-municipio').value,
            alumnos: +document.getElementById('new-alumnos').value,
            consumo: +document.getElementById('new-consumo').value,
            color: '#3b82f6', cert: 'C', gas: 50, elec: 50,
            ineficiencia: "Pendiente", recomendacion: "Pendiente"
        });
        updateDashboard();
        renderCentrosGrid();
        closeAddModal();
        e.target.reset();
    });

    document.getElementById('search-input').addEventListener('input', (e) => {
        renderCentrosGrid(dataCentros.filter(c => c.nombre.toLowerCase().includes(e.target.value.toLowerCase())));
    });

    document.querySelectorAll('.filter-checkbox').forEach(cb => cb.addEventListener('change', renderMedidasGrid));
});