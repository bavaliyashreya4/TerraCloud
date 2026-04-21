document.addEventListener('DOMContentLoaded', () => {
    // ---- Navigation Logic ----
    const navBtns = document.querySelectorAll('.nav-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all
            navBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(tc => tc.classList.remove('active'));

            // Add active to clicked and corresponding tab
            btn.classList.add('active');
            const targetId = btn.getAttribute('data-target');
            document.getElementById(targetId).classList.add('active');
        });
    });

    // ---- Utility functions ----
    function formatCurrency(num) {
        return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    // ---- TAB 1: Cloud Cost Modeler Logic ----
    const instancesEl = document.getElementById('instances');
    const hoursEl = document.getElementById('hours');
    const storageEl = document.getElementById('storage');
    const egressEl = document.getElementById('egress');

    const instancesVal = document.getElementById('instances-val');
    const hoursVal = document.getElementById('hours-val');
    const storageVal = document.getElementById('storage-val');
    const egressVal = document.getElementById('egress-val');

    const totalCostEl = document.getElementById('total-cost');
    const costComputeEl = document.getElementById('cost-compute');
    const costStorageEl = document.getElementById('cost-storage');
    const costEgressEl = document.getElementById('cost-egress');

    function calculateCost() {
        const instances = parseInt(instancesEl.value);
        const hours = parseFloat(hoursEl.value);
        const storage = parseInt(storageEl.value);
        const egress = parseInt(egressEl.value);

        // Update displays
        instancesVal.textContent = instances;
        hoursVal.textContent = hours.toFixed(1);
        storageVal.textContent = storage;
        egressVal.textContent = egress;

        // Realistic constants matching report
        const HOURLY_RATE = 0.05; // $0.05 per hour per instance
        const STORAGE_RATE = 0.023; // $0.023 per GB
        const EGRESS_RATE = 0.09; // $0.09 per GB after 100GB free tier

        let computeCost = instances * hours * HOURLY_RATE;
        let storageCost = storage * STORAGE_RATE;
        
        // Egress - first 100 GB is free
        let billableEgress = Math.max(0, egress - 100);
        let egressCost = billableEgress * EGRESS_RATE;

        let total = computeCost + storageCost + egressCost;

        // Render values
        totalCostEl.textContent = formatCurrency(total);
        costComputeEl.textContent = `$${formatCurrency(computeCost)}`;
        costStorageEl.textContent = `$${formatCurrency(storageCost)}`;
        costEgressEl.textContent = `$${formatCurrency(egressCost)}`;
    }

    [instancesEl, hoursEl, storageEl, egressEl].forEach(el => {
        el.addEventListener('input', calculateCost);
    });
    calculateCost(); // Initial Run

    // ---- TAB 2: AI Token Carbon Calculator Logic ----
    const modelSizeEl = document.getElementById('model-size');
    const tokensEl = document.getElementById('tokens');
    const tokensVal = document.getElementById('tokens-val');
    const greenEnergyEl = document.getElementById('green-energy');

    const energyKwhEl = document.getElementById('energy-kwh');
    const carbonGco2eEl = document.getElementById('carbon-gco2e');
    const optInsightEl = document.getElementById('opt-savings');

    function calculateCarbon() {
        const modelSize = parseInt(modelSizeEl.value); // billions of parameters
        const tokensMillion = parseInt(tokensEl.value);
        const isGreen = greenEnergyEl.checked;

        // Update display
        tokensVal.textContent = tokensMillion;

        // Abstracted Energy Calculation Model
        // Assumption: Larger models take exponentially more energy per token.
        // Base metric: processing 1 million tokens on an 8B model ~ 0.5 kWh
        let baseKwhPerMillion = (modelSize / 8) * 0.5;
        let totalKwh = baseKwhPerMillion * tokensMillion;
        
        // Carbon intensity (gCO2e per kWh)
        // Standard grid average ~ 400 gCO2e/kWh. Green energy region ~ 50 gCO2e/kWh
        let carbonIntensity = isGreen ? 50 : 400; 

        let totalCarbon = (totalKwh * carbonIntensity) / 1000; // convert to kgCO2e

        // Render values
        energyKwhEl.textContent = totalKwh.toLocaleString(undefined, {maximumFractionDigits: 1});
        carbonGco2eEl.textContent = totalCarbon.toLocaleString(undefined, {maximumFractionDigits: 1});

        // Optimization logic: if 30% of traffic went to an 8B model instead
        let optTokens = tokensMillion * 0.3;
        let optOrigKwh = baseKwhPerMillion * optTokens;
        let optSmallKwh = 0.5 * optTokens; // 8B model energy for that 30% traffic
        let savingsKwh = optOrigKwh - optSmallKwh;
        let savingsCarbon = (savingsKwh * carbonIntensity) / 1000;

        // Only show meaningful savings if currently on a larger model
        if(modelSize > 8 && savingsCarbon > 0) {
            optInsightEl.textContent = `${savingsCarbon.toLocaleString(undefined, {maximumFractionDigits: 1})} kgCO₂e`;
        } else {
            optInsightEl.textContent = `0 kgCO₂e (Already optimized)`;
        }
    }

    [modelSizeEl, tokensEl, greenEnergyEl].forEach(el => {
        el.addEventListener('input', calculateCarbon);
    });
    calculateCarbon(); // Initial Run
});
