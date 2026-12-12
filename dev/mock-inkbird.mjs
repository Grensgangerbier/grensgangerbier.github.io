// Pure simulation: no network, credentials, timers or hardware access.
export function simulateInkbird({ step = 0, target = 20, scenario = 'normal' } = {}) {
  if (!Number.isSafeInteger(step) || step < 0 || !Number.isFinite(target)) throw new TypeError('Invalid simulation input');
  if (!['normal', 'high', 'low', 'offline'].includes(scenario)) throw new TypeError('Unknown scenario');
  const temperature = scenario === 'offline' ? null : Math.round((target + (scenario === 'high' ? 5 : scenario === 'low' ? -5 : Math.sin(step / 3) * 0.4)) * 10) / 10;
  return { simulated: true, online: scenario !== 'offline', temperature, target, step };
}
