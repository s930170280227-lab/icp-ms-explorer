'use strict';

// Preserve the active isotope, focus and page when returning to the lookup.
const query = new URLSearchParams(location.search);
if (query.get('origin') === 'interference') {
  query.delete('origin');
  query.delete('view');
  const link = document.querySelector('.return');
  link.href = '../tools/interference.html?' + query;
  link.textContent = '← 返回質譜干擾查詢';
}

const widthControl = document.getElementById('peak-width');
function drawNeighbors() {
  const width = widthControl.valueAsNumber;
  document.getElementById('peak-value').value = width.toFixed(2);
  // The plot spans 264 SVG units per m/z. Keep the three peak heights fixed.
  const fwhm = width * 264;
  for (const [ion, center, height] of [['sm',208,135], ['as',340,98], ['eu',472,119]]) {
    let path = '';
    for (let x = 60; x <= 620; x += 2) {
      const offset = (x - center) / fwhm;
      const y = 192 - height * Math.exp(-4 * Math.LN2 * offset * offset);
      path += (x === 60 ? 'M' : 'L') + x + ' ' + y.toFixed(2);
    }
    document.getElementById(ion + '-area').setAttribute('d', path + 'V192H60Z');
    document.getElementById(ion + '-peak').setAttribute('d', path);
  }
}
widthControl.addEventListener('input', drawNeighbors);
window.addEventListener('pageshow', drawNeighbors);
drawNeighbors();
