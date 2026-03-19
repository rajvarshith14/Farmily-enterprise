const https = require('https');
const fs = require('fs');

const urls = [
    'https://raw.githubusercontent.com/geohacker/india/master/state/india_telengana.geojson',
    'https://raw.githubusercontent.com/Subhash9325/GeoJson-Data-of-Indian-States/master/Indian_States',
    'https://raw.githubusercontent.com/adarshbiradar/maps-geojson/master/india.json',
    'https://raw.githubusercontent.com/Bhuvanesh-D/india-geojson/master/india.geojson'
];

function download(url, dest, cb) {
    https.get(url, function (response) {
        if (response.statusCode === 200) {
            const file = fs.createWriteStream(dest);
            response.pipe(file);
            file.on('finish', function () {
                file.close(cb);
            });
        } else {
            cb(new Error(`Failed to download: ${response.statusCode}`));
        }
    }).on('error', function (err) {
        cb(err);
    });
}

function tryNext(index) {
    if (index >= urls.length) {
        console.error('All URLs failed');
        return;
    }
    console.log(`Trying ${urls[index]}`);
    download(urls[index], './data/india-states.json', (err) => {
        if (err) {
            console.error(`Failed ${urls[index]}: ${err.message}`);
            tryNext(index + 1);
        } else {
            console.log(`Successfully downloaded GeoJSON from ${urls[index]}`);
        }
    });
}

tryNext(0);
