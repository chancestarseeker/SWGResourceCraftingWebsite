"""
Download SWGAide schematics XML export and decompress it.
"""
import urllib.request
import gzip
import shutil
import os

RAW_DIR = os.path.join(os.path.dirname(__file__), '..', 'data', 'raw')
URL = "https://swgaide.com/pub/exports/schematics_unity.xml.gz"
GZ_PATH = os.path.join(RAW_DIR, 'schematics_unity.xml.gz')
XML_PATH = os.path.join(RAW_DIR, 'schematics_unity.xml')

def fetch():
    os.makedirs(RAW_DIR, exist_ok=True)

    print(f"Downloading {URL} ...")
    urllib.request.urlretrieve(URL, GZ_PATH)
    print(f"  Saved to {GZ_PATH} ({os.path.getsize(GZ_PATH):,} bytes)")

    print("Decompressing...")
    with gzip.open(GZ_PATH, 'rb') as f_in:
        with open(XML_PATH, 'wb') as f_out:
            shutil.copyfileobj(f_in, f_out)
    print(f"  Decompressed to {XML_PATH} ({os.path.getsize(XML_PATH):,} bytes)")

    return XML_PATH

if __name__ == '__main__':
    path = fetch()

    # Print first 200 lines to inspect structure
    print("\n--- First 200 lines of XML ---")
    with open(path, 'r', encoding='utf-8') as f:
        for i, line in enumerate(f):
            if i >= 200:
                break
            print(line.rstrip())
