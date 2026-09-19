# Model Directory

Place your trained PyTorch model here:

```
backend/models/model.pth
```

## Requirements

- **Architecture:** ResNet-50 by default (modify `_build_architecture()` in `core/model_loader.py` for other backbones)
- **Output classes:** Must match `DISEASE_CLASSES` in `config/settings.py` or `.env` (default: 8 classes)
- **Input size:** 224×224 RGB, ImageNet normalization (mean=[0.485,0.456,0.406], std=[0.229,0.224,0.225])
- **Checkpoint format:** Raw `state_dict`, or dict with key `state_dict` or `model_state_dict`

## Class Order (default)

The class index must match your model's softmax output:

```
0: Melanoma
1: Nevus
2: Basal Cell Carcinoma
3: Actinic Keratosis
4: Benign Keratosis
5: Dermatofibroma
6: Vascular Lesion
7: Squamous Cell Carcinoma
```

> If your model uses a different class order, update `DISEASE_CLASSES` in `.env`.

## What happens without a model?

The app starts in **degraded mode** — all features work except `/predictions/analyze`,
which returns a 503 with a clear message: "The AI model is not currently available."
