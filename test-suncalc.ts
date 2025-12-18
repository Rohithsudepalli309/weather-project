import SunCalc from 'suncalc';

try {
  console.log('SunCalc:', SunCalc);
  console.log('getPosition:', SunCalc?.getPosition);
  
  if (typeof SunCalc.getPosition === 'function') {
    const pos = SunCalc.getPosition(new Date(), 19, 72);
    console.log('Position result:', pos);
  } else {
    console.error('SunCalc.getPosition is not a function!');
  }
} catch (e) {
  console.error('Error accessing SunCalc:', e);
}
