"""將六角色水獺圖分割成獨立透明圖片。"""
from pathlib import Path
from collections import deque
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "assets" / "otter-sprite-sheet.png"
OUT = ROOT / "assets" / "otters"
NAMES = ["fish", "explorer", "magnifier", "camera", "map", "flag"]


def keep_largest_component(image: Image.Image) -> Image.Image:
    """移除跨格擷取時帶入的鄰近水獺碎片。"""
    width, height = image.size
    alpha = list(image.getchannel("A").getdata())
    solid = [value > 32 for value in alpha]
    seen = bytearray(width * height)
    largest = []
    for start, active in enumerate(solid):
        if not active or seen[start]:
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
    pixels = list(image.getdata())
    image.putdata([(r,g,b,a if keep[i] else 0) for i,(r,g,b,a) in enumerate(pixels)])
    bbox = image.getchannel("A").getbbox()
    return image.crop(bbox) if bbox else image


def main() -> None:
    image = Image.open(SOURCE).convert("RGBA")
    OUT.mkdir(parents=True, exist_ok=True)
    cell = image.width // len(NAMES)
    for index, name in enumerate(NAMES):
        # 最後一隻拿旗水獺向左跨過平均格線，需擴大擷取範圍。
        if name == "flag":
            part = image.crop((1600, 0, image.width, image.height))
            part = keep_largest_component(part)
            # 鄰格地圖水獺的尾端與主角接觸，限定清除左下角殘片。
            pixels = part.load()
            for y in range(int(part.height * .58), part.height):
                for x in range(min(45, part.width)):
                    r, g, b, _ = pixels[x, y]
                    pixels[x, y] = (r, g, b, 0)
        else:
            part = image.crop((index*cell, 0, (index+1)*cell, image.height))
        bbox = part.getchannel("A").getbbox()
        if bbox:
            part = part.crop(bbox)
        part.save(OUT / f"{name}.png", optimize=True)
    print(f"已輸出 {len(NAMES)} 隻獨立水獺角色")


if __name__ == "__main__":
    main()
