"""Compare the build outputs with the Windbell Harbour 0.42.0 release."""
from pathlib import Path
import hashlib

root = Path(__file__).resolve().parent
expected = {
    "Sea-of-Memories.html": "7c76d4464cf660aa772daade17dd01b6c6541114b0dd3653c47e62fb698e200b",
    "dist/index.html": "54bfb311965246cbbbf7c00306d55281559ee55094eb765cda62b65fc09e866d",
    "dist/square.jpg": "eb4e8178d2c52aadee41371cb1098b5af9cf38d5386fa01b83c6f071ae33839a",
    "dist/tall.jpg": "507cb0fb7b5ec40985dc4ffe2d346bdcca990db05e0f7f9ee0d1d2fca64c9fb3",
    "dist/wide.jpg": "4fa0c897b976a0ea1be1de8924b813923476904c9472df6d34fdac64e621e318"
}
for name, digest in expected.items():
    path = root / name
    if not path.is_file():
        raise SystemExit('Run python build.py first. Missing ' + name)
    if hashlib.sha256(path.read_bytes()).hexdigest() != digest:
        raise SystemExit('File differs from release: ' + name)
    print('OK', name)
