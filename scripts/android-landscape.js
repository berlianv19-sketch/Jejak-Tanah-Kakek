// Mengunci aplikasi Android ke posisi landscape
const fs = require('fs');
const file = require('path').join(__dirname, '..', 'android/app/src/main/AndroidManifest.xml');
let xml = fs.readFileSync(file, 'utf8');
if (!xml.includes('android:screenOrientation')) {
  xml = xml.replace('<activity', '<activity\n            android:screenOrientation="sensorLandscape"');
  fs.writeFileSync(file, xml);
}
console.log('Orientasi landscape aktif.');
