import { Ecosystem, DAY, metabolicCost } from '../ecosystem.mjs';

// This isolated model shares the pond's actual formulas; it never edits a saved pond.
const model = new Ecosystem(314159);
const english = document.documentElement.lang === 'en';
const $ = id => document.getElementById(id);
const speed = $('sample-speed'), size = $('sample-size'), time = $('sample-time');
function updateEnergy() {
  const v = Number(speed.value), s = Number(size.value);
  const cost = metabolicCost('grazer', v, s);
  $('sample-speed-value').textContent = v;
  $('sample-size-value').textContent = s.toFixed(2);
  $('energy-result').textContent = cost.toFixed(3);
  $('energy-example').textContent = english ? `About ${(cost * 10).toFixed(2)} energy is used in 10 seconds.` : `10 秒で約 ${(cost * 10).toFixed(2)} 消費します。`;
}
const position = seconds => {
  model.time = seconds;
  return [30 + seconds / DAY * 545, 135 - (model.foodRate - 1.05) / 1.8 * 111];
};
const points = [];
for (let seconds = 0; seconds <= DAY; seconds += 2) {
  const [x, y] = position(seconds);
  points.push(`${points.length ? 'L' : 'M'}${x.toFixed(2)},${y.toFixed(2)}`);
}
$('light-curve').setAttribute('d', points.join(' '));
$('light-area').setAttribute('d', `${points.join(' ')} L575,135 L30,135 Z`);
function updateTime() {
  const seconds = Number(time.value);
  const [x, y] = position(seconds);
  $('time-marker').setAttribute('cx', x);
  $('time-marker').setAttribute('cy', y);
  $('time-guide').setAttribute('d', `M${x},24V135`);
  $('sample-time-value').textContent = english ? `${seconds} s` : `${seconds} 秒`;
  $('food-rate').textContent = model.foodRate.toFixed(2);
  $('light-level').textContent = english ? `Light level ${model.light.toFixed(2)}` : `光の強さ ${model.light.toFixed(2)}`;
}
speed.addEventListener('input', updateEnergy);
size.addEventListener('input', updateEnergy);
time.addEventListener('input', updateTime);
updateEnergy(); updateTime();
