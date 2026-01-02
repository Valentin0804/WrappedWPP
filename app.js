let slides = [];
let current = 0;
let isAnimating = false;
let juntadasData = null;

function getDataUrl() {
    const params = new URLSearchParams(window.location.search);
    const user = params.get('user'); // Lee ?user=Nombre
    
    if (user) {
        // Si el usuario es "ElNene", busca "wrapped-2025-ElNene.json"
        // Importante: El nombre del archivo debe coincidir exactamente
        return `wrapped-2025-${user}.json`;
    }
    
    // Archivo por defecto si no hay parámetro en la URL
    return 'wrapped-2025.json';
}

async function init() {
    const jsonToLoad = getDataUrl();
    
    try {
        console.log(`Iniciando carga de datos desde: ${jsonToLoad}`);
        
        // Intentar cargar el JSON principal
        const response = await fetch(jsonToLoad);
        
        if (!response.ok) {
            // Si el archivo del usuario no existe (404), intentamos cargar el general
            console.warn(`No se encontró ${jsonToLoad}, cargando el general...`);
            const fallbackRes = await fetch('wrapped-2025.json');
            if (!fallbackRes.ok) throw new Error("No se encontró ningún archivo de datos.");
            var data = await fallbackRes.json();
        } else {
            var data = await response.json();
        }

        console.log('Datos cargados exitosamente');

        // Limpiar contenedor de slides
        const slidesContainer = document.getElementById('slides');
        if (!slidesContainer) {
            console.error('No se encontró el elemento #slides');
            return;
        }
        slidesContainer.innerHTML = "";
        
        // 2. Definir el orden de los slides
        const slideFunctions = [
            () => slideIntro(data),
            () => slideImage('Amigos', './Image1.jpeg'),
            () => slideTopRanking(data),
            () => slideTopMVP(data),
            () => slideImage('Recuerdo', './Image2.jpeg'),
            () => slideJuntadas(data),
            () => slideDiaMasActivo(data),
            () => slideTopDiasActivos(data),
            () => slideRecordPersonal(data),
            () => slideImage('Recuerdos', './Image3.jpeg'),
            () => slideRacha(data),
            () => slideHeatmapInfo(data),
            () => slideTimelineSemanal(data),
            () => slideResumen(data),
            () => slideImage('Gracias', './Image4.jpeg')
        ];
        
        // 3. Renderizar cada slide
        slideFunctions.forEach((slideFunc, i) => {
            try {
                slideFunc();
            } catch (error) {
                console.error(`Error creando slide ${i + 1}:`, error);
                createSlide(`
                    <div class="slide-content">
                        <h2>Slide ${i + 1}</h2>
                        <p class="subtitle">Error: ${error.message}</p>
                    </div>
                `, 'error-slide');
            }
        });

        // 4. Inicializar componentes de la interfaz
        slides = document.querySelectorAll('.slide');
        const totalSlidesElement = document.getElementById('total-slides');
        if (totalSlidesElement) totalSlidesElement.textContent = slides.length;
        
        if (slides.length > 0) {
            setupProgressBars();
            showSlide(0);
            setupScrollIndicators();
            setupScrollBehavior();
            setupNavigation(); 
            hideLoading();
        }

    } catch (error) {
        console.error("Error crítico:", error);
        document.getElementById('slides').innerHTML = `
            <div class="slide active">
                <div class="slide-content">
                    <h1 style="color: var(--primary);">⚠️ Error</h1>
                    <p class="subtitle">${error.message}</p>
                    <p class="mt-20 opacity-70">Asegúrate de que el archivo JSON esté en la carpeta raíz.</p>
                </div>
            </div>`;
        hideLoading();
    }
}

function hideLoading() {
    console.log('Ocultando pantalla de carga...');
    const loading = document.getElementById('loading');
    if (loading) {
        loading.style.opacity = '0';
        setTimeout(() => {
            loading.style.display = 'none';
            // Hacer visible el contenedor principal
            const appContainer = document.querySelector('.app-container');
            if (appContainer) {
                appContainer.style.opacity = '1';
            }
            console.log('Pantalla de carga oculta');
        }, 300);
    }
}

function setupProgressBars() {
    const container = document.getElementById('progress-container');
    if (!container) {
        console.error('No se encontró #progress-container');
        return;
    }
    
    container.innerHTML = '';
    
    slides.forEach((_, i) => {
        const bar = document.createElement('div');
        bar.className = 'progress-bar';
        bar.innerHTML = '<div class="progress-fill"></div>';
        container.appendChild(bar);
    });
}

function showSlide(index) {
    if (isAnimating || index < 0 || index >= slides.length) {
        console.log(`No se puede cambiar a slide ${index}`);
        return;
    }
    
    console.log(`Cambiando a slide ${index + 1}`);
    isAnimating = true;
    
    // Desactivar slide actual
    slides[current].classList.remove('active');
    const bars = document.querySelectorAll('.progress-bar');
    if (bars[current]) {
        bars[current].classList.remove('active');
    }

    // Activar nuevo slide
    current = index;
    slides[current].classList.add('active');
    if (bars[current]) {
        bars[current].classList.add('active');
    }
    
    // Actualizar contador
    const currentSlideElement = document.getElementById('current-slide');
    if (currentSlideElement) {
        currentSlideElement.textContent = current + 1;
    }
    
    // Scroll al inicio
    slides[current].scrollTop = 0;

    // Reset animación
    setTimeout(() => {
        isAnimating = false;
        console.log(`Slide ${current + 1} activo`);
    }, 400);
}

// Función para configurar la navegación (¡NUEVA!)
function setupNavigation() {
    console.log('Configurando navegación...');
    
    // Botones principales
    const btnNext = document.getElementById('btn-next');
    const btnPrev = document.getElementById('btn-prev');
    
    if (btnNext) {
        btnNext.onclick = () => {
            console.log('Click en siguiente');
            if (current < slides.length - 1) {
                showSlide(current + 1);
            }
        };
    }
    
    if (btnPrev) {
        btnPrev.onclick = () => {
            console.log('Click en anterior');
            if (current > 0) {
                showSlide(current - 1);
            }
        };
    }
    
    // Zonas táctiles para móvil
    const touchNext = document.getElementById('touch-next');
    const touchPrev = document.getElementById('touch-prev');
    
    if (touchNext) {
        touchNext.onclick = () => {
            console.log('Touch en siguiente');
            if (btnNext) btnNext.click();
        };
    }
    
    if (touchPrev) {
        touchPrev.onclick = () => {
            console.log('Touch en anterior');
            if (btnPrev) btnPrev.click();
        };
    }
    
    // Navegación por teclado
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') {
            if (btnNext) btnNext.click();
        }
        if (e.key === 'ArrowLeft') {
            if (btnPrev) btnPrev.click();
        }
    });
    
    // Navegación por swipe (deslizamiento) en móvil
    let touchStartX = 0;
    let touchEndX = 0;
    
    document.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    
    document.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        const diff = touchStartX - touchEndX;
        
        if (Math.abs(diff) > 50) { // Mínimo de 50px de desplazamiento
            if (diff > 0 && btnNext) {
                console.log('Swipe izquierda');
                btnNext.click();
            } else if (diff < 0 && btnPrev) {
                console.log('Swipe derecha');
                btnPrev.click();
            }
        }
    }, { passive: true });
    
    console.log('Navegación configurada correctamente');
}

/* ===== GENERADORES DE SLIDES ===== */

function createSlide(html, cssClass = '') {
    const container = document.getElementById('slides');
    if (!container) {
        console.error('No se encontró #slides');
        return null;
    }
    
    const div = document.createElement('div');
    div.className = `slide ${cssClass}`;
    div.innerHTML = html;
    container.appendChild(div);
    return div;
}

function slideImage(title, imageUrl) {
    createSlide(`
        <div class="image-content">
            <h2 class="animate-in">${title}</h2>
            <p class="subtitle animate-in" style="animation-delay: 0.2s">Momentos del año</p>
            
            <div class="mt-30 animate-in" style="animation-delay: 0.4s">
                <div class="image-preview-container">
                    <div class="image-preview" style="background-image: url('${imageUrl}')">
                        <div class="image-overlay"></div>
                    </div>
                </div>
            </div>
            
            <div class="image-stats mt-20 animate-in" style="animation-delay: 0.6s">
                
            </div>
        </div>
    `, 'image-slide').style.backgroundImage = `linear-gradient(rgba(15, 15, 28, 0.85), rgba(26, 26, 46, 0.9)), url('${imageUrl}')`;
}

function slideIntro(data) {
    createSlide(`
        <div class="slide-content">
            <p class="subtitle">El año en mensajes</p>
            <h1>Wrapped<br>${data.anio}</h1>
            <div class="mt-30">
                <p class="subtitle">
                    ${data.wrapped.length} amigos, miles de mensajes
                </p>
                <div class="scroll-indicator">
                    ↓
                </div>
            </div>
        </div>
    `, 'intro-slide');
}

function slideTopRanking(data) {
    const tops = data.wrapped.slice(0, 14);
    const rankingHtml = tops.map((user, i) => {
        const medalClass = i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : '';
        const medalIcon = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '#';
        return `
            <div class="ranking-item">
                <div class="rank-number ${medalClass}">${medalIcon}${i > 2 ? i + 1 : ''}</div>
                <div class="rank-info">
                    <div class="rank-name">${user.Autor}</div>
                    <div class="rank-stats">
                        ${user.Mensajes.toLocaleString()} mensajes • ${user.Trasnoches || 0} trasnoches
                    </div>
                </div>
                
            </div>
        `;
    }).join('');

    createSlide(`
        <div class="slide-content">
            <h2>🏆 TOP 10 MENSAJES</h2>
            <p class="subtitle">Los que más hablaron en ${data.anio}</p>
            
            <div class="ranking-container">
                ${rankingHtml}
            </div>
            
            <p class="mt-20 opacity-70">
                Total: ${data.wrapped.reduce((sum, user) => sum + user.Mensajes, 0).toLocaleString()} mensajes
            </p>
        </div>
    `, 'ranking-slide');
}

function slideTopMVP(data) {
    if (!data.mvp?.ranking?.length) {
        createSlide(`
            <div class="slide-content">
                <h2>⭐ TOP 10 MVP</h2>
                <p class="subtitle">Datos de MVP no disponibles</p>
            </div>
        `, 'mvp-slide');
        return;
    }
    
    const topMVP = data.mvp.ranking.slice(0, 10);
    const mvpHtml = topMVP.map((user, i) => {
        const medalClass = i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : '';
        const medalIcon = i === 0 ? '👑' : i === 1 ? '🥈' : i === 2 ? '🥉' : '#';
        return `
            <div class="ranking-item">
                <div class="rank-number ${medalClass}">${medalIcon}${i > 2 ? i + 1 : ''}</div>
                <div class="rank-info">
                    <div class="rank-name">${user.Autor}</div>
                </div>
                <div class="rank-value" style="color: var(--gold);">
                     Score: ${user.Score?.toFixed(1) || '0.0'}
                </div>
            </div>
        `;
    }).join('');

    createSlide(`
        <div class="slide-content">
            <h2>⭐ TOP 5 MVP</h2>
            <p class="subtitle">Los más valiosos del grupo</p>
            
            <div class="ranking-container">
                ${mvpHtml}
            </div>
        </div>
    `, 'mvp-slide');
}

function slideJuntadas(data) {
    const juntadasInfo = {
        "Llull": 17, "Nico Liyi": 2, "Flaco Tano": 0, "Valen": 20,
        "Reni": 11, "Naza": 15, "Jesus": 20, "Coti": 19,
        "Ing. Nahuel": 22, "Biann": 14, "Agus Aguzzi": 10,
        "Ana": 16, "Euge": 18, "Alfon": 5
    };
    
    const entries = Object.entries(juntadasInfo);
    const sorted = entries.sort((a, b) => b[1] - a[1]).slice(0, 14);
    const total = 22;
    
    const juntadasHtml = sorted.map(([nombre, cantidad], i) => {
        const medalClass = i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : '';
        const medalIcon = i === 0 ? '👑' : i === 1 ? '🥈' : i === 2 ? '🥉' : '#';
        return `
            <div class="ranking-item">
                <div class="rank-number ${medalClass}">${medalIcon}${i > 2 ? i + 1 : ''}</div>
                <div class="rank-info">
                    <div class="rank-name">${nombre}</div>
                </div>
                <div class="rank-value" style="color: #FF9A5C;">
                    ${cantidad} ${cantidad === 1 ? 'juntada' : 'juntadas'}
                </div>
            </div>
        `;
    }).join('');
    
    createSlide(`
        <div class="slide-content">
            <h2>🎪 JUNTADAS ${data.anio}</h2>
            <p class="subtitle">Los que más compartieron</p>
            
            <div class="number-display">${total}</div>
            <p class="subtitle">juntadas en total</p>
            
            <div class="ranking-container mt-30">
                ${juntadasHtml}
            </div>
        </div>
    `, 'juntadas-slide');
}

function slideDiaMasActivo(data) {
    if (!data.diaMasActivoGrupo?.diaTop) {
        createSlide(`
            <div class="slide-content">
                <h2>🔥 DÍA RÉCORD</h2>
                <p class="subtitle">Datos no disponibles</p>
            </div>
        `, 'dia-activo-slide');
        return;
    }
    
    const diaTop = data.diaMasActivoGrupo.diaTop;
    const fecha = new Date(diaTop.Fecha);
    const fechaFormateada = fecha.toLocaleDateString('es-ES', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
    
    createSlide(`
        <div class="slide-content">
            <h2>🔥 DÍA RÉCORD</h2>
            <p class="subtitle">El día que no pararon de hablar</p>
            
            <div class="number-display">${diaTop.Mensajes}</div>
            <p class="subtitle">mensajes en un solo día</p>
            
            <div class="mt-30" style="padding: 20px; background: rgba(255, 92, 141, 0.1); border-radius: 15px;">
                <p style="font-size: 1.1rem; margin-bottom: 10px; color: var(--accent);">
                    ${fechaFormateada}
                </p>
                <p class="opacity-70">
                    ¡Eso son ${Math.round(diaTop.Mensajes / 24)} mensajes por hora!
                </p>
            </div>
        </div>
    `, 'dia-activo-slide');
}

function slideTopDiasActivos(data) {
    if (!data.diaMasActivoGrupo?.ranking?.length) {
        createSlide(`
            <div class="slide-content">
                <h2>📅 TOP 5 DÍAS</h2>
                <p class="subtitle">Datos no disponibles</p>
            </div>
        `, 'top-dias-slide');
        return;
    }
    
    const topDias = data.diaMasActivoGrupo.ranking.slice(0, 5);
    const diasHtml = topDias.map((dia, i) => {
        const fecha = new Date(dia.Fecha);
        const fechaCorta = fecha.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
        return `
            <div class="ranking-item">
                <div class="rank-number">#${i + 1}</div>
                <div class="rank-info">
                    <div class="rank-name">${fechaCorta}</div>
                    <div class="rank-stats style="color: #FF9A5C;">${dia.Mensajes} mensajes</div>
                </div>
            </div>
        `;
    }).join('');

    createSlide(`
        <div class="slide-content">
            <h2>📅 TOP 5 DÍAS</h2>
            <p class="subtitle">Los días más activos del año</p>
            
            <div class="ranking-container">
                ${diasHtml}
            </div>
            
            <p class="mt-20 opacity-70">
                Total de días con actividad: ${data.diaMasActivoGrupo.ranking.length}
            </p>
        </div>
    `, 'top-dias-slide');
}

function slideRecordPersonal(data) {
    if (!data.diaMasActivoPorPersona?.length) {
        createSlide(`
            <div class="slide-content">
                <h2>🎯 RÉCORDS PERSONALES</h2>
                <p class="subtitle">Datos no disponibles</p>
            </div>
        `, 'records-slide');
        return;
    }
    
    const records = [...data.diaMasActivoPorPersona]
        .sort((a, b) => b.Mensajes - a.Mensajes)
        .slice(0, 14);
    
    const recordsHtml = records.map((record, i) => {
        const fecha = new Date(record.Fecha);
        const fechaCorta = fecha.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
        return `
            <div class="ranking-item">
                <div class="rank-number">#${i + 1}</div>
                <div class="rank-info">
                    <div class="rank-name">${record.Autor}</div>
                    <div class="rank-stats style="color: #FF9A5C;">${fechaCorta} • ${record.Mensajes} mensajes</div>
                </div>
            </div>
        `;
    }).join('');

    createSlide(`
        <div class="slide-content">
            <h2>🎯 RÉCORDS PERSONALES</h2>
            <p class="subtitle">El mejor día de cada uno</p>
            
            <div class="ranking-container">
                ${recordsHtml}
            </div>
        </div>
    `, 'records-slide');
}

function slideRacha(data) {
    if (!data.racha) {
        createSlide(`
            <div class="slide-content">
                <h2>⚡ RACHA DE FUEGO</h2>
                <p class="subtitle">Datos no disponibles</p>
            </div>
        `, 'racha-slide');
        return;
    }
    
    const r = data.racha;
    const inicio = new Date(r.inicio);
    const fin = new Date(r.fin);
    const inicioFormateado = inicio.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
    const finFormateado = fin.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
    
    createSlide(`
        <div class="slide-content">
            <h2>⚡ RACHA DE FUEGO</h2>
            
            <div class="number-display">${r.dias}</div>
            <p class="subtitle">DÍAS SEGUIDOS ACTIVOS</p>
            
            <div style="background: rgba(255, 92, 141, 0.1); padding: 20px; border-radius: 15px; margin: 30px 0;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 15px;">
                    <div style="text-align: center;">
                        <div class="opacity-70">Inicio</div>
                        <div style="font-size: 1.2rem; font-weight: bold; color: var(--accent);">
                            ${inicioFormateado}
                        </div>
                    </div>
                    <div style="align-self: center; font-size: 1.5rem; opacity: 0.5;">→</div>
                    <div style="text-align: center;">
                        <div class="opacity-70">Fin</div>
                        <div style="font-size: 1.2rem; font-weight: bold; color: var(--primary);">
                            ${finFormateado}
                        </div>
                    </div>
                </div>
                <div style="text-align: center; margin-top: 15px;">
                    <div class="opacity-70">Total en la racha</div>
                    <div style="font-size: 1.5rem; font-weight: bold; color: var(--secondary);">
                        ${r.mensajes} mensajes
                    </div>
                </div>
            </div>
        </div>
    `, 'racha-slide');
}

function slideHeatmapInfo(data) {
    if (!data.heatmap?.length) {
        createSlide(`
            <div class="slide-content">
                <h2>🌡️ ACTIVIDAD ANUAL</h2>
                <p class="subtitle">Datos no disponibles</p>
            </div>
        `, 'heatmap-slide');
        return;
    }
    
    const heatmapStats = {
        totalDias: data.heatmap.length,
        maxMensajes: Math.max(...data.heatmap.map(d => d.mensajes)),
        avgMensajes: Math.round(data.heatmap.reduce((sum, d) => sum + d.mensajes, 0) / data.heatmap.length),
        diasSinMensajes: 365 - data.heatmap.length
    };

    createSlide(`
        <div class="slide-content">
            <h2>🌡️ ACTIVIDAD ANUAL</h2>
            <p class="subtitle">Estadísticas del heatmap</p>
            
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-value">${heatmapStats.totalDias}</div>
                    <div class="stat-label">Días con actividad</div>
                </div>
                
                <div class="stat-card">
                    <div class="stat-value">${heatmapStats.diasSinMensajes}</div>
                    <div class="stat-label">Días en silencio</div>
                </div>
                
                <div class="stat-card">
                    <div class="stat-value">${heatmapStats.maxMensajes}</div>
                    <div class="stat-label">Máximo en un día</div>
                </div>
                
                <div class="stat-card">
                    <div class="stat-value">${heatmapStats.avgMensajes}</div>
                    <div class="stat-label">Promedio por día</div>
                </div>
            </div>
        </div>
    `, 'heatmap-slide');
}

function slideTimelineSemanal(data) {
    if (!data.lineaTiempoSemanal?.length) {
        createSlide(`
            <div class="slide-content">
                <h2>📈 TIMELINE SEMANAL</h2>
                <p class="subtitle">Datos no disponibles</p>
            </div>
        `, 'timeline-slide');
        return;
    }
    
    const timeline = data.lineaTiempoSemanal;
    const semanasActivas = timeline.length;
    const maxSemana = Math.max(...timeline.map(s => s.Mensajes));
    const mejorSemana = timeline.find(s => s.Mensajes === maxSemana);
    
    createSlide(`
        <div class="slide-content">
            <h2>📈 TIMELINE SEMANAL</h2>
            <p class="subtitle">La actividad a lo largo del año</p>
            
            <div class="number-display">${maxSemana}</div>
            <p class="subtitle">
                mensajes en la semana ${mejorSemana?.Semana || 'N/A'}
            </p>
            
            <div class="stats-grid mt-30">
                <div class="stat-card">
                    <div class="stat-value">${semanasActivas}</div>
                    <div class="stat-label">Semanas activas</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">${Math.round(semanasActivas / 52 * 100)}%</div>
                    <div class="stat-label">Del año activo</div>
                </div>
            </div>
        </div>
    `, 'timeline-slide');
}

function slideResumen(data) {
    const totalMensajes = data.wrapped.reduce((sum, user) => sum + user.Mensajes, 0);
    const promedioPorPersona = Math.round(totalMensajes / data.wrapped.length);
    const totalMensajesTrasnoches = data.wrapped.reduce((sum, user) => sum + (user.Trasnoches || 0), 0);
    
    let juntadasInfo = '';
    if (juntadasData) {
        const totalJuntadas = 22;
        juntadasInfo = `
            <div class="mt-20">
                <div class="stat-value">${totalJuntadas}</div>
                <div class="stat-label">Juntadas totales</div>
            </div>
        `;
    }
    
    createSlide(`
        <div class="slide-content">
            <h2>🎊 RESUMEN ${data.anio}</h2>
            
            <div class="mt-30">
                <div class="number-display" style="font-size: 3.5rem;">
                    ${data.resumen.totales.toLocaleString()}
                </div>
                <p class="subtitle">mensajes desde siempre</p>
                
                <div class="mt-20">
                    <div class="number-display" style="font-size: 3.5rem; color: var(--primary);">
                        ${data.resumen.esteAnio.toLocaleString()}
                    </div>
                    <p class="subtitle">mensajes este año</p>
                </div>
                
                ${juntadasInfo}
                
                <div class="stats-grid mt-30">
                    <div class="stat-card">
                        <div class="stat-value">${promedioPorPersona}</div>
                        <div class="stat-label">Promedio por persona</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${totalMensajesTrasnoches.toLocaleString()}</div>
                        <div class="stat-label">Mensajes en trasnoches</div>
                    </div>
                </div>
            </div>
            
            <div class="mt-30" style="padding: 25px; background: rgba(0, 212, 170, 0.1); border-radius: 15px;">
                <p style="font-size: 1.2rem; margin-bottom: 10px; font-weight: bold;">¡Gracias por tantos mensajes!</p>
                <p class="opacity-80">Hasta el Wrapped ${data.anio + 1} 💬🎉</p>
            </div>
        </div>
    `, 'resumen-slide');
}

/* ===== NAVEGACIÓN ===== */
function setupScrollBehavior() {
    // Permitir scroll dentro del ranking sin cambiar slides automáticamente
    document.addEventListener('wheel', (e) => {
        const activeSlide = document.querySelector('.slide.active');
        if (!activeSlide) return;
        
        const rankingContainer = activeSlide.querySelector('.ranking-container');
        
        if (rankingContainer && rankingContainer.scrollHeight > rankingContainer.clientHeight) {
            // Permitir scroll normal dentro del ranking
            e.stopPropagation();
        }
    }, { passive: true });
}

function setupScrollIndicators() {
    document.querySelectorAll('.ranking-container').forEach((container) => {
        if (container.scrollHeight > container.clientHeight + 5) {
            const indicator = document.createElement('div');
            indicator.className = 'scroll-indicator';
            indicator.innerHTML = '↓';
            
            container.parentElement.style.position = 'relative';
            container.parentElement.appendChild(indicator);
            
            let scrollTimeout;
            container.addEventListener('scroll', () => {
                clearTimeout(scrollTimeout);
                
                if (container.scrollTop > 10) {
                    indicator.style.opacity = '0';
                } else {
                    indicator.style.opacity = '0.7';
                }
                
                scrollTimeout = setTimeout(() => {
                    indicator.style.opacity = '0';
                }, 2000);
            });
        }
    });
}

/* ===== INICIALIZACIÓN ===== */
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM cargado, iniciando aplicación...');
    // Iniciar la aplicación
    init();
});