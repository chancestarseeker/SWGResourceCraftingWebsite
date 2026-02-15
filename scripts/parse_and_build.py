"""
Complete data pipeline: Parse SWGAide XML export, scrape category names, output JSON.

Usage: py scripts/parse_and_build.py [--scrape-categories]

The --scrape-categories flag will fetch category names from SWGAide web pages.
Without it, categories will use numeric IDs (faster, for development).
"""

import xml.etree.ElementTree as ET
import json
import os
import sys
import time
import urllib.request
import gzip
import shutil
from collections import defaultdict

# ---------------------------------------------------------------------------
# Config
# ---------------------------------------------------------------------------

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.join(SCRIPT_DIR, '..')
RAW_DIR = os.path.join(ROOT_DIR, 'data', 'raw')
OUT_DIR = os.path.join(ROOT_DIR, 'public', 'data')

XML_URL = "https://swgaide.com/pub/exports/schematics_unity.xml.gz"
GZ_PATH = os.path.join(RAW_DIR, 'schematics_unity.xml.gz')
XML_PATH = os.path.join(RAW_DIR, 'schematics_unity.xml')

NS = {'s': 'https://swgaide.com'}

# Profession ID -> display name mapping (NGE)
PROFESSION_MAP = {
    '827': 'Trader - Engineering',  # Bio-engineer subcomponents
    '830': 'Entertainer',
    '831': 'Jedi',
    '834': 'Trader - Structures',
    '835': 'Trader - Domestic',
    '836': 'Trader - Munitions',
    '837': 'Trader - Engineering',
    '839': 'Trader - Domestic',  # Only 1 schematic, mapped to domestic
}

# Legacy profession name mapping for display
PROFESSION_LEGACY = {
    'Trader - Structures': ['Architect', 'Shipwright'],
    'Trader - Domestic': ['Chef', 'Tailor', 'Medic'],
    'Trader - Munitions': ['Weaponsmith', 'Armorsmith'],
    'Trader - Engineering': ['Droid Engineer', 'Bio-Engineer'],
    'Entertainer': ['Entertainer'],
    'Jedi': ['Jedi'],
}

# Resource class ID -> human-readable name
# These are SWG resource class abbreviations
RESOURCE_CLASS_MAP = {
    'mtl': 'Metal', 'fer': 'Ferrous Metal', 'stl': 'Steel', 'irn': 'Iron',
    'alu': 'Aluminum', 'cpr': 'Copper', 'inp': 'Non-Ferrous Metal',
    'hid': 'Hide', 'lhd': 'Leather Hide', 'shd': 'Scaley Hide',
    'whd': 'Woolly Hide', 'bhd': 'Bristley Hide',
    'fib': 'Fiberplast', 'org': 'Organic',
    'chm': 'Chemical', 'gas': 'Gas', 'lub': 'Lubricating Oil',
    'pol': 'Polymer', 'min': 'Mineral', 'gem': 'Gemstone',
    'rad': 'Radioactive', 'ino': 'Inorganic',
    'wod': 'Wood', 'swd': 'Softwood', 'hwd': 'Hardwood',
    'frt': 'Fruit', 'veg': 'Vegetable', 'cer': 'Cereal',
    'wtr': 'Water', 'flr': 'Flora Resources', 'fls': 'Flora Structural',
    'flf': 'Flora Food', 'pet': 'Petro Chemical Fuel',
    'crn': 'Corn', 'ric': 'Rice', 'oat': 'Oats', 'wht': 'Wheat',
    'bne': 'Bone', 'hmt': 'Horn', 'mlk': 'Milk',
    'met': 'Metal (Generic)', 'cry': 'Crystal',
    'ext': 'Extrusive Ore', 'int': 'Intrusive Ore',
    'ber': 'Beryllium', 'crb': 'Carbonate Ore',
    'sil': 'Silicaceous Ore', 'amt': 'Amorphous Gemstone',
    'cst': 'Crystalline Gemstone',
    'spc': 'Space Resource', 'rtv': 'Reactive Gas',
    'nfr': 'Non-Ferrous Ore',
    'ign': 'Igneous Ore', 'sds': 'Sedimentary Ore',
    'tub': 'Tuber', 'grn': 'Grain', 'bns': 'Beans',
    'fmt': 'Fiberplast Metal',
    'wrc': 'Wind Renewable Energy',
    'wcn': 'Water Creature',
    'amo': 'Amorphous',
    'vbn': 'Vegetable Fungi', 'lgo': 'Legume',
    'ewd': 'Evergreen Wood', 'dwt': 'Deciduous Wood',
    'rmt': 'Reactive Metal',
    'imt': 'Iron Metal',
    'wmt': 'Wind Metal',
    'cmt': 'Copper Metal',
    'krd': 'Kashyyyk Resource',
    'krt': 'Kashyyyk Resource Type',
    'ksp': 'Kashyyyk Space',
    'kpf': 'Kashyyyk Petrochem Fuel',
    'acid': 'Acid',
}

# ---------------------------------------------------------------------------
# Step 1: Download XML
# ---------------------------------------------------------------------------

def download_xml():
    os.makedirs(RAW_DIR, exist_ok=True)
    if os.path.exists(XML_PATH):
        print(f"XML already exists at {XML_PATH}, skipping download.")
        return XML_PATH

    print(f"Downloading {XML_URL} ...")
    urllib.request.urlretrieve(XML_URL, GZ_PATH)
    print(f"  Saved ({os.path.getsize(GZ_PATH):,} bytes)")

    print("Decompressing...")
    with gzip.open(GZ_PATH, 'rb') as f_in:
        with open(XML_PATH, 'wb') as f_out:
            shutil.copyfileobj(f_in, f_out)
    print(f"  Done ({os.path.getsize(XML_PATH):,} bytes)")
    return XML_PATH

# ---------------------------------------------------------------------------
# Step 2: Parse XML
# ---------------------------------------------------------------------------

def parse_xml(xml_path):
    print("Parsing XML...")
    tree = ET.parse(xml_path)
    root = tree.getroot()

    schematics = []
    for elem in root.findall('s:schematic', NS):
        # Only NGE schematics
        if elem.get('base') != 'nge':
            continue

        sch_id = int(elem.get('id'))
        name = elem.get('name', '')
        category_id = elem.get('category', '0')

        # Misc/description
        misc = elem.find('s:misc', NS)
        description = misc.get('desc', '') if misc is not None else ''

        # Statistics
        stats = elem.find('s:statistics', NS)
        if stats is not None:
            complexity = int(stats.get('complexity', '0'))
            data_size = int(stats.get('data', '1'))
            xp = int(stats.get('xp', '0'))
            manufacture = stats.get('manufacture', 'no') == 'yes'
            schematic_type = stats.get('type', 'Regular')
            crate_size = int(stats.get('crate', '0'))
            quality = stats.get('quality', 'n/a')
        else:
            complexity = 0
            data_size = 1
            xp = 0
            manufacture = False
            schematic_type = 'Regular'
            crate_size = 0
            quality = 'n/a'

        # Level/Profession
        level_elem = elem.find('s:level', NS)
        if level_elem is not None:
            prof_id = level_elem.get('profession', '')
            skill_level = level_elem.get('level', '0')
            profession = PROFESSION_MAP.get(prof_id, f'Unknown ({prof_id})')
        else:
            prof_id = ''
            skill_level = '0'
            profession = 'Unknown'

        # Resources
        resources = []
        for res in elem.findall('s:resource', NS):
            resources.append({
                'resourceClass': res.get('id', ''),
                'resourceName': RESOURCE_CLASS_MAP.get(res.get('id', ''), res.get('id', '')),
                'quantity': int(res.get('units', '0')),
                'slotName': res.get('desc', ''),
            })

        # Components
        components = []
        for comp in elem.findall('s:component', NS):
            comp_id = comp.get('id', '')
            comp_type = comp.get('type', '')  # 'schematic', 'category', 'item'
            components.append({
                'componentId': comp_id,
                'componentType': comp_type,
                'componentName': comp.get('desc', ''),
                'quantity': int(comp.get('number', '1')),
                'optional': comp.get('optional', 'no') == 'yes',
                'looted': comp.get('looted', 'no') == 'yes',
                'similar': comp.get('similar', 'no') == 'yes',
            })

        # Experimentation groups
        exp_groups = []
        for grp in elem.findall('s:exp_grp', NS):
            group_name = grp.get('desc', '')
            stats_list = []
            for exp in grp.findall('s:exp', NS):
                exp_name = exp.get('desc', '')
                weights = {}
                for attr in ['oq', 'sr', 'cd', 'dr', 'er', 'fl', 'hr', 'ma',
                             'pe', 'ut', 'cr', 'cb']:
                    val = exp.get(attr)
                    if val is not None:
                        weights[attr.upper()] = int(val)
                stats_list.append({
                    'name': exp_name,
                    'weights': weights,
                })
            exp_groups.append({
                'groupName': group_name,
                'experiments': stats_list,
            })

        schematic = {
            'id': sch_id,
            'name': name,
            'categoryId': category_id,
            'category': '',  # Will be filled in later
            'description': description,
            'type': schematic_type,
            'profession': profession,
            'professionId': prof_id,
            'skillLevel': skill_level,
            'complexity': complexity,
            'dataSize': data_size,
            'xp': xp,
            'manufacture': manufacture,
            'crateSize': crate_size,
            'quality': quality.upper() if quality != 'n/a' else 'N/A',
            'resources': resources,
            'components': components,
            'experimentGroups': exp_groups,
        }

        schematics.append(schematic)

    print(f"  Parsed {len(schematics)} NGE schematics")
    return schematics

# ---------------------------------------------------------------------------
# Step 3: Scrape category names (optional)
# ---------------------------------------------------------------------------

def scrape_category_names(schematics):
    """Scrape a sample schematic from each category to get category names."""
    # Group schematics by category ID
    cat_to_schematics = defaultdict(list)
    for sch in schematics:
        cat_to_schematics[sch['categoryId']].append(sch['id'])

    category_names = {}
    total = len(cat_to_schematics)
    print(f"Scraping category names for {total} categories...")

    for i, (cat_id, sch_ids) in enumerate(sorted(cat_to_schematics.items())):
        if cat_id == '0':
            category_names['0'] = 'Uncategorized'
            continue

        # Scrape the first schematic's page
        sch_id = sch_ids[0]
        url = f"https://swgaide.com/schematics/view.php?server=162&schid={sch_id}"
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'SWGCraftingDB/1.0'})
            with urllib.request.urlopen(req, timeout=15) as resp:
                html = resp.read().decode('utf-8', errors='replace')

            # Look for category in HTML table: <th>Category</th><td>XXX</td>
            import re

            cat_match = re.search(r'<th>Category</th>\s*<td>([^<]+)</td>', html)
            if cat_match:
                category_names[cat_id] = cat_match.group(1).strip()
            else:
                category_names[cat_id] = f'Category {cat_id}'

            if (i + 1) % 10 == 0:
                print(f"  {i + 1}/{total} categories scraped...")

        except Exception as e:
            print(f"  Error scraping cat {cat_id} (sch {sch_id}): {e}")
            category_names[cat_id] = f'Category {cat_id}'

        time.sleep(0.5)  # Rate limit

    return category_names

def build_category_names_from_data(schematics):
    """Build approximate category names from schematic names and patterns."""
    cat_to_names = defaultdict(list)
    for sch in schematics:
        cat_to_names[sch['categoryId']].append(sch['name'])

    category_names = {}
    for cat_id, names in cat_to_names.items():
        if cat_id == '0':
            category_names['0'] = 'Uncategorized'
            continue
        # Use the most common word patterns
        category_names[cat_id] = f'Category {cat_id}'

    return category_names

# ---------------------------------------------------------------------------
# Step 4: Build crafting graph
# ---------------------------------------------------------------------------

def build_crafting_graph(schematics):
    """Build forward (requires) and reverse (usedIn) dependency maps."""
    sch_by_id = {s['id']: s for s in schematics}

    # Forward: schematic -> list of component schematic IDs it requires
    requires = defaultdict(set)
    # Reverse: schematic -> list of schematics that use it as a component
    used_in = defaultdict(set)

    for sch in schematics:
        for comp in sch['components']:
            if comp['componentType'] == 'schematic':
                try:
                    comp_sch_id = int(comp['componentId'])
                    if comp_sch_id in sch_by_id:
                        requires[sch['id']].add(comp_sch_id)
                        used_in[comp_sch_id].add(sch['id'])
                except (ValueError, TypeError):
                    pass

    # Convert sets to sorted lists for JSON
    graph = {
        'requires': {str(k): sorted(v) for k, v in requires.items()},
        'usedIn': {str(k): sorted(v) for k, v in used_in.items()},
    }

    # Stats
    total_links = sum(len(v) for v in requires.values())
    schematics_with_components = len(requires)
    schematics_used_as_components = len(used_in)
    print(f"  Crafting graph: {total_links} links, "
          f"{schematics_with_components} schematics require components, "
          f"{schematics_used_as_components} schematics are used as components")

    return graph

# ---------------------------------------------------------------------------
# Step 5: Output JSON
# ---------------------------------------------------------------------------

def output_json(schematics, graph, category_names):
    os.makedirs(OUT_DIR, exist_ok=True)

    # Apply category names
    for sch in schematics:
        sch['category'] = category_names.get(sch['categoryId'], f"Category {sch['categoryId']}")

    # Add usedIn/requires to each schematic
    for sch in schematics:
        sid = str(sch['id'])
        sch['usedIn'] = graph['usedIn'].get(sid, [])
        sch['requires'] = graph['requires'].get(sid, [])

    # 1. Full schematics map (id -> schematic)
    schematics_full = {str(s['id']): s for s in schematics}
    full_path = os.path.join(OUT_DIR, 'schematics-full.json')
    with open(full_path, 'w', encoding='utf-8') as f:
        json.dump(schematics_full, f, separators=(',', ':'))
    print(f"  schematics-full.json: {os.path.getsize(full_path):,} bytes ({len(schematics)} schematics)")

    # 2. Search index (lightweight)
    index = []
    for s in schematics:
        index.append({
            'id': s['id'],
            'name': s['name'],
            'profession': s['profession'],
            'category': s['category'],
            'categoryId': s['categoryId'],
            'quality': s['quality'],
        })
    index_path = os.path.join(OUT_DIR, 'schematics-index.json')
    with open(index_path, 'w', encoding='utf-8') as f:
        json.dump(index, f, separators=(',', ':'))
    print(f"  schematics-index.json: {os.path.getsize(index_path):,} bytes")

    # 3. Professions metadata
    prof_data = defaultdict(lambda: {'count': 0, 'categories': defaultdict(int)})
    for s in schematics:
        p = s['profession']
        prof_data[p]['count'] += 1
        prof_data[p]['categories'][s['category']] += 1

    professions = {}
    for prof_name, data in prof_data.items():
        cats = [{'name': c, 'count': n, 'id': ''} for c, n in
                sorted(data['categories'].items(), key=lambda x: -x[1])]
        professions[prof_name] = {
            'name': prof_name,
            'legacyNames': PROFESSION_LEGACY.get(prof_name, [prof_name]),
            'count': data['count'],
            'categories': cats,
        }

    # Fill in category IDs
    cat_name_to_id = {}
    for s in schematics:
        if s['category'] not in cat_name_to_id:
            cat_name_to_id[s['category']] = s['categoryId']
    for prof in professions.values():
        for cat in prof['categories']:
            cat['id'] = cat_name_to_id.get(cat['name'], '')

    prof_path = os.path.join(OUT_DIR, 'professions.json')
    with open(prof_path, 'w', encoding='utf-8') as f:
        json.dump(professions, f, separators=(',', ':'), indent=None)
    print(f"  professions.json: {os.path.getsize(prof_path):,} bytes")

    # 4. Crafting graph
    graph_path = os.path.join(OUT_DIR, 'crafting-graph.json')
    with open(graph_path, 'w', encoding='utf-8') as f:
        json.dump(graph, f, separators=(',', ':'))
    print(f"  crafting-graph.json: {os.path.getsize(graph_path):,} bytes")

    # 5. Category names map
    cat_path = os.path.join(OUT_DIR, 'categories.json')
    with open(cat_path, 'w', encoding='utf-8') as f:
        json.dump(category_names, f, separators=(',', ':'))
    print(f"  categories.json: {os.path.getsize(cat_path):,} bytes")

    # 6. Resource index: resourceName -> list of {schematicId, schematicName, profession, quality, slotName, quantity}
    res_index = defaultdict(list)
    for s in schematics:
        for r in s['resources']:
            res_index[r['resourceName']].append({
                'id': s['id'],
                'name': s['name'],
                'profession': s['profession'],
                'quality': s['quality'],
                'slot': r['slotName'],
                'qty': r['quantity'],
            })
    # Sort each resource's schematics by name
    for rname in res_index:
        res_index[rname].sort(key=lambda x: x['name'])

    res_path = os.path.join(OUT_DIR, 'resources.json')
    with open(res_path, 'w', encoding='utf-8') as f:
        json.dump(dict(res_index), f, separators=(',', ':'))
    print(f"  resources.json: {os.path.getsize(res_path):,} bytes ({len(res_index)} resource types)")

# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

if __name__ == '__main__':
    scrape = '--scrape-categories' in sys.argv

    # Step 1: Download
    xml_path = download_xml()

    # Step 2: Parse
    schematics = parse_xml(xml_path)

    # Step 3: Category names
    if scrape:
        category_names = scrape_category_names(schematics)
        # Save category cache for future runs
        cache_path = os.path.join(RAW_DIR, 'category_names.json')
        with open(cache_path, 'w', encoding='utf-8') as f:
            json.dump(category_names, f, indent=2)
        print(f"  Cached category names to {cache_path}")
    else:
        # Try to load cached category names
        cache_path = os.path.join(RAW_DIR, 'category_names.json')
        if os.path.exists(cache_path):
            print("Loading cached category names...")
            with open(cache_path, 'r', encoding='utf-8') as f:
                category_names = json.load(f)
        else:
            print("No cached category names. Using IDs. Run with --scrape-categories to fetch names.")
            category_names = build_category_names_from_data(schematics)

    # Step 4: Build graph
    print("Building crafting graph...")
    graph = build_crafting_graph(schematics)

    # Step 5: Output JSON
    print("Writing JSON files...")
    output_json(schematics, graph, category_names)

    print("\nDone! JSON files written to", OUT_DIR)
