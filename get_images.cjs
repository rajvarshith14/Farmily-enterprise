const https = require('https');
function search(query) {
    const url = `https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&generator=search&gsrsearch=filetype:bitmap%20${encodeURIComponent(query)}&gsrnamespace=6&gsrlimit=1&iiprop=url`;
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' } }, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
            try {
                const parsed = JSON.parse(data);
                const pages = parsed.query.pages;
                for (let id in pages) {
                    console.log(query + ' ::::: ' + pages[id].imageinfo[0].url);
                }
            } catch(e) {}
        });
    });
}
search('drip irrigation system');
search('two wheel tractor');
