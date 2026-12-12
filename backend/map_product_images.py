
from pathlib import Path
from listings.models import Listing

IMAGE_DIR = Path("../frontend/public/product-images").resolve()

IMAGE_MAP = {
    1: "python-book.jpg",
    4: "phone.jpg",
    6: "calculator.jpg",
    7: "java-reference.jpg",
    10: "discrete-maths.jpg",
    11: "python-guide.jpg",
    12: "java-reference.jpg",
    13: "data-structures.jpg",
    14: "dbms.jpg",
    15: "operating-systems.jpg",
    16: "computer-networks.jpg",
    17: "c-programming.jpg",
    18: "web-development.jpg",
    19: "javascript.jpg",
    20: "software-engineering.jpg",
    21: "digital-electronics.jpg",
    22: "cloud-computing.jpg",
    23: "algorithms.jpg",
    24: "discrete-maths.jpg",
    25: "python-interview.jpg",
    26: "react-guide.jpg",
    27: "computer-organization.jpg",
    28: "scientific_calculator.jpg",
    29: "wireless_mouse.jpg",
    30: "keyboard.jpg",
    31: "usb_drive.jpg",
    32: "headphones.jpg",
    33: "laptop_stand.jpg",
    34: "hdmi_cable.jpg",
    35: "laptop_stand.jpg",
    36: "power_bank.jpg",
    37: "earbuds.jpg",
    38: "desk_organizer.jpg",
    39: "smart_watch.jpg",
    40: "charger.jpg",
    41: "bluetooth_speaker.jpg",
    42: "study_table_organizer.jpg",
    43: "water_bottle.jpg",
    44: "bedsheet_set.jpg",
    45: "storage_box.jpg",
    46: "table_fan.jpg",
    47: "laundry_basket.jpg",
    48: "wall_clock.jpg",
    49: "reading_pillow.jpg",
    50: "extension_board.jpg",
    51: "cleaning_kit.jpg",
    52: "desk_organizer.jpg",
    53: "mountain_bike.jpg",
    54: "road_bike.jpg",
    55: "hybrid_cycle.jpg",
    56: "gear_cycle.jpg",
    57: "foldable_cycle.jpg",
    58: "kids_cycle.jpg",
    59: "electric_cycle.jpg",
}

# Validate all image files before updating anything
missing = [
    filename for filename in IMAGE_MAP.values()
    if not (IMAGE_DIR / filename).is_file()
]

if missing:
    print("Missing image files:", missing)
    raise SystemExit("Mapping cancelled. No database changes made.")

products = {
    item.id: item
    for item in Listing.objects.filter(id__in=IMAGE_MAP)
}

missing_ids = set(IMAGE_MAP) - set(products)
if missing_ids:
    raise SystemExit(f"Product IDs not found: {sorted(missing_ids)}")

for product_id, filename in IMAGE_MAP.items():
    products[product_id].imageUrl = f"/product-images/{filename}"

category_changed = []
for product in products.values():
    if product.title.casefold() == "phone" and product.category == "Books":
        product.category = "Electronics"
        category_changed.append(product)

Listing.objects.bulk_update(products.values(), ["imageUrl", "category"])

print(f"Successfully mapped {len(IMAGE_MAP)} products.")
if category_changed:
    print(f"Corrected {len(category_changed)} product categories.")
for product_id in sorted(products):
    item = products[product_id]
    print(item.id, "|", item.title, "|", item.imageUrl)
