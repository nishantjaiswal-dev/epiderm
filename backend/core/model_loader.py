"""
Epiderma - AI Model Loader
DEFINITIVE version based on complete notebook audit.

Model:   timm.create_model("tf_efficientnetv2_b3", pretrained=False, num_classes=8)
Size:    384x384
Norm:    ImageNet mean=(0.485,0.456,0.406) std=(0.229,0.224,0.225)
Classes: AK=0,BCC=1,BKL=2,DF=3,MEL=4,NV=5,SCC=6,VASC=7

Note: Cell 41 in notebook failed (cv2.imread returned None due to missing file).
The MEL 57.42% result in cell 43 was from a stale image variable, not a reliable
benchmark. The preprocessing above is confirmed from cell 39 (inference cell).
"""

import logging
from pathlib import Path
from typing import Optional

import torch
import torch.nn as nn
from torchvision import transforms

from config.settings import settings

logger = logging.getLogger(__name__)

CORRECT_CLASSES = [
    "Actinic Keratosis",       # 0 - AK
    "Basal Cell Carcinoma",    # 1 - BCC
    "Benign Keratosis",        # 2 - BKL
    "Dermatofibroma",          # 3 - DF
    "Melanoma",                # 4 - MEL
    "Nevus",                   # 5 - NV
    "Squamous Cell Carcinoma", # 6 - SCC
    "Vascular Lesion",         # 7 - VASC
]


class ModelLoader:
    def __init__(self):
        self.model:      Optional[nn.Module] = None
        self.device      = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        self.num_classes = len(CORRECT_CLASSES)
        self.is_loaded   = False
        self.model_path  = Path(settings.BASE_DIR) / settings.MODEL_PATH

        # Exact match of notebook cell 39:
        # A.Resize(384,384) + A.Normalize(mean=(0.485,0.456,0.406), std=(0.229,0.224,0.225))
        # Input was cv2.imread → BGR2RGB → uint8 numpy array
        # A.Normalize divides by 255 then applies mean/std → same as torchvision below
        self.transform = transforms.Compose([
            transforms.Resize((384, 384)),
            transforms.ToTensor(),           # uint8 PIL → float32 [0,1]
            transforms.Normalize(
                mean=[0.485, 0.456, 0.406],
                std =[0.229, 0.224, 0.225],
            ),
        ])

    def load_model(self) -> bool:
        if not self.model_path.exists():
            logger.warning("model.pth not found at %s", self.model_path)
            return False
        try:
            import timm
            model = timm.create_model(
                "tf_efficientnetv2_b3",
                pretrained=False,
                num_classes=self.num_classes,
            )

            ckpt = torch.load(
                str(self.model_path),
                map_location=self.device,
                weights_only=False,
            )
            # Notebook saved bare state_dict: torch.save(model.state_dict(), ...)
            if isinstance(ckpt, dict) and "model_state_dict" in ckpt:
                sd = ckpt["model_state_dict"]
            elif isinstance(ckpt, dict) and "state_dict" in ckpt:
                sd = ckpt["state_dict"]
            else:
                sd = ckpt

            missing, unexpected = model.load_state_dict(sd, strict=False)
            if missing:
                logger.warning("Missing keys (%d): %s", len(missing), missing[:3])
            if unexpected:
                logger.warning("Unexpected keys (%d): %s", len(unexpected), unexpected[:3])

            model.to(self.device)
            model.eval()
            self.model     = model
            self.is_loaded = True
            logger.info(
                "tf_efficientnetv2_b3 loaded | 384x384 ImageNet norm | "
                "classes=%d | device=%s | missing=%d | unexpected=%d",
                self.num_classes, self.device, len(missing), len(unexpected),
            )
            return True
        except Exception as e:
            logger.error("Failed to load model: %s", e, exc_info=True)
            self.is_loaded = False
            return False

    def unload_model(self):
        self.model     = None
        self.is_loaded = False
        if torch.cuda.is_available():
            torch.cuda.empty_cache()

    def preprocess(self, pil_image) -> torch.Tensor:
        """
        Replicates notebook cell 39:
        cv2 BGR→RGB numpy → A.Resize(384,384) → A.Normalize(ImageNet) → tensor
        PIL RGB → Resize(384,384) → ToTensor → Normalize(ImageNet) is equivalent.
        """
        return self.transform(pil_image.convert("RGB")).unsqueeze(0).to(self.device)

    def predict(self, tensor: torch.Tensor) -> dict:
        if not self.is_loaded or self.model is None:
            raise RuntimeError("Model is not loaded.")
        with torch.no_grad():
            probs = torch.softmax(self.model(tensor), dim=1).squeeze(0)
        probs_list   = probs.cpu().tolist()
        classes      = CORRECT_CLASSES
        prob_dict    = {c: round(p, 6) for c, p in zip(classes, probs_list)}
        sorted_preds = sorted(prob_dict.items(), key=lambda x: x[1], reverse=True)
        top_class, top_conf = sorted_preds[0]

        risk_level = "high"
        if top_class in ["Nevus", "Vascular Lesion"]:
            risk_level = "low"
        elif top_class in ["Benign Keratosis", "Dermatofibroma"]:
            risk_level = "medium"

        return {
            "predicted_class":       top_class,
            "confidence":            round(top_conf, 6),
            "confidence_percentage": round(top_conf * 100, 2),
            "risk_level":            risk_level,
            "probabilities":         prob_dict,
            "top_predictions": [
                {"class": c, "probability": p, "percentage": round(p * 100, 2)}
                for c, p in sorted_preds[:5]
            ],
            "model_version":  settings.MODEL_VERSION,
            "classes_count":  len(classes),
        }
