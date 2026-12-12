import { simulateInkbird } from './mock-inkbird.mjs';
let step = 0;
const scenario = document.getElementById('scenario');
function render() {
  const reading = simulateInkbird({step, scenario:scenario.value});
  document.getElementById('temperature').textContent = reading.online ? reading.temperature.toFixed(1) + ' °C' : 'Geen meting';
  document.getElementById('status').textContent = 'SIMULATIE · ' + ({normal:'Normaal',high:'Testalarm: te warm',low:'Testalarm: te koud',offline:'Testalarm: verbinding weg'})[scenario.value];
}
scenario.addEventListener('change', render);
document.getElementById('next').addEventListener('click', () => {step++;render();});
render();
