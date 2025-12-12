// Variables globales
let periods = 5;
let periodUnit = 'years';
let cashflows = [];
let incomes = [];
let fixedCosts = [];
let variableCosts = [];
let operatingExpenses = [];

// Variables para gráficos
let cashflowChart = null;
let indicatorsChart = null;
let sensitivityChart = null;

// Inicializar la página
document.addEventListener('DOMContentLoaded', function() {
    // Inicializar valores por defecto
    initializeDefaultFlows();
    
    // Inicializar inputs de flujos de caja
    updateCashflowTable();
    
    // Calcular al cargar
    calculateCompleteAnalysis();
    
    // Event listeners
    document.getElementById('calculate').addEventListener('click', calculateCompleteAnalysis);
    document.getElementById('reset').addEventListener('click', resetForm);
    document.getElementById('update-flows').addEventListener('click', updateFlows);
    document.getElementById('export').addEventListener('click', exportReport);
    
    // Actualizar automáticamente cuando cambia la unidad de tiempo
    document.getElementById('period-unit').addEventListener('change', function() {
        periodUnit = this.value;
        updatePeriodHeader();
        updateFlows();
    });
    
    // Actualizar automáticamente cuando cambia el número de períodos
    document.getElementById('period-count').addEventListener('change', function() {
        updatePeriodHeader();
    });
});

// Inicializar flujos por defecto
function initializeDefaultFlows() {
    incomes = [];
    fixedCosts = [];
    variableCosts = [];
    operatingExpenses = [];
    cashflows = [];
    
    for (let i = 0; i < periods; i++) {
        // Valores por defecto para proyectos de ingeniería
        let baseIncome = 50000;
        let baseFixedCost = 15000;
        let baseVariableCost = 10000;
        let baseOperatingExpense = 5000;
        
        // Ajustar según unidad de tiempo
        if (periodUnit === 'months') {
            baseIncome = 5000;
            baseFixedCost = 1500;
            baseVariableCost = 1000;
            baseOperatingExpense = 500;
        } else if (periodUnit === 'days') {
            baseIncome = 200;
            baseFixedCost = 60;
            baseVariableCost = 40;
            baseOperatingExpense = 20;
        }
        
        // Aplicar crecimiento gradual
        let growthFactor = 1 + (i * 0.1);
        
        incomes.push(Math.round(baseIncome * growthFactor));
        fixedCosts.push(Math.round(baseFixedCost));
        variableCosts.push(Math.round(baseVariableCost * growthFactor * 0.8));
        operatingExpenses.push(Math.round(baseOperatingExpense));
        cashflows.push(incomes[i] - fixedCosts[i] - variableCosts[i] - operatingExpenses[i]);
    }
}

// Obtener texto de la unidad de período
function getPeriodUnitText(unit) {
    switch(unit) {
        case 'years': return 'Años';
        case 'months': return 'Meses';
        case 'days': return 'Días';
        default: return 'Períodos';
    }
}

// Actualizar encabezado de período
function updatePeriodHeader() {
    const unitText = getPeriodUnitText(periodUnit);
    document.getElementById('period-header').textContent = `Período (${unitText})`;
}

// Actualizar flujos
function updateFlows() {
    periods = parseInt(document.getElementById('period-count').value) || 5;
    if (periods < 1) periods = 1;
    if (periods > 20) periods = 20;
    
    periodUnit = document.getElementById('period-unit').value;
    
    initializeDefaultFlows();
    updateCashflowTable();
    updatePeriodHeader();
}

// Actualizar la tabla de flujos de caja
function updateCashflowTable() {
    const container = document.getElementById('cashflow-inputs');
    container.innerHTML = '';
    
    // Crear filas para cada período
    for (let i = 0; i < periods; i++) {
        const row = document.createElement('tr');
        const periodLabel = periodUnit === 'years' ? `Año ${i + 1}` : 
                          periodUnit === 'months' ? `Mes ${i + 1}` : 
                          `Día ${i + 1}`;
        
        row.innerHTML = `
            <td>${periodLabel}</td>
            <td><input type="number" class="income-input" value="${incomes[i]}" data-index="${i}" min="0" step="100"></td>
            <td><input type="number" class="fixed-cost-input" value="${fixedCosts[i]}" data-index="${i}" min="0" step="10"></td>
            <td><input type="number" class="variable-cost-input" value="${variableCosts[i]}" data-index="${i}" min="0" step="10"></td>
            <td><input type="number" class="operating-expense-input" value="${operatingExpenses[i]}" data-index="${i}" min="0" step="10"></td>
            <td><input type="number" class="cashflow-output" value="${cashflows[i]}" data-index="${i}" disabled></td>
        `;
        
        container.appendChild(row);
    }
    
    // Añadir event listeners a los inputs
    document.querySelectorAll('.income-input').forEach(input => {
        input.addEventListener('input', function() {
            const index = parseInt(this.dataset.index);
            incomes[index] = parseFloat(this.value) || 0;
            updateCashflowAtIndex(index);
        });
    });
    
    document.querySelectorAll('.fixed-cost-input').forEach(input => {
        input.addEventListener('input', function() {
            const index = parseInt(this.dataset.index);
            fixedCosts[index] = parseFloat(this.value) || 0;
            updateCashflowAtIndex(index);
        });
    });
    
    document.querySelectorAll('.variable-cost-input').forEach(input => {
        input.addEventListener('input', function() {
            const index = parseInt(this.dataset.index);
            variableCosts[index] = parseFloat(this.value) || 0;
            updateCashflowAtIndex(index);
        });
    });
    
    document.querySelectorAll('.operating-expense-input').forEach(input => {
        input.addEventListener('input', function() {
            const index = parseInt(this.dataset.index);
            operatingExpenses[index] = parseFloat(this.value) || 0;
            updateCashflowAtIndex(index);
        });
    });
}

// Actualizar el flujo de caja en un índice específico
function updateCashflowAtIndex(index) {
    cashflows[index] = incomes[index] - fixedCosts[index] - variableCosts[index] - operatingExpenses[index];
    const outputField = document.querySelector(`.cashflow-output[data-index="${index}"]`);
    if (outputField) {
        outputField.value = cashflows[index];
    }
}

// Convertir tasa anual a tasa por período según unidad
function getPeriodDiscountRate(annualRate) {
    switch(periodUnit) {
        case 'years':
            return annualRate / 100;
        case 'months':
            return annualRate / 100 / 12;
        case 'days':
            return annualRate / 100 / 365;
        default:
            return annualRate / 100;
    }
}

// Calcular análisis completo
function calculateCompleteAnalysis() {
    // Obtener valores de los inputs
    const initialInvestment = parseFloat(document.getElementById('initial-investment').value) || 0;
    const annualDiscountRate = parseFloat(document.getElementById('discount-rate').value) || 0;
    const periodDiscountRate = getPeriodDiscountRate(annualDiscountRate);
    
    // Actualizar resumen de inversión
    document.getElementById('total-investment').textContent = formatCurrency(initialInvestment);
    
    // Calcular indicadores
    const van = calculateVAN(initialInvestment, periodDiscountRate, cashflows);
    const tir = calculateTIR(initialInvestment, cashflows, periodUnit);
    const bcRatio = calculateBCRatio(initialInvestment, periodDiscountRate, cashflows);
    const ir = calculateIR(initialInvestment, van);
    const pri = calculatePRI(initialInvestment, cashflows);
    const roi = calculateROI(initialInvestment, cashflows);
    
    // Mostrar resultados
    displayResults(van, tir, bcRatio, ir, pri, roi, annualDiscountRate);
    
    // Generar gráficos
    generateCharts(van, tir, bcRatio, ir, roi, annualDiscountRate);
    
    // Calcular análisis de sensibilidad básico
    calculateSensitivity();
}

// Cálculo de indicadores
function calculateVAN(investment, periodRate, cashflows) {
    let pv = 0;
    for (let i = 0; i < cashflows.length; i++) {
        pv += cashflows[i] / Math.pow(1 + periodRate, i + 1);
    }
    return pv - investment;
}

function calculateTIR(investment, cashflows, unit) {
    function vanWithRate(rate) {
        let pv = 0;
        for (let i = 0; i < cashflows.length; i++) {
            pv += cashflows[i] / Math.pow(1 + rate, i + 1);
        }
        return pv - investment;
    }
    
    let lowRate = 0;
    let highRate = 5;
    let midRate = 0;
    
    for (let i = 0; i < 100; i++) {
        midRate = (lowRate + highRate) / 2;
        let vanAtMid = vanWithRate(midRate);
        
        if (Math.abs(vanAtMid) < 0.0001) break;
        
        if (vanAtMid > 0) {
            lowRate = midRate;
        } else {
            highRate = midRate;
        }
    }
    
    let annualTIR = midRate;
    if (unit === 'months') {
        annualTIR = Math.pow(1 + midRate, 12) - 1;
    } else if (unit === 'days') {
        annualTIR = Math.pow(1 + midRate, 365) - 1;
    }
    
    return annualTIR * 100;
}

function calculateBCRatio(investment, periodRate, cashflows) {
    let benefitPV = 0;
    let costPV = investment;
    
    for (let i = 0; i < cashflows.length; i++) {
        if (cashflows[i] > 0) {
            benefitPV += cashflows[i] / Math.pow(1 + periodRate, i + 1);
        }
    }
    
    return benefitPV / costPV;
}

function calculateIR(investment, van) {
    return (van + investment) / investment;
}

function calculatePRI(investment, cashflows) {
    let accumulated = 0;
    let pri = 0;
    
    for (let i = 0; i < cashflows.length; i++) {
        accumulated += cashflows[i];
        if (accumulated >= investment) {
            const fraction = (investment - (accumulated - cashflows[i])) / cashflows[i];
            pri = i + fraction;
            break;
        }
    }
    
    if (accumulated < investment) {
        return "No recuperado";
    }
    
    return pri.toFixed(2) + ' ' + getPeriodUnitText(periodUnit).toLowerCase();
}

function calculateROI(investment, cashflows) {
    const totalCashflow = cashflows.reduce((sum, val) => sum + val, 0);
    return ((totalCashflow - investment) / investment) * 100;
}

// Mostrar resultados con análisis detallado
function displayResults(van, tir, bcRatio, ir, pri, roi, annualDiscountRate) {
    // Formatear y mostrar valores
    document.getElementById('van-result').textContent = formatCurrency(van);
    document.getElementById('tir-result').textContent = tir.toFixed(2) + '%';
    document.getElementById('bc-result').textContent = bcRatio.toFixed(2);
    document.getElementById('ir-result').textContent = ir.toFixed(2);
    document.getElementById('pri-result').textContent = pri;
    document.getElementById('roi-result').textContent = roi.toFixed(2) + '%';
    
    // Actualizar resumen
    document.getElementById('total-van').textContent = formatCurrency(van);
    document.getElementById('total-tir').textContent = tir.toFixed(2) + '%';
    document.getElementById('total-pri').textContent = pri;
    
    // Análisis de decisión detallado
    let decision = '';
    let decisionColor = '';
    let projectRating = '';
    let justification = '';
    
    // Sistema de calificación ponderado
    let score = 0;
    let maxScore = 5;
    
    if (van > 0) score++;
    if (tir > annualDiscountRate) score++;
    if (bcRatio > 1) score++;
    if (ir > 1) score++;
    if (roi > 15) score++;
    
    const ratingPercentage = (score / maxScore) * 100;
    
    if (ratingPercentage >= 80) {
        decision = 'PROYECTO ALTAMENTE RECOMENDADO';
        decisionColor = '#27ae60';
        projectRating = 'Excelente (A)';
        justification = 'El proyecto cumple con todos los criterios de evaluación financiera. Alta rentabilidad y bajo riesgo.';
    } else if (ratingPercentage >= 60) {
        decision = 'PROYECTO RECOMENDADO';
        decisionColor = '#3498db';
        projectRating = 'Bueno (B)';
        justification = 'El proyecto cumple con la mayoría de los criterios. Rentabilidad aceptable.';
    } else if (ratingPercentage >= 40) {
        decision = 'PROYECTO CONDICIONALMENTE RECOMENDADO';
        decisionColor = '#f39c12';
        projectRating = 'Regular (C)';
        justification = 'El proyecto presenta algunos indicadores positivos pero requiere ajustes.';
    } else {
        decision = 'PROYECTO NO RECOMENDADO';
        decisionColor = '#e74c3c';
        projectRating = 'Deficiente (D)';
        justification = 'El proyecto no cumple con los criterios mínimos de rentabilidad.';
    }
    
    // Actualizar sección de decisión
    const decisionSection = document.getElementById('decision-section');
    decisionSection.style.background = `linear-gradient(135deg, ${decisionColor}, ${adjustColor(decisionColor, -20)})`;
    document.getElementById('decision-title').textContent = decision;
    document.getElementById('project-rating').textContent = projectRating;
    document.getElementById('project-justification').textContent = justification;
    document.getElementById('decision-description').innerHTML = `
        <p><strong>Calificación:</strong> ${projectRating} (${score}/${maxScore} criterios cumplidos)</p>
        <p><strong>Justificación:</strong> ${justification}</p>
        <p><strong>Análisis detallado:</strong> VAN=${formatCurrency(van)}, TIR=${tir.toFixed(2)}%, B/C=${bcRatio.toFixed(2)}, ROI=${roi.toFixed(2)}%</p>
    `;
}

// Análisis de Sensibilidad
function calculateSensitivity() {
    const initialInvestment = parseFloat(document.getElementById('initial-investment').value) || 0;
    const baseAnnualRate = parseFloat(document.getElementById('discount-rate').value) || 0;
    const variation = parseFloat(document.getElementById('sensitivity-rate').value) || 0;
    const periodDiscountRate = getPeriodDiscountRate(baseAnnualRate);
    
    const baseVAN = calculateVAN(initialInvestment, periodDiscountRate, cashflows);
    
    // Calcular VAN con variaciones
    const rateUp = getPeriodDiscountRate(baseAnnualRate + variation);
    const rateDown = getPeriodDiscountRate(baseAnnualRate - variation);
    
    const vanUp = calculateVAN(initialInvestment, rateUp, cashflows);
    const vanDown = calculateVAN(initialInvestment, rateDown, cashflows);
    
    const resultsDiv = document.getElementById('sensitivity-results');
    resultsDiv.innerHTML = `
        <div class="formula-box" style="margin-top: 10px;">
            <p><strong>VAN Base:</strong> ${formatCurrency(baseVAN)}</p>
            <p><strong>VAN (+${variation}% tasa):</strong> ${formatCurrency(vanUp)} (Δ: ${formatCurrency(vanUp - baseVAN)})</p>
            <p><strong>VAN (-${variation}% tasa):</strong> ${formatCurrency(vanDown)} (Δ: ${formatCurrency(vanDown - baseVAN)})</p>
            <p><strong>Sensibilidad:</strong> ${(((vanUp - vanDown) / (2 * baseVAN)) * 100).toFixed(2)}%</p>
        </div>
    `;
    
    // Actualizar gráfico de sensibilidad
    updateSensitivityChart(baseVAN, vanUp, vanDown, variation);
}

function calculateInvestmentSensitivity() {
    const initialInvestment = parseFloat(document.getElementById('initial-investment').value) || 0;
    const variation = parseFloat(document.getElementById('sensitivity-investment').value) || 0;
    const annualDiscountRate = parseFloat(document.getElementById('discount-rate').value) || 0;
    const periodDiscountRate = getPeriodDiscountRate(annualDiscountRate);
    
    const investmentUp = initialInvestment * (1 + variation/100);
    const investmentDown = initialInvestment * (1 - variation/100);
    
    const baseVAN = calculateVAN(initialInvestment, periodDiscountRate, cashflows);
    const vanUp = calculateVAN(investmentUp, periodDiscountRate, cashflows);
    const vanDown = calculateVAN(investmentDown, periodDiscountRate, cashflows);
    
    const resultsDiv = document.getElementById('investment-sensitivity-results');
    resultsDiv.innerHTML = `
        <div class="formula-box" style="margin-top: 10px;">
            <p><strong>VAN Base:</strong> ${formatCurrency(baseVAN)}</p>
            <p><strong>VAN (+${variation}% inversión):</strong> ${formatCurrency(vanUp)} (Δ: ${formatCurrency(vanUp - baseVAN)})</p>
            <p><strong>VAN (-${variation}% inversión):</strong> ${formatCurrency(vanDown)} (Δ: ${formatCurrency(vanDown - baseVAN)})</p>
            <p><strong>Sensibilidad:</strong> ${(((vanUp - vanDown) / (2 * baseVAN)) * 100).toFixed(2)}%</p>
        </div>
    `;
}

function calculateBreakEven() {
    const periodsForBreakEven = parseInt(document.getElementById('break-even-periods').value) || 3;
    const resultsDiv = document.getElementById('break-even-results');
    
    if (periodsForBreakEven > periods) {
        resultsDiv.innerHTML = `<div class="formula-box" style="margin-top: 10px; color: #d32f2f;">
            <p>El período de equilibrio no puede ser mayor al total de períodos (${periods})</p>
        </div>`;
        return;
    }
    
    // Calcular flujo necesario para equilibrio en el período especificado
    const initialInvestment = parseFloat(document.getElementById('initial-investment').value) || 0;
    const annualDiscountRate = parseFloat(document.getElementById('discount-rate').value) || 0;
    const periodDiscountRate = getPeriodDiscountRate(annualDiscountRate);
    
    // Flujo constante necesario para recuperar inversión en n períodos
    const flowNeeded = initialInvestment * periodDiscountRate / (1 - Math.pow(1 + periodDiscountRate, -periodsForBreakEven));
    
    resultsDiv.innerHTML = `
        <div class="formula-box" style="margin-top: 10px;">
            <p><strong>Para recuperar la inversión en ${periodsForBreakEven} ${getPeriodUnitText(periodUnit).toLowerCase()}:</strong></p>
            <p>Se necesitan flujos constantes de: <strong>${formatCurrency(flowNeeded)}</strong> por período</p>
            <p>Flujo actual promedio: <strong>${formatCurrency(cashflows.reduce((a,b) => a + b, 0) / periods)}</strong></p>
            <p>Diferencia: <strong>${formatCurrency(flowNeeded - (cashflows.reduce((a,b) => a + b, 0) / periods))}</strong></p>
        </div>
    `;
}

// Exportar reporte
function exportReport() {
    const projectName = document.getElementById('project-name').value;
    const projectCode = document.getElementById('project-code').value;
    const engineer = document.getElementById('project-engineer').value;
    const date = document.getElementById('project-date').value;
    const description = document.getElementById('project-description').value;
    
    // Obtener valores actuales
    const van = document.getElementById('van-result').textContent;
    const tir = document.getElementById('tir-result').textContent;
    const bc = document.getElementById('bc-result').textContent;
    const ir = document.getElementById('ir-result').textContent;
    const pri = document.getElementById('pri-result').textContent;
    const roi = document.getElementById('roi-result').textContent;
    const decision = document.getElementById('decision-title').textContent;
    const rating = document.getElementById('project-rating').textContent;
    const justification = document.getElementById('project-justification').textContent;
    
    const report = `INFORME DE EVALUACIÓN DE PROYECTO DE INGENIERÍA
================================================

INFORMACIÓN DEL PROYECTO
------------------------
Proyecto: ${projectName}
Código: ${projectCode}
Responsable: ${engineer}
Fecha de Análisis: ${date}
Descripción: ${description}

PARÁMETROS DEL ANÁLISIS
-----------------------
Inversión Inicial: ${document.getElementById('total-investment').textContent}
Tasa de Descuento: ${document.getElementById('discount-rate').value}% anual
Períodos: ${periods} ${getPeriodUnitText(periodUnit)}
Unidad de Tiempo: ${getPeriodUnitText(periodUnit)}

RESULTADOS FINANCIEROS
----------------------
Valor Actual Neto (VAN): ${van}
Tasa Interna de Retorno (TIR): ${tir}
Relación Beneficio/Costo (B/C): ${bc}
Índice de Rentabilidad (IR): ${ir}
Período de Recuperación (PRI): ${pri}
Retorno de Inversión (ROI): ${roi}

RECOMENDACIÓN FINAL
-------------------
${decision}
Calificación: ${rating}
Justificación: ${justification}

FLUJOS DE CAJA DETALLADOS
-------------------------
${generateCashflowTableText()}

ANÁLISIS DE SENSIBILIDAD
------------------------
${document.getElementById('sensitivity-results')?.innerText || 'No calculado'}

OBSERVACIONES
-------------
Este reporte fue generado automáticamente por la Herramienta de Análisis Financiero
de Proyectos de Ingeniería. Los resultados deben ser interpretados por un profesional
calificado considerando todos los factores técnicos y de mercado.

---
© 2023 Herramienta Académica para Preparación de Proyectos de Ingeniería`;
    
    // Crear archivo para descargar
    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Reporte_${projectCode.replace(/[^a-zA-Z0-9]/g, '_')}_${date}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    alert(`Reporte "${projectCode}" exportado exitosamente`);
}

function generateCashflowTableText() {
    let tableText = 'Período\tIngresos\tCostos Fijos\tCostos Variables\tGastos Op.\tFlujo Neto\n';
    tableText += '-------\t--------\t------------\t--------------\t----------\t----------\n';
    
    for (let i = 0; i < periods; i++) {
        const periodLabel = periodUnit === 'years' ? `Año ${i + 1}` : 
                          periodUnit === 'months' ? `Mes ${i + 1}` : 
                          `Día ${i + 1}`;
        
        tableText += `${periodLabel}\t${formatCurrencyNoSymbol(incomes[i])}\t${formatCurrencyNoSymbol(fixedCosts[i])}\t${formatCurrencyNoSymbol(variableCosts[i])}\t${formatCurrencyNoSymbol(operatingExpenses[i])}\t${formatCurrencyNoSymbol(cashflows[i])}\n`;
    }
    
    // Totales
    const totalIncome = incomes.reduce((a, b) => a + b, 0);
    const totalFixed = fixedCosts.reduce((a, b) => a + b, 0);
    const totalVariable = variableCosts.reduce((a, b) => a + b, 0);
    const totalOperating = operatingExpenses.reduce((a, b) => a + b, 0);
    const totalCashflowSum = cashflows.reduce((a, b) => a + b, 0);
    
    tableText += `\nTOTAL\t${formatCurrencyNoSymbol(totalIncome)}\t${formatCurrencyNoSymbol(totalFixed)}\t${formatCurrencyNoSymbol(totalVariable)}\t${formatCurrencyNoSymbol(totalOperating)}\t${formatCurrencyNoSymbol(totalCashflowSum)}`;
    
    return tableText;
}

// Generar gráficos
function generateCharts(van, tir, bcRatio, ir, roi, annualDiscountRate) {
    generateCashflowChart();
    generateIndicatorsChart(van, tir, bcRatio, ir, roi);
    generateSensitivityChart(van, annualDiscountRate);
}

function generateCashflowChart() {
    const ctx = document.getElementById('cashflow-chart').getContext('2d');
    
    // Destruir gráfico anterior si existe
    if (cashflowChart) {
        cashflowChart.destroy();
    }
    
    const labels = [];
    for (let i = 0; i < periods; i++) {
        if (periodUnit === 'years') {
            labels.push(`Año ${i + 1}`);
        } else if (periodUnit === 'months') {
            labels.push(`Mes ${i + 1}`);
        } else {
            labels.push(`Día ${i + 1}`);
        }
    }
    
    cashflowChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Ingresos',
                    data: incomes,
                    backgroundColor: 'rgba(40, 167, 69, 0.7)',
                    borderColor: 'rgb(40, 167, 69)',
                    borderWidth: 1
                },
                {
                    label: 'Costos Totales',
                    data: fixedCosts.map((fc, i) => fc + variableCosts[i] + operatingExpenses[i]),
                    backgroundColor: 'rgba(220, 53, 69, 0.7)',
                    borderColor: 'rgb(220, 53, 69)',
                    borderWidth: 1
                },
                {
                    label: 'Flujo Neto',
                    data: cashflows,
                    backgroundColor: 'rgba(0, 123, 255, 0.7)',
                    borderColor: 'rgb(0, 123, 255)',
                    borderWidth: 1,
                    type: 'line',
                    fill: false
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: `Flujos de Caja por ${getPeriodUnitText(periodUnit)}`,
                    font: { size: 16 }
                },
                legend: {
                    position: 'bottom'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Valor ($)'
                    }
                }
            }
        }
    });
}

function generateIndicatorsChart(van, tir, bcRatio, ir, roi) {
    const ctx = document.getElementById('indicators-chart').getContext('2d');
    
    // Destruir gráfico anterior si existe
    if (indicatorsChart) {
        indicatorsChart.destroy();
    }
    
    indicatorsChart = new Chart(ctx, {
        type: 'radar',
        data: {
            labels: ['VAN', 'TIR', 'B/C', 'IR', 'ROI'],
            datasets: [{
                label: 'Indicadores Normalizados',
                data: [
                    normalizeValue(van, -100000, 100000),
                    normalizeValue(tir, 0, 50),
                    normalizeValue(bcRatio, 0, 3),
                    normalizeValue(ir, 0, 3),
                    normalizeValue(roi, -50, 100)
                ],
                backgroundColor: 'rgba(54, 162, 235, 0.2)',
                borderColor: 'rgb(54, 162, 235)',
                pointBackgroundColor: 'rgb(54, 162, 235)',
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: 'rgb(54, 162, 235)'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Comparación de Indicadores Financieros',
                    font: { size: 16 }
                },
                legend: {
                    display: true
                }
            },
            scales: {
                r: {
                    beginAtZero: true,
                    min: 0,
                    max: 1,
                    ticks: {
                        display: false
                    }
                }
            }
        }
    });
}

function updateSensitivityChart(baseVAN, vanUp, vanDown, variation) {
    const ctx = document.getElementById('sensitivity-chart').getContext('2d');
    
    // Destruir gráfico anterior si existe
    if (sensitivityChart) {
        sensitivityChart.destroy();
    }
    
    sensitivityChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: [`-${variation}%`, 'Base', `+${variation}%`],
            datasets: [{
                label: 'Valor del VAN',
                data: [vanDown, baseVAN, vanUp],
                backgroundColor: [
                    vanDown < 0 ? 'rgba(220, 53, 69, 0.7)' : 'rgba(40, 167, 69, 0.7)',
                    baseVAN < 0 ? 'rgba(220, 53, 69, 0.7)' : 'rgba(40, 167, 69, 0.7)',
                    vanUp < 0 ? 'rgba(220, 53, 69, 0.7)' : 'rgba(40, 167, 69, 0.7)'
                ],
                borderColor: [
                    vanDown < 0 ? 'rgb(220, 53, 69)' : 'rgb(40, 167, 69)',
                    baseVAN < 0 ? 'rgb(220, 53, 69)' : 'rgb(40, 167, 69)',
                    vanUp < 0 ? 'rgb(220, 53, 69)' : 'rgb(40, 167, 69)'
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: `Sensibilidad del VAN a Variaciones en la Tasa de Descuento`,
                    font: { size: 16 }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Valor del VAN ($)'
                    }
                }
            }
        }
    });
}

function generateSensitivityChart(van, annualDiscountRate) {
    const ctx = document.getElementById('sensitivity-chart').getContext('2d');
    
    // Datos para el gráfico inicial
    const initialInvestment = parseFloat(document.getElementById('initial-investment').value) || 0;
    const variation = 2; // 2% por defecto
    
    const rateDown = getPeriodDiscountRate(annualDiscountRate - variation);
    const rateBase = getPeriodDiscountRate(annualDiscountRate);
    const rateUp = getPeriodDiscountRate(annualDiscountRate + variation);
    
    const vanDown = calculateVAN(initialInvestment, rateDown, cashflows);
    const vanBase = van;
    const vanUp = calculateVAN(initialInvestment, rateUp, cashflows);
    
    // Destruir gráfico anterior si existe
    if (sensitivityChart) {
        sensitivityChart.destroy();
    }
    
    sensitivityChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: [`${annualDiscountRate - variation}%`, `${annualDiscountRate}%`, `${annualDiscountRate + variation}%`],
            datasets: [{
                label: 'Valor del VAN',
                data: [vanDown, vanBase, vanUp],
                backgroundColor: [
                    vanDown < 0 ? 'rgba(220, 53, 69, 0.7)' : 'rgba(40, 167, 69, 0.7)',
                    vanBase < 0 ? 'rgba(220, 53, 69, 0.7)' : 'rgba(40, 167, 69, 0.7)',
                    vanUp < 0 ? 'rgba(220, 53, 69, 0.7)' : 'rgba(40, 167, 69, 0.7)'
                ],
                borderColor: [
                    vanDown < 0 ? 'rgb(220, 53, 69)' : 'rgb(40, 167, 69)',
                    vanBase < 0 ? 'rgb(220, 53, 69)' : 'rgb(40, 167, 69)',
                    vanUp < 0 ? 'rgb(220, 53, 69)' : 'rgb(40, 167, 69)'
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: `Sensibilidad del VAN a Variaciones en la Tasa de Descuento`,
                    font: { size: 16 }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Valor del VAN ($)'
                    }
                }
            }
        }
    });
}

// Funciones auxiliares
function normalizeValue(value, min, max) {
    return Math.max(0, Math.min(1, (value - min) / (max - min)));
}

function formatCurrency(value) {
    const num = parseFloat(value) || 0;
    const sign = num < 0 ? '-$' : '$';
    const absValue = Math.abs(num);
    return sign + absValue.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,');
}

function formatCurrencyNoSymbol(value) {
    const num = parseFloat(value) || 0;
    const absValue = Math.abs(num);
    return absValue.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,');
}

function adjustColor(color, amount) {
    let usePound = false;
    if (color[0] === "#") {
        color = color.slice(1);
        usePound = true;
    }
    const num = parseInt(color, 16);
    let r = (num >> 16) + amount;
    let g = ((num >> 8) & 0x00FF) + amount;
    let b = (num & 0x0000FF) + amount;
    r = Math.min(Math.max(0, r), 255);
    g = Math.min(Math.max(0, g), 255);
    b = Math.min(Math.max(0, b), 255);
    return (usePound ? "#" : "") + (b | (g << 8) | (r << 16)).toString(16).padStart(6, '0');
}

// Reiniciar formulario
function resetForm() {
    document.getElementById('initial-investment').value = 150000;
    document.getElementById('discount-rate').value = 12;
    document.getElementById('period-count').value = 5;
    document.getElementById('period-unit').value = 'years';
    document.getElementById('project-name').value = 'Proyecto de Inversión en Infraestructura';
    document.getElementById('project-code').value = 'PROY-ING-2023-001';
    document.getElementById('project-engineer').value = 'Ing. Juan Pérez';
    document.getElementById('project-date').value = '2023-11-15';
    document.getElementById('project-description').value = 'Proyecto de inversión en infraestructura tecnológica para optimización de procesos productivos.';
    
    periods = 5;
    periodUnit = 'years';
    initializeDefaultFlows();
    updateCashflowTable();
    updatePeriodHeader();
    calculateCompleteAnalysis();
    
    alert('Formulario reiniciado a valores académicos predeterminados');
}