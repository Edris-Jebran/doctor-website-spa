"""Optional online review of the public reference URLs only, without patient data."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import Request, urlopen
import json
import sys


def check(item):
    key, source = item
    try:
        url = source['url']
        assert urlsplit(url).scheme == 'https' and not urlsplit(url).query
        request = Request(url, headers={'User-Agent': 'Mozilla/5.0 (compatible; ReferenceLinkCheck/1.0)'})
        with urlopen(request, timeout=18) as response:
            assert response.status == 200 and 'text/html' in response.headers.get('Content-Type', '')
            assert urlsplit(response.url).scheme == 'https'
            return key, 'OK' if response.url == url else 'Review destination ' + response.url
    except Exception as exc:
        return key, str(exc) or 'Unexpected response'


if __name__ == '__main__':
    sources = json.loads((Path(__file__).resolve().parents[1] / 'src/data/medicalSources.json').read_text())
    with ThreadPoolExecutor(max_workers=3) as pool:
        results = list(pool.map(check, sources.items()))
    for name, status in results:
        if status != 'OK':
            print(name, status)
    success = sum(status == 'OK' for _, status in results)
    print(f'{success} of {len(results)} public reference URLs returned HTML directly')
    sys.exit(int(success != len(results)))
