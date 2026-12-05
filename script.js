document.addEventListener("DOMContentLoaded", () => {
  const evEfficiencyInput = document.getElementById("evEfficiency");
  const electricityRateInput = document.getElementById("electricityRate");
  const gasPriceInput = document.getElementById("gasPrice");
  const monthlyMilesInput = document.getElementById("monthlyMiles");
  const gasMpgInput = document.getElementById("gasMpg");
  const chargingLossToggle = document.getElementById("chargingLossToggle");
  const presetButtons = document.querySelectorAll(".preset-btn");

  const equivMpgEl = document.getElementById("equivMpg");
  const effectiveEffSubEl = document.getElementById("effectiveEffSub");
  const costPerMileEl = document.getElementById("costPerMile");
  const gasCostPerMileSubEl = document.getElementById("gasCostPerMileSub");
  const savingsCardEl = document.getElementById("savingsCard");
  const monthlySavingsEl = document.getElementById("monthlySavings");
  const monthlyBreakdownSubEl = document.getElementById("monthlyBreakdownSub");

  const CHARGING_EFFICIENCY = 0.9; // 10% wall-to-wheel charging loss

  function updateActivePreset(currentRate) {
    presetButtons.forEach((btn) => {
      const presetRate = parseFloat(btn.dataset.rate);
      if (Math.abs(presetRate - currentRate) < 0.00001) {
        btn.classList.add("active");
      } else {
        btn.classList.remove("active");
      }
    });
  }

  function calculate() {
    const rawEfficiency = Math.max(
      0.01,
      parseFloat(evEfficiencyInput.value) || 0,
    );
    const electricityRate = Math.max(
      0,
      parseFloat(electricityRateInput.value) || 0,
    );
    const gasPrice = Math.max(0, parseFloat(gasPriceInput.value) || 0);
    const monthlyMiles = Math.max(0, parseFloat(monthlyMilesInput.value) || 0);
    const gasMpg = Math.max(0.1, parseFloat(gasMpgInput.value) || 1);
    const includeLoss = chargingLossToggle.checked;

    const effectiveEfficiency = includeLoss
      ? rawEfficiency * CHARGING_EFFICIENCY
      : rawEfficiency;

    const evCostPerMile = electricityRate / effectiveEfficiency;
    const gasCostPerMile = gasPrice / gasMpg;

    const equivMpg = evCostPerMile > 0 ? gasPrice / evCostPerMile : Infinity;

    const monthlyEvCost = evCostPerMile * monthlyMiles;
    const monthlyGasCost = gasCostPerMile * monthlyMiles;
    const netSavings = monthlyGasCost - monthlyEvCost;

    equivMpgEl.textContent = Number.isFinite(equivMpg)
      ? `${equivMpg.toFixed(1)} MPG`
      : "∞ MPG";
    effectiveEffSubEl.textContent = `Effective: ${effectiveEfficiency.toFixed(2)} mi/kWh`;

    costPerMileEl.textContent = `$${evCostPerMile.toFixed(3)}`;
    gasCostPerMileSubEl.textContent = `Gas car: $${gasCostPerMile.toFixed(3)}/mi`;

    const sign = netSavings >= 0 ? "+" : "-";
    monthlySavingsEl.textContent = `${sign}$${Math.abs(netSavings).toFixed(2)}`;
    monthlyBreakdownSubEl.textContent = `EV: $${monthlyEvCost.toFixed(2)}/mo vs. Gas: $${monthlyGasCost.toFixed(2)}/mo`;

    if (netSavings < 0) {
      savingsCardEl.classList.add("negative");
    } else {
      savingsCardEl.classList.remove("negative");
    }
  }

  presetButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      electricityRateInput.value = btn.dataset.rate;
      updateActivePreset(parseFloat(btn.dataset.rate));
      calculate();
    });
  });

  electricityRateInput.addEventListener("input", () => {
    updateActivePreset(parseFloat(electricityRateInput.value) || 0);
    calculate();
  });

  [evEfficiencyInput, gasPriceInput, monthlyMilesInput, gasMpgInput].forEach(
    (input) => {
      input.addEventListener("input", calculate);
    },
  );

  chargingLossToggle.addEventListener("change", calculate);

  calculate();
});
