"""從各鄉鎮原始分頁裁出透明、完整的風獅爺圖片。"""
from pathlib import Path
from collections import deque
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "lions"

# 名稱、來源檔、欄、列；來源分頁為 5 欄 x 3 列，列與列之間另有名稱帶。
ITEMS = [
    ("下蘭", "2347162169_cec8acab81_o.jpg", 1, 0),
    ("中蘭", "2347162169_cec8acab81_o.jpg", 2, 0),
    ("頂蘭", "2347162169_cec8acab81_o.jpg", 3, 0),
    ("浦邊－1", "2347162169_cec8acab81_o.jpg", 4, 0),
    ("劉澳", "2347162169_cec8acab81_o.jpg", 1, 1),
    ("斗門", "2347162169_cec8acab81_o.jpg", 4, 2),
    ("西吳－1", "2347161713_90f86766b1_o.jpg", 0, 0),
    ("西吳－2", "2347161713_90f86766b1_o.jpg", 1, 0),
    ("山后", "2347161713_90f86766b1_o.jpg", 2, 0),
    ("碧山－1", "2347161713_90f86766b1_o.jpg", 3, 0),
    ("碧山－2", "2347161713_90f86766b1_o.jpg", 4, 0),
    ("東溪", "2347161713_90f86766b1_o.jpg", 0, 1),
    ("東山", "2347161713_90f86766b1_o.jpg", 1, 1),
    ("東沙尾", "2347161713_90f86766b1_o.jpg", 2, 1),
    ("大地", "2347161713_90f86766b1_o.jpg", 3, 1),
    ("田浦", "2347161713_90f86766b1_o.jpg", 4, 1),
    ("安和新莊", "2347161851_47eb3a0216_o.jpg", 1, 0),
    ("夏墅", "2347161851_47eb3a0216_o.jpg", 2, 0),
    ("水頭", "2347161851_47eb3a0216_o.jpg", 3, 0),
    ("官路邊", "2347161851_47eb3a0216_o.jpg", 4, 0),
    ("官埤", "2347161851_47eb3a0216_o.jpg", 0, 1),
    ("金門城－1", "2347161851_47eb3a0216_o.jpg", 1, 1),
    ("金門城－2", "2347161851_47eb3a0216_o.jpg", 2, 1),
    ("古崗", "2347161851_47eb3a0216_o.jpg", 3, 1),
    ("北山", "2347161851_47eb3a0216_o.jpg", 2, 2),
    ("湖下", "2347161851_47eb3a0216_o.jpg", 3, 2),
    ("安岐", "2347161851_47eb3a0216_o.jpg", 4, 2),
]

SPECIAL = [
    ("后沙", "2347991564_7ecc4bda56_o.jpg", (35, 25, 190, 235)),
    ("后頭", "2347991564_7ecc4bda56_o.jpg", (345, 25, 505, 235)),
]


def transparent_trim(image: Image.Image) -> Image.Image:
    image = image.convert("RGBA")
    cleaned = []
    for r, g, b, _ in image.getdata():
        level = max(r, g, b)
        alpha = max(0, min(255, (level - 7) * 18))
        cleaned.append((r, g, b, alpha))
    image.putdata(cleaned)
    # 名稱色帶和石獅子互不相連；只保留最大的連續前景，避免為了去字而切到腳部。
    alpha = image.getchannel("A")
    width, height = image.size
    solid = [v > 48 for v in alpha.getdata()]
    seen = bytearray(width * height)
    largest = []
    for start, is_solid in enumerate(solid):
        if not is_solid or seen[start]:
            continue
        seen[start] = 1
        queue = deque([start])
        component = []
        while queue:
            pos = queue.popleft()
            component.append(pos)
            x, y = pos % width, pos // width
            for ny in range(max(0, y-1), min(height, y+2)):
                for nx in range(max(0, x-1), min(width, x+2)):
                    nxt = ny*width + nx
                    if solid[nxt] and not seen[nxt]:
                        seen[nxt] = 1
                        queue.append(nxt)
        if len(component) > len(largest):
            largest = component
    keep = bytearray(width * height)
    for pos in largest:
        keep[pos] = 1
    px = list(image.getdata())
    image.putdata([(r,g,b,a if keep[i] else 0) for i,(r,g,b,a) in enumerate(px)])
    bbox = image.getchannel("A").getbbox()
    if not bbox:
        raise ValueError("找不到風獅爺前景")
    l, t, r, b = bbox
    pad = 4
    return image.crop((max(0,l-pad), max(0,t-pad), min(image.width,r+pad), min(image.height,b+pad)))


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for name, filename, col, row in ITEMS:
        # 下蘭使用老師提供的人工裁切標準檔，不再自動覆寫。
        if name == "下蘭" and (OUT / "下蘭.png").exists():
            continue
        sheet = Image.open(ROOT / filename).convert("RGB")
        w = sheet.width // 5
        # 各列的石獅子高度不齊；第三列頭部會向上跨過理論格線。
        # 使用重疊範圍，再由最大連續前景移除名稱帶與鄰格碎片。
        bands = ((0, 310), (285, 650), (590, 950))
        top, bottom = bands[row]
        tile = sheet.crop((col*w, top, (col+1)*w, bottom))
        result = transparent_trim(tile)
        # 這兩格的來源名稱帶與石獅子在壓縮後相連，需個別去除底部文字帶。
        if name in {"大地", "金門城－2"}:
            cut = None
            for y in range(int(result.height * .65), result.height):
                blue = sum(1 for x in range(result.width) for r,g,b,a in [result.getpixel((x,y))]
                           if a > 30 and b > 80 and b > r*1.4 and b > g*1.05)
                if blue >= 8:
                    cut = max(1, y-3)
                    break
            if cut:
                result = result.crop((0, 0, result.width, cut))
        result.save(OUT / f"{name}.png", optimize=True)
    for name, filename, box in SPECIAL:
        transparent_trim(Image.open(ROOT / filename).crop(box)).save(OUT / f"{name}.png", optimize=True)
    print(f"已輸出 {len(ITEMS)+len(SPECIAL)} 張完整風獅爺圖片")


if __name__ == "__main__":
    main()
