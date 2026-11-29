from pathlib import Path
from ai_model.normality.inference import load_normality_model, predict_normality

root = Path(r"ai_model\normality\dataset\Oily-Dry-Skin-Types\test")
images = [p for p in root.rglob("*") if p.suffix.lower() in {".jpg",".jpeg",".png",".webp"}][:10]

print(f"\nFound {len(images)} images\n")

model = load_normality_model()

for i, img in enumerate(images, 1):
    try:
        r = predict_normality(model, str(img))
        print(
            f"{i:02d}. {img.name}\n"
            f"    Prediction : {r['prediction']}\n"
            f"    Normal     : {r['normal_probability']:.2f}%\n"
            f"    Abnormal   : {r['abnormal_probability']:.2f}%\n"
            f"    Confidence : {r['confidence']:.2f}%\n"
        )
    except Exception as e:
        print(f"{i:02d}. {img.name} -> ERROR: {e}")
